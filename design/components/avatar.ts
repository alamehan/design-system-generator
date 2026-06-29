// COMPONENT · Avatar (Data display) — single variant. A fixed 40px circle (radius/full) with
// centered initials. `width:40` makes it a fixed square once the text is centered inside.
export default {
	name: "Avatar",
	section: "Data display",
	props: {},
	variants: [
		{
			props: {},
			node: {
				kind: "frame", dir: "row", width: 40, align: ["CENTER", "CENTER"],
				pad: ["space/md", "space/sm"], radius: ["radius/full", 9999],
				fill: ["brand/brand-surface-soft", "#DBEAFE"],
				children: [{ kind: "text", value: "AB", style: "body/md-bold", color: "brand/brand-strong" }],
			},
		},
	],
}
