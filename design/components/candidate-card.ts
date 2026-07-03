// COMPONENT · CandidateCard (Data display) — reference composite-08: the candidate summary card
// of the directory GRID view (benchmark Index-3). Anatomy per the spec: profile head (Avatar +
// two-line name link + match/social chips + headline chip), divider, contact info rows, work
// experience (InfoBlock Experience — composition over redrawing), education, and the result-tag
// row. Card tokens per spec: white, border-strong, radius-md, shadow/smooth, y-lg x-xxl padding.
// Two types: Default (placeholder texts) and Example (a filled persona) — as in the reference.
const ico = (glyph: string, ink: string, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })
const mutedRow = (glyph: string, v: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
	children: [ico(glyph, "system/text-body", 16), { kind: "text", value: v, style: "body/sm", color: "system/text-head" }],
})
const pill = (v: string, fillTok: [string, string], inkTok: string, strokeTok?: [string, string, string, number]) => ({
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
	pad: ["space/3xs", "space/sm"], radius: ["radius/md", 4],
	fill: fillTok,
	...(strokeTok ? { stroke: strokeTok } : {}),
	children: [{ kind: "text", value: v, style: "label/sm-bold", color: inkTok }],
})
const divider = () => ({ kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" })
const exp = () => ({ kind: "instance", component: "InfoBlock", props: { type: "Experience" } })

const card = (name1: string, name2: string, match: string, phone: string, email: string) => ({
	kind: "frame", dir: "col", width: 320, align: ["MIN", "MIN"], gap: ["space/lg", 12],
	pad: ["space/lg", "space/xxl"], radius: ["radius/md", 6],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-strong", "stroke/thin", "#9CA3AF", 1],
	effect: "shadow/smooth",
	children: [
		// profile head: avatar LEFT, two-line name link + chips RIGHT
		{
			kind: "frame", dir: "row", width: "fill", align: ["MIN", "MIN"], gap: ["space/sm", 8],
			children: [
				{ kind: "instance", component: "Avatar", props: { size: "LG" } },
				{
					kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
					children: [
						{ kind: "text", value: name1, style: "body/md-bold", color: "brand/brand" },
						{ kind: "text", value: name2, style: "body/md-bold", color: "brand/brand" },
						{
							kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
							children: [
								pill(match, ["semantic/warning-surface-soft", "#FEF3C7"], "semantic/warning-strong"),
								pill("in 1,2k", ["brand/brand-surface-soft", "#DBEAFE"], "brand/brand-strong"),
							],
						},
						pill("Internship Hunt", ["semantic/success-surface-soft", "#DCFCE7"], "semantic/success-strong", ["semantic/success", "stroke/thin", "#22C55E", 1]),
					],
				},
			],
		},
		divider(),
		// contact + salary info rows
		{
			kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/xs", 6],
			children: [mutedRow("user", phone), mutedRow("mail", email), mutedRow("calendar", "IDR 12.000.000 · Gross")],
		},
		divider(),
		// work experience (InfoBlock Experience rows) + education
		{
			kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/sm", 8],
			children: [exp(), exp(), { kind: "text", value: "See More", style: "body/sm-bold", color: "brand/brand" }],
		},
		divider(),
		// result tags
		{
			kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
			children: [
				pill("Result Tag", ["semantic/warning-surface-strong", "#FDE68A"], "system/text-head"),
				pill("Result Tag", ["semantic/warning-surface-strong", "#FDE68A"], "system/text-head"),
			],
		},
	],
})

export default {
	name: "CandidateCard",
	section: "Data display",
	description: "Candidate summary card for grid/list views: avatar, two-line name link, match/social chips, contact rows, experience and result tags.",
	usage: "Render in the directory grid or a panel body; keep at most 5 info rows visible and fold the rest behind See More.",
	props: { type: ["Default", "Example"] },
	properties: ["Type", "Selected"],
	variants: [
		{ props: { type: "Default" }, node: card("Fully Candidate Name", "(Max 2 Line)", "PC", "Phone Number", "Email") },
		{ props: { type: "Example" }, node: card("Christopher Aditya", "Rama Walker Sant...", "72%", "(+62) 813-5678-1234", "christopher_aditya@mail.c...") },
	],
}
