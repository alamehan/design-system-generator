// Icon-glyph assertion (Fase I). Components render REAL Tabler glyphs via figma.createNodeFromSvg;
// the glyph is selected by an `icon` node's `glyph` field. This validates — HEADLESSLY, without a
// Figma runtime — that every referenced glyph actually exists in the embedded Tabler set
// (src/icons.generated.ts). It catches the exact failure the user warned about: a hallucinated /
// mistyped icon name that would silently render nothing (or fall back) in real Figma.
//
// Returns string[] of failures (empty = green).

import { hasIcon } from "../src/icons"

export function checkIcons(schema: any): string[] {
	const errors: string[] = []
	const walk = (n: any, where: string) => {
		if (!n || typeof n !== "object") return
		if (n.kind === "icon" && n.glyph != null && !hasIcon(n.glyph))
			errors.push(`${where}: icon glyph "${n.glyph}" is not in the embedded Tabler set — fix the name or add it to scripts/gen-icons.mjs`)
		// the two INSTANCE-side glyph selectors: Icon's props.glyph and the iconGlyph swap override
		if (n.kind === "instance") {
			if (n.component === "Icon" && n.props && n.props.glyph != null && !hasIcon(n.props.glyph))
				errors.push(`${where}: Icon instance glyph "${n.props.glyph}" is not in the embedded Tabler set`)
			if (n.iconGlyph != null && !hasIcon(n.iconGlyph))
				errors.push(`${where}: iconGlyph swap "${n.iconGlyph}" is not in the embedded Tabler set`)
		}
		for (const ch of n.children || []) walk(ch, where)
	}
	for (const c of schema.components || []) for (const v of c.variants || []) walk(v.node, `component ${c.name}`)
	for (const p of schema.pages || []) walk(p.node, `page ${p.name}`)
	return errors
}
