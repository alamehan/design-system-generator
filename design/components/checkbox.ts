// COMPONENT · Checkbox (Forms) — Off / On. A row: an 18×18 `box` (the tick area) + a label.
// `box` is a fixed-size atom; Off is white+border, On is filled brand.
export default {
	name: "Checkbox",
	section: "Forms",
	props: { type: ["Off", "On"] },
	variants: [
		{
			props: { type: "Off" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
				children: [
					{ kind: "box", w: 18, h: 18, radius: ["radius/md", 6], fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-strong", "stroke/thin", "#D1D5DB", 1] },
					{ kind: "text", value: "Checkbox", style: "body/md", color: "system/text-body" },
				],
			},
		},
		{
			props: { type: "On" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
				children: [
					{ kind: "box", w: 18, h: 18, radius: ["radius/md", 6], fill: ["brand/brand", "#3B82F6"], stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1] },
					{ kind: "text", value: "Checkbox", style: "body/md", color: "system/text-head" },
				],
			},
		},
	],
}
