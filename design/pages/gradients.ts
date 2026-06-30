// PAGE · Gradients — a visual proof sheet for Fase GRAD. One labelled swatch per gradient paint
// style (design/foundations/paint-styles). Each swatch is a `box` filled with a `gradient` (the new
// SpecNode fill kind) bound to the gradient/gd-* stop variables. Rendered as its own tagged Figma
// page "DSG · Gradients" so it can be eyeballed without touching any component.
import paintStyles from "../foundations/paint-styles"

const swatch = (name: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 12],
	children: [
		{ kind: "box", w: 200, h: 44, radius: ["radius/md", 8], gradient: name },
		{ kind: "text", value: name, style: "body/md-bold", color: "system/text-head" },
	],
})

export default {
	name: "Gradients",
	node: {
		kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"],
		pad: ["space/xxl", "space/xxl"], gap: ["space/sm", 12],
		fill: ["system/surface-soft", "#F9FAFB"],
		children: [
			{ kind: "text", value: "Gradient paint styles", style: "title/md", color: "system/text-head" },
			...paintStyles.map((g) => swatch(g.name)),
		],
	},
}
