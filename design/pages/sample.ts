// PAGE · Sample — a composed "Settings" screen. Pages are SpecNode trees like components,
// but they COMPOSE built components via `instance` nodes (component + optional props + override).
//
//   instance.component · must match a component `name` (see design/components).
//   instance.props     · picks the variant (props-matched against that component's variants).
//   instance.overrides · { text } replaces the instance's first text node.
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
				kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children: [
					{ kind: "text", value: "Ada Byron", style: "body/md-bold", color: "system/text-head" },
					{ kind: "text", value: "Product Designer", style: "body/sm", color: "system/text-mute" },
				],
			},
			{
				kind: "frame", dir: "row", width: "hug", gap: ["space/xs", 6], children: [
					{ kind: "instance", component: "Chip", props: { style: "Colored", type: "MD-1" }, overrides: { text: "Pro" } },
					{ kind: "instance", component: "Chip", props: { style: "Gradient", type: "MD-1" }, overrides: { text: "Verified" } },
				],
			},
			{ kind: "instance", component: "FormInputUsed", props: { type: "Basic", state: "Inactive" }, overrides: { text: "Display name" } },
			{ kind: "instance", component: "FormControlMaster", props: { type: "CheckboxSelected", state: "Enabled" }, overrides: { text: "Email me product updates" } },
			{ kind: "instance", component: "FormControlMaster", props: { type: "SwitchSelected", state: "Enabled" }, overrides: { text: "Two-factor authentication" } },
			{
				kind: "frame", dir: "row", width: "hug", gap: ["space/sm", 8], children: [
					{ kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Save changes" } },
					{ kind: "instance", component: "Button", props: { type: "Outlined" }, overrides: { text: "Cancel" } },
				],
			},
			{ kind: "instance", component: "Toast", props: { style: "Filled", type: "Success" }, overrides: { text: "Settings saved" } },
		],
	},
}
