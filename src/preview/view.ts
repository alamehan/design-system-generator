// ViewNode serializer — turns the node tree the REAL pipeline produced (against the stub) into a
// pure-data description of DOM elements + CSS. This is the Advanced tab's preview "camera": all
// design-system semantics (token resolution, instance resolution, overrides, recolor, hide,
// rescale) already happened inside src/render/* — here we only translate the RESULT to CSS.
// Figma auto-layout maps 1:1 onto flexbox, which is what keeps the preview consistent with Figma:
//
//   layoutMode HORIZONTAL/VERTICAL → flex-direction row/column      itemSpacing → gap
//   padding* → padding                primary/counterAxisAlignItems → justify-content/align-items
//   FIXED sizing → width/height px    hug → content sizing           FILL → flex:1 / align-self
//   fills[0] → background             strokes (INSIDE) → inset box-shadow (no layout impact)
//   cornerRadius → border-radius      effect styles → box-shadow     clipsContent → overflow
//
// PURE DATA OUT (no DOM here) so test/preview.ts can assert on it headlessly; src/ui-preview.ts
// does the trivial ViewNode → DOM step inside the plugin iframe.

import { CFG } from "../registry"
import { ICONS } from "../icons"

export type ViewNode = {
	t: "box" | "text" | "svg"
	name?: string
	style: Record<string, string>
	text?: string
	svg?: string
	children?: ViewNode[]
}

const ALIGN: Record<string, string> = {
	MIN: "flex-start",
	CENTER: "center",
	MAX: "flex-end",
	SPACE_BETWEEN: "space-between",
}

const px = (n: any) => `${Math.round(Number(n) * 100) / 100}px`

function rgba(c: any): string {
	if (!c) return "rgba(0,0,0,1)"
	const r = Math.round((c.r || 0) * 255)
	const g = Math.round((c.g || 0) * 255)
	const b = Math.round((c.b || 0) * 255)
	const a = typeof c.a === "number" ? Math.round(c.a * 1000) / 1000 : 1
	return `rgba(${r},${g},${b},${a})`
}

// First visible paint of a paint list → a CSS background value (solid color or linear gradient).
export function paintCss(paints: any[]): string | null {
	const p = (paints || []).find((x: any) => x && x.visible !== false)
	if (!p) return null
	if (p.type === "SOLID") return rgba(p.color)
	if (p.type === "GRADIENT_LINEAR") {
		const stops = (p.gradientStops || [])
			.map((s: any) => `${rgba(s.color)} ${Math.round((s.position || 0) * 1000) / 10}%`)
			.join(", ")
		return `linear-gradient(90deg, ${stops})`
	}
	return null
}

function weightOf(fontName: any): string {
	const s = (fontName && fontName.style) || ""
	if (s.indexOf("Bold") >= 0 && s.indexOf("Semi") < 0) return "700"
	if (s.indexOf("Semi Bold") >= 0) return "600"
	if (s.indexOf("Medium") >= 0) return "500"
	return "400"
}

function shadowCss(e: any): string {
	const inset = e.type === "INNER_SHADOW" ? "inset " : ""
	const o = e.offset || { x: 0, y: 0 }
	return `${inset}${px(o.x)} ${px(o.y)} ${px(e.radius || 0)} ${px(e.spread || 0)} ${rgba(e.color)}`
}

// Deepest-first stroke color in an icon subtree (the engine bound the glyph's stroke to a token).
function iconStrokeColor(node: any): string | null {
	if (Array.isArray(node.strokes) && node.strokes.length) {
		const c = paintCss(node.strokes)
		if (c) return c
	}
	for (const ch of node.children || []) {
		const c = iconStrokeColor(ch)
		if (c) return c
	}
	return null
}

export function fontStack(): string {
	return `"${CFG.sans}", Inter, system-ui, sans-serif`
}

// parentMode: layoutMode of the flex parent this node sits in (null at a preview root).
export function nodeToView(node: any, figma: any, parentMode: string | null): ViewNode | null {
	if (!node || node.visible === false) return null

	// ---- real icon glyph (augmented-stub branch of makeIcon names the node "icon:<glyph>") ----
	if (typeof node.name === "string" && node.name.indexOf("icon:") === 0) {
		const glyph = node.name.slice(5)
		const raw = ICONS[glyph]
		if (raw) {
			const w = typeof node.width === "number" && node.width > 0 ? node.width : 24
			const h = typeof node.height === "number" && node.height > 0 ? node.height : w
			const svg = raw
				.replace('width="24"', `width="${Math.round(w * 100) / 100}"`)
				.replace('height="24"', `height="${Math.round(h * 100) / 100}"`)
			const style: Record<string, string> = { width: px(w), height: px(h), flexShrink: "0" }
			const color = iconStrokeColor(node)
			if (color) style.color = color // Tabler glyphs draw with stroke="currentColor"
			return { t: "svg", name: node.name, style, svg, children: [] }
		}
	}

	// ---- text ----
	if (node.type === "TEXT") {
		const style: Record<string, string> = {
			fontFamily: fontStack(),
			fontSize: px(node.fontSize || 14),
			fontWeight: weightOf(node.fontName),
			whiteSpace: node.textAutoResize === "HEIGHT" ? "pre-wrap" : "pre",
		}
		// line-height comes from the text STYLE the tokens pass created (linked via textStyleId)
		const st = node.textStyleId && (figma._created.textStyles || []).find((s: any) => s.id === node.textStyleId)
		if (st && st.lineHeight && st.lineHeight.unit === "PIXELS") style.lineHeight = px(st.lineHeight.value)
		const color = paintCss(node.fills)
		style.color = color || "rgba(15,23,42,1)"
		applyFlexChildSizing(node, parentMode, style)
		return { t: "text", name: node.name, style, text: String(node.characters || ""), children: [] }
	}

	// ---- container (frame / component / instance / rectangle) ----
	const style: Record<string, string> = {}
	const mode = node.layoutMode
	const isFlex = mode === "HORIZONTAL" || mode === "VERTICAL"

	if (isFlex) {
		style.display = "flex"
		style.flexDirection = mode === "VERTICAL" ? "column" : "row"
		if (node.itemSpacing) style.gap = px(node.itemSpacing)
		style.justifyContent = ALIGN[node.primaryAxisAlignItems] || "flex-start"
		style.alignItems = ALIGN[node.counterAxisAlignItems] === "space-between" ? "center" : ALIGN[node.counterAxisAlignItems] || "flex-start"
		const pt = node.paddingTop || 0, pr = node.paddingRight || 0, pb = node.paddingBottom || 0, pl = node.paddingLeft || 0
		if (pt || pr || pb || pl) style.padding = `${px(pt)} ${px(pr)} ${px(pb)} ${px(pl)}`
		// FIXED vs hug per axis (pinWidth relaxes one axis back to AUTO after resize)
		const fixedW = (mode === "HORIZONTAL" ? node.primaryAxisSizingMode : node.counterAxisSizingMode) === "FIXED"
		const fixedH = (mode === "HORIZONTAL" ? node.counterAxisSizingMode : node.primaryAxisSizingMode) === "FIXED"
		if (fixedW && typeof node.width === "number" && node.width > 0) style.width = px(node.width)
		if (fixedH && typeof node.height === "number" && node.height > 0) style.height = px(node.height)
		if (fixedW || fixedH) style.flexShrink = "0"
	} else {
		// manual-position container (layoutMode NONE — e.g. a variant set): absolute children at x/y
		style.position = "relative"
		if (typeof node.width === "number" && node.width > 0) style.width = px(node.width)
		if (typeof node.height === "number" && node.height > 0) style.height = px(node.height)
		style.flexShrink = "0"
	}

	if (typeof node.minHeight === "number" && node.minHeight > 0) style.minHeight = px(node.minHeight)
	if (node.cornerRadius) style.borderRadius = px(node.cornerRadius)
	if (node.clipsContent) style.overflow = "hidden"

	const bg = paintCss(node.fills)
	if (bg) style.background = bg

	// strokes: strokeAlign INSIDE has no layout impact in Figma → inset box-shadow, not border.
	const shadows: string[] = []
	const strokeColor = paintCss(node.strokes)
	if (strokeColor) {
		const w = typeof node.strokeWeight === "number" ? node.strokeWeight : 1
		if (Array.isArray(node.dashPattern) && node.dashPattern.length) {
			style.border = `${px(w)} dashed ${strokeColor}`
			style.boxSizing = "border-box"
		} else shadows.push(`inset 0 0 0 ${px(w)} ${strokeColor}`)
	}
	const es = node.effectStyleId && (figma._created.effectStyles || []).find((s: any) => s.id === node.effectStyleId)
	for (const e of (es && es.effects) || []) shadows.push(shadowCss(e))
	if (shadows.length) style.boxShadow = shadows.join(", ")

	applyFlexChildSizing(node, parentMode, style)

	const children: ViewNode[] = []
	for (const ch of node.children || []) {
		const v = nodeToView(ch, figma, isFlex ? mode : null)
		if (!v) continue
		if (!isFlex) {
			v.style.position = "absolute"
			v.style.left = px(ch.x || 0)
			v.style.top = px(ch.y || 0)
		}
		children.push(v)
	}
	return { t: "box", name: node.name, style, children }
}

// FILL / grow overrides — how a child occupies its flex parent (add() in render/layout.ts).
function applyFlexChildSizing(node: any, parentMode: string | null, style: Record<string, string>): void {
	const grow = node.layoutGrow === 1 || node.layoutGrow === "1"
	if (node.layoutSizingHorizontal === "FILL" || (grow && parentMode === "HORIZONTAL")) {
		if (parentMode === "HORIZONTAL") {
			style.flex = "1 1 0"
			style.minWidth = "0"
			delete style.flexShrink
			delete style.width
		} else {
			style.alignSelf = "stretch"
			delete style.width
		}
	}
	if (node.layoutSizingVertical === "FILL" || (grow && parentMode === "VERTICAL")) {
		if (parentMode === "VERTICAL") {
			// flex-basis AUTO (not 0): a page's column parent is usually HUG-height (no definite
			// height to distribute), and "1 1 0" collapsed the child to 0 there — the whole content
			// area vanished under overflow:hidden while only the first band showed. "1 0 auto" =
			// grow into free space when the parent HAS a definite height, else fall back to content
			// height — exactly Figma's height:"fill" ("at least content, grow if room").
			style.flex = "1 0 auto"
			delete style.flexShrink
			delete style.height
		} else {
			style.alignSelf = "stretch"
			delete style.height
		}
	}
}

// ─── Token summary (the Tokens layer of the preview) ─────────────────────────────────────────
// Built from what the tokens pass ACTUALLY registered (REG / TYPO / created styles) — engine
// output, not a re-read of the input document.

export type TokenSummary = {
	fonts: { sans: string; mono: string }
	colors: Array<{ name: string; hex: string }>
	numbers: Array<{ name: string; value: number }>
	typography: Array<{ name: string; family: string; weight: number; size: number; line: number }>
	effects: Array<{ name: string; css: string }>
	gradients: Array<{ name: string; css: string }>
}

export function tokenSummaryView(figma: any, REG: any, TYPO: Map<string, any>): TokenSummary {
	const colors: TokenSummary["colors"] = []
	for (const [name, e] of REG.colors) colors.push({ name, hex: e.hex })
	const numbers: TokenSummary["numbers"] = []
	for (const [name, e] of REG.numbers) numbers.push({ name, value: e.value })
	const typography: TokenSummary["typography"] = []
	for (const [name, t] of TYPO) typography.push({ name, family: (CFG as any)[t.family] || CFG.sans, weight: t.weight, size: t.size, line: t.line })
	const effects: TokenSummary["effects"] = []
	for (const [name, id] of REG.effectStyles) {
		const st = (figma._created.effectStyles || []).find((s: any) => s.id === id)
		effects.push({ name, css: ((st && st.effects) || []).map(shadowCss).join(", ") })
	}
	const gradients: TokenSummary["gradients"] = []
	for (const [name, entry] of REG.paintStyles) gradients.push({ name, css: paintCss([entry.paint]) || "" })
	return { fonts: { sans: CFG.sans, mono: CFG.mono }, colors, numbers, typography, effects, gradients }
}
