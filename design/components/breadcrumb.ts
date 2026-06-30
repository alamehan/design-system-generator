// COMPONENT · Breadcrumb (Navigation) — matches the "Breadcrumbs" sheet: a trail of [icon + label]
// segments separated by chevron-right icons. The variant property is STATE: Basic (neutral) and Brand
// (brand-colored, current item stronger). Each glyph is an INSTANCE of the Icon master (swappable,
// rescaled to 16px) → 9 Nested Instances/variant (5 segment icons + 4 separators). 5 segments:
// Home + Main Folder + Sub Folder × 3. Showcase: 2 Variants / 1 Properties / 9 Nested Instances.
const inst = (glyph: string, ink: string) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: 16 })
const seg = (glyph: string, text: string, ink: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
	pad: ["space/3xs", "space/xs"], radius: ["radius/md", 6],
	children: [
		inst(glyph, ink),
		{ kind: "text", value: text, style: "body/md-bold", color: ink },
	],
})
const sep = () => inst("chevron-right", "system/text-mute")
const row = (children: any[]) => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children })

export default {
	name: "Breadcrumbs",
	section: "Navigation",
	description: "A horizontal trail of links from the root to the current page.",
	usage: "Show the user's location within a deep navigation hierarchy.",
	props: { state: ["Basic", "Brand"] },
	properties: ["State"],
	variants: [
		{
			props: { state: "Basic" },
			node: row([
				seg("layout-grid", "Home", "system/text-body"), sep(),
				seg("folder", "Main Folder", "system/text-body"), sep(),
				seg("folder", "Sub Folder", "system/text-body"), sep(),
				seg("folder", "Sub Folder", "system/text-body"), sep(),
				seg("folder", "Sub Folder", "system/text-body"),
			]),
		},
		{
			props: { state: "Brand" },
			node: row([
				seg("layout-grid", "Home", "brand/brand"), sep(),
				seg("folder", "Main Folder", "brand/brand"), sep(),
				seg("folder", "Sub Folder", "brand/brand"), sep(),
				seg("folder", "Sub Folder", "brand/brand"), sep(),
				seg("folder", "Sub Folder", "brand/brand-strong"),
			]),
		},
	],
}
