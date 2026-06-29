// COMPONENT · Chip (Data display) — Brand / Success / Warning. Pill-shaped (radius/full),
// each variant is a soft surface + matching border + bold label, all from the same role family.
export default {
	name: "Chip",
	section: "Data display",
	props: { type: ["Brand", "Success", "Warning"] },
	variants: [
		{
			props: { type: "Brand" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/3xs", "space/sm"], radius: ["radius/full", 9999],
				fill: ["brand/brand-surface-soft", "#DBEAFE"], stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
				children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "brand/brand-strong" }],
			},
		},
		{
			props: { type: "Success" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/3xs", "space/sm"], radius: ["radius/full", 9999],
				fill: ["semantic/success-surface-soft", "#DCFCE7"], stroke: ["semantic/success", "stroke/thin", "#22C55E", 1],
				children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "semantic/success-strong" }],
			},
		},
		{
			props: { type: "Warning" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/3xs", "space/sm"], radius: ["radius/full", 9999],
				fill: ["semantic/warning-surface-soft", "#FEF3C7"], stroke: ["semantic/warning", "stroke/thin", "#F59E0B", 1],
				children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "semantic/warning-strong" }],
			},
		},
	],
}
