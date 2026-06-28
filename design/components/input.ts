// COMPONENT · Input (Forms) — Default / Error. A col frame: label + a fixed-width (240) field
// frame, and (Error only) a helper line. Fixed `width:240` keeps the field from hugging text.
export default {
	name: "Input",
	section: "Forms",
	props: { type: ["Default", "Error"] },
	variants: [
		{
			props: { type: "Default" },
			node: {
				kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/xs", 6],
				children: [
					{ kind: "text", value: "Label", style: "body/sm", color: "color/text-mute" },
					{
						kind: "frame", dir: "row", width: 240, align: ["MIN", "CENTER"],
						pad: ["space/sm", "space/md"], radius: ["radius/md", 6],
						fill: ["color/pure-white", "#FFFFFF"], stroke: ["color/border-strong", "stroke/thin", "#D1D5DB", 1],
						children: [{ kind: "text", value: "Placeholder", style: "body/md", color: "color/text-mute" }],
					},
				],
			},
		},
		{
			props: { type: "Error" },
			node: {
				kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/xs", 6],
				children: [
					{ kind: "text", value: "Label", style: "body/sm", color: "color/text-mute" },
					{
						kind: "frame", dir: "row", width: 240, align: ["MIN", "CENTER"],
						pad: ["space/sm", "space/md"], radius: ["radius/md", 6],
						fill: ["color/pure-white", "#FFFFFF"], stroke: ["color/error", "stroke/thin", "#EF4444", 1],
						children: [{ kind: "text", value: "Placeholder", style: "body/md", color: "color/text-body" }],
					},
					{ kind: "text", value: "This field is required", style: "body/sm", color: "color/error-strong" },
				],
			},
		},
	],
}
