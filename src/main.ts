// Plugin entry. Opens the UI and runs the pipeline on demand. The design system is PURE DATA,
// authored modularly in design/ and composed by design/index.ts. The UI has two tabs: Core
// (base runs: foundations / components / pages / all) and Advanced (ONE combined JSON document
// { tokens?, components?, pages? } sent as `overlay`, merged additively over the base).
//
// Stages: base foundations|components|pages|all · custom "document" (commit exactly the doc's
// layers, additive) · custom "all" (full regenerate of base ⊕ doc).

import { runAll, runFoundations, runComponents, runPages, runCustomFoundations, runCustomComponents, runCustomPages, runCustomDocument, overlayLayers } from "./pipeline"
import { mergeDoc, checkDoc } from "./schema"
import { rehydrateFoundations, rehydrateComponents, detectExistingPages, liveTokensOverlay } from "./rehydrate"
import { MASTERS, REG } from "./registry"
import designSystem from "../design"
import presets from "../examples/presets"

figma.showUI(__html__, { width: 420, height: 640 })
console.log("hello from DSG plugin")

function summarizeReport(report: any, stage: string): string {
	const t = report.tokens
	const parts: string[] = []
	if (t) parts.push(`tokens(colors=${t.colors}, numbers=${t.numbers}, text=${t.textStyles}, effects=${t.effectStyles})`)
	if (report.components) parts.push(`components=${report.components.built} [${report.components.names.join(", ")}]`)
	if (report.pages) parts.push(`pages=${report.pages.built}, instances=${report.pages.instancesResolved}`)
	return `stage "${stage}" ✓ — ` + parts.join(" | ")
}

figma.ui.onmessage = async (msg: any) => {
	if (!msg || typeof msg.type !== "string") return

	// UI booted → hand it everything the Advanced tab needs: the BASE doc (pure data — the UI's
	// preview bundle merges + runs it against the stub, so preview and canvas share ONE source),
	// the presets (as doc objects, mergeable via mergeOverlays), and the persisted editor draft
	// (clientStorage survives even where the iframe's localStorage is unavailable).
	if (msg.type === "ready") {
		// SESSION RESTORE: the registries are per-session memory but the canvas outlives them.
		// Rebuild them from the live document (src/rehydrate.ts) so a reopened plugin continues
		// where the last session left off — custom foundations keep their live values (brand→green
		// survives a restart), existing masters resolve instances again, and the UI's gates start
		// truthful. Only fills EMPTY registries — never clobbers a running session.
		try { if (REG.colors.size === 0) await rehydrateFoundations(designSystem) } catch {}
		try { if (MASTERS.size === 0) await rehydrateComponents() } catch {}
		let pagesExist = false
		try { pagesExist = await detectExistingPages() } catch {}
		const existing = { foundations: REG.colors.size > 0, components: MASTERS.size > 0, pages: pagesExist }

		// The CANVAS foundations as a tokens overlay — the Advanced preview merges base ⊕ THIS ⊕ the
		// user's doc, so it shows the file's real colors (a generated brand→green previews green).
		let canvasTokens: any = null
		try { canvasTokens = await liveTokensOverlay(designSystem as any) } catch {}

		let draft = ""
		try { draft = String((await figma.clientStorage.getAsync("dsg.advancedDraft")) || "") } catch {}
		figma.ui.postMessage({
			type: "init",
			baseDoc: designSystem,
			draft,
			existing,
			canvasTokens,
			presets: presets.map((p) => ({ id: p.id, scope: p.scope, label: p.label, description: p.description, doc: p.doc })),
		})
		return
	}

	// Advanced editor persistence — mirror of the UI's localStorage (which Figma may block).
	if (msg.type === "saveDraft") {
		try { await figma.clientStorage.setAsync("dsg.advancedDraft", String(msg.text || "")) } catch {}
		return
	}

	// The Advanced tab needs more room than the 3 simple tabs — the UI asks, we resize (clamped).
	if (msg.type === "resize") {
		const w = Math.max(360, Math.min(1400, Number(msg.width) || 420))
		const h = Math.max(480, Math.min(900, Number(msg.height) || 640))
		try { figma.ui.resize(w, h) } catch {}
		return
	}

	if (msg.type === "check" || msg.type === "run") {
		const overlay = msg.overlay && typeof msg.overlay === "object" ? msg.overlay : null

		// Validate the EFFECTIVE (base ⊕ overlay) doc — comprehensive, catches cross-layer issues.
		let merged: any
		try {
			merged = mergeDoc(designSystem as any, overlay)
		} catch (e: any) {
			figma.ui.postMessage({ type: "result", action: msg.type, ok: false, errors: ["merge failed: " + String((e && e.message) || e)], warnings: [] })
			return
		}
		const check = checkDoc(merged)

		if (msg.type === "check") {
			figma.ui.postMessage({ type: "result", action: "check", ok: check.ok, errors: check.errors, warnings: check.warnings, summary: check.summary })
			figma.notify(check.ok ? "DSG: input valid ✓" : `DSG: ${check.errors.length} error(s) · ${check.warnings.length} warning(s)`)
			return
		}

		// run — refuse only on BLOCKING (structural) errors; warnings degrade gracefully via fallbacks.
		if (check.blocking) {
			figma.ui.postMessage({ type: "result", action: "run", ok: false, refused: true, errors: check.errors, warnings: check.warnings, summary: check.summary })
			figma.notify("DSG: can't run — fix the structural errors first (see panel)")
			return
		}

		const stage: string = msg.stage || "all"
		const kind: string = msg.kind === "custom" ? "custom" : "base"
		// Which layers the overlay actually contains (`tokens: {}` counts as absent) — sent back so
		// the UI can unlock gated stages truthfully (real tokens present → foundations are now built).
		const layers = overlayLayers(overlay)

		// A "document" run with an effectively empty doc would either do nothing or (worse, the old
		// bug) rebuild all base foundations off `tokens: {}` — refuse it explicitly instead.
		if (kind === "custom" && stage === "document" && !layers.tokens && !layers.components && !layers.pages) {
			figma.ui.postMessage({ type: "result", action: "run", ok: false, stage, kind, errors: ["Document is empty — add tokens, components, or pages first (or switch scope to All to regenerate everything)."], warnings: [] })
			figma.notify("DSG: document is empty — nothing to generate")
			return
		}

		try {
			let report: any
			if (kind === "custom") {
				// ADD only this layer's overlay items, on top of existing state (never wipes the rest).
				if (stage === "foundations") report = await runCustomFoundations(designSystem as any, overlay)
				else if (stage === "components") report = await runCustomComponents(designSystem as any, overlay)
				else if (stage === "pages") report = await runCustomPages(designSystem as any, overlay)
				// "document" (the Advanced tab's default Generate): commit EXACTLY the layers the user's
				// document contains, in pipeline order (see runCustomDocument).
				else if (stage === "document") report = await runCustomDocument(designSystem as any, overlay)
				// "all" (the Advanced tab's Generate with scope All): full regenerate of base ⊕ overlay —
				// same runAll as ⚡ Generate all, but over the MERGED doc (additive by-name semantics).
				else report = await runAll(merged)
			} else {
				// BASE — regenerate this layer from the base design system (additive reuse: preserves customs).
				if (stage === "foundations") report = await runFoundations(designSystem as any)
				else if (stage === "components") report = await runComponents(designSystem as any)
				else if (stage === "pages") report = await runPages(designSystem as any)
				else report = await runAll(designSystem as any)
			}
			// The run may have changed the foundations — re-read the canvas tokens so the UI's
			// preview follows immediately (generate brand→green, watch the preview turn green).
			let canvasTokens: any = null
			try { canvasTokens = await liveTokensOverlay(designSystem as any) } catch {}
			figma.ui.postMessage({ type: "result", action: "run", ok: true, stage, kind, layers, canvasTokens, message: summarizeReport(report, stage), warnings: check.warnings })
			figma.notify(`DSG: ${stage}${kind === "custom" ? " (custom)" : ""} done ✓`)
		} catch (e: any) {
			const message = String((e && e.message) || e)
			figma.ui.postMessage({ type: "result", action: "run", ok: false, stage, kind, errors: [message], warnings: check.warnings })
			figma.notify("DSG error: " + message)
		}
	}
}
