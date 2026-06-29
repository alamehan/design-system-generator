// P3.1 paint-hygiene assertions, born from manual-test findings:
//  (a) checkRawPaints — no rendered node may carry a raw/unbound SOLID paint (the
//      "Outline button shipped a raw #FFFFFF fill" bug). Every paint must be bound to a
//      variable. EXEMPTION: a COMPONENT_SET's own stroke is intentional tooling chrome
//      (Figma's dashed component-set border), not a design-system surface.
//  (b) checkFillRoles — a frame background must not use a FOREGROUND-role token
//      (color/text, color/border, color/on*). This catches the "page bg used color/text
//      so Light looked dark and Dark looked light" inversion.
//
// Both return string[] of failures (empty = green).

import { MASTERS, PAGES } from "../src/registry"

function rgbToHex(c: any): string {
	if (!c) return "?"
	const h = (n: number) => Math.round((n || 0) * 255).toString(16).padStart(2, "0")
	return `#${h(c.r)}${h(c.g)}${h(c.b)}`.toUpperCase()
}

function paintBound(p: any): boolean {
	return !!(p && p.boundVariables && p.boundVariables.color && p.boundVariables.color.id)
}

export function checkRawPaints(_schema: any): string[] {
	const errors: string[] = []

	const visit = (node: any, owner: string) => {
		if (!node || typeof node !== "object") return
		const label = `${owner} (${node.type}${node.name ? " " + node.name : ""})`

		for (const p of node.fills || []) {
			if (p && p.type === "SOLID" && !paintBound(p))
				errors.push(`${label}: raw fill ${rgbToHex(p.color)} not bound to a variable`)
		}
		// Every stroke must be bound too — including the component-set's own dashed border,
		// whose color is bound to color/component-set-border. No raw paint allowed anywhere.
		for (const p of node.strokes || []) {
			if (p && p.type === "SOLID" && !paintBound(p))
				errors.push(`${label}: raw stroke ${rgbToHex(p.color)} not bound to a variable`)
		}
		for (const ch of node.children || []) visit(ch, owner)
	}

	for (const [name, m] of MASTERS) visit(m.node, name)
	// Pages are rendered nodes too: instances + their containing frames must be paint-clean.
	for (const [name, p] of PAGES) visit(p.node, "page " + name)
	// NB: the "DSG · Showcase" documentation cards are plugin CHROME (not design-system output), so
	// they are intentionally NOT enforced here — their paints bind to DS tokens when those exist
	// (themeable for design/) and degrade to a literal otherwise (e.g. the minimal toy schema).
	return errors
}

// Foreground roles that must never be a frame background. Names mirror the reference groups now
// (system/text-*, system/border-*); the legacy color/(text|border|on) form is kept for toy.json
// and any conforming JSON that still uses flat naming.
const FOREGROUND_ROLE = /^(system\/(text|border)|color\/(text|border|on))/i

export function checkFillRoles(schema: any): string[] {
	const errors: string[] = []

	const walk = (n: any, where: string) => {
		if (!n || typeof n !== "object") return
		// Only frames act as backgrounds/surfaces here.
		if (n.kind === "frame" && n.fill && n.fill[0] && FOREGROUND_ROLE.test(n.fill[0]))
			errors.push(`${where}: frame background uses foreground token "${n.fill[0]}" (use a bg/surface token)`)
		for (const ch of n.children || []) walk(ch, where)
	}

	for (const c of schema.components || [])
		for (const v of c.variants || []) walk(v.node, `component ${c.name}`)
	for (const p of schema.pages || []) walk(p.node, `page ${p.name}`)
	return errors
}
