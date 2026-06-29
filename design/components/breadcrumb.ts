// COMPONENT · Breadcrumb (Navigation) — matches the "Breadcrumbs" sheet: a trail of [icon + label]
// segments separated by chevron-right icons. Basic = neutral; Brand = brand-colored (current item
// stronger). Every glyph is a swappable Icon instance. Two variants.
const seg = (glyph: string, text: string, ink: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
	pad: ["space/3xs", "space/xs"], radius: ["radius/md", 6],
	children: [
		{ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink },
		{ kind: "text", value: text, style: "body/md-bold", color: ink },
	],
})
const sep = () => ({ kind: "instance", component: "Icon", props: { glyph: "chevron-right" }, iconColor: "system/text-mute" })
const row = (children: any[]) => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children })

export default {
	name: "Breadcrumb",
	section: "Navigation",
	description: "A horizontal trail of links from the root to the current page.",
	usage: "Show the user's location within a deep navigation hierarchy.",
	props: { type: ["Basic", "Brand"] },
	properties: ["Type", "Items"],
	variants: [
		{
			props: { type: "Basic" },
			node: row([
				seg("layout-grid", "Home", "system/text-body"), sep(),
				seg("folder", "Main Folder", "system/text-body"), sep(),
				seg("folder", "Sub Folder", "system/text-body"), sep(),
				seg("folder", "Current", "system/text-head"),
			]),
		},
		{
			props: { type: "Brand" },
			node: row([
				seg("layout-grid", "Home", "brand/brand"), sep(),
				seg("folder", "Main Folder", "brand/brand"), sep(),
				seg("folder", "Sub Folder", "brand/brand"), sep(),
				seg("folder", "Current", "brand/brand-strong"),
			]),
		},
	],
}
