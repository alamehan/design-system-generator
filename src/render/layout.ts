// SAFE auto-layout toolkit + token binders. These are the "gold" helpers lifted &
// cleaned from the old DSG core (reference/core/03-layout.ts). Every Figma-specific
// call is feature-detected and wrapped so the same code runs under the headless stub.

import { REG } from "../registry"
import { solid } from "./color"

export const TAG = "dsg"

function hasVars(): boolean {
	return typeof figma !== "undefined" && !!(figma as any).variables
}

// af(): auto-layout frame, transparent + hug by default.
export function af(name: string, dir: "HORIZONTAL" | "VERTICAL"): any {
	const f = figma.createFrame()
	f.name = name
	f.layoutMode = dir
	f.primaryAxisSizingMode = "AUTO"
	f.counterAxisSizingMode = "AUTO"
	f.fills = []
	try {
		f.clipsContent = true
	} catch {}
	return f
}

type AddOpts = { fillW?: boolean; fillH?: boolean; grow?: number }
// add(): THE golden helper. Append FIRST, then apply sizing/grow. Never the reverse.
export function add(parent: any, child: any, opts?: AddOpts): any {
	parent.appendChild(child)
	if (opts) {
		if (opts.grow != null) try { child.layoutGrow = opts.grow } catch {}
		if (opts.fillW) {
			// A TEXT node must leave WIDTH_AND_HEIGHT before its width can be FILL-controlled,
			// otherwise Figma rejects the FILL and the text overflows its parent instead of wrapping.
			if (child.type === "TEXT") try { child.textAutoResize = "HEIGHT" } catch {}
			try { child.layoutSizingHorizontal = "FILL" } catch {}
		}
		if (opts.fillH) try { child.layoutSizingVertical = "FILL" } catch {}
	}
	return child
}

export function align(f: any, primary: string, counter: string): void {
	try { f.primaryAxisAlignItems = primary } catch {}
	try { f.counterAxisAlignItems = counter } catch {}
}

// pinWidth: lock WIDTH while the other axis keeps hugging.
// CRITICAL: resize() resets BOTH sizing modes to FIXED, so modes MUST be set AFTER resize.
export function pinWidth(node: any, w: number): void {
	try { node.resize(Math.max(1, w), Math.max(1, node.height || 10)) } catch {}
	try {
		if (node.layoutMode === "VERTICAL") {
			node.counterAxisSizingMode = "FIXED"
			node.primaryAxisSizingMode = "AUTO"
		} else {
			node.primaryAxisSizingMode = "FIXED"
			node.counterAxisSizingMode = "AUTO"
		}
	} catch {}
}

// styleVariantSet: configure a COMPONENT_SET so it behaves like a proper Figma
// component set instead of a pile of overlapping variants.
// WHY: figma.combineAsVariants() (the API) does NOT auto-arrange variants the way the
// "Combine as variants" UI command does — every child keeps its default (0,0) position,
// so the variants STACK on top of each other. Giving the set its own auto-layout makes
// Figma lay the variants out with spacing (no overlap), and a dashed stroke gives it the
// conventional dashed component-set border. Must run AFTER combineAsVariants.
export function styleVariantSet(set: any): void {
	// WRAP the variants into a roughly-square GRID (≈ √n columns) instead of one long vertical/
	// horizontal line — so a 30-variant set (e.g. Icon) reads as a compact grid, not an endless column.
	// The set width is fixed (required for layoutWrap) to the widest variant × column count.
	const children = set.children || []
	const n = children.length
	let maxW = 0
	for (const c of children) if (typeof c.width === "number" && c.width > maxW) maxW = c.width
	const cols = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(n))))
	const setW = Math.max(80, (maxW + 8) * cols + 24)
	try { set.layoutMode = "HORIZONTAL" } catch {}
	try { set.layoutWrap = "WRAP" } catch {}
	try { set.resize(setW, Math.max(24, set.height || 24)) } catch {}
	try { set.primaryAxisSizingMode = "FIXED" } catch {} // width fixed → children wrap into rows
	try { set.counterAxisSizingMode = "AUTO" } catch {} // height hugs the rows
	try { set.primaryAxisAlignItems = "MIN" } catch {}
	try { set.counterAxisAlignItems = "MIN" } catch {}
	// Bind the set's OWN auto-layout to design-system number variables — no raw values.
	gap(set, "space/sm", 8) // spacing within a row
	bindNum(set, "counterAxisSpacing", "space/sm", 8) // spacing between wrapped rows
	pad(set, "space/lg", "space/lg")
	radius(set, "radius/md", 6)
	// Conventional dashed component-set border — fully TOKEN-BOUND (color + weight), never raw.
	// Color resolves to `component/set-border` (violet, from the real e-systems palette) and
	// weight to `stroke/regular`, so the dashed indicator is on-brand and 100% variable-bound.
	setStrokeToken(set, "component/set-border", "stroke/regular", "#8B5CF6", 2)
	try { set.strokeAlign = "OUTSIDE" } catch {}
	try { set.dashPattern = [8, 4] } catch {}
	try { set.fills = [] } catch {}
}

// layoutMastersOnPage: position the showcase cards LEFT-TO-RIGHT across the page (component A, then
// component B to its RIGHT — not below), top-aligned. WHY: a PAGE is not an auto-layout container, so
// each card keeps its default (0,0) position and they'd stack. We advance x by each card's width.
export function layoutMastersOnPage(cards: any[]): void {
	const GAP = 64
	let x = 0
	for (const c of cards) {
		try { c.x = x } catch {}
		try { c.y = 0 } catch {}
		const w = typeof c.width === "number" && c.width > 0 ? c.width : 320
		x += w + GAP
	}
}

// ---- token binders ----
export function setFillToken(node: any, token: string, fallback: string): void {
	const e = REG.colors.get(token)
	const paint = solid(e ? e.hex : fallback)
	if (e && e.variable && hasVars()) {
		try {
			node.fills = [figma.variables.setBoundVariableForPaint(paint, "color", e.variable)]
			return
		} catch {}
	}
	try { node.fills = [paint] } catch {}
}

export function setStrokeToken(
	node: any,
	token: string,
	weightToken: string,
	fallbackColor: string,
	fallbackWeight: number,
): void {
	const e = REG.colors.get(token)
	const paint = solid(e ? e.hex : fallbackColor)
	if (e && e.variable && hasVars()) {
		try {
			node.strokes = [figma.variables.setBoundVariableForPaint(paint, "color", e.variable)]
		} catch {
			try { node.strokes = [paint] } catch {}
		}
	} else {
		try { node.strokes = [paint] } catch {}
	}
	// Stroke WEIGHT is bound to a number variable too (e.g. stroke/thin) — never a raw value.
	bindNum(node, "strokeWeight", weightToken, fallbackWeight)
	try { node.strokeAlign = "INSIDE" } catch {}
}

export function bindNum(node: any, field: string, token: string, fallback: number): void {
	const e = REG.numbers.get(token)
	const val = e ? e.value : fallback
	try { node[field] = val } catch {}
	if (e && e.variable && typeof node.setBoundVariable === "function") {
		try { node.setBoundVariable(field, e.variable) } catch {}
	}
}

// Bind a node's STROKE color to a variable WITHOUT touching stroke weight — for real SVG icon
// glyphs (Tabler outline paths use stroke=currentColor; we recolor each to a bound DS variable so
// the icon follows the theme while keeping the glyph's native stroke width).
export function bindStrokeColorOnly(node: any, token: string, fallback: string): void {
	const e = REG.colors.get(token)
	const paint = solid(e ? e.hex : fallback)
	if (e && e.variable && hasVars()) {
		try {
			node.strokes = [figma.variables.setBoundVariableForPaint(paint, "color", e.variable)]
			return
		} catch {}
	}
	try { node.strokes = [paint] } catch {}
}

export function pad(node: any, vTok: string, hTok: string): void {
	bindNum(node, "paddingTop", vTok, 8)
	bindNum(node, "paddingBottom", vTok, 8)
	bindNum(node, "paddingLeft", hTok, 12)
	bindNum(node, "paddingRight", hTok, 12)
}

export function gap(node: any, token: string, fallback: number): void {
	bindNum(node, "itemSpacing", token, fallback)
}

export function radius(node: any, token: string, fallback: number): void {
	const e = REG.numbers.get(token)
	const val = e ? e.value : fallback
	try { node.cornerRadius = val } catch {}
	if (e && e.variable && typeof node.setBoundVariable === "function") {
		try {
			node.setBoundVariable("topLeftRadius", e.variable)
			node.setBoundVariable("topRightRadius", e.variable)
			node.setBoundVariable("bottomLeftRadius", e.variable)
			node.setBoundVariable("bottomRightRadius", e.variable)
		} catch {}
	}
}

export async function applyEffectStyle(node: any, name: string): Promise<void> {
	const id = REG.effectStyles.get(name)
	if (!id) return
	if (typeof node.setEffectStyleIdAsync === "function") {
		try { await node.setEffectStyleIdAsync(id); return } catch {}
	}
	try { node.effectStyleId = id } catch {}
}

export async function applyTextStyle(node: any, name: string): Promise<void> {
	const id = REG.textStyles.get(name)
	if (!id) return
	if (typeof node.setTextStyleIdAsync === "function") {
		try { await node.setTextStyleIdAsync(id); return } catch {}
	}
	try { node.textStyleId = id } catch {}
}

// getTaggedPage: reuse a previously-generated tagged page of the same name, or create it.
// Does NOT clear the page's children — callers that want a clean rebuild use createTaggedPage.
// (buildComponents reuses WITHOUT clearing so it can ADD a component without wiping the rest.)
export function getTaggedPage(name: string): any {
	try {
		for (const pg of figma.root.children) {
			if (pg.name === name && pg.getPluginData(TAG) === "1") return pg
		}
	} catch {}
	const p = figma.createPage()
	p.name = name
	try { p.setPluginData(TAG, "1") } catch {}
	try {
		if (
			figma.root &&
			Array.isArray(figma.root.children) &&
			!figma.root.children.includes(p) &&
			typeof figma.root.appendChild === "function"
		)
			figma.root.appendChild(p)
	} catch {}
	return p
}

// createTaggedPage: like getTaggedPage but CLEARS the page's children first (fresh rebuild).
// Used by buildPages so re-running a page rebuilds its content; only pages WE tagged are touched.
export function createTaggedPage(name: string): any {
	const pg = getTaggedPage(name)
	try { for (const ch of [...pg.children]) ch.remove() } catch {}
	return pg
}
