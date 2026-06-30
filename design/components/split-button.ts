// COMPONENT · SplitButton (Actions) — matches the "Button Split" sheet: a primary action (icon +
// label) joined to a dropdown trigger (chevron) by a thin divider, as ONE cohesive button. 3 types ×
// 3 states = 9 variants. Glyphs are INSTANCES of the Icon master (swappable, rescaled to 18px), so
// each variant carries 2 Nested Instances (plus + chevron); the divider is a 1px box bound to the ink
// color. Showcase: 9 Variants / 2 Properties / 2 Nested Instances.
const white = "neutral/pure-white"
const brand = "brand/brand"
const mute = "system/text-mute"
const muted = ["neutral/muted", "#E5E7EB"]
const brandBorder = ["brand/brand", "stroke/thin", "#3B82F6", 1]
const mutedBorder = ["system/border-medium", "stroke/thin", "#DBDEE3", 1]

// Glyphs are INSTANCES of the Icon master (swappable, not raw), rescaled to the 18px split-button size.
const inst = (glyph: string, ink: string) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: 18 })

const primary = (ink: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
	pad: ["space/sm", "space/lg"], gap: ["space/sm", 8],
	children: [
		inst("plus", ink),
		{ kind: "text", value: "Button", style: "body/md-bold", color: ink },
	],
})
const dropdown = (ink: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], pad: ["space/sm", "space/sm"],
	children: [inst("chevron-down", ink)],
})

const v = (type: string, state: string, fill: any, ink: string, opts: any = {}) => ({
	props: { type, state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], radius: ["radius/md", 6],
		...(fill ? { fill } : {}),
		...(opts.stroke ? { stroke: opts.stroke } : {}),
		children: [primary(ink), { kind: "box", w: 1, h: 20, fill: [ink, "#FFFFFF"] }, dropdown(ink)],
	},
})

export default {
	name: "SplitButton",
	section: "Actions",
	description: "A primary action joined to a dropdown trigger that reveals related variants.",
	usage: "When one action is clearly primary but offers a few alternatives.",
	props: { type: ["Filled", "Outlined", "Tonal"], state: ["Default", "Hover", "Disabled"] },
	properties: ["Type", "State"],
	variants: [
		v("Filled", "Default", ["brand/brand", "#3B82F6"], white),
		v("Filled", "Hover", ["component/button-hover", "#2563EB"], white),
		v("Filled", "Disabled", muted, mute),
		v("Outlined", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { stroke: brandBorder }),
		v("Outlined", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand, { stroke: brandBorder }),
		v("Outlined", "Disabled", ["neutral/pure-white", "#FFFFFF"], mute, { stroke: mutedBorder }),
		v("Tonal", "Default", ["component/button-tonal", "#EFF6FF"], brand),
		v("Tonal", "Hover", ["component/button-tonal-hover", "#DBEAFE"], brand),
		v("Tonal", "Disabled", muted, mute),
	],
}
