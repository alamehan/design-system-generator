// COMPONENT · SplitButton (Actions) — COMPOSITE: a primary Button + a dropdown-trigger IconButton,
// 2px apart. Built by COMPOSING already-built masters via `instance` nodes (the same mechanism pages
// use). This proves a component body can nest instances of other components — provided the atoms are
// registered EARLIER in components/index.ts (Button, IconButton come before SplitButton).
//
// Variants follow the reference's defined (type,state): Filled has all three states; Outlined/Tonal
// ship Default only. Each instance resolves to the matching Button/IconButton variant.
const v = (type: string, state: string) => ({
	props: { type, state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
		children: [
			{ kind: "instance", component: "Button", props: { type, state }, overrides: { text: "Action" } },
			{ kind: "instance", component: "IconButton", props: { type, state } },
		],
	},
})
export default {
	name: "SplitButton",
	section: "Actions",
	props: { type: ["Filled", "Outlined", "Tonal"], state: ["Default", "Hover", "Disabled"] },
	variants: [
		v("Filled", "Default"),
		v("Filled", "Hover"),
		v("Filled", "Disabled"),
		v("Outlined", "Default"),
		v("Tonal", "Default"),
	],
}
