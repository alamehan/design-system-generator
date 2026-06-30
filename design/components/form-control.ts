// COMPONENT · FormControl (Forms) — the PRODUCT form field, matching the reference
// "Form Control (Used)" sheet: a labelled GROUP of selection options. 5 variants:
//   RadioVertical · CheckboxVertical · RadioHorizontal · CheckboxHorizontal · SwitchDefault
// Each variant = a header row ("Label" + required ✱ + info ⓘ pushed right) above a set of option
// rows. Every option is a NESTED INSTANCE of `FormControlMaster` (so the atomic control lives in one
// place) — mirroring the sheet's "1 Nested Instance" badge. Vertical = options stacked; Horizontal =
// options in a row; Switch = a single toggle.
//
// The "Label" text is the first text node, so a page may rename it via `instance.overrides.text`.
import { type ControlType } from "./_form-control"

// One option = a bare FormControlMaster instance (Unselected/Enabled, label "Option").
const opt = (type: ControlType) => ({
	kind: "instance", component: "FormControlMaster", props: { type, state: "Enabled" },
})

// Header: "Label" (fills, pushing the icon right) + red required asterisk + info icon instance.
const header = () => ({
	kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
	children: [
		{
			kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
			children: [
				{ kind: "text", value: "Label", style: "body/md-bold", color: "system/text-head" },
				{ kind: "text", value: "*", style: "body/md-bold", color: "semantic/error" },
			],
		},
		{ kind: "instance", component: "Icon", props: { glyph: "info-circle" }, iconColor: "system/text-mute" },
	],
})

// A group: header + an options container (col for vertical / row for horizontal).
const group = (width: number, optionsDir: "row" | "col", type: ControlType, count: number) => ({
	kind: "frame", dir: "col", width, align: ["MIN", "MIN"], gap: ["space/sm", 8],
	children: [
		header(),
		{
			kind: "frame", dir: optionsDir, width: "fill", align: ["MIN", "MIN"], gap: ["space/sm", 8],
			children: Array.from({ length: count }, () => opt(type)),
		},
	],
})

export default {
	name: "FormControlUsed",
	section: "Forms",
	description: "A labelled group of selection options (radio, checkbox or switch), laid out vertically or horizontally. Nests FormControlMaster.",
	usage: "Single- or multi-choice form fields with a label, e.g. preferences, filters and settings groups.",
	props: { type: ["RadioVertical", "CheckboxVertical", "RadioHorizontal", "CheckboxHorizontal", "SwitchDefault"] },
	variants: [
		{ props: { type: "RadioVertical" }, node: group(240, "col", "RadioUnselected", 3) },
		{ props: { type: "CheckboxVertical" }, node: group(240, "col", "CheckboxUnselected", 3) },
		{ props: { type: "RadioHorizontal" }, node: group(420, "row", "RadioUnselected", 3) },
		{ props: { type: "CheckboxHorizontal" }, node: group(420, "row", "CheckboxUnselected", 3) },
		{ props: { type: "SwitchDefault" }, node: group(240, "col", "SwitchUnselected", 1) },
	],
}
