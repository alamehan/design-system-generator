// P3 page-layout assertions. Proves buildComponents generalizes to MANY components and
// that the top-level masters are laid out on the components page WITHOUT overlapping.
// A Figma PAGE is not an auto-layout container, so every master appended to it keeps its
// default (0,0) position — the page-level twin of the stacked-variant bug. This guards it.
//
// Returns string[] of failures (empty = green).

import { MASTERS, SHOWCASES } from "../src/registry"

export function checkComponentLayout(schema: any): string[] {
	const errors: string[] = []

	const expected = (schema.components || []).length
	if (MASTERS.size !== expected)
		errors.push(`masters built: ${MASTERS.size}, expected ${expected} (one per component)`)

	// Every component in the schema must have produced a master AND a showcase card.
	for (const comp of schema.components || []) {
		if (!MASTERS.has(comp.name)) errors.push(`component ${comp.name} produced no master`)
		if (!SHOWCASES.has(comp.name)) errors.push(`component ${comp.name} produced no showcase card`)
	}

	// The showcase CARDS (top-level on the page, each wrapping one master set) must not overlap —
	// a Figma PAGE is not an auto-layout container, so each card must be positioned explicitly.
	const seen = new Map<string, string>()
	for (const [name, s] of SHOWCASES) {
		const x = (s.node && typeof s.node.x === "number") ? s.node.x : 0
		const y = (s.node && typeof s.node.y === "number") ? s.node.y : 0
		const key = `${x},${y}`
		const prev = seen.get(key)
		if (prev)
			errors.push(`components ${prev} & ${name} overlap at (${key}) — showcase cards not laid out on the page`)
		else seen.set(key, name)
	}

	return errors
}
