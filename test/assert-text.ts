// Text-wrap hygiene. A TEXT node whose width is FILL-controlled MUST use textAutoResize="HEIGHT"
// so it wraps to its container; if it keeps WIDTH_AND_HEIGHT it hugs its content on one line and
// overflows the parent (the "card body text runs off the card" bug). The stub records both fields,
// so this catches the regression headlessly. Returns string[] of failures (empty = green).

import { MASTERS, PAGES } from "../src/registry"

export function checkTextWrap(_schema: any): string[] {
	const errors: string[] = []
	const visit = (node: any, owner: string) => {
		if (!node || typeof node !== "object") return
		if (node.type === "TEXT" && node.layoutSizingHorizontal === "FILL" && node.textAutoResize !== "HEIGHT")
			errors.push(
				`${owner}: FILL text "${node.characters || ""}" must use textAutoResize=HEIGHT (else it overflows instead of wrapping)`,
			)
		for (const ch of node.children || []) visit(ch, owner)
	}
	for (const [name, m] of MASTERS) visit(m.node, name)
	for (const [name, p] of PAGES) visit(p.node, "page " + name)
	return errors
}
