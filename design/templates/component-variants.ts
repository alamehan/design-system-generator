// ┌── TEMPLATE · multi-variant component (the most common shape) ───────────────────────────────┐
// │ COPY this file to design/components/<name>.ts, rename, fill in, then register it in           │
// │ design/components/index.ts (import + add to the array). Run `npm run check` — the generic     │
// │ assertions + the auto-showcase verify it. NOTHING in src/ needs to change.                    │
// │                                                                                               │
// │ This file is NOT built (templates/ is not imported by design/index.ts) — it's a reference.    │
// └───────────────────────────────────────────────────────────────────────────────────────────┘
//
// THE PATTERN (everything a component needs):
//   • props        → the VARIANT axes. Key order matters for the showcase grid:
//                    axis[0] = columns, axis[1] = rows (e.g. type → columns, state → rows).
//   • properties   → showcase metadata only: the full Figma property list (counts as "N Properties").
//   • description  → one concise sentence (proper English) — shown in the showcase card.
//   • usage        → "when to use" — shown after "When to use —" in the card.
//   • variants[]   → one { props, node } per cell. EVERY token value carries a [token, literalFallback]
//                    pair so a missing token degrades instead of crashing. Bind EVERYTHING (fill,
//                    stroke, stroke-weight, pad, gap, radius, text style + color) — never a raw value.
//
// ICONS: never draw an icon inline. Place an INSTANCE of the Icon component and recolor it per context:
//   { kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: someColorToken }
// Glyph names must exist in the embedded Tabler set (src/icons.generated.ts → run scripts/gen-icons.mjs
// to add more). `assert-icons` fails loud on a typo.

// Small authoring helper — the exported `variants` is still plain DATA (the engine never sees this fn).
const v = (type: string, state: string, fill: any, ink: string, opts: any = {}) => ({
	props: { type, state },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
		...(fill ? { fill } : {}), // omit `fill` entirely for a transparent (e.g. Ghost) variant
		...(opts.stroke ? { stroke: opts.stroke } : {}), // ["colorTok","weightTok","hexFb",weightFb]
		...(opts.effect ? { effect: opts.effect } : {}), // an effect-style token name, e.g. "shadow/base"
		children: [
			{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink },
			{ kind: "text", value: "Label", style: "body/md-bold", color: ink },
		],
	},
})

export default {
	name: "TemplateComponent", // unique; this is what `instance.component` references on pages
	section: "Actions", // grouping label (Actions / Forms / Navigation / Feedback / Containers / …)
	description: "One concise sentence describing what this component is, in proper English.",
	usage: "When to use it — the situation a designer should reach for this.",
	props: { type: ["Filled", "Outlined"], state: ["Default", "Hover", "Disabled"] }, // axis[0]=cols, axis[1]=rows
	properties: ["Type", "State", "Label", "Icon"], // showcase "N Properties" count (declare the real prop list)
	variants: [
		v("Filled", "Default", ["brand/brand", "#3B82F6"], "neutral/pure-white"),
		v("Filled", "Hover", ["component/button-hover", "#2563EB"], "neutral/pure-white"),
		v("Filled", "Disabled", ["neutral/muted", "#E5E7EB"], "system/text-mute"),
		v("Outlined", "Default", ["neutral/pure-white", "#FFFFFF"], "brand/brand", { stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1] }),
		v("Outlined", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], "brand/brand", { stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1] }),
		v("Outlined", "Disabled", ["neutral/muted", "#E5E7EB"], "system/text-mute", { stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1] }),
	],
}
