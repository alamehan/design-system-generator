// PAGE · Sample — a composed "Settings" screen. Pages are SpecNode trees like components,
// but they COMPOSE built components via `instance` nodes (component + optional props + override).
//
//   instance.component · must match a component `name` (see design/components).
//   instance.props     · picks the variant (props-matched against that component's variants).
//   instance.overrides · { text } replaces the instance's first text node.
//
// This page is rendered onto its own tagged Figma page "DSG · Sample".
export default {
	name: "Sample",
	node: {
		kind: "frame", dir: "col", width: 400, align: ["MIN", "MIN"],
		pad: ["space/xxl", "space/xxl"], gap: ["space/lg", 12],
		fill: ["system/surface-soft", "#F9FAFB"],
		children: [
			{
				kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"], children: [
					{ kind: "text", value: "Settings", style: "title/md", color: "system/text-head" },
					{ kind: "instance", component: "IconButton" },
				],
			},
			{
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8], children: [
					{ kind: "instance", component: "Avatar", overrides: { text: "AB" } },
					{
						kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children: [
							{ kind: "text", value: "Ada Byron", style: "body/md-bold", color: "system/text-head" },
							{ kind: "text", value: "Product Designer", style: "body/sm", color: "system/text-mute" },
						],
					},
				],
			},
			{
				kind: "frame", dir: "row", width: "hug", gap: ["space/xs", 6], children: [
					{ kind: "instance", component: "Chip", props: { type: "Brand" }, overrides: { text: "Pro" } },
					{ kind: "instance", component: "Chip", props: { type: "Success" }, overrides: { text: "Verified" } },
				],
			},
			{ kind: "instance", component: "Card", overrides: { text: "Account details" } },
			{ kind: "instance", component: "Input", props: { type: "Default" }, overrides: { text: "Display name" } },
			{ kind: "instance", component: "Input", props: { type: "Error" }, overrides: { text: "Email" } },
			{ kind: "instance", component: "Checkbox", props: { type: "On" }, overrides: { text: "Email me product updates" } },
			{ kind: "instance", component: "Switch", props: { type: "On" }, overrides: { text: "Two-factor authentication" } },
			{ kind: "instance", component: "Alert", props: { type: "Info" }, overrides: { text: "Your storage is almost full." } },
			{
				kind: "frame", dir: "row", width: "hug", gap: ["space/sm", 8], children: [
					{ kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Save changes" } },
					{ kind: "instance", component: "Button", props: { type: "Outlined" }, overrides: { text: "Cancel" } },
				],
			},
			{ kind: "instance", component: "Toast", props: { type: "Success" }, overrides: { text: "Settings saved" } },
		],
	},
}
