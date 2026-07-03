// COMPONENT · Avatar (Foundations) — reference asset-01: the circular user picture, at the real
// token sizes (sizeMap xs24 sm32 md40 lg64 xl128). The reference ships 41 persona ILLUSTRATIONS
// (image assets a data-document cannot embed), so the DSG master renders the PLACEHOLDER persona —
// a `user` glyph on a soft surface inside a bordered circle — and real screens swap the image on
// the instance in Figma. Used by AppBar, TableRow(OnlyPhoto), cards and panels.
//
// The circle: fixed width + `minHeight` floor + centered content = a true px×px circle without
// spacer hacks (pad tokens couldn't hit arbitrary per-size paddings).
const SIZES: Array<{ size: string; px: number; glyph: number }> = [
	{ size: "XS", px: 24, glyph: 14 },
	{ size: "SM", px: 32, glyph: 18 },
	{ size: "MD", px: 40, glyph: 22 },
	{ size: "LG", px: 64, glyph: 36 },
	{ size: "XL", px: 128, glyph: 72 },
]

const v = ({ size, px, glyph }: { size: string; px: number; glyph: number }) => ({
	props: { size },
	node: {
		kind: "frame", dir: "row", width: px, minHeight: px, align: ["CENTER", "CENTER"],
		radius: ["radius/full", 9999],
		fill: ["system/surface-strong", "#F3F4F6"],
		stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
		children: [
			{ kind: "instance", component: "Icon", props: { glyph: "user" }, iconColor: "system/text-mute", iconSize: glyph },
		],
	},
})

export default {
	name: "Avatar",
	section: "Foundations",
	description: "Circular user picture at the five token sizes; the placeholder persona (user glyph) stands in for the reference's illustration assets.",
	usage: "AppBar account area, table photo cells, member lists, cards and panels. Swap the instance image per user in Figma.",
	props: { size: SIZES.map((s) => s.size) },
	properties: ["Size", "Variant"],
	variants: SIZES.map(v),
}
