// COMPONENT · Switch (Forms) — Off / On. A pill track (fixed width 36) holding a 16×16 knob;
// the knob sits MIN (left) when Off, MAX (right) when On — pure auto-layout alignment, no x/y.
export default {
	name: "Switch",
	section: "Forms",
	props: { type: ["Off", "On"] },
	variants: [
		{
			props: { type: "Off" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
				children: [
					{
						kind: "frame", dir: "row", width: 36, align: ["MIN", "CENTER"], pad: ["space/3xs", "space/3xs"], radius: ["radius/full", 9999], fill: ["system/surface-strong", "#E5E7EB"],
						children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: ["neutral/pure-white", "#FFFFFF"] }],
					},
					{ kind: "text", value: "Off", style: "body/md", color: "system/text-body" },
				],
			},
		},
		{
			props: { type: "On" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
				children: [
					{
						kind: "frame", dir: "row", width: 36, align: ["MAX", "CENTER"], pad: ["space/3xs", "space/3xs"], radius: ["radius/full", 9999], fill: ["brand/brand", "#3B82F6"],
						children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: ["neutral/pure-white", "#FFFFFF"] }],
					},
					{ kind: "text", value: "On", style: "body/md", color: "system/text-head" },
				],
			},
		},
	],
}
