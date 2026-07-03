// COMPONENT · TableColumn (Layout) — reference layout-10: the header-cell PATTERN for DataTable
// columns. 11 types straight from the spec: title-only, sortable title, subtitle, select-all
// checkbox, title+icon, inline search / search-with-icon / select / date-picker filters, and the
// ReplaceMe slot. All cells share the surface-strong background + soft border + bold body-md title
// (the spec's base tokens); every cell is a fixed 160px column (the spec's default width).
const W = 160
const ico = (glyph: string, ink: string, size = 14) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })

const title = (v = "Column") => ({ kind: "text", value: v, style: "body/md-bold", color: "system/text-head" })
const sortRow = () => ({
	kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"],
	children: [title(), ico("arrows-sort", "system/text-mute", 14)],
})

// the small inline filter field (search / select / date) that sits under the title
const mini = (placeholder: string, leading?: string, trailing?: string) => ({
	kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"], gap: ["space/xs", 6],
	pad: ["space/xs", "space/sm"], radius: ["radius/md", 6],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
	children: [
		{
			kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
			children: [
				...(leading ? [ico(leading, "system/text-mute", 14)] : []),
				{ kind: "text", value: placeholder, style: "body/sm", color: "system/text-mute" },
			],
		},
		...(trailing ? [ico(trailing, "system/text-mute", 14)] : []),
	],
})

// every header cell: fixed-width column on surface-strong with a soft border. The 76px floor is
// UNIFORM across all 11 types on purpose: a table header mixes filter cells (title + input) with
// plain ones (title / checkbox), and per-type heights would misalign the columns of a page table.
const cell = (children: any[], center = false) => ({
	kind: "frame", dir: "col", width: W, minHeight: 76, align: [center ? "CENTER" : "MIN", center ? "CENTER" : "MIN"], gap: ["space/sm", 8],
	pad: ["space/sm", "space/sm"],
	fill: ["system/surface-strong", "#F3F4F6"],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	children,
})

const variants = [
	{ props: { type: "OnlyTitle" }, node: cell([title()]) },
	{ props: { type: "TitleAndSort" }, node: cell([sortRow()]) },
	{
		props: { type: "WithSubtitle" },
		node: cell([title(), { kind: "text", value: "Subtitle", style: "label/sm", color: "system/text-mute" }]),
	},
	{
		props: { type: "OnlyCheckbox" },
		node: cell([{ kind: "instance", component: "FormControlMaster", props: { type: "CheckboxUnselected", state: "Enabled" }, hide: ["TEXT"] }], true),
	},
	{
		props: { type: "TitleWithIcon1" },
		node: cell([{ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [title(), ico("info-circle", "system/text-mute")] }]),
	},
	{
		props: { type: "TitleWithIcon2" },
		node: cell([{ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [title(), ico("settings", "system/text-mute")] }]),
	},
	{ props: { type: "FullSearch" }, node: cell([sortRow(), mini("Search items")]) },
	{ props: { type: "FullSearchWithIcon" }, node: cell([sortRow(), mini("Search items", "search")]) },
	{ props: { type: "FullSelect" }, node: cell([sortRow(), mini("Select an option", undefined, "chevron-down")]) },
	{ props: { type: "FullDatePicker" }, node: cell([sortRow(), mini("Select date", undefined, "calendar")]) },
	{
		props: { type: "ReplaceMe" },
		node: {
			kind: "frame", dir: "col", width: W, minHeight: 76, align: ["CENTER", "CENTER"],
			radius: ["radius/md", 6],
			fill: ["brand/brand-surface-soft", "#DBEAFE"],
			stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
			children: [{ kind: "text", value: "Replace Me", style: "body/md-bold", color: "brand/brand" }],
		},
	},
]

export default {
	name: "TableColumn",
	section: "Layout",
	description: "Header-cell pattern for DataTable columns: titles, sort, select-all checkbox, and inline search/select/date filters.",
	usage: "Compose side-by-side as a table's header band; pair filter cells (FullSearch/FullSelect) with matching row cells below.",
	props: { type: variants.map((v) => v.props.type) },
	properties: ["Type", "Label", "Width", "Sort"],
	variants,
}
