// COMPONENT · CustomButton (Actions) — neutral, low-emphasis button (no brand color). Matches the
// "Custom Button" sheet: a leading folder icon + label + trailing chevron, two states. Both icons are
// swappable Icon instances. Showcase: 2 Variants / 6 Properties / 2 Nested Instances.
const v = (state: string, fill: any, ink: string) => ({
	props: { state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6], fill,
		children: [
			{ kind: "instance", component: "Icon", props: { glyph: "folder" }, iconColor: ink },
			{ kind: "text", value: "Button", style: "body/md-bold", color: ink },
			{ kind: "instance", component: "Icon", props: { glyph: "chevron-down" }, iconColor: ink },
		],
	},
})

export default {
	name: "CustomButton",
	section: "Actions",
	description: "A neutral, low-emphasis button with no brand color; turns muted gray on hover.",
	usage: "Breadcrumb segments and subtle, secondary navigation.",
	props: { state: ["Default", "Hover"] },
	properties: ["State", "Label", "Has Icon Left", "Has Icon Right", "Icon Left", "Icon Right"],
	variants: [
		v("Default", ["system/surface-strong", "#F3F4F6"], "system/text-body"),
		v("Hover", ["neutral/muted", "#E5E7EB"], "system/text-head"),
	],
}
