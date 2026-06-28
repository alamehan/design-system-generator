// COMPONENT · IconButton (Actions) — single variant (props: {} → one plain Component).
// The `icon` node is a placeholder square sized to `size`; real glyphs are a later phase.
export default {
	name: "IconButton",
	section: "Actions",
	props: {},
	variants: [
		{
			props: {},
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/sm", "space/sm"], radius: ["radius/md", 6],
				fill: ["color/brand-surface-soft", "#DBEAFE"],
				children: [{ kind: "icon", size: 16, color: "color/brand-strong" }],
			},
		},
	],
}
