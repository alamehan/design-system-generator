// COMPONENT · FilterField (Forms) — reference composite-04: one filter row inside the left
// FilterPanel of the candidate directory (benchmark Index-3). 5 types straight from the spec:
// General (text input), Date (date picker), Phone (country code + number), MaxMin (two inputs
// side by side), Slider (RangeSlider). Shared shell per the spec tokens: white surface + soft
// border, y-lg x-xxl padding; the header is an InfoBlock(TitleMD) instance with the active-count
// pill beside it — composition over redrawing, exactly like the reference anatomy.
const W = 320
const input = (type: string) => ({ kind: "instance", component: "FormInputUsed", props: { type, state: "Inactive" }, width: "fill" })

const countPill = () => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/3xs", 2],
	pad: ["space/3xs", "space/sm"], radius: ["radius/full", 9999],
	fill: ["brand/brand-surface-soft", "#DBEAFE"],
	stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
	children: [
		{ kind: "text", value: "99", style: "label/sm-bold", color: "brand/brand-strong" },
		{ kind: "instance", component: "Icon", props: { glyph: "circle-x" }, iconColor: "brand/brand", iconSize: 12 },
	],
})

const shell = (body: any[]) => ({
	kind: "frame", dir: "col", width: W, align: ["MIN", "MIN"], gap: ["space/sm", 8],
	pad: ["space/lg", "space/xxl"],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	children: [
		{
			kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"],
			children: [
				{ kind: "instance", component: "InfoBlock", props: { type: "TitleMD" }, overrides: { text: "Filter Name" } },
				countPill(),
			],
		},
		...body,
	],
})

export default {
	name: "FilterField",
	section: "Forms",
	description: "One filter row for the FilterPanel: labelled header with an active-count pill over a text/date/phone/min-max/slider control.",
	usage: "Stack vertically inside the directory's left filter panel; General for keywords, Date/Slider for ranges.",
	props: { type: ["General", "Date", "Phone", "MaxMin", "Slider"] },
	properties: ["Type", "Label", "Count"],
	variants: [
		{ props: { type: "General" }, node: shell([input("Basic")]) },
		{ props: { type: "Date" }, node: shell([input("Date Picker")]) },
		{
			props: { type: "Phone" },
			node: shell([{
				kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
				children: [
					{
						kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
						pad: ["space/sm", "space/sm"], radius: ["radius/md", 6],
						fill: ["neutral/pure-white", "#FFFFFF"],
						stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
						children: [
							{ kind: "text", value: "+62", style: "body/md", color: "system/text-head" },
							{ kind: "instance", component: "Icon", props: { glyph: "chevron-down" }, iconColor: "system/text-mute", iconSize: 14 },
						],
					},
					input("Number"),
				],
			}]),
		},
		{
			props: { type: "MaxMin" },
			node: shell([{
				kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
				children: [input("Basic"), input("Basic")],
			}]),
		},
		{ props: { type: "Slider" }, node: shell([{ kind: "instance", component: "RangeSlider", props: { state: "Enabled" }, width: "fill" }]) },
	],
}
