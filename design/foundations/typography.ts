// FOUNDATION · Typography  →  Figma TEXT STYLES (folder-nested by the "group/name" slash).
//
//   family · "sans" | "mono" — resolved against meta.fonts (so "sans" → "Fustat" here).
//   weight · numeric; mapped to a Figma style name (700→Bold, 600→Semi Bold, 500→Medium,
//            else Regular) in BOTH src/passes/tokens.ts and src/render/specnode.ts.
//   size   · font size in px.   line · line-height in px.
//
// A `text` SpecNode references one of these names via its `style` field. Convention: each size
// ships a regular (400) and a "-bold" (700) variant. (letterSpacing exists in the source but the
// engine doesn't consume it yet — see docs/07 §6.)
//
// GROUNDING: the real E-Systems type scale (reference → typography.text-styles, regular + bold).
// To add a type style: add one entry; pick a family in meta.fonts + a weight the font ships.
export default {
	"label/sm": { family: "sans", weight: 400, size: 11, line: 16 },
	"label/sm-bold": { family: "sans", weight: 700, size: 11, line: 16 },
	"body/sm": { family: "sans", weight: 400, size: 12, line: 16 },
	"body/sm-bold": { family: "sans", weight: 700, size: 12, line: 16 },
	"body/md": { family: "sans", weight: 400, size: 14, line: 20 },
	"body/md-bold": { family: "sans", weight: 700, size: 14, line: 20 },
	"body/lg": { family: "sans", weight: 400, size: 16, line: 24 },
	"body/lg-bold": { family: "sans", weight: 700, size: 16, line: 24 },
	"title/md": { family: "sans", weight: 400, size: 18, line: 24 },
	"title/md-bold": { family: "sans", weight: 700, size: 18, line: 24 },
	"title/lg": { family: "sans", weight: 400, size: 22, line: 28 },
	"title/lg-bold": { family: "sans", weight: 700, size: 22, line: 28 },
}
