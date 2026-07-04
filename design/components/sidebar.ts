// COMPONENT · Sidebar (Layout) — reference layout-02: the dark icon-only navigation rail on the
// left of every full page. A near-black outer shell holds rounded MENU GROUPS on the sidebar
// background color; each item is a centered white glyph, and the ACTIVE item gets the
// component/sidebar-active highlight — all straight from the reference tokens
// (neutral.pure-black / component.sidebar-background / component.sidebar-active).
// One variant (the reference's Hover/expanded-labels state is deferred until a page needs it).
// MODE-STABLE tokens throughout: the rail must stay DARK in dark mode too, so it never uses the
// flipping neutral/pure-* pair — the shell is component/embed-darken (true-gray/950 both modes)
// and the glyph ink component/embed-text (white both modes). sidebar-background/-active are
// already mode-stable by design. (The white-shell dark-mode bug came from pure-black flipping.)
const item = (glyph: string, active = false) => ({
	kind: "frame", dir: "row", width: 40, minHeight: 40, align: ["CENTER", "CENTER"],
	radius: ["radius/md", 6],
	...(active ? { fill: ["component/sidebar-active", "#1E3A8A"] } : {}),
	children: [{ kind: "instance", component: "Icon", props: { glyph }, iconColor: "component/embed-text", iconSize: 20 }],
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
				fill: ["component/embed-darken", "#0A0A0A"],
				children: [
					group([item("layout-grid", true), item("user"), item("folder"), item("mail"), item("calendar")]),
					group([item("search"), item("bolt"), item("eye")]),
					group([item("settings"), item("lock")]),
				],
			},
		},
	],
}
