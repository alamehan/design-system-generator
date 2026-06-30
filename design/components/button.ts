// COMPONENT · Button (Actions) — matches the E-Systems "Button Full" sheet: 5 types × 3 states = 15
// variants, each with a left + right icon (real Tabler glyph) flanking the label. Showcase counts:
// 15 Variants / 7 Properties / 2 Nested Instances (the two icons).
//
// `v()` is authoring sugar — the exported `variants` is plain SpecNode DATA. Each row lists only the
// paint tokens that change per (type,state). Disabled uses `neutral/muted` (a surface) because the
// source uses a text-role token as a background there, which our bg ≠ foreground invariant forbids.

const white = "neutral/pure-white"
const brand = "brand/brand"
const mute = "system/text-mute"
const muted = ["neutral/muted", "#E5E7EB"] // disabled background
const brandBorder = ["brand/brand", "stroke/thin", "#3B82F6", 1]
const mutedBorder = ["system/border-medium", "stroke/thin", "#DBDEE3", 1]

// type,state + the paints that change; { stroke?, effect? } for the few that need them.
const v = (type: string, state: string, fill: any, ink: string, opts: any = {}) => ({
	props: { type, state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
		...(fill ? { fill } : {}),
		...(opts.stroke ? { stroke: opts.stroke } : {}),
		...(opts.effect ? { effect: opts.effect } : {}),
		children: [
			{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink },
			{ kind: "text", value: "Button", style: "body/md-bold", color: ink },
			{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink },
		],
	},
})

export default {
	name: "Button",
	section: "Actions",
	description: "Primary interactive element for triggering an action, with optional leading and trailing icons.",
	usage: "Filled for the primary action; Outlined or Tonal for secondary; Ghost for tertiary.",
	// `props` drives the Figma variant grid; `properties` + `nested` are showcase metadata only.
	props: { type: ["Filled", "Outlined", "Tonal", "Elevated", "Ghost"], state: ["Default", "Hover", "Disabled"] },
	properties: ["Type", "State", "Label", "Has Icon Left", "Has Icon Right", "Icon Left", "Icon Right"],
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
