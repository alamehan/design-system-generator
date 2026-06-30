// COMPONENT · StatusChip (Feedback) — the "Chips Status" sheet: a read-only pill whose color preset
// conveys a status. Per the design intent it REUSES the Chip component (variant MD-1) and only swaps
// the color → every StatusChip variant is an INSTANCE of Chip{style:Colored, type:MD-1}, recolored via
// the per-instance `recolor` (fill/stroke/text) + `iconColor` overrides, with the label set to "Status".
// 11 color presets. 1 Nested Instance (the Chip) — which itself carries the bolt + info-circle glyphs.
// Showcase: 11 Variants / 1 Properties / 1 Nested Instances.

// surf = pill background (surface-soft) · line = border + icon (status mid) · ink = label (status strong).
// The Chip instance is WRAPPED in a transparent hug frame: a component variant is built INTO a
// ComponentNode by rendering its CHILDREN, so the instance must be a child (a bare-instance root would
// never be created → 0 nested). The wrapper is invisible (hug, no fill/pad) → visually just the chip.
const v = (type: string, surf: [string, string], line: [string, string], ink: [string, string]) => ({
	props: { type },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		children: [
			{
				kind: "instance", component: "Chip", props: { style: "Colored", type: "MD-1" },
				overrides: { text: "Status" },
				recolor: { fill: surf, stroke: [line[0], "stroke/thin", line[1], 1], text: ink },
				iconColor: line[0],
			},
		],
	},
})

export default {
	name: "StatusChip",
	section: "Feedback",
	description: "A read-only status indicator with a semantic color preset per status — a recolored Chip (MD-1).",
	usage: "Show record state (active, error, pending…) in tables, lists and headers. Not interactive.",
	props: { type: ["Default", "Brand", "Success", "Warning", "Error", "Info", "Sem-Teal", "Sem-Lime", "Sem-Indigo", "Sem-Yellow", "Sem-Black"] },
	properties: ["Type"],
	nested: 1,
	variants: [
		v("Default", ["system/surface-strong", "#F3F4F6"], ["system/border-strong", "#D1D5DB"], ["system/text-head", "#111827"]),
		v("Brand", ["brand/brand-surface-soft", "#DBEAFE"], ["brand/brand", "#3B82F6"], ["brand/brand-strong", "#1E40AF"]),
		v("Success", ["semantic/success-surface-soft", "#DCFCE7"], ["semantic/success", "#22C55E"], ["semantic/success-strong", "#15803D"]),
		v("Warning", ["semantic/warning-surface-soft", "#FEF3C7"], ["semantic/warning", "#F59E0B"], ["semantic/warning-strong", "#B45309"]),
		v("Error", ["semantic/error-surface-soft", "#FEE2E2"], ["semantic/error", "#EF4444"], ["semantic/error-strong", "#B91C1C"]),
		v("Info", ["semantic/info-surface-soft", "#E0F2FE"], ["semantic/info", "#0EA5E9"], ["semantic/info-strong", "#0369A1"]),
		v("Sem-Teal", ["semantic/sem-teal-surface-soft", "#CCFBF1"], ["semantic/sem-teal", "#14B8A6"], ["semantic/sem-teal-strong", "#0F766E"]),
		v("Sem-Lime", ["semantic/sem-lime-surface-soft", "#ECFCCB"], ["semantic/sem-lime", "#84CC16"], ["semantic/sem-lime-strong", "#4D7C0F"]),
		v("Sem-Indigo", ["semantic/sem-indigo-surface-soft", "#E0E7FF"], ["semantic/sem-indigo", "#6366F1"], ["semantic/sem-indigo-strong", "#3730A3"]),
		v("Sem-Yellow", ["semantic/sem-yellow-surface-soft", "#FEF9C3"], ["semantic/sem-yellow", "#FACC15"], ["semantic/sem-yellow-strong", "#A16207"]),
		v("Sem-Black", ["neutral/pure-black", "#000000"], ["neutral/pure-black", "#000000"], ["neutral/pure-white", "#FFFFFF"]),
	],
}
