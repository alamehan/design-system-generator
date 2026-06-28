// Plugin entry. Opens the UI and runs the pipeline on demand. The design system is PURE DATA,
// authored modularly in design/ and composed by design/index.ts. The UI is layer-tabbed
// (Foundations / Components / Pages): each tab runs ONE stage and can merge an optional OVERLAY
// the user pastes (custom tokens/components/pages) — always bound to the base foundations.
//
// The UI parses its three textareas and sends a structured `overlay` object
// ({ tokens?, components?, pages? }); this entry merges it over the base and runs the chosen stage.

import { runAll, runFoundations, runComponents, runPages, runCustomFoundations, runCustomComponents, runCustomPages } from "./pipeline"
import { mergeDoc, checkDoc } from "./schema"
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

	// UI booted → hand it the presets, split per layer so each fills its own tab textarea.
	if (msg.type === "ready") {
		figma.ui.postMessage({
			type: "presets",
			presets: presets.map((p) => ({
				id: p.id,
				scope: p.scope,
				label: p.label,
				description: p.description,
				tokens: p.doc.tokens ? JSON.stringify(p.doc.tokens, null, 2) : "",
				components: p.doc.components ? JSON.stringify(p.doc.components, null, 2) : "",
				pages: p.doc.pages ? JSON.stringify(p.doc.pages, null, 2) : "",
			})),
		})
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
		try {
			let report: any
			if (kind === "custom") {
				// ADD only this layer's overlay items, on top of existing state (never wipes the rest).
				if (stage === "foundations") report = await runCustomFoundations(designSystem as any, overlay)
				else if (stage === "components") report = await runCustomComponents(designSystem as any, overlay)
				else report = await runCustomPages(designSystem as any, overlay) // pages
			} else {
				// BASE — regenerate this layer from the base design system (additive reuse: preserves customs).
				if (stage === "foundations") report = await runFoundations(designSystem as any)
				else if (stage === "components") report = await runComponents(designSystem as any)
				else if (stage === "pages") report = await runPages(designSystem as any)
				else report = await runAll(designSystem as any)
			}
			figma.ui.postMessage({ type: "result", action: "run", ok: true, stage, kind, message: summarizeReport(report, stage), warnings: check.warnings })
			figma.notify(`DSG: ${stage}${kind === "custom" ? " (custom)" : ""} done ✓`)
		} catch (e: any) {
			const message = String((e && e.message) || e)
			figma.ui.postMessage({ type: "result", action: "run", ok: false, stage, kind, errors: [message], warnings: check.warnings })
			figma.notify("DSG error: " + message)
		}
	}
}
