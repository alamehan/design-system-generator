// COMPONENT · StatusChip (Feedback) — matches the "Chips Status" sheet: a read-only pill whose color
// presets convey a status. 11 types, full-radius pill, thin border, surface-soft bg + strong text.
// Drawn inline (0 nested instances).
const v = (type: string, bg: any, border: any, ink: any) => ({
	props: { type },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/xxs", "space/lg"], radius: ["radius/full", 9999],
		fill: bg, stroke: [border[0], "stroke/thin", border[1], 1],
		children: [{ kind: "text", value: "Status", style: "body/md-bold", color: ink }],
	},
})

export default {
	name: "StatusChip",
	section: "Feedback",
	description: "A read-only status indicator with a semantic color preset per status.",
	usage: "Show record state (active, error, pending…) in tables, lists and headers. Not interactive.",
	props: { type: ["Default", "Brand", "Success", "Warning", "Error", "Info", "Sem-Teal", "Sem-Lime", "Sem-Indigo", "Sem-Yellow", "Black"] },
	properties: ["Type", "Label"],
	variants: [
		v("Default", ["system/surface-strong", "#F3F4F6"], ["system/border-strong", "#D1D5DB"], "system/text-head"),
		v("Brand", ["brand/brand-surface-soft", "#DBEAFE"], ["brand/brand", "#3B82F6"], "brand/brand-strong"),
		v("Success", ["semantic/success-surface-soft", "#DCFCE7"], ["semantic/success", "#22C55E"], "semantic/success-strong"),
		v("Warning", ["semantic/warning-surface-soft", "#FEF3C7"], ["semantic/warning", "#F59E0B"], "semantic/warning-strong"),
		v("Error", ["semantic/error-surface-soft", "#FEE2E2"], ["semantic/error", "#EF4444"], "semantic/error-strong"),
		v("Info", ["semantic/info-surface-soft", "#E0F2FE"], ["semantic/info", "#0EA5E9"], "semantic/info-strong"),
		v("Sem-Teal", ["semantic/sem-teal-surface-soft", "#CCFBF1"], ["semantic/sem-teal", "#14B8A6"], "semantic/sem-teal-strong"),
		v("Sem-Lime", ["semantic/sem-lime-surface-soft", "#ECFCCB"], ["semantic/sem-lime", "#84CC16"], "semantic/sem-lime-strong"),
		v("Sem-Indigo", ["semantic/sem-indigo-surface-soft", "#E0E7FF"], ["semantic/sem-indigo", "#6366F1"], "semantic/sem-indigo-strong"),
		v("Sem-Yellow", ["semantic/sem-yellow-surface-soft", "#FEF9C3"], ["semantic/sem-yellow", "#FACC15"], "semantic/sem-yellow-strong"),
		v("Black", ["neutral/pure-black", "#000000"], ["neutral/pure-black", "#000000"], "neutral/pure-white"),
	],
}
