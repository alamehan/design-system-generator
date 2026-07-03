// COMPONENT · ContextMenuUsed (Menu) — the "Context Menu (Used)" sheet: 5 ready-made menu surfaces.
// Per the design intent the rows now COMPOSE existing components (instances) instead of being redrawn:
//   • option "+ Option" rows → ContextMenuItemMaster instances (state Basic Default / Basic Hover when selected),
//     each `width:"fill"` so the 148-wide master stretches to the 248 card.
//   • plain (text-only) rows → the same ItemMaster with its glyph hidden (`hide:["Icon"]`).
//   • checkbox rows         → FormControlMaster(Checkbox*, Enabled) instances (control + label), selected adds a bg.
//   • the search field      → a FormInputUsed("Search with Icon") instance.
//   • group "Label" headers → kept inline (folder + label + chevron, all Icon instances).
// Surfaces: 1 General · 2 Checkbox · 3 Dropdown · 4 Dropdown G · 5 Extended.

const W = 248
const MUTE = "system/text-mute"
const SEL: [string, string] = ["system/surface-strong", "#F3F4F6"]
const WHITE: [string, string] = ["neutral/pure-white", "#FFFFFF"]
const SOFT: [string, string] = ["system/surface-soft", "#F9FAFB"]
const BORDER: [string, string, string, number] = ["system/border-soft", "stroke/thin", "#E5E7EB", 1]

const ic = (glyph: string, color: string, size = 18) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: color, iconSize: size })
const tx = (value: string, color: string, style = "body/md") => ({ kind: "text", value, style, color })
const gap = (size: number) => ({ kind: "spacer", size })

// "+ Option" row → ContextMenuItemMaster instance, stretched to fill the card; selected = Basic Hover bg.
const optionRow = (sel: boolean) => ({
	kind: "instance", component: "ContextMenuItemMaster",
	props: { type: "Regular", state: sel ? "Basic Hover" : "Basic Default" }, width: "fill",
})
// Plain (text-only) row → same ItemMaster with the leading glyph hidden.
const plainRow = (sel: boolean) => ({
	kind: "instance", component: "ContextMenuItemMaster",
	props: { type: "Regular", state: sel ? "Basic Hover" : "Basic Default" }, width: "fill", hide: ["Icon"],
})
// Extended row → ItemMaster (hug) LEFT + trailing eye/chevron RIGHT via SPACE_BETWEEN.
// NEVER an empty width:"fill" "grow" frame between them: a childless frame can't hug in real Figma
// (it keeps its ~100px default) and blew the row height up (temuan_1) — checkDoc now warns on it.
const extRow = () => ({
	kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"], pad: ["space/3xs", "space/sm"], radius: ["radius/md", 6],
	children: [
		{ kind: "instance", component: "ContextMenuItemMaster", props: { type: "Regular", state: "Basic Default" } },
		{ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 8], children: [ic("eye", MUTE, 16), ic("chevron-right", MUTE, 16)] },
	],
})
// Checkbox row → FormControlMaster(Checkbox*, Enabled) instance (control + label); selected adds a bg.
const checkRow = (sel: boolean) => ({
	kind: "instance", component: "FormControlMaster",
	props: { type: sel ? "CheckboxSelected" : "CheckboxUnselected", state: "Enabled" }, width: "fill",
	...(sel ? { recolor: { fill: SEL } } : {}),
})
// Group "Label" header — folder+label LEFT, collapse chevron RIGHT via SPACE_BETWEEN (no grow frame).
const labelRow = () => ({
	kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"], pad: ["space/xs", "space/sm"], radius: ["radius/md", 6], fill: SOFT,
	children: [
		{ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [ic("folder", MUTE, 16), tx("Label", MUTE, "body/sm-bold")] },
		ic("chevron-up", MUTE, 16),
	],
})
// Search → a FormInputUsed("Search with Icon") instance, filling the card width.
const search = () => ({ kind: "instance", component: "FormInputUsed", props: { type: "Search with Icon", state: "Inactive" }, width: "fill" })

const card = (children: any[], boxed: boolean) => {
	const n: any = { kind: "frame", dir: "col", width: W, align: ["MIN", "CENTER"], gap: ["space/3xs", 2], pad: ["space/xs", "space/xs"], radius: ["radius/lg", 10], children }
	if (boxed) { n.fill = WHITE; n.stroke = BORDER; n.effect = "shadow/sm" }
	return n
}

// Row counts are kept REALISTIC (a menu preview, not an inventory): 2×3 options, 3 checkboxes,
// 4 plain rows, 2 labelled groups of 2, 4 extended rows — the user flagged the old 25-row sheets.
const general = () => {
	const k: any[] = []
	for (let g = 0; g < 2; g++) { for (let i = 0; i < 3; i++) k.push(optionRow(g === 0 && i === 0)); if (g < 1) k.push(gap(6)) }
	return card(k, false)
}
const checkbox = () => {
	const k: any[] = [search(), gap(4)]
	for (let i = 0; i < 3; i++) k.push(checkRow(i === 0))
	return card(k, true)
}
const dropdown = () => {
	const k: any[] = [search(), gap(4)]
	for (let i = 0; i < 4; i++) k.push(plainRow(i === 0))
	return card(k, true)
}
const dropdownG = () => {
	const k: any[] = [search(), gap(4)]
	k.push(labelRow()); for (let i = 0; i < 2; i++) k.push(plainRow(i === 0))
	k.push(labelRow()); for (let i = 0; i < 2; i++) k.push(plainRow(false))
	return card(k, true)
}
const extended = () => {
	const k: any[] = []
	for (let i = 0; i < 4; i++) k.push(extRow())
	return card(k, false)
}

export default {
	name: "ContextMenuUsed",
	section: "Menu",
	description: "Ready-made menu surfaces: option list, checkbox list, searchable dropdown, grouped dropdown, and an extended action menu.",
	usage: "Drop in as a popover/dropdown surface; pick the type that matches the interaction (single-select, multi-select, grouped, etc.).",
	props: { type: ["Menu General", "Menu Checkbox", "Dropdown List", "Dropdown List G", "Menu Extended"] },
	properties: ["Type", "Search", "Selected", "Grouping", "Checkbox", "Trailing"],
	variants: [
		{ props: { type: "Menu General" }, node: general() },
		{ props: { type: "Menu Checkbox" }, node: checkbox() },
		{ props: { type: "Dropdown List" }, node: dropdown() },
		{ props: { type: "Dropdown List G" }, node: dropdownG() },
		{ props: { type: "Menu Extended" }, node: extended() },
	],
}
