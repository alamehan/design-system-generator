// COMPONENT · Textarea (Forms) — the "Form Input (Used: Text Area)" sheet: a tall multi-line input
// with a bottom-right char counter (0/60). NO label in this sheet. 5 state variants
// (Inactive / Active / Focus / Error / Disabled). Active/Focus/Error show a value + a clear (circle-x);
// Inactive/Disabled show the placeholder. The clear glyph is an Icon INSTANCE (only on filled states; the
// Inactive cell shown first has none → pill reads 0). Showcase: 5 Variants / 1 Properties / 0 Nested Instances.
import { shell, FieldState, placeholderInk, valueInk, isEmpty, clearIcon } from "./_form-input"

const STATES: FieldState[] = ["Inactive", "Active", "Focus", "Error", "Disabled"]

const variant = (state: FieldState) => {
	const top = isEmpty(state)
		? { kind: "text", value: "e.g. Give an example", style: "body/md", color: placeholderInk, width: "fill" }
		: {
				kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/sm", 8], children: [
					{ kind: "text", value: "Example items", style: "body/md", color: valueInk(state), width: "fill" },
					clearIcon(),
				],
		  }
	// min-height FLOOR (not a spacer): the field is ~96px tall when short and GROWS as the text wraps.
	const box = shell(state, { dir: "col", width: "fill", padY: "space/sm", align: ["MIN", "MIN"], minHeight: 96, children: [top] })
	const counter = { kind: "frame", dir: "row", width: "fill", align: ["MAX", "CENTER"], children: [{ kind: "text", value: "0/60", style: "body/sm", color: "system/text-mute" }] }
	return { props: { state }, node: { kind: "frame", dir: "col", width: 320, align: ["MIN", "MIN"], gap: ["space/xs", 6], children: [box, counter] } }
}

export default {
	name: "TextArea",
	section: "Forms",
	description: "Multi-line text input on the shared field shell, with a char counter — 5 state variants.",
	usage: "Use for free-form multi-line text; show a char count when there is a length limit.",
	props: { state: STATES },
	properties: ["State"],
	variants: STATES.map(variant),
}
