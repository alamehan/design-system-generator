// COMPONENT · Range Slider (Form) — matches the "Range Slider" sheet: a dual-thumb track with two
// value labels ("10", "90") above the handles, a FILLED segment between the thumbs and grey rails
// outside. Per the sheet the parts are flattened shapes — 0 Nested Instances — so we draw RAW `box`
// nodes (every fill/radius bound to a DS variable; no raw paint, no halu).
// Showcase: 2 Variants / 4 Properties / 0 Nested Instances. Variant property: STATE Enabled/Disabled.

const R: [string, number] = ["radius/full", 999]

// unfilled track rail (light grey, both sides, both states)
const rail = () => ({ kind: "box", w: 20, h: 6, radius: R, fill: ["neutral/muted", "#E5E7EB"] })
// the selected segment between the two thumbs
const fillSeg = (tok: string, hex: string) => ({ kind: "box", w: 140, h: 6, radius: R, fill: [tok, hex] })
// a circular handle
const thumb = (tok: string, hex: string) => ({ kind: "box", w: 16, h: 16, radius: R, fill: [tok, hex] })

// the two value labels — spread to the ends with SPACE_BETWEEN so each sits above its thumb. NO empty
// filler frame (that rendered as a stray ~100px-tall box); the text nodes hug, so the row stays label-height.
const labels = (ink: string) => ({
	kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"], pad: ["space/none", "space/sm"],
	children: [
		{ kind: "text", value: "10", style: "body/sm-bold", color: ink },
		{ kind: "text", value: "90", style: "body/sm-bold", color: ink },
	],
})

// the track row: rail · thumb · filled segment · thumb · rail (center-aligned → thumbs sit on the track).
const track = (segTok: string, segHex: string, thumbTok: string, thumbHex: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"],
	children: [rail(), thumb(thumbTok, thumbHex), fillSeg(segTok, segHex), thumb(thumbTok, thumbHex), rail()],
})

const slider = (ink: string, segTok: string, segHex: string, thumbTok: string, thumbHex: string) => ({
	kind: "frame", dir: "col", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2], pad: ["space/3xs", "space/xs"],
	children: [labels(ink), track(segTok, segHex, thumbTok, thumbHex)],
})

export default {
	name: "RangeSlider",
	section: "Form",
	description: "A dual-thumb slider for selecting a numeric range between a min and a max value.",
	usage: "Let the user pick a lower and upper bound (price, age, dates) on a continuous scale.",
	props: { state: ["Enabled", "Disabled"] },
	properties: ["State", "Min", "Max", "Range"],
	nested: 0,
	variants: [
		{
			props: { state: "Enabled" },
			node: slider("system/text-head", "brand/brand", "#3B82F6", "brand/brand", "#3B82F6"),
		},
		{
			props: { state: "Disabled" },
			node: slider("system/text-mute", "system/border-strong", "#D1D5DB", "system/border-strong", "#D1D5DB"),
		},
	],
}
