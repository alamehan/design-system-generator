// COMPONENT · PanelSection (Layout) — reference layout-06: the section ZONES a Panel/Modal is
// assembled from. Four types this catalog round (the pages need exactly these):
//   HeaderTitle  — panel/modal title LEFT + close ✕ RIGHT          (pad y-xl x-xxl per spec)
//   HeaderOption — title LEFT + action button + close ✕ RIGHT
//   SubHeader    — a Tabs instance (tab switching inside a panel)
//   FooterDefault— Cancel LEFT + primary action RIGHT              (pad y-sm x-xxl per spec)
// (HeaderDocViewer / BarVideoPlayer / TextEditor serve the embed viewers — deferred with them.)
// All zones: white surface + soft border, title in title/md-bold text-head — the spec's tokens.
const W = 480
const closeBtn = () => ({ kind: "instance", component: "Icon", props: { glyph: "x" }, iconColor: "system/text-mute", iconSize: 20 })
const title = () => ({ kind: "text", value: "Panel Title", style: "title/md-bold", color: "system/text-head" })

const zone = (padV: string, children: any[]) => ({
	kind: "frame", dir: "row", width: W, align: ["SPACE_BETWEEN", "CENTER"], gap: ["space/sm", 8],
	pad: [padV, "space/xxl"],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	children,
})

export default {
	name: "PanelSection",
	section: "Layout",
	description: "The header / sub-header / footer zones that Panels and Modals are assembled from.",
	usage: "Compose inside Panel, Modal or DataTable shells — never standalone: HeaderTitle for titles, SubHeader for tabs, FooterDefault for Cancel/Save.",
	props: { type: ["HeaderTitle", "HeaderOption", "SubHeader", "FooterDefault"] },
	properties: ["Type"],
	variants: [
		{ props: { type: "HeaderTitle" }, node: zone("space/xl", [title(), closeBtn()]) },
		{
			props: { type: "HeaderOption" },
			node: zone("space/xl", [
				title(),
				{
					kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
					children: [
						{ kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Action" }, hide: ["Icon"] },
						closeBtn(),
					],
				},
			]),
		},
		{
			props: { type: "SubHeader" },
			node: zone("space/sm", [{ kind: "instance", component: "Tabs", props: { type: "Basic Text Only" } }]),
		},
		{
			props: { type: "FooterDefault" },
			node: zone("space/sm", [
				{ kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Cancel" }, hide: ["Icon"] },
				{ kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, overrides: { text: "Save" }, hide: ["Icon"] },
			]),
		},
	],
}
