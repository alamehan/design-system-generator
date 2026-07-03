// Showcase CARD — wraps a component's REAL master set (not a duplicate) in a documentation frame:
// title banner, a concise description + "when to use", three count pills, and a LABELLED variant grid.
//
// The variant grid is the key piece: a Figma COMPONENT_SET can't contain text, so a viewer can't tell
// which variant is which. We therefore lay the variants out as an explicit 2D grid (prop-axis 0 →
// columns, prop-axis 1 → rows) by positioning the variant components, then place yellow axis labels
// ("Type: Filled", "State: Hover") around the grid inside a dashed block. ONE set, no duplication.
//
// The card is plugin CHROME: paints bind to DS tokens when present (themeable for design/) and degrade
// to a literal otherwise (toy) — so it is NOT enforced by the "no raw paint" assertion (that's for output).

import { CFG, MasterEntry, TYPO } from "../registry"
import { add, af, align, applyTextStyle, gap, pad, radius, setFillToken, setStrokeToken } from "./layout"

function weightToStyle(w: number): string {
	if (w >= 700) return "Bold"
	if (w >= 600) return "Semi Bold"
	if (w >= 500) return "Medium"
	return "Regular"
}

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

async function pill(text: string): Promise<any> {
	const f = af("pill", "HORIZONTAL")
	align(f, "CENTER", "CENTER")
	pad(f, "space/3xs", "space/sm")
	radius(f, "radius/full", 9999)
	setFillToken(f, "neutral/pure-white", "#FFFFFF")
	setStrokeToken(f, "brand/accent", "stroke/thin", "#A855F7", 1)
	add(f, await txt(text, "label/sm-bold", "brand/accent-strong", "#7E22CE"))
	return f
}

// a yellow-highlighted axis label, e.g. "Type: Filled" — positioned manually around the grid.
async function axisLabel(text: string): Promise<any> {
	const f = af("axis-label", "HORIZONTAL")
	pad(f, "space/3xs", "space/xs")
	radius(f, "radius/md", 4)
	setFillToken(f, "yellow/200", "#FEF08A")
	add(f, await txt(text, "body/sm-bold", "system/text-head", "#1F2937"))
	return f
}

function countInstances(node: any): number {
	if (!node || typeof node !== "object") return 0
	let n = node.kind === "instance" ? 1 : 0
	for (const ch of node.children || []) n += countInstances(ch)
	return n
}

// the largest variant footprint → uniform grid cell size (so labels line up with columns/rows).
function cellSize(entry: MasterEntry): { cw: number; ch: number } {
	let w = 40, h = 24
	for (const v of entry.variants || []) {
		const c = v.component
		if (c) {
			if (typeof c.width === "number") w = Math.max(w, c.width)
			if (typeof c.height === "number") h = Math.max(h, c.height)
		}
	}
	return { cw: w + 28, ch: h + 20 }
}

// Build the dashed block that holds the REAL set, with its variants arranged into a labelled 2D grid.
async function buildVariantBlock(comp: any, entry: MasterEntry): Promise<any> {
	const props = comp.props || {}
	const axes = Object.keys(props)
	const set = entry.node
	const { cw, ch } = cellSize(entry)
	const COL = 38, PAD = 18
	// Rough text px width (headless-safe) so a grid cell / row-label column is always WIDE ENOUGH for
	// its label — otherwise neighbouring labels overlap (e.g. "type: Outlined" wider than an icon cell).
	const estW = (s: string) => Math.ceil(String(s).length * 6.6) + 20
	// Only a multi-variant SET is a manual-position grid holder (clear its chrome fill); a single
	// COMPONENT keeps its OWN design fill (clearing it would break Card/Avatar's bound background).
	if (set.type === "COMPONENT_SET") {
		try { set.fills = [] } catch {}
		try { set.layoutMode = "NONE" } catch {}
	}

	const block = af("variants", "HORIZONTAL")
	try { block.layoutMode = "NONE" } catch {}
	try { block.clipsContent = false } catch {}
	setStrokeToken(block, "brand/brand", "stroke/thin", "#3B82F6", 1)
	try { block.strokeAlign = "INSIDE" } catch {}
	try { block.dashPattern = [6, 4] } catch {}

	const place = (node: any, x: number, y: number) => { try { block.appendChild(node); node.x = x; node.y = y } catch {} }
	const label = async (text: string, x: number, y: number) => { const l = await axisLabel(text); place(l, x, y) }

	if (axes.length >= 2) {
		const colKey = axes[0], rowKey = axes[1]
		const cols: string[] = props[colKey] || [], rows: string[] = props[rowKey] || []
		// size each column / the row-label gutter to fit the WIDEST label, so labels never overlap.
		let colLbl = 0; for (const c of cols) colLbl = Math.max(colLbl, estW(`${colKey}: ${c}`))
		let rowLbl = 0; for (const r of rows) rowLbl = Math.max(rowLbl, estW(`${rowKey}: ${r}`))
		const cwL = Math.max(cw, colLbl + 10)
		const rowW = Math.max(110, rowLbl + 12)
		for (const v of entry.variants || []) {
			const ci = cols.indexOf(String(v.props[colKey])), ri = rows.indexOf(String(v.props[rowKey]))
			if (ci >= 0 && ri >= 0) try { v.component.x = ci * cwL; v.component.y = ri * ch } catch {}
		}
		place(set, PAD + rowW, PAD + COL)
		try { set.resize(Math.max(1, cols.length * cwL), Math.max(1, rows.length * ch)) } catch {}
		for (let i = 0; i < cols.length; i++) await label(`${colKey}: ${cols[i]}`, PAD + rowW + i * cwL, PAD)
		for (let j = 0; j < rows.length; j++) await label(`${rowKey}: ${rows[j]}`, PAD, PAD + COL + j * ch)
		try { block.resize(PAD * 2 + rowW + cols.length * cwL, PAD * 2 + COL + rows.length * ch) } catch {}
	} else if (axes.length === 1) {
		const key = axes[0], vals: string[] = props[key] || []
		if (vals.length > 12) {
			// MANY values (e.g. Icon's 30 glyphs) → compact wrap grid, no per-value labels: the variant
			// itself shows what it is, and a 30-row labelled column would be the very "memanjang" we're fixing.
			// (≤ 12 keeps per-row labels — e.g. StatusChip's 11 status types stay clearly labelled.)
			const K = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(vals.length))))
			for (const v of entry.variants || []) {
				const idx = vals.indexOf(String(v.props[key]))
				if (idx >= 0) try { v.component.x = (idx % K) * cw; v.component.y = Math.floor(idx / K) * ch } catch {}
			}
			const rows = Math.ceil(vals.length / K)
			place(set, PAD, PAD)
			try { set.resize(Math.max(1, K * cw), Math.max(1, rows * ch)) } catch {}
			try { block.resize(PAD * 2 + K * cw, PAD * 2 + rows * ch) } catch {}
		} else {
			// few values → a labelled vertical list (one "Key: value" label per row). Rows are stacked
			// CUMULATIVELY on each variant's OWN height — a uniform tallest-row cell left huge gaps when
			// heights differ wildly (ContextMenuUsed: "Dropdown List G" is ~600px, others far shorter).
			// Equal-height variants (StatusChip) degrade to the old uniform spacing exactly.
			let rowLbl = 0; for (const x of vals) rowLbl = Math.max(rowLbl, estW(`${key}: ${x}`))
			const rowW = Math.max(110, rowLbl + 12)
			const ROWGAP = 20
			const ys: number[] = []
			let yCur = 0
			for (const val of vals) {
				ys.push(yCur)
				const v = (entry.variants || []).find((vv) => String(vv.props[key]) === String(val))
				const h = v && v.component && typeof v.component.height === "number" && v.component.height > 0 ? v.component.height : ch - ROWGAP
				yCur += h + ROWGAP
			}
			for (const v of entry.variants || []) {
				const ri = vals.indexOf(String(v.props[key]))
				if (ri >= 0) try { v.component.x = 0; v.component.y = ys[ri] } catch {}
			}
			place(set, PAD + rowW, PAD)
			try { set.resize(Math.max(1, cw), Math.max(1, yCur)) } catch {}
			for (let j = 0; j < vals.length; j++) await label(`${key}: ${vals[j]}`, PAD, PAD + ys[j])
			try { block.resize(PAD * 2 + rowW + cw, PAD * 2 + yCur) } catch {}
		}
	} else {
		place(set, PAD, PAD)
		try { block.resize(PAD * 2 + cw, PAD * 2 + ch) } catch {}
	}
	return block
}

export async function buildShowcaseCard(comp: any, entry: MasterEntry): Promise<any> {
	const V = (entry.variants || []).length
	const axes = Object.keys(comp.props || {})
	const P = Array.isArray(comp.properties) ? comp.properties.length : axes.length
	const firstNode = comp.variants && comp.variants[0] && comp.variants[0].node
	const N = typeof comp.nested === "number" ? comp.nested : countInstances(firstNode)

	const card = af("Showcase: " + comp.name, "VERTICAL")
	setFillToken(card, "neutral/pure-white", "#FFFFFF")
	setStrokeToken(card, "system/border-soft", "stroke/thin", "#E5E7EB", 1)
	pad(card, "space/lg", "space/lg")
	gap(card, "space/md", 12)
	radius(card, "radius/lg", 8)

	// Header band — title (left) + the three count pills (right), balanced across the width on a soft
	// accent background. Every card reads the same way: identity + metrics in one banded row.
	const header = af("header", "HORIZONTAL")
	align(header, "SPACE_BETWEEN", "CENTER")
	pad(header, "space/sm", "space/lg")
	gap(header, "space/md", 12)
	radius(header, "radius/md", 6)
	setFillToken(header, "brand/accent-surface-soft", "#F3E8FF")
	add(header, await txt(comp.name, "title/lg-bold", "brand/accent-strong", "#7E22CE"))
	const pills = af("pills", "HORIZONTAL")
	gap(pills, "space/sm", 8)
	add(pills, await pill(`${V} Variants`))
	add(pills, await pill(`${P} Properties`))
	add(pills, await pill(`${N} Nested Instances`))
	add(header, pills)
	add(card, header, { fillW: true })

	// Explanation block — description + when-to-use, grouped tightly so they read as one unit.
	if (comp.description || comp.usage) {
		const descBlock = af("desc", "VERTICAL")
		gap(descBlock, "space/3xs", 4)
		if (comp.description)
			add(descBlock, await txt(String(comp.description), "body/md", "system/text-body", "#475569"), { fillW: true })
		if (comp.usage)
			add(descBlock, await txt("When to use — " + String(comp.usage), "body/sm", "system/text-mute", "#6B7280"), { fillW: true })
		add(card, descBlock, { fillW: true })
	}

	// Divider — a clean separation between the documentation header and the live variant grid.
	const rule = af("rule", "HORIZONTAL")
	try { rule.resize(100, 1) } catch {}
	try { rule.counterAxisSizingMode = "FIXED" } catch {}
	setFillToken(rule, "system/border-soft", "#E5E7EB")
	add(card, rule, { fillW: true })

	add(card, await buildVariantBlock(comp, entry))
	return card
}
