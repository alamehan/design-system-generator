// COMPONENT · Button (Actions) — 3 variants over prop `type`.
// Multiple variants → the engine builds a Figma COMPONENT_SET (variant set).
// Every renderable value carries a [token, literalFallback] pair so a missing token degrades.
export default {
	name: "Button",
	section: "Actions",
	props: { type: ["Filled", "Outlined", "Tonal"] },
	variants: [
		{
			props: { type: "Filled" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["color/brand", "#3B82F6"], effect: "shadow/sm",
				children: [{ kind: "text", value: "Button", style: "body/md-bold", color: "color/pure-white" }],
			},
		},
		{
			props: { type: "Outlined" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["color/pure-white", "#FFFFFF"], stroke: ["color/brand", "stroke/thin", "#3B82F6", 1],
				children: [{ kind: "text", value: "Button", style: "body/md-bold", color: "color/brand" }],
			},
		},
		{
			props: { type: "Tonal" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["color/brand-surface-soft", "#DBEAFE"],
				children: [{ kind: "text", value: "Button", style: "body/md-bold", color: "color/brand-strong" }],
			},
		},
	],
}
