// COMPONENT · Card (Containers) — single variant. A fixed 280-wide surface with a shadow,
// holding a title, a wrapping body, a full-width divider, and a footer. The divider and body
// both set width:"fill" so they span / wrap to the card width.
export default {
	name: "Card",
	section: "Containers",
	props: {},
	variants: [
		{
			props: {},
			node: {
				kind: "frame", dir: "col", width: 280, align: ["MIN", "MIN"],
				pad: ["space/xxl", "space/xxl"], gap: ["space/sm", 8], radius: ["radius/lg", 8],
				fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1], effect: "shadow/md",
				children: [
					{ kind: "text", value: "Card title", style: "title/md-bold", color: "system/text-head" },
					{ kind: "text", value: "Supporting text that describes the card in a sentence or two.", style: "body/md", color: "system/text-body", width: "fill" },
					{ kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" },
					{ kind: "text", value: "Footer meta", style: "body/sm", color: "system/text-mute" },
				],
			},
		},
	],
}
