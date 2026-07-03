// COMPONENT · Modal (Layout) — reference layout-07: the overlay dialog shell. Assembled from
// PanelSection instances (HeaderTitle + FooterDefault) around the BODY, whose treatment is the
// type axis straight from the spec:
//   DefaultSystem  — body on surface-strong with a white content card inside (confirm/form modals)
//   DefaultBrowser — plain white body (document/file preview modals)
// Shell: soft border + shadow/md (the deepest shadow the foundations ship). The full-screen and
// side-panel BENCHMARK layouts are pages composed FROM these zones, not extra variants here.
const W = 560
const placeholder = () => ({
	kind: "text",
	value: "Modal body content — replace with form fields, a document preview, or any composed blocks.",
	style: "body/md", color: "system/text-body", width: "fill",
})

const shell = (body: any) => ({
	kind: "frame", dir: "col", width: W, align: ["MIN", "MIN"],
	radius: ["radius/lg", 10],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	fill: ["neutral/pure-white", "#FFFFFF"],
	effect: "shadow/md",
	children: [
		{ kind: "instance", component: "PanelSection", props: { type: "HeaderTitle" }, width: "fill" },
		body,
		{ kind: "instance", component: "PanelSection", props: { type: "FooterDefault" }, width: "fill" },
	],
})

export default {
	name: "Modal",
	section: "Layout",
	description: "Overlay dialog shell: PanelSection header/footer around a System (surface + white card) or Browser (plain white) body.",
	usage: "DefaultSystem for confirmations and forms; DefaultBrowser for file/document previews. Complex detail views belong in a Panel instead.",
	props: { type: ["DefaultSystem", "DefaultBrowser"] },
	properties: ["Type", "Title", "Size"],
	variants: [
		{
			props: { type: "DefaultSystem" },
			node: shell({
				kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/lg", 12],
				pad: ["space/lg", "space/xxl"],
				fill: ["system/surface-strong", "#F3F4F6"],
				children: [
					{
						kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/lg", 12],
						pad: ["space/xxl", "space/xxl"], radius: ["radius/md", 6],
						fill: ["neutral/pure-white", "#FFFFFF"],
						children: [placeholder()],
					},
				],
			}),
		},
		{
			props: { type: "DefaultBrowser" },
			node: shell({
				kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/lg", 12],
				pad: ["space/lg", "space/xxl"],
				fill: ["neutral/pure-white", "#FFFFFF"],
				children: [placeholder()],
			}),
		},
	],
}
