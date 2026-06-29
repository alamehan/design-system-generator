// ┌── TEMPLATE · composite component (composes OTHER components via instances) ──────────────────┐
// │ A component body may place `instance` nodes of components built EARLIER (so they exist in       │
// │ MASTERS). Register this AFTER its dependencies in design/components/index.ts. The showcase's     │
// │ "N Nested Instances" count = the number of instance nodes in one variant (here: 2 per variant).  │
// │ `assert-composites` proves every nested instance resolves (no silent "missing:" frame).         │
// └───────────────────────────────────────────────────────────────────────────────────────────┘
const v = (type: string) => ({
	props: { type },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
		children: [
			// instance.props picks the variant; instance.overrides.text replaces its first text node.
			{ kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, overrides: { text: "Primary" } },
			{ kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Secondary" } },
		],
	},
})

export default {
	name: "TemplateComposite",
	section: "Actions",
	description: "Two buttons grouped as a single action pair.",
	usage: "Confirm / cancel rows and form footers.",
	props: { type: ["Basic", "Brand"] },
	properties: ["Type"],
	variants: [v("Basic"), v("Brand")],
}
