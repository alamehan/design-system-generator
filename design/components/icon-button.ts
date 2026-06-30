// COMPONENT · IconButton (Actions) — matches the "Button Icon" sheet: 5 types × 3 states = 15
// variants, each a square button holding ONE Icon instance (swappable glyph). Same color system as
// Button. Showcase: 15 Variants / 3 Properties / 1 Nested Instance.
const white = "neutral/pure-white"
const brand = "brand/brand"
const mute = "system/text-mute"
const muted = ["neutral/muted", "#E5E7EB"]
const brandBorder = ["brand/brand", "stroke/thin", "#3B82F6", 1]
const mutedBorder = ["system/border-medium", "stroke/thin", "#DBDEE3", 1]

const v = (type: string, state: string, fill: any, ink: string, opts: any = {}) => ({
	props: { type, state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/sm", "space/sm"], radius: ["radius/md", 6],
		...(fill ? { fill } : {}),
		...(opts.stroke ? { stroke: opts.stroke } : {}),
		...(opts.effect ? { effect: opts.effect } : {}),
		children: [{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink }],
	},
})

export default {
	name: "IconButton",
	section: "Actions",
	description: "A square button containing only an icon — same styles and states as Button.",
	usage: "Compact actions in toolbars, cards and table rows. Always pair with a tooltip or aria-label.",
	props: { type: ["Filled", "Outlined", "Tonal", "Elevated", "Ghost"], state: ["Default", "Hover", "Disabled"] },
	properties: ["Type", "State", "Icon"],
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
		v("Elevated", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { effect: "shadow/base" }),
		v("Elevated", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand, { effect: "shadow/md" }),
		v("Elevated", "Disabled", muted, mute),
		v("Ghost", "Default", null, brand),
		v("Ghost", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand),
		v("Ghost", "Disabled", null, mute),
	],
}
