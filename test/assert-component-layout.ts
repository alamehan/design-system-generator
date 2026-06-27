// P3 page-layout assertions. Proves buildComponents generalizes to MANY components and
// that the top-level masters are laid out on the components page WITHOUT overlapping.
// A Figma PAGE is not an auto-layout container, so every master appended to it keeps its
// default (0,0) position — the page-level twin of the stacked-variant bug. This guards it.
//
// Returns string[] of failures (empty = green).

import { MASTERS } from "../src/registry"

export function checkComponentLayout(schema: any): string[] {
	const errors: string[] = []

	const expected = (schema.components || []).length
	if (MASTERS.size !== expected)
		errors.push(`masters built: ${MASTERS.size}, expected ${expected} (one per component)`)

	// Every component in the schema must have produced a master.
	for (const comp of schema.components || []) {
		if (!MASTERS.has(comp.name)) errors.push(`component ${comp.name} produced no master`)
	}

	// No two masters may share the same (x,y) — that would mean they overlap on the page.
	const seen = new Map<string, string>()
	for (const [name, m] of MASTERS) {
		const x = (m.node && typeof m.node.x === "number") ? m.node.x : 0
		const y = (m.node && typeof m.node.y === "number") ? m.node.y : 0
		const key = `${x},${y}`
		const prev = seen.get(key)
		if (prev)
			errors.push(`components ${prev} & ${name} overlap at (${key}) — masters not laid out on the page`)
		else seen.set(key, name)
	}

	return errors
}
