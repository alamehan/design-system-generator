// COMPONENT · IconButton (Actions) — square button, icon only. Same type/state system as Button.
// The `icon` node is a placeholder square sized to `size`; real glyphs are a later phase.
// Variants follow the reference's defined (type,state) overrides. Disabled adapts to `neutral/muted`
// (background ≠ foreground invariant), and the icon turns muted instead of white for contrast.

const white = "neutral/pure-white"
const brand = "brand/brand"
const mute = "system/text-mute"
const muted = ["neutral/muted", "#E5E7EB"]
const brandBorder = ["brand/brand", "stroke/thin", "#3B82F6", 1]

const v = (type: string, state: string, fill: any, icon: string, opts: any = {}) => ({
	props: { type, state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/sm", "space/sm"], radius: ["radius/md", 6],
		...(fill ? { fill } : {}),
		...(opts.stroke ? { stroke: opts.stroke } : {}),
		...(opts.effect ? { effect: opts.effect } : {}),
		children: [{ kind: "instance", component: "Icon", props: { glyph: "edit" }, iconColor: icon }],
	},
})

export default {
	name: "IconButton",
	section: "Actions",
	props: { type: ["Filled", "Outlined", "Tonal", "Elevated", "Ghost"], state: ["Default", "Hover", "Disabled"] },
	variants: [
		v("Filled", "Default", ["brand/brand", "#3B82F6"], white),
		v("Filled", "Hover", ["component/button-hover", "#2563EB"], white),
		v("Filled", "Disabled", muted, mute),
		v("Outlined", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { stroke: brandBorder }),
		v("Outlined", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand, { stroke: brandBorder }),
		v("Tonal", "Default", ["component/button-tonal", "#EFF6FF"], brand),
		v("Tonal", "Hover", ["component/button-tonal-hover", "#DBEAFE"], brand),
		v("Elevated", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { effect: "shadow/base" }),
		v("Ghost", "Default", null, brand),
		v("Ghost", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand),
	],
}
