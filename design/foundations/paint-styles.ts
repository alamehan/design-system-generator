// FOUNDATION · paint-styles — gradient PAINT styles (the "paint-styles.gradients" group of the
// raw E-Systems token export). Each entry becomes a Figma paint style "Gradients/<name>" whose
// stops are BOUND to the gradient/gd-* stop variables (so a gradient re-themes like every other
// paint), with a literal hex fallback resolved from those same tokens at build time.
//
// Stop model (engine-agnostic, pure data): an ordered list of { token?, hex?, position }.
//   • token    → a gradient/gd-* semantic color (resolved to variable + hex via REG at build time)
//   • hex      → a literal color (only for hardcoded gradients with no token, e.g. Instagram)
//   • position → 0..1 along the gradient axis
// from/to is a 2-stop shorthand; multi-stop gradients list every stop. Mirrors reference
// paint-styles.gradients. The radial "Soft Linear *", gradient-border "Border *", and the
// under-specified Gold / Grad Blur / Bubble Chat / brand-specific reds are deferred to GRAD-b.

export type GradientStop = { token?: string; hex?: string; position: number }
export type GradientStyle = { name: string; stops: GradientStop[] }

// bare "gd-x" in the reference → the real semantic token name "gradient/gd-x".
const T = (bare: string) => `gradient/${bare}`

// 2-stop shorthand (reference from/to).
const pair = (name: string, from: string, to: string): GradientStyle => ({
	name,
	stops: [
		{ token: T(from), position: 0 },
		{ token: T(to), position: 1 },
	],
})

// N evenly-spaced token stops.
const multi = (name: string, bares: string[]): GradientStyle => ({
	name,
	stops: bares.map((b, i) => ({ token: T(b), position: bares.length === 1 ? 0 : i / (bares.length - 1) })),
})

const AI = ["gd-elabram-ai-1", "gd-elabram-ai-2", "gd-elabram-ai-3", "gd-elabram-ai-4", "gd-elabram-ai-5"]

const paintStyles: GradientStyle[] = [
	pair("Grad Mute Soft", "gd-mute-soft-start", "gd-mute-soft-end"),
	pair("Grad Mute Strong", "gd-mute-strong-start", "gd-mute-strong-end"),
	pair("Grad Brand Soft", "gd-brand-soft-start", "gd-brand-soft-end"),
	pair("Grad Brand Strong", "gd-brand-strong-start", "gd-brand-strong-end"),
	pair("Grad Green Soft", "gd-green-soft-start", "gd-green-soft-end"),
	pair("Grad Green Strong", "gd-green-strong-start", "gd-green-strong-end"),
	pair("Grad Amber", "gd-amber-start", "gd-amber-end"),
	pair("Grad Red Soft", "gd-red-soft-start", "gd-red-soft-end"),
	pair("Grad Red Strong", "gd-red-strong-start", "gd-red-strong-end"),
	pair("Grad Indigo", "gd-indigo-start", "gd-indigo-end"),
	pair("Grad Sky", "gd-sky-start", "gd-sky-end"),
	pair("Grad Elabram Accent", "gd-elabram-blue", "gd-elabram-orange"),
	multi("Grad Elabram AI Outlined", AI),
	multi("Grad Elabram AI Filled", AI),
	{
		name: "Grad Instagram",
		stops: [
			{ hex: "#f09433", position: 0 },
			{ hex: "#e6683c", position: 0.25 },
			{ hex: "#dc2743", position: 0.5 },
			{ hex: "#cc2366", position: 0.75 },
			{ hex: "#bc1888", position: 1 },
		],
	},
]

export default paintStyles
