// Plugin entry. Opens the UI and runs the pipeline on demand. The design system is PURE DATA,
// authored modularly in design/ and composed by design/index.ts. The UI can run the whole thing
// or one STAGE at a time (foundations → components → pages), optionally merging an OVERLAY the
// user pastes in (custom components/pages/tokens) — always bound to the base foundations.

import { loadSchema, runAll, runFoundations, runComponents, runPages } from "./pipeline"
import { mergeDoc, checkDoc } from "./schema"
import designSystem from "../design"
import presets from "../examples/presets"

figma.showUI(__html__, { width: 400, height: 600 })
console.log("hello from DSG plugin")

// Accept a pasted overlay. Tolerant of a leading `export default` / trailing `;`, but otherwise
// requires valid JSON (the Figma sandbox can't eval TS/JS, so the input box is JSON — the AI
// produces JSON when asked for a component). Empty input → no overlay → run the base design/.
function parseOverlay(text: string): { overlay: any | null; error: string | null } {
	const t = (text || "").trim()
	if (!t) return { overlay: null, error: null }
	const s = t.replace(/^\s*export\s+default\s+/, "").replace(/;+\s*$/, "")
	try {
		return { overlay: JSON.parse(s), error: null }
	} catch (e: any) {
		return { overlay: null, error: "JSON tidak valid: " + String((e && e.message) || e) }
	}
}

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

	// UI booted → hand it the presets for its dropdown (request/response avoids a load race).
	if (msg.type === "ready") {
		figma.ui.postMessage({
			type: "presets",
			presets: presets.map((p) => ({ id: p.id, label: p.label, description: p.description, json: JSON.stringify(p.doc, null, 2) })),
		})
		return
	}

	if (msg.type === "check" || msg.type === "run") {
		const { overlay, error } = parseOverlay(msg.input || "")
		if (error) {
			figma.ui.postMessage({ type: "result", action: msg.type, ok: false, errors: [error], warnings: [] })
			figma.notify("DSG: " + error)
			return
		}

		let doc: any
		try {
			doc = mergeDoc(designSystem as any, overlay)
		} catch (e: any) {
			figma.ui.postMessage({ type: "result", action: msg.type, ok: false, errors: ["merge gagal: " + String((e && e.message) || e)], warnings: [] })
			return
		}

		const check = checkDoc(doc)

		if (msg.type === "check") {
			figma.ui.postMessage({ type: "result", action: "check", ok: check.ok, errors: check.errors, warnings: check.warnings, summary: check.summary })
			figma.notify(check.ok ? "DSG: input valid ✓" : `DSG: ${check.errors.length} error · ${check.warnings.length} warning`)
			return
		}

		// run — refuse only on BLOCKING (structural) errors; warnings degrade gracefully via fallbacks.
		if (check.blocking) {
			figma.ui.postMessage({ type: "result", action: "run", ok: false, refused: true, errors: check.errors, warnings: check.warnings, summary: check.summary })
			figma.notify("DSG: tidak bisa Run — ada error struktural (lihat panel)")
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
			figma.notify(`DSG: ${stage} selesai ✓`)
		} catch (e: any) {
			const message = String((e && e.message) || e)
			figma.ui.postMessage({ type: "result", action: "run", ok: false, errors: [message], warnings: check.warnings })
			figma.notify("DSG error: " + message)
		}
	}
}
