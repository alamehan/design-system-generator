// COMPONENT · Pagination (Layout) — reference layout-03: page navigation for tables and grids.
//   Default — the DataTable footer strip (surface-strong): "Showing X-Y of Z Results" LEFT,
//             pager (first/prev · pages · next/last) CENTER, items-per-page select RIGHT.
//   Compact — the toolbar pill (white, bordered): count text + pager only, as in the benchmark
//             toolbars ("1 of 7 from 172 Results  « ‹ 1 [2] 3 4 5 › »").
// Active page button = brand fill + white text (page-btn-active tokens from the spec).
const ico = (glyph: string, ink: string, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })

const pageBtn = (n: string, active = false) => ({
	kind: "frame", dir: "row", width: 32, minHeight: 32, align: ["CENTER", "CENTER"],
	radius: ["radius/md", 6],
	...(active ? { fill: ["brand/brand", "#3B82F6"] } : {}),
	children: [{ kind: "text", value: n, style: active ? "body/md-bold" : "body/md", color: active ? "neutral/pure-white" : "system/text-body" }],
})

const navBtn = (glyph: string) => ({
	kind: "frame", dir: "row", width: 32, minHeight: 32, align: ["CENTER", "CENTER"],
	radius: ["radius/md", 6],
	children: [ico(glyph, "system/text-body", 16)],
})

const pager = () => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
	children: [
		navBtn("chevrons-left"), navBtn("chevron-left"),
		pageBtn("1"), pageBtn("2", true), pageBtn("3"), pageBtn("4"), pageBtn("5"),
		navBtn("chevron-right"), navBtn("chevrons-right"),
	],
})

export default {
	name: "Pagination",
	section: "Layout",
	description: "Page navigation: result count, first/prev · numbered pages · next/last, and (Default) an items-per-page select.",
	usage: "Default at the bottom of a DataTable; Compact inside toolbars and narrow panels.",
	props: { type: ["Default", "Compact"] },
	properties: ["Type", "Current Page", "Total Pages", "Items Per Page"],
	variants: [
		{
			props: { type: "Default" },
			node: {
				kind: "frame", dir: "row", width: 880, align: ["SPACE_BETWEEN", "CENTER"],
				pad: ["space/sm", "space/xxl"],
				fill: ["system/surface-strong", "#F3F4F6"],
				stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
				children: [
					{ kind: "text", value: "Showing 1-7 of 20 Results", style: "body/md", color: "system/text-head" },
					pager(),
					{
						kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
						children: [
							{
								kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
								pad: ["space/xs", "space/sm"], radius: ["radius/md", 6],
								fill: ["neutral/pure-white", "#FFFFFF"],
								stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
								children: [
									{ kind: "text", value: "7", style: "body/md", color: "system/text-head" },
									ico("chevron-down", "system/text-mute", 16),
								],
							},
							{ kind: "text", value: "Items per page", style: "body/md", color: "system/text-mute" },
						],
					},
				],
			},
		},
		{
			props: { type: "Compact" },
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/lg", 12],
				pad: ["space/xs", "space/lg"], radius: ["radius/md", 6],
				fill: ["neutral/pure-white", "#FFFFFF"],
				stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
				children: [
					{ kind: "text", value: "1 of 7 from 172 Results", style: "body/md", color: "system/text-head" },
					pager(),
				],
			},
		},
	],
}
