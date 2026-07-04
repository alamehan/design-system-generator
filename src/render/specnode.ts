// The single declarative SpecNode renderer. One renderer, no duplicates.
// Grammar lives in docs/03-specnode.md. Supported kinds:
//   frame · text · icon · box · divider · spacer · instance

import { CFG, MASTERS, TYPO } from "../registry"
import { ICONS } from "../icons"
import {
	add,
	af,
	align,
	applyEffectStyle,
	applyGradientFill,
	applyTextStyle,
	bindStrokeColorOnly,
	gap,
	pad,
	pinWidth,
	radius,
	setFillToken,
	setStrokeToken,
} from "./layout"

// Per-buildPages instrumentation so the harness can prove every instance resolved.
export const instanceLog = { resolved: 0, unresolved: [] as string[] }
export function resetInstanceLog(): void {
	instanceLog.resolved = 0
	instanceLog.unresolved = []
}

function weightToStyle(w: number): string {
	if (w >= 700) return "Bold"
	if (w >= 600) return "Semi Bold"
	if (w >= 500) return "Medium"
	return "Regular"
}

function propsMatch(have: Record<string, string>, want: Record<string, string>): boolean {
	for (const k of Object.keys(want)) if (String(have[k]) !== String(want[k])) return false
	return true
}

function firstText(node: any): any {
	if (!node) return null
	if (node.type === "TEXT") return node
	for (const ch of node.children || []) {
		const t = firstText(ch)
		if (t) return t
	}
	return null
}

// Apply frame-level spec onto an existing frame/component node, then render children.
export async function applyFrame(f: any, node: any): Promise<void> {
	f.layoutMode = node.dir === "col" ? "VERTICAL" : "HORIZONTAL"
	f.primaryAxisSizingMode = "AUTO"
	f.counterAxisSizingMode = "AUTO"
	if (node.align) align(f, node.align[0], node.align[1])
	if (node.pad) pad(f, node.pad[0], node.pad[1])
	if (node.gap) gap(f, node.gap[0], node.gap[1])
	if (node.radius) radius(f, node.radius[0], node.radius[1])
	if (node.gradient) await applyGradientFill(f, node.gradient)
	else if (node.fill) setFillToken(f, node.fill[0], node.fill[1])
	// No fill token declared -> clear any default paint (e.g. Figma's default white frame fill)
	// so we never ship a raw, unbound color. A frame with no fill token is intentionally transparent.
	else try { f.fills = [] } catch {}
	if (node.stroke) setStrokeToken(f, node.stroke[0], node.stroke[1], node.stroke[2], node.stroke[3])
	if (node.effect) await applyEffectStyle(f, node.effect)
	for (const ch of node.children || []) {
		const c = await renderSpecNode(ch)
		if (!c) continue
		const opts: any = {}
		if (ch.width === "fill") opts.fillW = true
		// height:"fill" — the vertical twin of width:"fill" (add() always supported fillH; this
		// wires it from data). In a ROW parent it stretches the child to the row's height (a
		// full-height Sidebar rail); in a COL parent it grows to the leftover height.
		if (ch.height === "fill") opts.fillH = true
		if (ch.grow != null) opts.grow = ch.grow
		add(f, c, opts)
	}
	// width is resolved AFTER children are appended (pinWidth resets sizing modes).
	if (typeof node.width === "number") pinWidth(f, node.width)
	// minHeight: a FLOOR on an auto-height (hug) frame — the frame is at least this tall when its content
	// is short, but GROWS when content is taller (e.g. a textarea/editor area). Replaces the old
	// "invisible spacer" hack. Set LAST so pinWidth's resize can't clear it; feature-detected + wrapped.
	if (typeof node.minHeight === "number") try { f.minHeight = node.minHeight } catch {}
}

export async function buildSpecInto(target: any, spec: any): Promise<void> {
	await applyFrame(target, spec)
}

async function makeStyledText(node: any): Promise<any> {
	const spec = TYPO.get(node.style) || { family: "sans", weight: 400, size: 14, line: 20 }
	const fam = (CFG as any)[spec.family] || CFG.sans || "Inter"
	const style = weightToStyle(spec.weight)
	try { await figma.loadFontAsync({ family: fam, style }) } catch {}
	const t = figma.createText()
	try { t.fontName = { family: fam, style } } catch {}
	try { t.textAutoResize = "WIDTH_AND_HEIGHT" } catch {}
	try { t.characters = node.value != null ? String(node.value) : "" } catch {}
	try { t.fontSize = spec.size } catch {}
	if (node.color) setFillToken(t, node.color, "#0f172a")
	await applyTextStyle(t, node.style)
	return t
}

async function makeBox(node: any): Promise<any> {
	const f = af("box", "HORIZONTAL")
	try { f.resize(node.w || 8, node.h || 8) } catch {}
	try {
		f.primaryAxisSizingMode = "FIXED"
		f.counterAxisSizingMode = "FIXED"
	} catch {}
	if (node.radius) radius(f, node.radius[0], node.radius[1])
	if (node.gradient) await applyGradientFill(f, node.gradient)
	else if (node.fill) setFillToken(f, node.fill[0], node.fill[1])
	if (node.stroke) setStrokeToken(f, node.stroke[0], node.stroke[1], node.stroke[2], node.stroke[3])
	return f
}

// Recolor every stroked vector in an SVG-icon subtree to a bound DS variable. Tabler outline glyphs
// draw with stroke=currentColor (→ black); the invisible 24×24 bounding-box path has no stroke so it
// is skipped. Keeps the glyph's native stroke width.
function colorizeIconStrokes(node: any, token: string, fallback: string): void {
	try { if (Array.isArray(node.strokes) && node.strokes.length) bindStrokeColorOnly(node, token, fallback) } catch {}
	for (const ch of node.children || []) colorizeIconStrokes(ch, token, fallback)
}

function makeIcon(node: any): any {
	const size = typeof node.size === "number" ? node.size : 16
	const glyph: string | undefined = node.glyph
	const svg = glyph ? ICONS[glyph] : null
	// Real Figma: render the ACTUAL Tabler glyph as vectors (figma.createNodeFromSvg), sized to `size`
	// and recolored to the bound token. Feature-detected — the headless stub has no createNodeFromSvg,
	// so it falls through to the placeholder square below (which keeps the harness paint-clean).
	if (svg && typeof figma !== "undefined" && typeof (figma as any).createNodeFromSvg === "function") {
		try {
			const sized = svg.replace('width="24"', `width="${size}"`).replace('height="24"', `height="${size}"`)
			const n = (figma as any).createNodeFromSvg(sized)
			try { n.name = "icon:" + glyph } catch {}
			try { n.fills = [] } catch {}
			if (node.color) colorizeIconStrokes(n, node.color, "#0f172a")
			return n
		} catch {}
	}
	// Placeholder square (bound fill) — used under the stub and for any glyph-less icon node.
	const f = af("icon" + (glyph ? ":" + glyph : ""), "HORIZONTAL")
	try { f.resize(size, size) } catch {}
	try {
		f.primaryAxisSizingMode = "FIXED"
		f.counterAxisSizingMode = "FIXED"
	} catch {}
	if (node.color) setFillToken(f, node.color, "#0f172a")
	return f
}

function makeDivider(node: any): any {
	const f = af("divider", "HORIZONTAL")
	try { f.resize(node.length || 100, 1) } catch {}
	try {
		f.counterAxisSizingMode = "FIXED"
	} catch {}
	if (node.fill) setFillToken(f, node.fill[0], node.fill[1])
	else if (node.color) setFillToken(f, node.color, "#e5e7eb")
	return f
}

function makeSpacer(node: any): any {
	const f = af("spacer", "HORIZONTAL")
	if (typeof node.size === "number") {
		try { f.resize(node.size, node.size) } catch {}
		try {
			f.primaryAxisSizingMode = "FIXED"
			f.counterAxisSizingMode = "FIXED"
		} catch {}
	}
	return f
}

// Swap the FIRST icon glyph in an instance — the data-side twin of Figma's "swap the nested Icon
// instance" workflow (IconButton/Chip declare their LEADING Icon as the swappable property).
// Only the FIRST glyph is swapped on purpose: trailing affordance glyphs (a Chip's chevron/x, a
// SplitButton's dropdown chevron) are anatomy, not content.
//
// HOW (learned the hard way): real Figma CANNOT restructure nodes inside an instance — insert/
// remove throw, and the v1 "replace the glyph node" approach silently failed AND leaked its
// freshly-created replacement glyphs as orphans onto the user's current page. Swapping a NESTED
// INSTANCE is a first-class override though → InstanceNode.swapComponent(the Icon master's target
// glyph variant). Under the stub/preview (plain clones without swapComponent) the glyph node is
// RENAMED instead — the preview renders glyphs BY NAME ("icon:<glyph>"), so the fallback is
// visually exact there, and no node is ever created → nothing can leak.
function swapFirstIconGlyph(root: any, glyph: string): void {
	const m = MASTERS.get("Icon")
	const target = m ? m.variants.find((v) => String(v.props && (v.props as any).glyph) === glyph) : null
	const renameGlyphNodes = (n: any) => {
		const nm = typeof n.name === "string" ? n.name : ""
		if (nm === "icon" || nm.indexOf("icon:") === 0) try { n.name = "icon:" + glyph } catch {}
		for (const ch of n.children || []) renameGlyphNodes(ch)
	}
	const walk = (n: any): boolean => {
		for (const ch of n.children || []) {
			const nm = typeof ch.name === "string" ? ch.name : ""
			if (ch.type === "INSTANCE" && nm === "Icon") {
				if (target && typeof ch.swapComponent === "function") {
					try { ch.swapComponent(target.component); return true } catch {}
				}
				renameGlyphNodes(ch)
				return true
			}
			if (nm === "icon" || nm.indexOf("icon:") === 0) {
				renameGlyphNodes(ch)
				return true
			}
			if (walk(ch)) return true
		}
		return false
	}
	walk(root)
}

// Recolor an instance's icon GLYPHS to a bound token — the per-instance icon override that makes the
// shared Icon component usable in different-colored contexts (white on Filled, brand on Outlined) WITHOUT
// editing the master. ONLY glyph subtrees are touched: makeIcon names every glyph node "icon:<glyph>"
// (the real-svg branch AND the stub placeholder alike), so we recolor from those roots down — fills for
// the placeholder square, strokes for the real Tabler vectors. Recoloring anything wider was a real bug
// (temuan_2): iconColor on a COMPOSITE instance repainted the instance's own filled root (Tabs' active
// Elevated Button turned ink-colored, its white pill gone).
function recolorIcon(node: any, token: string): void {
	const name = typeof node.name === "string" ? node.name : ""
	if (name === "icon" || name.indexOf("icon:") === 0) {
		recolorGlyph(node, token)
		return
	}
	for (const ch of node.children || []) recolorIcon(ch, token)
}
function recolorGlyph(node: any, token: string): void {
	try { if (Array.isArray(node.fills) && node.fills.length) setFillToken(node, token, "#0f172a") } catch {}
	try { if (Array.isArray(node.strokes) && node.strokes.length) bindStrokeColorOnly(node, token, "#0f172a") } catch {}
	for (const ch of node.children || []) recolorGlyph(ch, token)
}

async function makeInstance(node: any): Promise<any> {
	const m = MASTERS.get(node.component)
	if (!m) {
		instanceLog.unresolved.push(node.component)
		return af("missing:" + node.component, "HORIZONTAL")
	}
	let entry = m.variants[0]
	if (node.props) {
		const found = m.variants.find((v) => propsMatch(v.props, node.props))
		if (found) entry = found
	}
	let inst: any
	try {
		inst = entry.component.createInstance()
	} catch {
		instanceLog.unresolved.push(node.component)
		return af("missing:" + node.component, "HORIZONTAL")
	}
	try { inst.name = node.component } catch {}
	if (node.overrides && node.overrides.text != null) {
		const t = firstText(inst)
		if (t) {
			// Golden Rule #4 (docs/04-figma-api): a text node's font must be loaded before its
			// `characters` can be written. A freshly created instance's text needs its font
			// (re)loaded before editing — without this, real Figma silently rejects the edit and
			// the instance keeps the master's default text. Mirror makeStyledText here.
			try {
				if (t.fontName && typeof t.fontName === "object") await figma.loadFontAsync(t.fontName)
			} catch {}
			try { t.characters = String(node.overrides.text) } catch {}
		}
	}
	// Per-instance icon GLYPH swap — must run BEFORE iconColor so the fresh glyph gets recolored.
	if (typeof node.iconGlyph === "string") try { swapFirstIconGlyph(inst, node.iconGlyph) } catch {}
	// Per-instance icon color override (e.g. an Icon instance turns white inside a Filled button).
	if (node.iconColor) recolorIcon(inst, node.iconColor)
	// Per-instance icon SIZE override — the Icon master renders its glyph at 20px; rescale the whole
	// instance so one master serves a 16px breadcrumb chevron, an 18px button plus, a 12px tick, etc.
	// Feature-detected + wrapped (the stub has no rescale → safe no-op; the harness checks binding/
	// structure, not pixels). 20 == the Icon master glyph size (design/components/icon.ts).
	if (typeof node.iconSize === "number" && node.iconSize > 0) {
		try { if (typeof inst.rescale === "function") inst.rescale(node.iconSize / 20) } catch {}
	}
	// Per-instance RECOLOR override — re-bind the instance's ROOT fill / stroke / first-text color to
	// new tokens, so ONE master serves many color presets (e.g. StatusChip = Chip(MD-1) recolored per
	// status). fill = [token, hexFallback]; stroke = [token, weightToken, hexFallback, weightFallback];
	// text = [token, hexFallback]. Icons recolor via `iconColor` above. All bound to variables, never raw.
	if (node.recolor) {
		const rc = node.recolor
		if (rc.fill) try { setFillToken(inst, rc.fill[0], rc.fill[1]) } catch {}
		if (rc.stroke) try { setStrokeToken(inst, rc.stroke[0], rc.stroke[1], rc.stroke[2], rc.stroke[3]) } catch {}
		if (rc.text) { const tt = firstText(inst); if (tt) try { setFillToken(tt, rc.text[0], rc.text[1]) } catch {} }
	}
	// Per-instance HIDE override — set children invisible so one master serves a "with/without X" usage
	// (e.g. a text-only Tab = a Button with both icons hidden). Entries: a NUMBER hides that direct child
	// by index; a STRING hides every descendant whose name OR type matches (recursive — e.g. "Icon" hides
	// nested Icon instances, "TEXT" hides text nodes). Hidden children are excluded from auto-layout in
	// real Figma (the master reflows) but still EXIST, so the nested-instance count is unchanged.
	if (Array.isArray(node.hide) && node.hide.length) {
		const names = new Set(node.hide.filter((h: any) => typeof h === "string"))
		for (const h of node.hide) {
			if (typeof h === "number") { const ch = inst.children && inst.children[h]; if (ch) try { ch.visible = false } catch {} }
		}
		if (names.size) {
			const hideWalk = (n: any) => {
				if (names.has(n.name) || names.has(n.type)) try { n.visible = false } catch {}
				for (const ch of n.children || []) hideWalk(ch)
			}
			try { for (const ch of inst.children || []) hideWalk(ch) } catch {}
		}
	}
	instanceLog.resolved++
	return inst
}

export async function renderSpecNode(node: any): Promise<any> {
	if (!node || !node.kind) return null
	switch (node.kind) {
		case "frame": {
			const f = af(node.name || "frame", node.dir === "col" ? "VERTICAL" : "HORIZONTAL")
			await applyFrame(f, node)
			return f
		}
		case "text":
			return makeStyledText(node)
		case "box":
			return await makeBox(node)
		case "icon":
			return makeIcon(node)
		case "divider":
			return makeDivider(node)
		case "spacer":
			return makeSpacer(node)
		case "instance":
			return makeInstance(node)
		default:
			return af("unknown:" + node.kind, "HORIZONTAL")
	}
}
