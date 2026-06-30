// SHARED form-input authoring helper. NOT a registered component. Input / Textarea /
// RichTextEditor / FormInputField / FormInputMaster import these pure-data builders so the field
// SHELL (bg/border/radius/padding per state) and the value/placeholder/clear vocabulary live in ONE
// place. Every function returns plain SpecNodes.
//
// State vocabulary (5 visually-distinct shell states, matching the reference sheets):
//   Inactive (empty rest) · Active (filled rest) · Focus · Error · Disabled
// shadow.StateFocus -> ring/focus, shadow.StateError -> ring/error (real effect styles).

export type FieldState = "Inactive" | "Active" | "Focus" | "Error" | "Disabled"

type ShellTok = {
	fill: [string, string]
	stroke: [string, string, string, number]
	effect?: string
}

export const SHELL: Record<FieldState, ShellTok> = {
	Inactive: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1] },
	Active: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-medium", "stroke/thin", "#CBD5E1", 1] },
	Focus: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1], effect: "ring/focus" },
	Error: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["semantic/error", "stroke/thin", "#EF4444", 1], effect: "ring/error" },
	Disabled: { fill: ["neutral/muted", "#F9FAFB"], stroke: ["system/border-strong", "stroke/thin", "#D1D5DB", 1] },
}

// Empty (placeholder) states show muted text; filled states show a dark value.
export const isEmpty = (s: FieldState): boolean => s === "Inactive" || s === "Disabled"
export const placeholderInk = "system/text-mute"
export const valueInk = (s: FieldState): string => (s === "Disabled" ? "system/text-mute" : "system/text-head")
export const iconInk = (s: FieldState): string => (s === "Disabled" ? "system/text-mute" : "system/text-body")

// Clear (circle-x) icon — an INSTANCE of the Icon master (swappable), rescaled to 18px. Shown when the
// field has content (Active / Focus / Error). Consumed by Input/Textarea/RTE/FormInputField.
export const clearIcon = () => ({ kind: "instance", component: "Icon", props: { glyph: "circle-x" }, iconColor: "system/text-mute", iconSize: 18 })

// A small removable value chip (brand-soft pill + an Icon-instance x) for multi-value inputs.
export const valueChip = () => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/3xs", 4],
	pad: ["space/3xs", "space/xs"], radius: ["radius/md", 4], fill: ["brand/brand-surface-soft", "#DBEAFE"],
	children: [
		{ kind: "text", value: "Value", style: "body/sm", color: "brand/brand-strong" },
		{ kind: "instance", component: "Icon", props: { glyph: "x" }, iconColor: "brand/brand", iconSize: 12 },
	],
})

// Center zone — the field SHELL frame (bg/border/radius/padding per state).
export const shell = (
	state: FieldState,
	opts: { dir?: "row" | "col"; width?: number | "fill"; padY?: string; align?: [string, string]; minHeight?: number; children: any[] },
) => {
	const t = SHELL[state]
	const node: any = {
		kind: "frame",
		dir: opts.dir || "row",
		width: opts.width ?? 280,
		align: opts.align || (opts.dir === "col" ? ["MIN", "MIN"] : ["MIN", "CENTER"]),
		pad: [opts.padY || "space/sm", "space/lg"],
		gap: ["space/sm", 8],
		radius: ["radius/md", 6],
		fill: t.fill,
		stroke: t.stroke,
		children: opts.children,
	}
	// A multi-line field sets a min-height FLOOR (hugs taller content) instead of padding with a spacer.
	if (typeof opts.minHeight === "number") node.minHeight = opts.minHeight
	if (t.effect) node.effect = t.effect
	return node
}
