// COMPONENT · Tabs (Navigation) — the "Tab Switch" sheet. 7 Variants / 1 Property / 4 Nested each.
// Per the design intent the tab families now COMPOSE existing components (instances), not raw glyphs:
//   • Basic Icon Only      → IconButton instances (active = Elevated white+shadow, inactive = Ghost), ink recolored.
//   • Basic Text Only      → Button instances with BOTH icons hidden, label "Option", ink recolored.
//   • Basic Icon and Text  → Button instances with the RIGHT icon hidden (left glyph + label), ink recolored.
//   • Underline *          → ContextMenuItemMaster instances (active = "Underline Filled", inactive = "Underline
//                            Default"), hiding the text (Icon Only) or the icon (Text Only).
//   • Replace Me           → 4 brand placeholder tabs (Icon instances) — a design slot, kept as-is.
// The active tab is the first; the other three are inactive. Every nested component is already fully
// token-bound, so Tabs inherits binding-completeness for free.

const BODY = "system/text-body"
const MUTE = "system/text-mute"
const BRAND = "brand/brand"
const WHITE: [string, string] = ["neutral/pure-white", "#FFFFFF"]
const TRACK: [string, string] = ["system/surface-strong", "#F3F4F6"]

// ---- Replace Me (placeholder slot — Icon instances) ----
const ic = (g: string, c: string, s = 18) => ({ kind: "instance", component: "Icon", props: { glyph: g }, iconColor: c, iconSize: s })
const tx = (v: string, c: string, st = "body/md") => ({ kind: "text", value: v, style: st, color: c })
const replaceTab = () => ({ kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/xs", 6], pad: ["space/xs", "space/sm"], radius: ["radius/md", 6], stroke: [BRAND, "stroke/thin", "#3B82F6", 1], children: [ic("layout-grid", BRAND, 16), tx("Replace Me", BRAND, "body/sm-bold")] })
const replaceRow = () => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [replaceTab(), replaceTab(), replaceTab(), replaceTab()] })

// ---- Basic family (segmented track holding component instances) ----
// active tab = Elevated (white pill + shadow), inactive = Ghost (transparent); ink recolored to body/mute.
const iconBtnTab = (active: boolean) => ({
	kind: "instance", component: "IconButton",
	props: { type: active ? "Elevated" : "Ghost", state: "Default" },
	iconColor: active ? BODY : MUTE,
})
// withIcon=false → Text Only (hide BOTH icons by name); withIcon=true → Icon and Text (hide the RIGHT icon by index).
const btnTab = (active: boolean, withIcon: boolean) => ({
	kind: "instance", component: "Button",
	props: { type: active ? "Elevated" : "Ghost", state: "Default" },
	overrides: { text: "Option" },
	recolor: { text: [active ? BODY : MUTE, active ? "#374151" : "#6B7280"] },
	iconColor: active ? BODY : MUTE,
	hide: withIcon ? [2] : ["Icon"],
})
const basicTrack = (tab: (active: boolean) => any) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/3xs", 2],
	pad: ["space/3xs", "space/3xs"], radius: ["radius/lg", 10], fill: TRACK,
	children: [tab(true), tab(false), tab(false), tab(false)],
})

// ---- Underline family (ContextMenuItemMaster instances; hide text/icon per type) ----
const underTab = (active: boolean, hide: any) => ({
	kind: "instance", component: "ContextMenuItemMaster",
	props: { type: "Regular", state: active ? "Underline Filled" : "Underline Default" },
	...(hide ? { hide } : {}),
})
const underRow = (hide: any) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "MIN"], gap: ["space/sm", 8],
	children: [underTab(true, hide), underTab(false, hide), underTab(false, hide), underTab(false, hide)],
})

export default {
	name: "Tabs",
	section: "Navigation",
	description: "A tab switcher for toggling between views — segmented (filled) or underline style, icon and/or text.",
	usage: "Switch between sibling views/panels; use segmented for compact toolbars, underline for page-level sections.",
	props: { type: ["Replace Me", "Basic Icon Only", "Basic Text Only", "Basic Icon and Text", "Underline Icon Only", "Underline Text Only", "Underline Icon and Text"] },
	properties: ["Type"],
	nested: 4,
	variants: [
		{ props: { type: "Replace Me" }, node: replaceRow() },
		{ props: { type: "Basic Icon Only" }, node: basicTrack(iconBtnTab) },
		{ props: { type: "Basic Text Only" }, node: basicTrack((a: boolean) => btnTab(a, false)) },
		{ props: { type: "Basic Icon and Text" }, node: basicTrack((a: boolean) => btnTab(a, true)) },
		{ props: { type: "Underline Icon Only" }, node: underRow(["TEXT"]) },
		{ props: { type: "Underline Text Only" }, node: underRow(["Icon"]) },
		{ props: { type: "Underline Icon and Text" }, node: underRow(null) },
	],
}
