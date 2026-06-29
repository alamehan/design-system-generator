// ┌── TEMPLATE · page (composes built components into a screen) ─────────────────────────────────┐
// │ COPY to design/pages/<name>.ts, register in design/pages/index.ts. A page is a SpecNode tree    │
// │ whose leaves are `instance` nodes. It renders onto its OWN Figma page "DSG · <name>".            │
// │   instance.component → must match a component `name`.                                            │
// │   instance.props     → picks the variant (props-matched against that component's variants).      │
// │   instance.overrides → { text } replaces the instance's first text node.                         │
// └───────────────────────────────────────────────────────────────────────────────────────────┘
export default {
	name: "TemplatePage",
	node: {
		kind: "frame", dir: "col", width: 400, align: ["MIN", "MIN"],
		pad: ["space/xxl", "space/xxl"], gap: ["space/lg", 12],
		fill: ["system/surface-soft", "#F9FAFB"],
		children: [
			{ kind: "text", value: "Screen title", style: "title/md-bold", color: "system/text-head" },
			{
				kind: "frame", dir: "row", width: "hug", gap: ["space/sm", 8],
				children: [
					{ kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, overrides: { text: "Save" } },
					{ kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Cancel" } },
				],
			},
		],
	},
}
