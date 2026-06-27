// The single declarative SpecNode renderer. One renderer, no duplicates.
// Grammar lives in docs/03-specnode.md. Supported kinds:
//   frame · text · icon · box · divider · spacer · instance

import { CFG, MASTERS, TYPO } from "../registry"
import {
	add,
	af,
	align,
	applyEffectStyle,
	applyTextStyle,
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
	if (node.fill) setFillToken(f, node.fill[0], node.fill[1])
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
		if (ch.grow != null) opts.grow = ch.grow
		add(f, c, opts)
	}
	// width is resolved AFTER children are appended (pinWidth resets sizing modes).
	if (typeof node.width === "number") pinWidth(f, node.width)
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

function makeBox(node: any): any {
	const f = af("box", "HORIZONTAL")
	try { f.resize(node.w || 8, node.h || 8) } catch {}
	try {
		f.primaryAxisSizingMode = "FIXED"
		f.counterAxisSizingMode = "FIXED"
	} catch {}
	if (node.radius) radius(f, node.radius[0], node.radius[1])
	if (node.fill) setFillToken(f, node.fill[0], node.fill[1])
	if (node.stroke) setStrokeToken(f, node.stroke[0], node.stroke[1], node.stroke[2], node.stroke[3])
	return f
}

function makeIcon(node: any): any {
	// Placeholder square sized to the icon's nominal size; real glyph rendering is a later phase.
	const size = typeof node.size === "number" ? node.size : 16
	const f = af("icon", "HORIZONTAL")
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
			return makeBox(node)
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
