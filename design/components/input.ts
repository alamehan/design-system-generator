// COMPONENT · Input (Forms) — the "Form Input (Used: General)" sheet. 9 types × 3 state columns
// (Inactive / Active (Single Input) / Active (Multi Input)) = 23 variants (Multi only applies to the
// 5 text/select types; Password/Number/Special have no Multi cell). Affordance glyphs (clear/chevron/
// calendar/eye…) are Icon INSTANCES; the Basic/Inactive cell shown first carries none, so the pill reads 0.
// No label in this sheet (just the field). Showcase: 23 Variants / 2 Properties / 0 Nested Instances.
import { shell, placeholderInk, FieldState } from "./_form-input"

const body = "system/text-body"
const head = "system/text-head"

type RightKind = "clear" | "chevron" | "calendar" | "eye" | "eye-off" | "numstep" | "valuedrop"
type Cfg = { ph: string; val: string; left?: string; right: RightKind; multi: boolean }

const TYPES: Record<string, Cfg> = {
	"Basic": { ph: "e.g. Give an example", val: "Example items", right: "clear", multi: true },
	"Search": { ph: "Search items", val: "Example items", right: "clear", multi: true },
	"Search with Icon": { ph: "Search items", val: "Example items", left: "search", right: "clear", multi: true },
	"Dropdown": { ph: "Select an option", val: "Example option", right: "chevron", multi: true },
	"Date Picker": { ph: "Select a date", val: "Example date", right: "calendar", multi: true },
	"Password Shown": { ph: "Enter a password", val: "••••••••••", right: "eye", multi: false },
	"Password Hide": { ph: "Enter a password", val: "Example password", right: "eye-off", multi: false },
	"Number": { ph: "e.g. Give an example", val: "Example number", right: "numstep", multi: false },
	"Special": { ph: "Select an option", val: "Example option", right: "valuedrop", multi: false },
}

const TYPE_NAMES = ["Basic", "Search", "Search with Icon", "Dropdown", "Date Picker", "Password Shown", "Password Hide", "Number", "Special"]
const STATE_NAMES = ["Inactive", "Active (Single Input)", "Active (Multi Input)"]

// Glyphs are INSTANCES of the Icon master (swappable), rescaled to the requested size.
const ico = (glyph: string, ink: string, size = 18) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })
const chip = () => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/3xs", 4],
	pad: ["space/3xs", "space/xs"], radius: ["radius/md", 4], fill: ["brand/brand-surface-soft", "#DBEAFE"],
	children: [{ kind: "text", value: "Value", style: "body/sm", color: "brand/brand-strong" }, ico("x", "brand/brand", 12)],
})

const rightNode = (cfg: Cfg, state: string): any => {
	switch (cfg.right) {
		case "clear":
			return state === "Inactive" ? null : ico("circle-x", "system/text-mute")
		case "chevron":
			return ico("chevron-down", body)
		case "calendar":
			return ico("calendar", body)
		case "eye":
			return ico("eye", body)
		case "eye-off":
			return ico("eye-off", body)
		case "numstep":
			return { kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/sm", 8], children: [ico("minus", body), ico("plus", body)] }
		case "valuedrop":
			return { kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/xs", 6], children: [{ kind: "text", value: "Value", style: "body/md", color: "system/text-mute" }, ico("chevron-down", body)] }
	}
}

const variant = (type: string, state: string) => {
	const cfg = TYPES[type]
	const shellState: FieldState = state === "Inactive" ? "Inactive" : "Active"
	const kids: any[] = []
	if (cfg.left) kids.push(ico(cfg.left, body))
	if (state === "Active (Multi Input)") kids.push({ kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 4], children: [chip(), chip()] })
	else if (state === "Inactive") kids.push({ kind: "text", value: cfg.ph, style: "body/md", color: placeholderInk, width: "fill" })
	else kids.push({ kind: "text", value: cfg.val, style: "body/md", color: head, width: "fill" })
	const r = rightNode(cfg, state)
	if (r) kids.push(r)
	return { props: { type, state }, node: shell(shellState, { dir: "row", width: 280, children: kids }) }
}

export default {
	name: "FormInputUsed",
	section: "Forms",
	description: "General single-line input — 9 types across Inactive / Active (Single) / Active (Multi).",
	usage: "Always pair with a visible label; Multi-value variants render removable value chips.",
	props: { state: STATE_NAMES, type: TYPE_NAMES },
	properties: ["Type", "State"],
	variants: [
		...TYPE_NAMES.map((t) => variant(t, "Inactive")),
		...TYPE_NAMES.map((t) => variant(t, "Active (Single Input)")),
		...TYPE_NAMES.filter((t) => TYPES[t].multi).map((t) => variant(t, "Active (Multi Input)")),
	],
}
