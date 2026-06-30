// COMPONENT · Toast (Feedback) — matches the "Toast" sheet: 3 styles (Filled / Outlined / Others) ×
// 5 types (Success / Warning / Error / Info / Wait) = 15 variants. Each toast = a status icon BADGE
// (a colored frame holding ONE Icon instance) + a title/subtitle column + a trailing Action button
// (raw frame+text) + a dismiss x. Badge + dismiss glyphs are Icon INSTANCES → 2 Nested Instances.
// NOTE: the reference sheet pill reads 17; only 15 cells are legible in the screenshot, so we build
// the 15 visible Style×Type combos and flag the 2 unreadable extras for confirmation.
// Showcase: 15 Variants / 9 Properties / 2 Nested Instances.

const head = "system/text-head"
const body = "system/text-body"

type TypeDef = { glyph: string; color: [string, string]; soft: [string, string]; title: string; desc: string }
const TYPES: Record<string, TypeDef> = {
	Success: { glyph: "check", color: ["semantic/success", "#22C55E"], soft: ["semantic/success-surface-soft", "#DCFCE7"], title: "Saved successfully", desc: "Your changes have been saved." },
	Warning: { glyph: "alert-triangle", color: ["semantic/warning", "#F59E0B"], soft: ["semantic/warning-surface-soft", "#FEF3C7"], title: "Heads up", desc: "Please review before continuing." },
	Error: { glyph: "x", color: ["semantic/error", "#EF4444"], soft: ["semantic/error-surface-soft", "#FEE2E2"], title: "Something went wrong", desc: "We couldn't complete the request." },
	Info: { glyph: "info-circle", color: ["semantic/info", "#0EA5E9"], soft: ["semantic/info-surface-soft", "#E0F2FE"], title: "Did you know?", desc: "Here is some helpful information." },
	Wait: { glyph: "loader-2", color: ["semantic/sem-indigo", "#6366F1"], soft: ["semantic/sem-indigo-surface-soft", "#E0E7FF"], title: "Working on it", desc: "This may take a few moments." },
}

const STYLE_NAMES = ["Filled", "Outlined", "Others"]
const TYPE_NAMES = ["Success", "Warning", "Error", "Info", "Wait"]

const inst = (glyph: string, ink: string, size?: number) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, ...(size ? { iconSize: size } : {}) })

const badge = (fill: [string, string], stroke: [string, string, string, number] | null, iconInk: string, glyph: string) => {
	const n: any = { kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], pad: ["space/xs", "space/xs"], radius: ["radius/full", 9999], fill, children: [inst(glyph, iconInk)] }
	if (stroke) n.stroke = stroke
	return n
}

const actionBtn = (ink: string, stroke: [string, string, string, number]) => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], pad: ["space/3xs", "space/sm"], radius: ["radius/md", 6], stroke,
	children: [{ kind: "text", value: "Action", style: "body/sm-bold", color: ink }],
})

const countPill = () => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], pad: ["space/3xs", "space/xs"], radius: ["radius/full", 9999], fill: ["brand/brand", "#3B82F6"],
	children: [{ kind: "text", value: "99", style: "label/sm-bold", color: "neutral/pure-white" }],
})

const dismiss = () => inst("x", "system/text-mute", 16)

const toast = (styleName: string, typeName: string) => {
	const t = TYPES[typeName]
	const isOthers = styleName === "Others"
	let cardFill: [string, string]
	let cardStroke: [string, string, string, number] | null
	let effect: string | null = null
	let bdg: any
	if (styleName === "Filled") {
		cardFill = t.soft
		cardStroke = [t.color[0], "stroke/thin", t.color[1], 1]
		bdg = badge(t.color, null, "neutral/pure-white", t.glyph)
	} else if (styleName === "Outlined") {
		cardFill = ["neutral/pure-white", "#FFFFFF"]
		cardStroke = [t.color[0], "stroke/thin", t.color[1], 1]
		effect = "shadow/smooth"
		bdg = badge(t.color, null, "neutral/pure-white", t.glyph)
	} else {
		// "Others" (reference): card bg surface-strong with NO border; the icon BADGE is brand-surface-soft
		// with a WHITE ring + Base shadow (a raised chip), brand-inked glyph.
		cardFill = ["system/surface-strong", "#F3F4F6"]
		cardStroke = null
		bdg = badge(["brand/brand-surface-soft", "#DBEAFE"], ["neutral/pure-white", "stroke/regular", "#FFFFFF", 2], "brand/brand", t.glyph)
		bdg.effect = "shadow/base"
	}
	const title = isOthers ? "Content Title" : t.title
	const subtitle = isOthers ? "Supporting line of text." : t.desc
	const trailing = isOthers ? countPill() : actionBtn(t.color[0], [t.color[0], "stroke/thin", t.color[1], 1])
	const node: any = {
		kind: "frame", dir: "row", width: 380, align: ["MIN", "CENTER"], pad: ["space/sm", "space/lg"], gap: ["space/sm", 12], radius: ["radius/lg", 8], fill: cardFill,
		children: [
			bdg,
			{
				kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children: [
					{ kind: "text", value: title, style: "body/md-bold", color: head },
					{ kind: "text", value: subtitle, style: "body/sm", color: body, width: "fill" },
				],
			},
			trailing,
			dismiss(),
		],
	}
	if (cardStroke) node.stroke = cardStroke
	if (effect) node.effect = effect
	return { props: { style: styleName, type: typeName }, node }
}

export default {
	name: "Toast",
	section: "Feedback",
	description: "Transient notification — status badge, title/subtitle, action & dismiss; 3 styles × 5 types.",
	usage: "Use a toast manager; auto-dismiss success/info after 4s, keep errors persistent.",
	props: { style: STYLE_NAMES, type: TYPE_NAMES },
	properties: ["Style", "Type", "Title", "Subtitle", "Icon", "Action", "HasAction", "Dismiss", "Count"],
	nested: 2,
	variants: STYLE_NAMES.flatMap((st) => TYPE_NAMES.map((tp) => toast(st, tp))),
}
