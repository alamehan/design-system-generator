// FOUNDATION · Typography  →  Figma TEXT STYLES (folder-nested by the "group/name" slash).
//
//   family · "sans" | "mono" — resolved against meta.fonts (so "sans" → "Fustat" here).
//   weight · numeric; mapped to a Figma style name (700→Bold, 600→Semi Bold, 500→Medium,
//            else Regular) in BOTH src/passes/tokens.ts and src/render/specnode.ts.
//   size   · font size in px.   line · line-height in px.
//
// A `text` SpecNode references one of these names via its `style` field.
//
// To add a type style: add one entry; pick a family that exists in meta.fonts and a weight
// the font actually ships (the engine loads the font before applying it).
export default {
	"title/md": { family: "sans", weight: 700, size: 18, line: 24 },
	"body/md": { family: "sans", weight: 400, size: 14, line: 20 },
	"body/md-bold": { family: "sans", weight: 700, size: 14, line: 20 },
	"body/sm": { family: "sans", weight: 400, size: 12, line: 16 },
	"label/sm-bold": { family: "sans", weight: 700, size: 11, line: 16 },
}
