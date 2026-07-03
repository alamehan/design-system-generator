// COMPONENT · Panel (Layout) — reference layout-05: the slide-in side panel every detail view
// lives in. Assembled from PanelSection instances (header + footer) around a surface-strong BODY
// that holds white content cards — exactly the spec's zones and tokens (border-strong shell,
// body-card radius-md + xxl padding). Two types: SingleCard (one full card) and MultiCard (a
// stack of cards). Card contents are InfoBlock instances — the same building blocks the real
// side-panel screens use.
const W = 480
const infoRow = (type: string) => ({ kind: "instance", component: "InfoBlock", props: { type } })

const card = (children: any[]) => ({
	kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/lg", 12],
	pad: ["space/xxl", "space/xxl"], radius: ["radius/md", 6],
	fill: ["neutral/pure-white", "#FFFFFF"],
	children,
})

const shell = (bodyChildren: any[]) => ({
	kind: "frame", dir: "col", width: W, align: ["MIN", "MIN"],
	radius: ["radius/lg", 10],
	stroke: ["system/border-strong", "stroke/thin", "#9CA3AF", 1],
	fill: ["neutral/pure-white", "#FFFFFF"],
	children: [
		{ kind: "instance", component: "PanelSection", props: { type: "HeaderTitle" }, width: "fill" },
		{
			kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/lg", 12],
			pad: ["space/lg", "space/xxl"],
			fill: ["system/surface-strong", "#F3F4F6"],
			children: bodyChildren,
		},
		{ kind: "instance", component: "PanelSection", props: { type: "FooterDefault" }, width: "fill" },
	],
})

export default {
	name: "Panel",
	section: "Layout",
	description: "Slide-in side panel: PanelSection header/footer around a surface-strong body holding white content cards of InfoBlocks.",
	usage: "Detail views beside the main screen — SingleCard for one form/detail card, MultiCard for stacked groups. Blocking actions belong in a Modal instead.",
	props: { type: ["SingleCard", "MultiCard"] },
	properties: ["Type", "Title", "Width"],
	variants: [
		{
			props: { type: "SingleCard" },
			node: shell([
				card([infoRow("TitleMD"), infoRow("BodySMPlusLabel"), infoRow("BodyMD"), infoRow("BodyMDRichSingle1Chip")]),
			]),
		},
		{
			props: { type: "MultiCard" },
			node: shell([
				card([infoRow("TitleMD"), infoRow("BodySMPlusLabel")]),
				card([infoRow("TitleMD"), infoRow("Experience"), infoRow("Experience")]),
			]),
		},
	],
}
