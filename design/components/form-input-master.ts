// COMPONENT · FormInputMaster (Forms) — the locked "Form Input (Master)" blueprint sheet: the
// full-featured field showing every affordance (Label* + Actionⓘ header, search icon, value/Unit,
// clear, dropdown, helper, counter). 2 variants (Single / Multi Input). Like the product "Used" inputs,
// every glyph is a swappable Icon INSTANCE; the master always shows all of them → 5 Nested Instances.
// Showcase: 2 Variants / 21 Properties / 5 Nested Instances.
import { shell } from "./_form-input"

const inst = (glyph: string, ink: string, size?: number) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, ...(size ? { iconSize: size } : {}) })
const chip = () => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/3xs", 4],
	pad: ["space/3xs", "space/xs"], radius: ["radius/md", 4], fill: ["brand/brand-surface-soft", "#DBEAFE"],
	children: [{ kind: "text", value: "Value", style: "body/sm", color: "brand/brand-strong" }, inst("x", "brand/brand", 12)],
})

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
				inst("info-circle", "system/text-mute"),
			],
		},
	],
})

const fieldRow = (multi: boolean) =>
	shell("Inactive", {
		dir: "row", width: "fill", children: [
			inst("search", "system/text-body"),
			multi
				? { kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 4], children: [chip(), chip()] }
				: { kind: "text", value: "Placeholder", style: "body/md", color: "system/text-mute", width: "fill" },
			{ kind: "text", value: "Unit", style: "body/md", color: "system/text-mute" },
			inst("circle-x", "system/text-mute"),
			inst("chevron-down", "system/text-body"),
		],
	})

const bottom = () => ({
	kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], children: [
		{
			kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 4], children: [
				inst("alert-triangle", "semantic/error"),
				{ kind: "text", value: "Helper text", style: "body/sm", color: "semantic/error" },
			],
		},
		{ kind: "text", value: "0/60", style: "body/sm", color: "system/text-mute" },
	],
})

const variant = (type: string, multi: boolean) => ({
	props: { type },
	node: { kind: "frame", dir: "col", width: 360, align: ["MIN", "MIN"], gap: ["space/xxs", 4], children: [header(), fieldRow(multi), bottom()] },
})

export default {
	name: "FormInputMaster",
	section: "Forms",
	description: "The locked master blueprint for all form inputs — every affordance in one field.",
	usage: "Reference only — product UI composes Input / Textarea / RichTextEditor, not the master.",
	props: { type: ["Single Input", "Multi Input"] },
	properties: ["Type", "Label", "Required", "Action", "HasAction", "IconLeft", "HasIconLeft", "Placeholder", "Value", "Unit", "HasUnit", "HasClear", "HasDropdown", "Helper", "HasHelper", "CharCount", "MaxLength", "Size", "State", "Error", "Disabled"],
	nested: 5,
	variants: [variant("Single Input", false), variant("Multi Input", true)],
}
