// FOUNDATION · Effects  →  Figma EFFECT STYLES (folder-nested by the "group/name" slash).
//
// Each effect is an array of shadow specs: { type, x, y, blur, spread?, color } where `color` is
// an 8-digit hex (#RRGGBBAA — the last two digits are alpha). A `frame` SpecNode references one
// of these names via its `effect` field. `spread` (optional) is how Figma draws focus/error RINGS
// (x=y=blur=0, spread=3) — see src/passes/tokens.ts → toEffect.
//
// GROUNDING: the real E-Systems shadows + focus-state rings (reference → effects.shadow:
// SM/Base/MD/Smooth and State-Focus/Error/Success). To add a shadow: add one entry (array → you
// can stack multiple shadows).
export default {
	"shadow/sm": [{ type: "DROP_SHADOW", x: 0, y: 1, blur: 2, color: "#0000000d" }],
	"shadow/base": [
		{ type: "DROP_SHADOW", x: 0, y: 1, blur: 2, color: "#0000000f" },
		{ type: "DROP_SHADOW", x: 0, y: 1, blur: 3, color: "#0000001a" },
	],
	"shadow/md": [
		{ type: "DROP_SHADOW", x: 0, y: 2, blur: 4, color: "#0000000f" },
		{ type: "DROP_SHADOW", x: 0, y: 4, blur: 6, color: "#0000001a" },
	],
	"shadow/smooth": [
		{ type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 1, color: "#00000005" },
		{ type: "DROP_SHADOW", x: 0, y: 2, blur: 16, color: "#212b3614" },
	],
	// Focus-state rings — flat colored halo (no offset/blur, 3px spread).
	"ring/focus": [{ type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 3, color: "#DBEAFEff" }],
	"ring/error": [{ type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 3, color: "#FEE2E2ff" }],
	"ring/success": [{ type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 3, color: "#DCFCE7ff" }],
}
