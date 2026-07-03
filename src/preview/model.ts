// Preview model — the Advanced tab's "dry run". Installs a FRESH augmented stub, runs the REAL
// pipeline (the same runFoundations/runComponents/runAll the plugin uses) over mergeDoc(base ⊕
// overlay), then serializes the results the user asked for into pure ViewNode data. Nothing here
// interprets SpecNodes — that is exclusively src/render/specnode.ts's job; consistency with the
// Figma output comes from running the identical engine.
//
// scope mirrors what "Generate to Figma" would commit:
//   document   → full pipeline; shows ONLY what the user's document contains, across all three
//                layers (its tokens, its components, its pages) — the DEFAULT: "I typed it, I see it"
//   tokens     → foundations only; shows the token summary
//   components → foundations + components; shows ONLY the overlay's components (what a custom
//                Components run would build), rendered against the merged foundations
//   pages      → full pipeline; shows ONLY the overlay's pages (what a custom Pages run builds)
//   all        → full pipeline; shows everything in the merged doc (⚡ Generate-all equivalent)

import { createFigmaStub } from "../figma-stub"
import { mergeDoc, checkDoc, CheckResult } from "../schema"
import { runAll, runFoundations, runComponents } from "../pipeline"
import { MASTERS, PAGES, REG, SHOWCASES, TYPO } from "../registry"
import { augmentStubForPreview } from "./stub-extras"
import { nodeToView, tokenSummaryView, fontStack, TokenSummary, ViewNode } from "./view"

export type PreviewScope = "document" | "all" | "tokens" | "components" | "pages"

export type PreviewModel = {
	scope: PreviewScope
	check: CheckResult
	fontStack: string
	tokens?: TokenSummary
	components?: Array<{ name: string; section: string; variants: Array<{ label: string; view: ViewNode | null }> }>
	pages?: Array<{ name: string; view: ViewNode | null }>
	note?: string
}

function propsLabel(props: Record<string, string>): string {
	const keys = Object.keys(props || {})
	if (!keys.length) return "Default"
	return keys.map((k) => `${k}=${props[k]}`).join(" · ")
}

// Every token NAME an overlay's `tokens` object defines — used to filter the summary in
// "document" scope so the user sees THEIR tokens (with merged/engine-resolved values).
function overlayTokenNames(t: any): Set<string> {
	const names = new Set<string>()
	if (!t || typeof t !== "object") return names
	const p = t.primitives || {}
	for (const n of Object.keys(p.color || {})) names.add(n)
	for (const n of Object.keys(p.number || {})) names.add(n)
	for (const n of Object.keys(t.semantic || {})) names.add(n)
	for (const n of Object.keys(t.dimensions || {})) names.add(n)
	for (const n of Object.keys(t.typography || {})) names.add(n)
	for (const n of Object.keys(t.effects || {})) names.add(n)
	for (const g of t.paintStyles || []) if (g && g.name) names.add(g.name)
	return names
}

function filterTokenSummary(s: TokenSummary, keep: Set<string>): TokenSummary {
	return {
		fonts: s.fonts,
		colors: s.colors.filter((x) => keep.has(x.name)),
		numbers: s.numbers.filter((x) => keep.has(x.name)),
		typography: s.typography.filter((x) => keep.has(x.name)),
		effects: s.effects.filter((x) => keep.has(x.name)),
		gradients: s.gradients.filter((x) => keep.has(x.name)),
	}
}

// `liveTokens` (optional) = the CANVAS foundations as a tokens overlay (rehydrate.liveTokensOverlay,
// shipped by main.ts). Merged UNDER the user's doc so the preview matches what a commit would build
// against the real file: base ⊕ canvas ⊕ document. Without it (fresh file) the base alone is used.
export async function buildPreviewModel(base: any, overlay: any, scope: PreviewScope, liveTokens?: any): Promise<PreviewModel> {
	const figma = createFigmaStub()
	augmentStubForPreview(figma)
	;(globalThis as any).figma = figma

	const effectiveBase = liveTokens && typeof liveTokens === "object" ? mergeDoc(base, { tokens: liveTokens }) : base
	const merged = mergeDoc(effectiveBase, overlay && typeof overlay === "object" ? overlay : null)
	const check = checkDoc(merged)
	const model: PreviewModel = { scope, check, fontStack: fontStack() }
	if (check.blocking) return model // structurally broken — nothing to render (UI shows the errors)

	// Fresh run — registries are module singletons, so clear what the passes don't clear themselves.
	MASTERS.clear()
	SHOWCASES.clear()
	PAGES.clear()
	if (scope === "tokens") await runFoundations(merged)
	else if (scope === "components") {
		await runFoundations(merged)
		await runComponents(merged)
	} else await runAll(merged)
	model.fontStack = fontStack() // CFG is set by buildTokens — re-read after the run

	const o = overlay && typeof overlay === "object" ? overlay : {}
	// `tokens: {}` (the editor skeleton) counts as NO tokens — same rule as pipeline.overlayLayers,
	// so the preview never shows an empty Tokens section (and the empty-doc note fires correctly).
	const docTokenNames = overlayTokenNames(o.tokens)

	if (scope === "all" || scope === "tokens") model.tokens = tokenSummaryView(figma, REG, TYPO)
	else if (scope === "document" && docTokenNames.size) {
		// the user's tokens, with values as the ENGINE resolved them post-merge
		model.tokens = filterTokenSummary(tokenSummaryView(figma, REG, TYPO), docTokenNames)
	}

	if (scope === "all" || scope === "components" || scope === "document") {
		const only = scope === "all" ? null : new Set((o.components || []).map((c: any) => c && c.name))
		model.components = []
		for (const comp of merged.components || []) {
			if (only && !only.has(comp.name)) continue
			const m = MASTERS.get(comp.name)
			if (!m) continue
			model.components.push({
				name: comp.name,
				section: comp.section || "",
				variants: m.variants.map((v) => ({ label: propsLabel(v.props), view: nodeToView(v.component, figma, null) })),
			})
		}
		if (scope === "components" && only && !only.size) model.note = "Your document has no components — add some, or switch scope."
	}

	if (scope === "all" || scope === "pages" || scope === "document") {
		const only = scope === "all" ? null : new Set((o.pages || []).map((p: any) => p && p.name))
		model.pages = []
		for (const pg of merged.pages || []) {
			if (only && !only.has(pg.name)) continue
			const e = PAGES.get(pg.name)
			if (!e) continue
			model.pages.push({ name: pg.name, view: nodeToView(e.node, figma, null) })
		}
		if (scope === "pages" && only && !only.size) model.note = "Your document has no pages — add some, or switch scope."
	}

	if (scope === "document" && !docTokenNames.size && !(o.components && o.components.length) && !(o.pages && o.pages.length))
		model.note = "Document is empty — insert a Builder snippet (it will show up here instantly), or switch the scope to All to browse the whole system."

	return model
}
