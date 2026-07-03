// COMPONENT · Stepper (Navigation) — the step-progress patterns the benchmark full pages use in
// three shapes (the reference catalog has no stepper atom — pages draw these inline — so this is
// a DSG-authored composite grounded directly on design-system-master/screenshot_benchmark):
//   Horizontal — the side-panel journey bar (numbered dots + labels + connectors, "1 KA REVIEW →
//                6 ACTIVE"): done/active dots on brand, upcoming on the soft surface.
//   Vertical   — the wizard's left step list (segment progress bar on top, then numbered rows;
//                the active row sits on a soft surface).
//   Stages     — the pipeline stage bar (count + label cells, active on brand-surface-soft,
//                chevron separators — a data-friendly stand-in for the chevron banners).
const ico = (glyph: string, ink: string, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })

type StepState = "done" | "active" | "next"
const dot = (n: string, state: StepState, px = 24) => ({
	kind: "frame", dir: "row", width: px, minHeight: px, align: ["CENTER", "CENTER"],
	radius: ["radius/full", 9999],
	fill: state === "next" ? ["system/surface-strong", "#F3F4F6"] : state === "done" ? ["brand/brand-surface-soft", "#DBEAFE"] : ["brand/brand", "#3B82F6"],
	children: [{
		kind: "text", value: n, style: "label/sm-bold",
		color: state === "active" ? "neutral/pure-white" : state === "done" ? "brand/brand-strong" : "system/text-mute",
	}],
})

// connector line, wrapped so it centers on the 24px dot row
const connector = (done: boolean) => ({
	kind: "frame", dir: "col", width: "hug", minHeight: 24, align: ["CENTER", "CENTER"],
	children: [{ kind: "box", w: 32, h: 2, radius: ["radius/full", 9999], fill: done ? ["brand/brand", "#3B82F6"] : ["system/border-medium", "#DBDEE3"] }],
})

const hStep = (n: string, label: string, state: StepState) => ({
	kind: "frame", dir: "col", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/3xs", 2],
	children: [
		dot(n, state),
		{ kind: "text", value: label, style: "label/sm-bold", color: state === "active" ? "brand/brand" : "system/text-mute" },
	],
})

const vStep = (n: string, label: string, state: StepState) => ({
	kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
	pad: ["space/xs", "space/sm"], radius: ["radius/md", 6],
	...(state === "active" ? { fill: ["system/surface-strong", "#F3F4F6"] } : {}),
	children: [
		dot(n, state, 28),
		{ kind: "text", value: label, style: "body/md-bold", color: state === "next" ? "system/text-mute" : "system/text-head" },
	],
})

const segment = (onCount: number, i: number) => ({
	kind: "box", w: 44, h: 6, radius: ["radius/full", 9999],
	fill: i < onCount ? ["brand/brand", "#3B82F6"] : ["system/surface-strong", "#F3F4F6"],
})

const stage = (count: string, label: string, active = false) => ({
	kind: "frame", dir: "col", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/3xs", 2],
	pad: ["space/sm", "space/lg"], radius: ["radius/md", 6],
	...(active ? { fill: ["brand/brand-surface-soft", "#DBEAFE"] } : {}),
	children: [
		{ kind: "text", value: count, style: "title/md-bold", color: active ? "brand/brand-strong" : "system/text-head" },
		{ kind: "text", value: label, style: "body/sm", color: active ? "brand/brand" : "system/text-mute" },
	],
})
const sep = () => ico("chevron-right", "system/text-mute", 16)

export default {
	name: "Stepper",
	section: "Navigation",
	description: "Step progress in three shapes: horizontal numbered dots (journeys), a vertical wizard step list, and a pipeline stage bar with counts.",
	usage: "Horizontal above detail tabs (approval journeys); Vertical as a wizard's left column; Stages as a pipeline header over a table.",
	props: { type: ["Horizontal", "Vertical", "Stages"] },
	properties: ["Type", "Current Step"],
	variants: [
		{
			props: { type: "Horizontal" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
				children: [
					hStep("1", "REVIEW", "done"), connector(true),
					hStep("2", "APPROVAL", "active"), connector(false),
					hStep("3", "SEND", "next"), connector(false),
					hStep("4", "ACTIVE", "next"),
				],
			},
		},
		{
			props: { type: "Vertical" },
			node: {
				kind: "frame", dir: "col", width: 280, align: ["MIN", "MIN"], gap: ["space/sm", 8],
				pad: ["space/lg", "space/lg"], radius: ["radius/lg", 8],
				fill: ["neutral/pure-white", "#FFFFFF"],
				stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
				children: [
					{
						kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
						children: [segment(2, 0), segment(2, 1), segment(2, 2), segment(2, 3), segment(2, 4)],
					},
					vStep("1", "Offer Setup", "done"),
					vStep("2", "Salary & Income", "active"),
					vStep("3", "Offer Terms", "next"),
					vStep("4", "Preview Offer", "next"),
					vStep("5", "Send Offer", "next"),
				],
			},
		},
		{
			props: { type: "Stages" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
				children: [
					stage("172", "All Candidates", true), sep(),
					stage("25", "Applied"), sep(),
					stage("10", "Interviewed"), sep(),
					stage("4", "Hired"), sep(),
					stage("5", "Rejected"),
				],
			},
		},
	],
}
