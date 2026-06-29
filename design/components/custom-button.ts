// COMPONENT · CustomButton (Actions) — neutral, low-emphasis button (no brand color). Used as
// breadcrumb segments. Two states: Default (surface) and Hover (muted gray). Source: reference
// custom-button overrides (state Default/Hover).
const shell = {
	kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
	pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
}
export default {
	name: "CustomButton",
	section: "Actions",
	props: { state: ["Default", "Hover"] },
	variants: [
		{
			props: { state: "Default" },
			node: { ...shell, fill: ["system/surface-strong", "#F3F4F6"], children: [{ kind: "text", value: "Label", style: "body/md-bold", color: "system/text-body" }] },
		},
		{
			props: { state: "Hover" },
			node: { ...shell, fill: ["neutral/muted", "#E5E7EB"], children: [{ kind: "text", value: "Label", style: "body/md-bold", color: "system/text-head" }] },
		},
	],
}
