// COMPONENT · TableRow (Layout) — reference layout-11: the data-cell PATTERN for DataTable rows.
// 17 types straight from the spec: plain/link/multi-line text, indicator, currency, status/multi
// chips, action icons / action dropdown, checkbox/radio pickers, photo, empty value, and the
// ReplaceMe slot. All cells share the white background + soft border + body-md text (the spec's
// base tokens) on a fixed 160px column; links render in brand, muted detail in text-mute.
const W = 160
const ico = (glyph: string, ink: string, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })

const txt = (v: string) => ({ kind: "text", value: v, style: "body/md", color: "system/text-head" })
const link = (v: string) => ({ kind: "text", value: v, style: "body/md-bold", color: "brand/brand" })
const mute = (v: string, style = "body/sm") => ({ kind: "text", value: v, style, color: "system/text-mute" })

// every data cell: fixed-width white column with a soft border, content left-centered.
// COMPACT on purpose (48px floor, xs/md padding) — the first cut's 56px + sm padding read as
// "row tinggi banget" next to the benchmark tables.
const cell = (children: any[], center = false) => ({
	kind: "frame", dir: "row", width: W, minHeight: 48, align: [center ? "CENTER" : "MIN", "CENTER"], gap: ["space/xs", 6],
	pad: ["space/xs", "space/md"],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	children,
})

const col = (children: any[]) => ({ kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children })

// the bordered 32px action button (edit / delete) from the spec's action-icons tokens
const actionBtn = (glyph: string, ink: string) => ({
	kind: "frame", dir: "row", width: 32, minHeight: 32, align: ["CENTER", "CENTER"],
	radius: ["radius/md", 6],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
	children: [ico(glyph, ink, 16)],
})

const variants = [
	{ props: { type: "TextOnly" }, node: cell([txt("Value")]) },
	{ props: { type: "TextLink" }, node: cell([link("Value")]) },
	{ props: { type: "TextMulti" }, node: cell([col([txt("Value"), mute("Secondary")])]) },
	{ props: { type: "TextMultiLink" }, node: cell([col([link("Value"), mute("Secondary")])]) },
	{
		props: { type: "TextIndicator" },
		node: cell([{ kind: "box", w: 8, h: 8, radius: ["radius/full", 9999], fill: ["semantic/success", "#22C55E"] }, txt("Value")]),
	},
	{ props: { type: "TextCurrency1" }, node: cell([txt("IDR 12.000.000"), mute("Gross", "label/sm")]) },
	{ props: { type: "TextCurrency2" }, node: cell([col([txt("IDR 15.000.000"), mute("Net", "label/sm")])]) },
	{ props: { type: "ChipStatus" }, node: cell([{ kind: "instance", component: "StatusChip", props: { type: "Success" } }]) },
	{
		// icons hidden so two chips FIT the 160px cell (full Chips overflowed the column edge)
		props: { type: "ChipMulti" },
		node: cell([
			{ kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] },
			{ kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] },
		]),
	},
	{ props: { type: "ActionIcons" }, node: cell([actionBtn("edit", "brand/brand"), actionBtn("trash", "semantic/error")]) },
	{
		props: { type: "ActionDropdown" },
		node: cell([{
			kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
			pad: ["space/xs", "space/sm"], radius: ["radius/md", 6],
			fill: ["neutral/pure-white", "#FFFFFF"],
			stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
			children: [
				{ kind: "text", value: "Action", style: "body/md-bold", color: "brand/brand" },
				ico("chevron-down", "brand/brand", 16),
			],
		}]),
	},
	{
		props: { type: "OnlyCheckbox" },
		node: cell([{ kind: "instance", component: "FormControlMaster", props: { type: "CheckboxUnselected", state: "Enabled" }, hide: ["TEXT"] }], true),
	},
	{ props: { type: "OnlyPhoto" }, node: cell([{ kind: "instance", component: "Avatar", props: { size: "SM" } }], true) },
	{
		props: { type: "ChooseBox" },
		node: cell([{ kind: "instance", component: "FormControlMaster", props: { type: "CheckboxSelected", state: "Enabled" }, hide: ["TEXT"] }], true),
	},
	{
		props: { type: "ChooseRadio" },
		node: cell([{ kind: "instance", component: "FormControlMaster", props: { type: "RadioSelected", state: "Enabled" }, hide: ["TEXT"] }], true),
	},
	{ props: { type: "EmptyValue" }, node: cell([mute("—", "body/md")]) },
	{
		props: { type: "ReplaceMe" },
		node: {
			kind: "frame", dir: "row", width: W, minHeight: 56, align: ["CENTER", "CENTER"],
			radius: ["radius/md", 6],
			fill: ["brand/brand-surface-soft", "#DBEAFE"],
			stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
			children: [{ kind: "text", value: "Replace Me", style: "body/md-bold", color: "brand/brand" }],
		},
	},
]

export default {
	name: "TableRow",
	section: "Layout",
	description: "Data-cell pattern for DataTable rows: text/link/multi, indicator, currency, chips, actions, pickers, photo and empty value.",
	usage: "Compose per column under a TableColumn header; mix types across one visual row (checkbox · photo · link · chip · actions).",
	props: { type: variants.map((v) => v.props.type) },
	properties: ["Type", "Value", "Selected"],
	variants,
}
