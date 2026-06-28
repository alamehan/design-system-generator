// COMPONENT · Alert (Feedback) — Info / Success / Error. Fixed 320 wide: an icon + a col of
// title and a wrapping body. The body text sets width:"fill" so it WRAPS instead of overflowing
// (the inner col is width:"fill" too, so it takes the remaining row width). See docs/03-specnode.
export default {
	name: "Alert",
	section: "Feedback",
	props: { type: ["Info", "Success", "Error"] },
	variants: [
		{
			props: { type: "Info" },
			node: {
				kind: "frame", dir: "row", width: 320, align: ["MIN", "MIN"],
				pad: ["space/lg", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["color/info-surface-soft", "#E0F2FE"], stroke: ["color/info", "stroke/thin", "#0EA5E9", 1],
				children: [
					{ kind: "icon", size: 16, color: "color/info-strong" },
					{
						kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children: [
							{ kind: "text", value: "Heads up", style: "body/md-bold", color: "color/info-strong" },
							{ kind: "text", value: "A longer description that should wrap neatly within the alert width.", style: "body/sm", color: "color/text-body", width: "fill" },
						],
					},
				],
			},
		},
		{
			props: { type: "Success" },
			node: {
				kind: "frame", dir: "row", width: 320, align: ["MIN", "MIN"],
				pad: ["space/lg", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["color/success-surface-soft", "#DCFCE7"], stroke: ["color/success", "stroke/thin", "#22C55E", 1],
				children: [
					{ kind: "icon", size: 16, color: "color/success-strong" },
					{
						kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children: [
							{ kind: "text", value: "All done", style: "body/md-bold", color: "color/success-strong" },
							{ kind: "text", value: "Your changes were saved and are now live for everyone.", style: "body/sm", color: "color/text-body", width: "fill" },
						],
					},
				],
			},
		},
		{
			props: { type: "Error" },
			node: {
				kind: "frame", dir: "row", width: 320, align: ["MIN", "MIN"],
				pad: ["space/lg", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["color/error-surface-soft", "#FEE2E2"], stroke: ["color/error", "stroke/thin", "#EF4444", 1],
				children: [
					{ kind: "icon", size: 16, color: "color/error-strong" },
					{
						kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children: [
							{ kind: "text", value: "Something went wrong", style: "body/md-bold", color: "color/error-strong" },
							{ kind: "text", value: "We could not complete the request. Please try again in a moment.", style: "body/sm", color: "color/text-body", width: "fill" },
						],
					},
				],
			},
		},
	],
}
