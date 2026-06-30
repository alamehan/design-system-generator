// SHARED form-control authoring helper — the FormControlMaster blueprint (C6-02) realized as
// pure-data SpecNode builders in ONE place. Consumed by BOTH the registered `FormControlMaster`
// component (the 16-variant atomic control) AND, transitively, by `FormControl` (which nests
// FormControlMaster instances). Keeping the glyph + token logic here means one source of truth.
//
// Reference blueprint = 8 control types × {Enabled,Disabled} = 16 variants. The 8th type,
// GeneralPurpose, is the "+ Option" menu/tab slot (later consumed by ContextMenuItemMaster); it is
// included here so FormControlMaster matches the reference master sheet exactly.
//
// Token mapping (reference form-control + form-control-master tokenMatrix):
//   selected/indeterminate + Enabled -> control accent brand.brand
//   unselected + Enabled             -> control accent system.text-mute
//   any + Disabled                   -> neutral.muted (+ label system.text-mute)
//   switch thumb = neutral.pure-white; radio inner dot = brand.brand
// The check / minus tick is an Icon INSTANCE (glyph check/minus) rescaled to 12px to fit the 18px control
// box; the radio dot is a plain bound box. Glyph names live in the Icon master (design/components/icon.ts).

export type ControlType =
	| "CheckboxUnselected"
	| "CheckboxSelected"
	| "CheckboxIndeterminate"
	| "RadioUnselected"
	| "RadioSelected"
	| "SwitchUnselected"
	| "SwitchSelected"
	| "GeneralPurpose"
export type ControlState = "Enabled" | "Disabled"

const BRAND: [string, string] = ["brand/brand", "#3B82F6"]
const MUTE: [string, string] = ["system/text-mute", "#6B7280"]
const MUTED: [string, string] = ["neutral/muted", "#F9FAFB"]
const WHITE: [string, string] = ["neutral/pure-white", "#FFFFFF"]
// Off-switch track FILL: reference says text-mute, but engine forbids a foreground token as a
// background fill (bg ≠ fg guard) — use the equivalent neutral SURFACE token (matches old Switch).
const SURFACE_STRONG: [string, string] = ["system/surface-strong", "#E5E7EB"]

// The accent (border + fill) color for a checkbox/radio control.
const accentOf = (on: boolean, disabled: boolean): [string, string] =>
	disabled ? MUTED : on ? BRAND : MUTE

// Checkbox control glyph: an 18px rounded box; filled when on, with a white check (Selected) or
// minus (Indeterminate) tick. Unselected carries an invisible 12px spacer to keep the box square.
const checkbox = (type: ControlType, state: ControlState) => {
	const disabled = state === "Disabled"
	const on = type === "CheckboxSelected" || type === "CheckboxIndeterminate"
	const accent = accentOf(on, disabled)
	const tickColor = disabled ? "system/text-mute" : "neutral/pure-white"
	let child: any
	if (type === "CheckboxSelected") child = { kind: "instance", component: "Icon", props: { glyph: "check" }, iconColor: tickColor, iconSize: 12 }
	else if (type === "CheckboxIndeterminate") child = { kind: "instance", component: "Icon", props: { glyph: "minus" }, iconColor: tickColor, iconSize: 12 }
	else child = { kind: "spacer", size: 12 }
	return {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], pad: ["space/3xs", "space/3xs"],
		radius: ["radius/md", 6], fill: on ? accent : WHITE,
		stroke: [accent[0], "stroke/thin", accent[1], 1], children: [child],
	}
}

// Radio control glyph: an 18px circle; Selected shows a brand inner dot, Unselected an invisible
// 8px spacer (keeps the circle sized).
const radio = (type: ControlType, state: ControlState) => {
	const disabled = state === "Disabled"
	const on = type === "RadioSelected"
	const accent = accentOf(on, disabled)
	const child: any = on
		? { kind: "box", w: 8, h: 8, radius: ["radius/full", 9999], fill: disabled ? MUTED : BRAND }
		: { kind: "spacer", size: 8 }
	return {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], pad: ["space/3xs", "space/3xs"],
		radius: ["radius/full", 9999], fill: WHITE,
		stroke: [accent[0], "stroke/thin", accent[1], 1], children: [child],
	}
}

// Switch control glyph: a 36px pill track holding a 16px white knob; knob sits MIN (off) / MAX (on)
// via pure auto-layout alignment (no x/y). Track = brand when on, surface-strong when off, muted disabled.
const toggle = (type: ControlType, state: ControlState) => {
	const disabled = state === "Disabled"
	const on = type === "SwitchSelected"
	const track: [string, string] = disabled ? MUTED : on ? BRAND : SURFACE_STRONG
	return {
		kind: "frame", dir: "row", width: 36, align: [on ? "MAX" : "MIN", "CENTER"], pad: ["space/3xs", "space/3xs"],
		radius: ["radius/full", 9999], fill: track,
		children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: WHITE }],
	}
}

// GeneralPurpose control glyph: a bare 18px plus mark (the "add item" slot used by menus/tabs).
// No box/border — just the plus icon, muted ink.
const general = (state: ControlState) => {
	const disabled = state === "Disabled"
	return {
		kind: "frame", dir: "row", width: 18, align: ["CENTER", "CENTER"],
		children: [{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: disabled ? "neutral/muted" : "system/text-mute", iconSize: 18 }],
	}
}

// Dispatch to the right control glyph for a (type, state).
export const control = (type: ControlType, state: ControlState): any => {
	if (type === "GeneralPurpose") return general(state)
	if (type.indexOf("Checkbox") === 0) return checkbox(type, state)
	if (type.indexOf("Radio") === 0) return radio(type, state)
	return toggle(type, state)
}

// The label beside the control (head ink, muted when disabled).
export const labelText = (text: string, state: ControlState) => ({
	kind: "text", value: text, style: "body/md", color: state === "Disabled" ? "system/text-mute" : "system/text-head",
})

// The full control row: glyph + label. Horizontal (control beside label) — the atomic master node.
export const row = (type: ControlType, state: ControlState, text = "Option") => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
	children: [control(type, state), labelText(text, state)],
})
