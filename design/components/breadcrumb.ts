// COMPONENT · Breadcrumb (Navigation) — COMPOSITE: a horizontal trail of CustomButton segments
// separated by chevron icons. Basic = all neutral segments; Brand = the current (last) segment uses
// a Tonal Button to highlight it. Composes built masters via `instance` (CustomButton, Button must be
// registered earlier in components/index.ts). Separator is an `icon` placeholder.
const sep = { kind: "instance", component: "Icon", props: { glyph: "chevron-right" }, iconColor: "system/text-mute" }
const seg = (text: string) => ({ kind: "instance", component: "CustomButton", props: { state: "Default" }, overrides: { text } })
const row = (children: any[]) => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2], children })

export default {
	name: "Breadcrumb",
	section: "Navigation",
	props: { type: ["Basic", "Brand"] },
	variants: [
		{
			props: { type: "Basic" },
			node: row([seg("Home"), sep, seg("Library"), sep, seg("Current")]),
		},
		{
			props: { type: "Brand" },
			node: row([
				seg("Home"), sep, seg("Library"), sep,
				{ kind: "instance", component: "Button", props: { type: "Tonal", state: "Default" }, overrides: { text: "Current" } },
			]),
		},
	],
}
