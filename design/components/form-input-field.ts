// COMPONENT · FormInputField (Forms) — the "Form Input (Pattern)" sheet: the reusable field SHELL
// used inside Input / Textarea / RichTextEditor. 2 types (Single / Multi Input) × 5 states
// (Inactive / Active / Focus / Error / Disabled) = 10 variants. The clear/value-chip glyphs are Icon
// INSTANCES (only on filled states; the Single/Inactive cell shown first has none → pill reads 0).
// Showcase: 10 Variants / 2 Properties / 0 Nested Instances.
import { shell, FieldState, placeholderInk, valueInk, isEmpty, clearIcon, valueChip } from "./_form-input"

const STATES: FieldState[] = ["Inactive", "Active", "Focus", "Error", "Disabled"]
const TYPES = ["Single Input", "Multi Input"]

const single = (state: FieldState) => {
	const kids: any[] = []
	if (isEmpty(state)) {
		kids.push({ kind: "text", value: "Placeholder", style: "body/md", color: placeholderInk, width: "fill" })
	} else {
		kids.push({ kind: "text", value: "Placeholder", style: "body/md", color: valueInk(state), width: "fill" })
		kids.push(clearIcon())
	}
	return shell(state, { dir: "row", width: 280, children: kids })
}

const multi = (state: FieldState) => {
	const kids: any[] = isEmpty(state)
		? [{ kind: "text", value: "Placeholder(s)", style: "body/md", color: placeholderInk, width: "fill" }]
		: [
				{ kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 4], children: [valueChip(), valueChip()] },
				clearIcon(),
		  ]
	return shell(state, { dir: "row", width: 280, children: kids })
}

const variant = (type: string, state: FieldState) => ({
	props: { type, state },
	node: type === "Multi Input" ? multi(state) : single(state),
})

export default {
	name: "FormInputField",
	section: "Forms",
	description: "Reusable field shell (pattern) — bg/border/radius/padding for Single & Multi layouts.",
	usage: "Internal pattern — don't place directly in product UI; use Input/Textarea/RichTextEditor.",
	props: { type: TYPES, state: STATES },
	properties: ["Type", "State"],
	variants: TYPES.flatMap((t) => STATES.map((st) => variant(t, st))),
}
