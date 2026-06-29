// FOUNDATION · Dimensions  →  Figma collection "3. Dimensions" (one mode per meta.densityModes).
//
// Spacing scale, with a value per density mode. `space/*` names scope to GAP + WIDTH_HEIGHT
// (see src/passes/tokens.ts → numberScopes), so they appear under Gap and Sizing in Figma.
//
// RULE (modes are meaningful): Compact must actually differ from Standard for at least one
// token. The raw source has Standard == Compact (a reserved slot — see docs/07 §7); the Compact
// tightening below is OUR design decision so the mode is functional.
//
// GROUNDING: step names + Standard values are the real E-Systems spacing scale
// (reference → spacing.standard: none..3xl). To add a step: one entry with a value per density mode.
export default {
	"space/none": { Standard: 0, Compact: 0 },
	"space/3xs": { Standard: 2, Compact: 2 },
	"space/xxs": { Standard: 4, Compact: 2 },
	"space/xs": { Standard: 6, Compact: 4 },
	"space/sm": { Standard: 8, Compact: 6 },
	"space/md": { Standard: 10, Compact: 8 },
	"space/lg": { Standard: 12, Compact: 8 },
	"space/xl": { Standard: 14, Compact: 10 },
	"space/xxl": { Standard: 16, Compact: 12 },
	"space/3xl": { Standard: 32, Compact: 24 },
}
