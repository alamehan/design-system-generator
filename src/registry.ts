// Shared in-memory registries, rebuilt on every run.
// REG maps token names -> { value/hex, variable } so the renderer can bind nodes
// to real Figma variables (with a literal fallback when the variable is missing).

export type ColorEntry = { hex: string; variable: any | null }
export type NumEntry = { value: number; variable: any | null }
export type TypoSpec = { family: string; weight: number; size: number; line: number }

export const REG = {
	colors: new Map<string, ColorEntry>(),
	numbers: new Map<string, NumEntry>(),
	textStyles: new Map<string, string>(), // token name -> Figma style id
	effectStyles: new Map<string, string>(),
	// Gradient paint styles: name -> { id (Figma paint-style id, or null under the stub / no API),
	// paint (the pre-resolved, variable-bound GRADIENT_LINEAR paint used to fill nodes directly) }.
	paintStyles: new Map<string, { id: string | null; paint: any }>(),
	reset() {
		this.colors.clear()
		this.numbers.clear()
		this.textStyles.clear()
		this.effectStyles.clear()
		this.paintStyles.clear()
	},
}

// Font families + typography specs resolved from the schema meta/tokens.
export const CFG: { sans: string; mono: string } = { sans: "Inter", mono: "Roboto Mono" }
export const TYPO = new Map<string, TypoSpec>()

// Built component masters, keyed by component name.
export type MasterEntry = {
	node: any // ComponentNode or ComponentSetNode
	variants: Array<{ props: Record<string, string>; component: any }>
}
export const MASTERS = new Map<string, MasterEntry>()

// Rendered page roots, keyed by page name. Populated by buildPages so the headless
// harness can introspect the actual rendered tree (instances, overrides) — not just counts.
export type PageEntry = { node: any }
export const PAGES = new Map<string, PageEntry>()

// Rendered showcase CARD roots, keyed by component name. Populated by buildShowcase (the "DSG ·
// Showcase" documentation page). Lets the harness verify counts + that showcase paints are bound.
export const SHOWCASES = new Map<string, PageEntry>()
