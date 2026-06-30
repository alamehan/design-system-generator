// COMPONENT · ContextMenuItemMaster (Menu) — the ATOMIC menu row from the "Context Menu (Master)"
// sheet (🔒 Master). One row = a plus Icon INSTANCE + "Option" text (+ a bound underline bar on Underline states).
// Two properties: TYPE (Regular | Bold — the label weight) × STATE (8): Basic/Underline ×
// Default/Filled/Hover/Disabled = 16 variants. Every fill/stroke/radius binds to a DS variable.
//   • Filled (Basic)     = white surface + full neutral border.
//   • Filled (Underline) = white surface + BRAND ink + a brand underline bar at the bottom.
//   • Hover              = light surface-strong background.
//   • Disabled           = muted ink, transparent.
// Showcase: 16 Variants / 2 Properties / 1 Nested Instances. (Type → columns, State → rows.)

const W = 148

const row = (textStyle: string, ink: string) => ({
	kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/xs", 6], pad: ["space/xs", "space/sm"],
	children: [
		{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink, iconSize: 18 },
		{ kind: "text", value: "Option", style: textStyle, color: ink },
	],
})

// `underline` is the bottom-bar COLOR token (present on EVERY Underline state, not just Filled).
type Cfg = { ink: string; bg?: [string, string]; border?: boolean; underline?: [string, string] }

const item = (textStyle: string, cfg: Cfg) => {
	const children: any[] = [row(textStyle, cfg.ink)]
	if (cfg.underline) children.push({ kind: "box", w: W, h: 2, fill: cfg.underline })
	const node: any = { kind: "frame", dir: "col", width: W, radius: ["radius/md", 6], children }
	if (cfg.bg) node.fill = cfg.bg
	if (cfg.border) node.stroke = ["system/border-medium", "stroke/thin", "#D1D5DB", 1]
	return node
}

const BODY = "system/text-body"
const MUTE = "system/text-mute"
const WHITE: [string, string] = ["neutral/pure-white", "#FFFFFF"]
const HOVER: [string, string] = ["system/surface-strong", "#F3F4F6"]

const STATES: Record<string, Cfg> = {
	"Basic Default": { ink: BODY },
	"Basic Filled": { ink: BODY, bg: WHITE, border: true },
	"Basic Hover": { ink: BODY, bg: HOVER },
	"Basic Disabled": { ink: MUTE },
	"Underline Default": { ink: BODY, underline: ["system/border-strong", "#D1D5DB"] },
	"Underline Filled": { ink: "brand/brand", bg: WHITE, underline: ["brand/brand", "#3B82F6"] },
	"Underline Hover": { ink: BODY, bg: HOVER, underline: ["brand/brand", "#3B82F6"] },
	"Underline Disabled": { ink: MUTE, underline: ["neutral/muted", "#E5E7EB"] },
}

const TYPES: Record<string, string> = { Regular: "body/md", Bold: "body/md-bold" }

const variants: any[] = []
for (const type of Object.keys(TYPES))
	for (const state of Object.keys(STATES))
		variants.push({ props: { type, state }, node: item(TYPES[type], STATES[state]) })

export default {
	name: "ContextMenuItemMaster",
	section: "Menu",
	description: "The atomic menu row (icon + label) used to compose context menus, dropdowns and option lists.",
	usage: "Build any menu/dropdown by stacking these rows; pick the state (default/filled/hover/disabled) per row.",
	props: { type: ["Regular", "Bold"], state: Object.keys(STATES) },
	properties: ["Type", "State"],
	nested: 0,
	variants,
}
