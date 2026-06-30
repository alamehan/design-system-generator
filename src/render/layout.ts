// SAFE auto-layout toolkit + token binders. These are the "gold" helpers lifted &
// cleaned from the old DSG core (reference/core/03-layout.ts). Every Figma-specific
// call is feature-detected and wrapped so the same code runs under the headless stub.

import { REG } from "../registry"
import { hexToRgba, linearGradientPaint, solid } from "./color"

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
// styleVariantSet: the variant LAYOUT (a labelled 2D grid) + the dashed documentation frame now live
// in the showcase block (src/render/showcase.ts → buildVariantBlock), because a COMPONENT_SET can't
// hold the axis-label text. Here we only make the set a manual-position container (so showcase can
// place its variants into grid cells) and clear its default fill. The anti-stacking guard moved to
// assert-variant-layout (it now checks the grid positions are distinct).
export function styleVariantSet(set: any): void {
	try { set.layoutMode = "NONE" } catch {}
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

// ---- gradient binders (Fase GRAD) ----
// Resolve a paint-styles gradient DEFINITION into a Figma GRADIENT_LINEAR paint: each stop's color
// is resolved from REG (token -> literal hex fallback) and BOUND to that token's variable when
// available, so the gradient re-themes exactly like a solid token fill. Literal-hex stops (the
// hardcoded Instagram gradient) bind to nothing.
export function resolveGradientPaint(def: any): any {
	const stops = ((def && def.stops) || []).map((s: any) => {
		const e = s.token ? REG.colors.get(s.token) : null
		const hex = (e && e.hex) || s.hex || "#000000"
		const stop: any = { position: typeof s.position === "number" ? s.position : 0, color: hexToRgba(hex) }
		if (e && e.variable && hasVars()) stop.boundVariables = { color: { type: "VARIABLE_ALIAS", id: e.variable.id } }
		return stop
	})
	return linearGradientPaint(stops)
}

// Fill a node with a named gradient paint style (design/foundations/paint-styles). PREFERS LINKING
// the node to the real Figma paint style "Gradients/<name>" (via setFillStyleIdAsync — same pattern
// as applyEffectStyle/applyTextStyle) so Figma shows it as a proper STYLE reference, not a raw /
// detached gradient. The variable-bound inline paint is applied first as a fallback render (stub or
// no paint-style API). An unknown name leaves the node transparent (checkDoc warns at author time).
export async function applyGradientFill(node: any, name: string): Promise<void> {
	const entry = REG.paintStyles.get(name)
	if (!entry) {
		try { node.fills = [] } catch {}
		return
	}
	// 1) inline bound paint first — guarantees a correct render even if style-linking is unavailable.
	if (entry.paint) {
		try { node.fills = [entry.paint] } catch {}
	}
	// 2) then LINK to the named paint style so the node "uses" Gradients/<name> (not a raw gradient).
	if (entry.id) {
		try {
			if (typeof node.setFillStyleIdAsync === "function") {
				await node.setFillStyleIdAsync(entry.id)
				return
			}
		} catch {}
		try { node.fillStyleId = entry.id } catch {}
	}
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
