// UI-side preview bundle — compiled by scripts/build-ui.mjs and INLINED into ui.html as the
// global `DSGPreview`. Runs inside the plugin's UI IFRAME (a normal browser context, no `figma`
// global) — NOT in the plugin sandbox; src/main.ts → code.js never includes the stub.
//
// It packages the real engine (pipeline + passes + renderer + schema) with the augmented stub so
// the Advanced tab can validate and PREVIEW a document without touching the Figma canvas. The
// heavy lifting is in src/preview/model.ts (pure data); this file only turns ViewNodes into DOM
// and exposes the small API the ui.html script calls:
//
//   DSGPreview.check(baseDoc, overlay)            → CheckResult for base ⊕ overlay
//   DSGPreview.mergeOverlays(a, b)                → overlay ⊕ overlay (Builder presets)
//   DSGPreview.buildPreview(baseDoc, overlay, s)  → { model, el } — el is ready to insert

import { buildPreviewModel, PreviewModel, PreviewScope } from "./preview/model"
import { checkDoc, mergeDoc, mergeOverlays } from "./schema"
import { ViewNode } from "./preview/view"

function viewToDom(v: ViewNode): HTMLElement {
	const el = document.createElement("div")
	if (v.name) el.setAttribute("data-node", v.name)
	Object.assign(el.style, v.style)
	if (v.t === "text") el.textContent = v.text || ""
	else if (v.t === "svg") el.innerHTML = v.svg || ""
	else for (const ch of v.children || []) el.appendChild(viewToDom(ch))
	return el
}

function h(tag: string, cls: string, text?: string): HTMLElement {
	const el = document.createElement(tag)
	el.className = cls
	if (text != null) el.textContent = text
	return el
}

function stage(view: ViewNode | null): HTMLElement {
	const s = h("div", "pv-stage")
	if (view) s.appendChild(viewToDom(view))
	return s
}

function tokensDom(model: PreviewModel): HTMLElement {
	const t = model.tokens!
	const root = h("div", "pv-tokens")

	// colors, grouped by their "group/" prefix; big groups start collapsed
	const groups = new Map<string, Array<{ name: string; hex: string }>>()
	for (const c of t.colors) {
		const g = c.name.indexOf("/") > 0 ? c.name.slice(0, c.name.indexOf("/")) : "(ungrouped)"
		if (!groups.has(g)) groups.set(g, [])
		groups.get(g)!.push(c)
	}
	for (const [g, list] of groups) {
		const d = document.createElement("details")
		d.className = "pv-group"
		if (list.length <= 24) d.open = true
		const sum = document.createElement("summary")
		sum.textContent = `Colors · ${g} (${list.length})`
		d.appendChild(sum)
		const wrap = h("div", "pv-swatches")
		for (const c of list) {
			const sw = h("div", "pv-swatch")
			sw.title = `${c.name} — ${c.hex}`
			const chip = h("span", "pv-chip")
			chip.style.background = c.hex
			sw.appendChild(chip)
			sw.appendChild(h("code", "", c.name.slice(c.name.indexOf("/") + 1)))
			wrap.appendChild(sw)
		}
		d.appendChild(wrap)
		root.appendChild(d)
	}

	// numbers
	const dn = document.createElement("details")
	dn.className = "pv-group"
	dn.open = t.numbers.length <= 24
	dn.appendChild(Object.assign(document.createElement("summary"), { textContent: `Numbers (${t.numbers.length})` }))
	const nw = h("div", "pv-swatches")
	for (const n of t.numbers) {
		const it = h("div", "pv-swatch")
		it.appendChild(h("span", "pv-num", String(n.value)))
		it.appendChild(h("code", "", n.name))
		nw.appendChild(it)
	}
	dn.appendChild(nw)
	root.appendChild(dn)

	// typography — each style rendered in itself
	const dt = document.createElement("details")
	dt.className = "pv-group"
	dt.open = true
	dt.appendChild(Object.assign(document.createElement("summary"), { textContent: `Typography (${t.typography.length})` }))
	const tw = h("div", "pv-typelist")
	for (const ty of t.typography) {
		const row = h("div", "pv-type")
		const sample = h("span", "", `Ag — ${ty.name}`)
		sample.style.fontFamily = `"${ty.family}", Inter, system-ui, sans-serif`
		sample.style.fontWeight = String(ty.weight)
		sample.style.fontSize = `${ty.size}px`
		sample.style.lineHeight = `${ty.line}px`
		row.appendChild(sample)
		row.appendChild(h("code", "", `${ty.size}/${ty.line} · ${ty.weight}`))
		tw.appendChild(row)
	}
	dt.appendChild(tw)
	root.appendChild(dt)

	// effects + gradients
	if (t.effects.length) {
		const de = document.createElement("details")
		de.className = "pv-group"
		de.open = true
		de.appendChild(Object.assign(document.createElement("summary"), { textContent: `Effects (${t.effects.length})` }))
		const ew = h("div", "pv-swatches")
		for (const e of t.effects) {
			const it = h("div", "pv-swatch")
			const chip = h("span", "pv-chip pv-chip-fx")
			chip.style.boxShadow = e.css
			it.appendChild(chip)
			it.appendChild(h("code", "", e.name))
			ew.appendChild(it)
		}
		de.appendChild(ew)
		root.appendChild(de)
	}
	if (t.gradients.length) {
		const dg = document.createElement("details")
		dg.className = "pv-group"
		dg.open = t.gradients.length <= 24
		dg.appendChild(Object.assign(document.createElement("summary"), { textContent: `Gradients (${t.gradients.length})` }))
		const gw = h("div", "pv-swatches")
		for (const g of t.gradients) {
			const it = h("div", "pv-swatch")
			const chip = h("span", "pv-chip")
			chip.style.background = g.css
			it.appendChild(chip)
			it.appendChild(h("code", "", g.name))
			gw.appendChild(it)
		}
		dg.appendChild(gw)
		root.appendChild(dg)
	}
	return root
}

export async function buildPreview(base: any, overlay: any, scope: PreviewScope, liveTokens?: any): Promise<{ model: PreviewModel; el: HTMLElement }> {
	const model = await buildPreviewModel(base, overlay, scope, liveTokens)
	const root = h("div", "pvr")
	root.style.fontFamily = model.fontStack

	if (model.check.blocking) {
		root.appendChild(h("div", "pv-empty", "Document has blocking errors — fix them to see a preview."))
		return { model, el: root }
	}
	if (model.note) root.appendChild(h("div", "pv-empty", model.note))

	if (model.tokens) {
		root.appendChild(h("h3", "pv-h", "Tokens"))
		root.appendChild(tokensDom(model))
	}
	if (model.components && model.components.length) {
		root.appendChild(h("h3", "pv-h", `Components (${model.components.length})`))
		for (const comp of model.components) {
			const sec = h("section", "pv-comp")
			const head = h("div", "pv-comp-h")
			head.appendChild(h("b", "", comp.name))
			if (comp.section) head.appendChild(h("span", "pv-tag", comp.section))
			head.appendChild(h("span", "pv-tag", `${comp.variants.length} variant${comp.variants.length > 1 ? "s" : ""}`))
			sec.appendChild(head)
			const grid = h("div", "pv-grid")
			for (const v of comp.variants) {
				const cell = h("figure", "pv-cell")
				cell.appendChild(stage(v.view))
				cell.appendChild(h("figcaption", "", v.label))
				grid.appendChild(cell)
			}
			sec.appendChild(grid)
			root.appendChild(sec)
		}
	}
	if (model.pages && model.pages.length) {
		root.appendChild(h("h3", "pv-h", `Pages (${model.pages.length})`))
		for (const pg of model.pages) {
			const sec = h("section", "pv-comp")
			const head = h("div", "pv-comp-h")
			head.appendChild(h("b", "", pg.name))
			head.appendChild(h("span", "pv-tag", "page"))
			sec.appendChild(head)
			sec.appendChild(stage(pg.view))
			root.appendChild(sec)
		}
	}
	return { model, el: root }
}

export function check(base: any, overlay: any, liveTokens?: any): ReturnType<typeof checkDoc> {
	const effectiveBase = liveTokens && typeof liveTokens === "object" ? mergeDoc(base, { tokens: liveTokens }) : base
	return checkDoc(mergeDoc(effectiveBase, overlay && typeof overlay === "object" ? overlay : null))
}

export { mergeOverlays }
