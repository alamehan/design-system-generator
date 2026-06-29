// Pass — showcase. After components are built, render a DOCUMENTATION card per component onto its
// own tagged "DSG · Showcase" page, resembling the E-Systems design-system sheets: a title banner,
// three count pills (Variants / Properties / Nested Instances), and the variant grid — instances of
// each variant arranged by the component's prop axes with yellow axis labels.
//
// PURELY ADDITIVE: the "DSG · Components" master library and every existing assertion are untouched
// (low regression risk). Every paint here is variable/style-BOUND (no raw values), per the one rule.
// Runs under the headless stub too, so the harness can introspect counts + paint-cleanliness.

import { CFG, MASTERS, SHOWCASES, TYPO } from "../registry"
import {
	add,
	af,
	align,
	createTaggedPage,
	gap,
	layoutMastersOnPage,
	pad,
	radius,
	setFillToken,
	setStrokeToken,
	applyTextStyle,
} from "./layout"

function weightToStyle(w: number): string {
	if (w >= 700) return "Bold"
	if (w >= 600) return "Semi Bold"
	if (w >= 500) return "Medium"
	return "Regular"
}

// A color/text-bound text node (mirrors makeStyledText): font loaded before characters (Golden Rule #4).
async function txt(value: string, styleTok: string, colorTok: string, fallback: string): Promise<any> {
	const spec = TYPO.get(styleTok) || { family: "sans", weight: 400, size: 14, line: 20 }
	const fam = (CFG as any)[spec.family] || CFG.sans || "Inter"
	const style = weightToStyle(spec.weight)
	try { await figma.loadFontAsync({ family: fam, style }) } catch {}
	const t = figma.createText()
	try { t.fontName = { family: fam, style } } catch {}
	try { t.textAutoResize = "WIDTH_AND_HEIGHT" } catch {}
	try { t.characters = String(value) } catch {}
	try { t.fontSize = spec.size } catch {}
	setFillToken(t, colorTok, fallback)
	await applyTextStyle(t, styleTok)
	return t
}

// yellow-highlighted axis label, e.g. "Type: Filled"
async function axisLabel(text: string): Promise<any> {
	const f = af("label", "HORIZONTAL")
	pad(f, "space/3xs", "space/xs")
	setFillToken(f, "yellow/200", "#FEF08A")
	add(f, await txt(text, "body/sm-bold", "system/text-head", "#1F2937"))
	return f
}

// one count pill, e.g. "15 Variants"
async function pill(text: string): Promise<any> {
	const f = af("pill", "HORIZONTAL")
	align(f, "CENTER", "CENTER")
	pad(f, "space/sm", "space/lg")
	radius(f, "radius/md", 6)
	setStrokeToken(f, "brand/accent", "stroke/thin", "#A855F7", 1)
	add(f, await txt(text, "body/md-bold", "brand/accent-strong", "#7E22CE"))
	return f
}

// an instance of the variant whose props match `want`, or a transparent placeholder if none exists
// (keeps grid alignment when the matrix is sparse, e.g. Button has no Elevated/Hover).
function cellFor(entry: any, want: Record<string, string>): any {
	const v = (entry.variants || []).find((x: any) => {
		for (const k of Object.keys(want)) if (String(x.props[k]) !== String(want[k])) return false
		return true
	})
	if (v && v.component && typeof v.component.createInstance === "function") {
		try {
			const inst = v.component.createInstance()
			try { inst.name = "show:" + Object.values(want).join("/") } catch {}
			return inst
		} catch {}
	}
	const sp = af("empty", "HORIZONTAL")
	try { sp.resize(8, 8) } catch {}
	return sp
}

async function buildGrid(comp: any, entry: any, axes: string[]): Promise<any> {
	const props = comp.props || {}
	if (axes.length >= 2) {
		const colKey = axes[0]
		const rowKey = axes[1]
		const cols: string[] = props[colKey] || []
		const rows: string[] = props[rowKey] || []
		const g = af("grid", "VERTICAL")
		gap(g, "space/sm", 8)
		const header = af("hdr", "HORIZONTAL")
		gap(header, "space/sm", 8)
		align(header, "MIN", "MAX")
		const corner = af("corner", "HORIZONTAL")
		try { corner.resize(120, 8) } catch {}
		add(header, corner)
		for (const c of cols) add(header, await axisLabel(`${colKey}: ${c}`))
		add(g, header)
		for (const r of rows) {
			const row = af("row", "HORIZONTAL")
			gap(row, "space/sm", 8)
			align(row, "MIN", "CENTER")
			add(row, await axisLabel(`${rowKey}: ${r}`))
			for (const c of cols) add(row, cellFor(entry, { [colKey]: c, [rowKey]: r }))
			add(g, row)
		}
		return g
	}
	if (axes.length === 1) {
		const key = axes[0]
		const vals: string[] = props[key] || []
		const g = af("grid", "VERTICAL")
		gap(g, "space/sm", 8)
		for (const val of vals) {
			const row = af("row", "HORIZONTAL")
			gap(row, "space/sm", 8)
			align(row, "MIN", "CENTER")
			add(row, await axisLabel(`${key}: ${val}`))
			add(row, cellFor(entry, { [key]: val }))
			add(g, row)
		}
		return g
	}
	const g = af("grid", "HORIZONTAL")
	add(g, cellFor(entry, {}))
	return g
}

async function buildCard(comp: any, entry: any): Promise<any> {
	const V = (entry.variants || []).length
	const axes = Object.keys(comp.props || {})
	const P = Array.isArray(comp.properties) ? comp.properties.length : axes.length
	const N = typeof comp.nested === "number" ? comp.nested : 0

	const card = af("Showcase: " + comp.name, "VERTICAL")
	setFillToken(card, "neutral/pure-white", "#FFFFFF")
	pad(card, "space/lg", "space/lg")
	gap(card, "space/lg", 12)
	radius(card, "radius/lg", 8)

	// title banner
	const banner = af("banner", "HORIZONTAL")
	align(banner, "CENTER", "CENTER")
	pad(banner, "space/lg", "space/lg")
	radius(banner, "radius/md", 6)
	setFillToken(banner, "brand/accent-surface-soft", "#F3E8FF")
	add(banner, await txt(comp.name, "title/lg-bold", "brand/accent-strong", "#7E22CE"))
	add(card, banner, { fillW: true })

	// 3 count pills
	const pills = af("pills", "HORIZONTAL")
	gap(pills, "space/sm", 8)
	add(pills, await pill(`${V} Variants`))
	add(pills, await pill(`${P} Properties`))
	add(pills, await pill(`${N} Nested Instances`))
	add(card, pills)

	// variant grid in a dashed container
	const container = af("variants", "VERTICAL")
	pad(container, "space/lg", "space/lg")
	radius(container, "radius/md", 6)
	setStrokeToken(container, "brand/brand", "stroke/thin", "#3B82F6", 1)
	try { container.dashPattern = [6, 4] } catch {}
	add(container, await buildGrid(comp, entry, axes))
	add(card, container)

	return card
}

export async function buildShowcase(schema: any): Promise<{ built: number }> {
	SHOWCASES.clear()
	const page = createTaggedPage("DSG · Showcase")
	const cards: any[] = []
	for (const comp of schema.components || []) {
		const entry = MASTERS.get(comp.name)
		if (!entry) continue
		const card = await buildCard(comp, entry)
		try { page.appendChild(card) } catch {}
		cards.push(card)
		SHOWCASES.set(comp.name, { node: card })
	}
	layoutMastersOnPage(cards)
	return { built: cards.length }
}
