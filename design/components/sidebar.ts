// COMPONENT · Sidebar (Layout) — reference layout-02: the dark icon-only navigation rail on the
// left of every full page. A near-black outer shell holds rounded MENU GROUPS on the sidebar
// background color; each item is a centered white glyph, and the ACTIVE item gets the
// component/sidebar-active highlight — all straight from the reference tokens
// (neutral.pure-black / component.sidebar-background / component.sidebar-active).
// One variant (the reference's Hover/expanded-labels state is deferred until a page needs it).
const item = (glyph: string, active = false) => ({
	kind: "frame", dir: "row", width: 40, minHeight: 40, align: ["CENTER", "CENTER"],
	radius: ["radius/md", 6],
	...(active ? { fill: ["component/sidebar-active", "#1E3A8A"] } : {}),
	children: [{ kind: "instance", component: "Icon", props: { glyph }, iconColor: "neutral/pure-white", iconSize: 20 }],
})

const group = (children: any[]) => ({
	kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/xxs", 4],
	pad: ["space/xxs", "space/xxs"], radius: ["radius/md", 6],
	fill: ["component/sidebar-background", "#172554"],
	children,
})

export default {
	name: "Sidebar",
	section: "Layout",
	description: "Dark icon-only navigation rail: grouped menu items on the sidebar background, active item highlighted.",
	usage: "Fixed to the left edge of every full page; keep ≤5 items per group and mark the current route as active.",
	props: {},
	properties: ["State"],
	variants: [
		{
			props: {},
			node: {
				kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/xs", 6],
				pad: ["space/xs", "space/xs"], radius: ["radius/lg", 10],
				fill: ["neutral/pure-black", "#000000"],
				children: [
					group([item("layout-grid", true), item("user"), item("folder"), item("mail"), item("calendar")]),
					group([item("search"), item("bolt"), item("eye")]),
					group([item("settings"), item("lock")]),
				],
			},
		},
	],
}
