// COMPONENT · FormControlMaster (Forms) — the ATOMIC selection control, matching the reference
// "Form Control (Master)" sheet: 16 variants = 8 control types × {Enabled, Disabled}. Each variant
// is a single [control glyph + "Option" label] row. This is the building block that `FormControl`
// (the labelled group), `ContextMenuItemMaster` and `Tabs` nest as instances — so it MUST build
// before them (it sits right after Input in the registry).
//
// Types: Radio{Unselected,Selected} · Checkbox{Unselected,Selected,Indeterminate} ·
//        Switch{Unselected,Selected} · GeneralPurpose (the "+ Option" add slot).
// The glyph + per-state tokens come from the shared helper `_form-control.ts`.
// The label is the first text node, so consumers may override it via `instance.overrides.text`.
import { row, type ControlType, type ControlState } from "./_form-control"

const TYPES: ControlType[] = [
	"RadioUnselected", "RadioSelected",
	"CheckboxUnselected", "CheckboxSelected", "CheckboxIndeterminate",
	"SwitchUnselected", "SwitchSelected",
	"GeneralPurpose",
]
const STATES: ControlState[] = ["Enabled", "Disabled"]

export default {
	name: "FormControlMaster",
	section: "Forms",
	description: "Atomic selection control (Checkbox, Radio, Switch, + add-slot) with Enabled/Disabled states. The building block nested by FormControl, menus and tabs.",
	usage: "Rarely placed directly — use FormControl for forms. Nest this where a single bare control is needed (menu rows, tab items, settings toggles).",
	props: { type: TYPES, state: STATES },
	variants: TYPES.flatMap((type) =>
		STATES.map((state) => ({ props: { type, state }, node: row(type, state, "Option") })),
	),
}
