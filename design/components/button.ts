// COMPONENT · Button (Actions) — 5 visual types × 3 states (Default / Hover / Disabled).
// Faithful to the E-Systems spec (reference → button "overrides"). Every variant is the SAME
// button shell; only the paint tokens (background / text / border / shadow) change per (type,state).
//
// `v()` is authoring sugar — the exported `variants` is plain SpecNode DATA (the engine never sees
// the function). Each row below reads as a small table of the tokens that variant binds.
// Note: Disabled uses `neutral/muted` (a neutral surface) — the source uses a text-role token as a
// background there, which our "background ≠ foreground" invariant forbids, so we adapt to muted.

const white = "neutral/pure-white"
const brand = "brand/brand"
const mute = "system/text-mute"
const muted = ["neutral/muted", "#E5E7EB"] // disabled background

// type,state + the paints that change; { stroke?, effect? } for the few that need them.
const v = (type: string, state: string, fill: any, text: string, opts: any = {}) => ({
	props: { type, state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
		...(fill ? { fill } : {}),
		...(opts.stroke ? { stroke: opts.stroke } : {}),
		...(opts.effect ? { effect: opts.effect } : {}),
		children: [{ kind: "text", value: "Button", style: "body/md-bold", color: text }],
	},
})

const brandBorder = ["brand/brand", "stroke/thin", "#3B82F6", 1]
const mutedBorder = ["system/border-medium", "stroke/thin", "#DBDEE3", 1]

export default {
	name: "Button",
	section: "Actions",
	props: { type: ["Filled", "Outlined", "Tonal", "Elevated", "Ghost"], state: ["Default", "Hover", "Disabled"] },
	variants: [
		v("Filled", "Default", ["brand/brand", "#3B82F6"], white),
		v("Filled", "Hover", ["component/button-hover", "#2563EB"], white),
		v("Filled", "Disabled", muted, mute),
		v("Outlined", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { stroke: brandBorder }),
		v("Outlined", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand, { stroke: brandBorder }),
		v("Outlined", "Disabled", muted, mute, { stroke: mutedBorder }),
		v("Tonal", "Default", ["component/button-tonal", "#EFF6FF"], brand),
		v("Tonal", "Hover", ["component/button-tonal-hover", "#DBEAFE"], brand),
		v("Tonal", "Disabled", muted, mute),
		v("Elevated", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { effect: "shadow/base" }),
		v("Elevated", "Disabled", muted, mute),
		v("Ghost", "Default", null, brand),
		v("Ghost", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand),
		v("Ghost", "Disabled", null, mute),
	],
}
