// Plugin entry. Opens the UI and runs the pipeline on demand. The design system is PURE DATA,
// authored modularly in design/ and composed by design/index.ts. The UI is layer-tabbed
// (Foundations / Components / Pages): each tab runs ONE stage and can merge an optional OVERLAY
// the user pastes (custom tokens/components/pages) — always bound to the base foundations.
//
// The UI parses its three textareas and sends a structured `overlay` object
// ({ tokens?, components?, pages? }); this entry merges it over the base and runs the chosen stage.

import { loadSchema, runAll, runFoundations, runComponents, runPages } from "./pipeline"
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

		let doc: any
		try {
			doc = mergeDoc(designSystem as any, overlay)
		} catch (e: any) {
			figma.ui.postMessage({ type: "result", action: msg.type, ok: false, errors: ["merge failed: " + String((e && e.message) || e)], warnings: [] })
			return
		}

		const check = checkDoc(doc)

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
		try {
			loadSchema(doc) // validate once more before mutating Figma
			let report: any
			if (stage === "foundations") report = await runFoundations(doc)
			else if (stage === "components") report = await runComponents(doc)
			else if (stage === "pages") report = await runPages(doc)
			else report = await runAll(doc)
			figma.ui.postMessage({ type: "result", action: "run", ok: true, stage, message: summarizeReport(report, stage), warnings: check.warnings })
			figma.notify(`DSG: ${stage} done ✓`)
		} catch (e: any) {
			const message = String((e && e.message) || e)
			figma.ui.postMessage({ type: "result", action: "run", ok: false, stage, errors: [message], warnings: check.warnings })
			figma.notify("DSG error: " + message)
		}
	}
}
