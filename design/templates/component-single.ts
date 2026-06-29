// ┌── TEMPLATE · single-variant component (no axes) — e.g. Card, Avatar ────────────────────────┐
// │ COPY to design/components/<name>.ts, register in index.ts, `npm run check`. props = {} → the   │
// │ engine builds ONE plain Component (not a set). Long body text MUST set width:"fill" to wrap.    │
// └───────────────────────────────────────────────────────────────────────────────────────────┘
export default {
	name: "TemplateCard",
	section: "Containers",
	description: "A surface that groups related content and actions.",
	usage: "Dashboards, lists and detail summaries.",
	props: {}, // no variant axes
	variants: [
		{
			props: {},
			node: {
				kind: "frame", dir: "col", width: 280, align: ["MIN", "MIN"],
				pad: ["space/xxl", "space/xxl"], gap: ["space/sm", 8], radius: ["radius/lg", 8],
				fill: ["neutral/pure-white", "#FFFFFF"],
				stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
				effect: "shadow/md",
				children: [
					{ kind: "text", value: "Card title", style: "title/md-bold", color: "system/text-head" },
					// width:"fill" → this text wraps instead of overflowing the fixed-width card.
					{ kind: "text", value: "Supporting text that wraps within the card.", style: "body/md", color: "system/text-body", width: "fill" },
					{ kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" },
					{ kind: "instance", component: "Icon", props: { glyph: "info-circle" }, iconColor: "system/text-mute" },
				],
			},
		},
	],
}
