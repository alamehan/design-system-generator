// COMPONENT · Chip (Data display) — matches the "Chips" sheet: 3 styles (Neutral / Colored /
// Gradient) × 5 types (MD-1 / MD-2 / SM-1 / SM-2 / CC) = 15 variants. Full-radius pill. EVERY chip
// carries a LEFT bolt Icon instance + a "Value" label + a RIGHT element that varies by type:
//   MD-1 → info-circle · MD-2 → x · SM-1 → circle-check · SM-2 → chevron-right · CC → square logo badge + "CC".
// Left bolt + right glyph are both Icon INSTANCES → 2 Nested Instances.
// Gradient style uses the REAL `Gradients/Grad Amber` paint style (white ink + Base shadow).
// Showcase: 15 Variants / 6 Properties / 2 Nested Instances.

type ChipStyle = {
	fill?: [string, string]
	gradient?: string
	stroke?: [string, string, string, number]
	text: string
	icon: string
	effect?: string
}

const STYLES: Record<string, ChipStyle> = {
	Neutral: {
		fill: ["system/surface-strong", "#F3F4F6"],
		stroke: ["system/border-strong", "stroke/thin", "#D1D5DB", 1],
		text: "system/text-head",
		icon: "system/text-body",
	},
	Colored: {
		fill: ["brand/brand-surface-soft", "#DBEAFE"],
		stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
		text: "brand/brand-strong",
		icon: "brand/brand",
	},
	Gradient: {
		gradient: "Grad Amber",
		text: "neutral/pure-white",
		icon: "neutral/pure-white",
		effect: "shadow/base",
	},
}

type ChipSize = { pad: [string, string]; gap: [string, number]; font: string; right: string; radius: [string, number] }

// MD-2 & SM-2 use radius/md (NOT a full pill); MD-1 & SM-1 stay full-radius pills. (Type "CC" removed.)
const SIZES: Record<string, ChipSize> = {
	"MD-1": { pad: ["space/xxs", "space/lg"], gap: ["space/xxs", 4], font: "body/md-bold", right: "info-circle", radius: ["radius/full", 9999] },
	"MD-2": { pad: ["space/xxs", "space/lg"], gap: ["space/xxs", 4], font: "body/md-bold", right: "x", radius: ["radius/md", 6] },
	"SM-1": { pad: ["space/3xs", "space/sm"], gap: ["space/xxs", 4], font: "label/sm-bold", right: "circle-check", radius: ["radius/full", 9999] },
	"SM-2": { pad: ["space/3xs", "space/sm"], gap: ["space/xxs", 4], font: "label/sm-bold", right: "chevron-right", radius: ["radius/md", 6] },
}

const STYLE_NAMES = ["Neutral", "Colored", "Gradient"]
const TYPE_NAMES = ["MD-1", "MD-2", "SM-1", "SM-2"]

const inst = (glyph: string, ink: string) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink })

const chip = (styleName: string, typeName: string) => {
	const s = STYLES[styleName]
	const z = SIZES[typeName]
	const children: any[] = [inst("bolt", s.icon), { kind: "text", value: "Value", style: z.font, color: s.text }, inst(z.right, s.icon)]
	const node: any = {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: z.pad, gap: z.gap, radius: z.radius, children,
	}
	if (s.gradient) node.gradient = s.gradient
	else if (s.fill) node.fill = s.fill
	if (s.stroke) node.stroke = s.stroke
	if (s.effect) node.effect = s.effect
	return { props: { style: styleName, type: typeName }, node }
}

export default {
	name: "Chip",
	section: "Data display",
	description: "Compact pill for tags, filters & selections — 3 styles × 5 types, bolt + value + trailing glyph.",
	usage: "Neutral for static tags, Colored for active filters, Gradient for decorative chips only.",
	props: { style: STYLE_NAMES, type: TYPE_NAMES },
	properties: ["Style", "Type", "Label", "LeftIcon", "RightIcon"],
	nested: 2,
	variants: STYLE_NAMES.flatMap((st) => TYPE_NAMES.map((tp) => chip(st, tp))),
}
