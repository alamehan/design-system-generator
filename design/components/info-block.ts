// COMPONENT · InfoBlock (Data display) — reference composite-01: the flexible label/value display
// unit used all over panels, cards and detail views (the side-panel summary grid is made of these).
// 10 types straight from the reference: section title, icon+label+value rows (with rich value
// forms: extra colored text, status chip, second line, chip list), value+action, value+counter,
// small labelled value, and the work-experience row. Tokens per the spec (icon wrapper on
// surface-strong, bold small labels in text-mute, values in text-head).
const ico = (glyph: string, ink: string, size = 18) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })

// the round icon wrapper the BodyMD family uses (36px circle on surface-strong)
const iconWrap = (glyph: string) => ({
	kind: "frame", dir: "row", width: 36, minHeight: 36, align: ["CENTER", "CENTER"],
	radius: ["radius/full", 9999], fill: ["system/surface-strong", "#F3F4F6"],
	children: [ico(glyph, "system/text-body", 18)],
})

const label = (value: string) => ({ kind: "text", value, style: "body/sm-bold", color: "system/text-mute" })
const value = (v: string) => ({ kind: "text", value: v, style: "body/md", color: "system/text-head" })

// icon-wrapper + [label above a rich VALUE row] — the shared skeleton of the BodyMD family.
const bodyMD = (valueChildren: any[]) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
	children: [
		iconWrap("calendar"),
		{
			kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
			children: [label("Label"), ...valueChildren],
		},
	],
})

const row = (children: any[]) => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children })

const variants = [
	{
		props: { type: "TitleMD" },
		node: row([ico("info-circle", "system/text-body", 20), { kind: "text", value: "Section Title", style: "title/md-bold", color: "system/text-head" }]),
	},
	{ props: { type: "BodyMD" }, node: bodyMD([value("Value text")]) },
	{
		props: { type: "BodyMDRichSingle1Text" },
		node: bodyMD([row([value("01 Jan 25 – 31 Dec 25"), { kind: "text", value: "(Ongoing)", style: "body/md-bold", color: "semantic/success" }])]),
	},
	{
		props: { type: "BodyMDRichSingle1Chip" },
		node: bodyMD([row([{ kind: "instance", component: "StatusChip", props: { type: "Success" } }])]),
	},
	{
		props: { type: "BodyMDRichSingle2" },
		node: bodyMD([value("Value text"), { kind: "text", value: "Secondary detail", style: "body/sm", color: "system/text-mute" }]),
	},
	{
		// icons hidden — compact text chips, same treatment as TableRow(ChipMulti)
		props: { type: "BodyMDRichMulti" },
		node: bodyMD([row([
			{ kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] },
			{ kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] },
		])]),
	},
	{
		props: { type: "BodyMDPlusAction" },
		node: row([ico("edit", "system/text-body"), value("Value text"), { kind: "text", value: "Edit", style: "body/md-bold", color: "brand/brand" }]),
	},
	{
		props: { type: "BodyMDPlusCounter" },
		node: row([
			ico("folder", "system/text-body"), value("Value text"),
			{
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/3xs", "space/sm"], radius: ["radius/full", 9999],
				fill: ["system/surface-strong", "#F3F4F6"],
				children: [{ kind: "text", value: "12", style: "label/sm-bold", color: "system/text-body" }],
			},
		]),
	},
	{
		props: { type: "BodySMPlusLabel" },
		node: {
			kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
			children: [
				{ kind: "text", value: "Label", style: "label/sm-bold", color: "system/text-mute" },
				row([ico("calendar", "system/text-body", 16), { kind: "text", value: "Value text", style: "body/sm", color: "system/text-head" }]),
			],
		},
	},
	{
		props: { type: "Experience" },
		node: {
			kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
			children: [
				{ kind: "text", value: "Position Title", style: "body/sm-bold", color: "system/text-head" },
				{ kind: "text", value: "Company Name · 20XX–Present", style: "label/sm", color: "system/text-body" },
			],
		},
	},
]

export default {
	name: "InfoBlock",
	section: "Data display",
	description: "Flexible label/value display unit — section titles, icon+value rows with rich value forms, actions, counters and experience rows.",
	usage: "Compose inside panels, cards and detail views (never standalone): TitleMD as section headers, BodySMPlusLabel for field-value pairs, Experience for work-history rows.",
	props: { type: variants.map((v) => v.props.type) },
	properties: ["Type"],
	variants,
}
