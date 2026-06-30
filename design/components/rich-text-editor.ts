// COMPONENT · RichTextEditor (Forms) — the "Form Input (Used: Text Editor)" sheet: a header
// (Label* + Actionⓘ), a REAL formatting toolbar, a multi-line editor area, and a bottom-right
// counter (0/10000), all on the shared field shell. 5 state variants. The toolbar now renders TRUE
// Tabler glyphs (undo/redo · B/I/U · align L/C/R/justify · indent · bullet/number list · link/unlink)
// via Icon INSTANCES (header info-circle + 15 toolbar glyphs) — no more text mock. Bold + Align-left
// render with a pressed/active background, mirroring the reference. All colors/sizes are DS tokens.
// Showcase: 5 Variants / 4 Properties / 16 Nested Instances.
import { shell, FieldState, placeholderInk, valueInk, isEmpty } from "./_form-input"

const STATES: FieldState[] = ["Inactive", "Active", "Focus", "Error", "Disabled"]

// Toolbar groups (left→right), each separated by a wider gap. `on` = pressed/active state.
const GROUPS: Array<Array<{ g: string; on?: boolean }>> = [
	[{ g: "arrow-back-up" }, { g: "arrow-forward-up" }],
	[{ g: "bold", on: true }, { g: "italic" }, { g: "underline" }],
	[{ g: "align-left", on: true }, { g: "align-center" }, { g: "align-right" }, { g: "align-justified" }],
	[{ g: "indent-increase" }, { g: "indent-decrease" }],
	[{ g: "list" }, { g: "list-numbers" }],
	[{ g: "link" }, { g: "unlink" }],
]

const header = () => ({
	kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], children: [
		{
			kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 2], children: [
				{ kind: "text", value: "Label", style: "body/md-bold", color: "system/text-head" },
				{ kind: "text", value: "*", style: "body/md-bold", color: "semantic/error" },
			],
		},
		{
			kind: "frame", dir: "row", width: "hug", align: ["MAX", "CENTER"], gap: ["space/3xs", 4], children: [
				{ kind: "text", value: "Action", style: "body/sm", color: "brand/brand" },
				{ kind: "instance", component: "Icon", props: { glyph: "info-circle" }, iconColor: "system/text-mute", iconSize: 16 },
			],
		},
	],
})

const iconBtn = (glyph: string, on: boolean, disabled: boolean) => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
	pad: ["space/3xs", "space/3xs"], radius: ["radius/md", 6],
	...(on && !disabled ? { fill: ["system/surface-strong", "#EEF0F3"] } : {}),
	children: [{ kind: "instance", component: "Icon", props: { glyph }, iconColor: disabled ? "system/text-mute" : on ? "system/text-head" : "system/text-body", iconSize: 16 }],
})

const toolbar = (state: FieldState) => {
	const disabled = state === "Disabled"
	return {
		kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"],
		pad: ["space/3xs", "space/3xs"], gap: ["space/sm", 10],
		children: GROUPS.map((grp) => ({
			kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
			children: grp.map((it) => iconBtn(it.g, !!it.on, disabled)),
		})),
	}
}

const variant = (state: FieldState) => {
	const content = isEmpty(state)
		? { kind: "text", value: "e.g. Give an example", style: "body/md", color: placeholderInk, width: "fill" }
		: { kind: "text", value: "Example items", style: "body/md", color: valueInk(state), width: "fill" }
	const box = shell(state, {
		dir: "col", width: "fill", padY: "space/sm", align: ["MIN", "MIN"], children: [
			toolbar(state),
			{ kind: "divider" },
			// editor area: a min-height FLOOR (grows with content), not a spacer pad.
			{ kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/xs", 6], minHeight: 88, children: [content] },
		],
	})
	const counter = { kind: "frame", dir: "row", width: "fill", align: ["MAX", "CENTER"], children: [{ kind: "text", value: "0/10000", style: "body/sm", color: "system/text-mute" }] }
	return { props: { state }, node: { kind: "frame", dir: "col", width: 520, align: ["MIN", "MIN"], gap: ["space/xs", 6], children: [header(), box, counter] } }
}

export default {
	name: "RichTextEditor",
	section: "Forms",
	description: "WYSIWYG editor (header + real icon toolbar + multi-line area + counter) on the shared field shell.",
	usage: "Use for formatted long-form content (emails, cover letters); expose only needed toolbar actions.",
	props: { state: STATES },
	properties: ["State", "Label", "Action", "Content"],
	variants: STATES.map(variant),
}
