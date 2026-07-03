// COMPONENT · AppBar (Layout) — reference layout-01: the fixed top bar every full page starts
// with. White surface + soft bottom rule; LEFT the brand wordmark, RIGHT the action cluster
// (locale chip · notification chip · avatar + name/role + chevron), matching the benchmark
// screenshots. The wordmark is TEXT + an orange accent mark (the real logo is an image asset a
// data-document cannot embed). One variant (the reference's OtherUser/impersonation state is a
// banner overlay — deferred until a page needs it).
const ico = (glyph: string, ink: string, size = 20) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })

// 40×40 soft squircle that wraps a top-bar action (flag / bell) — the screenshots' icon chips.
const chip = (child: any) => ({
	kind: "frame", dir: "row", width: 40, minHeight: 40, align: ["CENTER", "CENTER"],
	radius: ["radius/lg", 10], fill: ["system/surface-strong", "#F3F4F6"],
	children: [child],
})

export default {
	name: "AppBar",
	section: "Layout",
	description: "Top navigation bar: brand wordmark left; locale, notifications and the account area (avatar + name/role) right.",
	usage: "Render once at the top of every full page. Page-specific actions belong in Panel headers, not here.",
	props: {},
	properties: ["Type"],
	variants: [
		{
			props: {},
			node: {
				kind: "frame", dir: "col", width: 1200, align: ["MIN", "MIN"],
				fill: ["neutral/pure-white", "#FFFFFF"],
				children: [
					{
						kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"],
						pad: ["space/md", "space/xxl"],
						children: [
							// brand wordmark (text + orange accent mark)
							{
								kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
								children: [
									{ kind: "text", value: "Elabram", style: "title/lg-bold", color: "brand/elabram-blue" },
									{ kind: "box", w: 14, h: 4, radius: ["radius/full", 9999], fill: ["brand/elabram-orange", "#F97316"] },
								],
							},
							// action cluster
							{
								kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/md", 10],
								children: [
									chip({ kind: "box", w: 20, h: 20, radius: ["radius/full", 9999], fill: ["component/flag-id-red", "#EF4444"] }),
									chip(ico("bell", "brand/brand", 20)),
									{
										kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
										children: [
											{ kind: "instance", component: "Avatar", props: { size: "MD" } },
											{
												kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
												children: [
													{ kind: "text", value: "Raihan Allaam", style: "body/md-bold", color: "system/text-head" },
													{ kind: "text", value: "Key Account", style: "body/sm", color: "system/text-mute" },
												],
											},
											ico("chevron-down", "brand/brand", 18),
										],
									},
								],
							},
						],
					},
					{ kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" },
				],
			},
		},
	],
}
