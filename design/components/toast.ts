// COMPONENT · Toast (Feedback) — Info / Success / Error. Fixed 320 wide: an icon + a single
// wrapping message line (width:"fill"), with a shadow. Sibling family to Alert but one line.
export default {
	name: "Toast",
	section: "Feedback",
	props: { type: ["Info", "Success", "Error"] },
	variants: [
		{
			props: { type: "Info" },
			node: {
				kind: "frame", dir: "row", width: 320, align: ["MIN", "CENTER"],
				pad: ["space/md", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["semantic/info-surface-soft", "#E0F2FE"], stroke: ["semantic/info", "stroke/thin", "#0EA5E9", 1], effect: "shadow/md",
				children: [
					{ kind: "icon", size: 16, color: "semantic/info-strong" },
					{ kind: "text", value: "Informational message goes here.", style: "body/sm", color: "semantic/info-strong", width: "fill" },
				],
			},
		},
		{
			props: { type: "Success" },
			node: {
				kind: "frame", dir: "row", width: 320, align: ["MIN", "CENTER"],
				pad: ["space/md", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["semantic/success-surface-soft", "#DCFCE7"], stroke: ["semantic/success", "stroke/thin", "#22C55E", 1], effect: "shadow/md",
				children: [
					{ kind: "icon", size: 16, color: "semantic/success-strong" },
					{ kind: "text", value: "Action completed successfully.", style: "body/sm", color: "semantic/success-strong", width: "fill" },
				],
			},
		},
		{
			props: { type: "Error" },
			node: {
				kind: "frame", dir: "row", width: 320, align: ["MIN", "CENTER"],
				pad: ["space/md", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["semantic/error-surface-soft", "#FEE2E2"], stroke: ["semantic/error", "stroke/thin", "#EF4444", 1], effect: "shadow/md",
				children: [
					{ kind: "icon", size: 16, color: "semantic/error-strong" },
					{ kind: "text", value: "Something went wrong.", style: "body/sm", color: "semantic/error-strong", width: "fill" },
				],
			},
		},
	],
}
