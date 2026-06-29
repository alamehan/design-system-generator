// Variant-grid layout assertion. The antidote to the "menumpuk" (stacking) bug: combineAsVariants
// leaves every variant at (0,0), so they overlap. The showcase now arranges variants into an explicit
// 2D GRID (prop-axis 0 → columns, axis 1 → rows) by positioning each variant component, and draws the
// dashed documentation frame + yellow axis labels AROUND the set (a COMPONENT_SET can't hold text).
//
// So the guard here is: in a multi-variant set, no two variant components share the same (x,y) — i.e.
// the grid actually positioned them, they aren't stacked. (The dashed frame is showcase chrome now.)
//
// Returns string[] of failures (empty = green).

import { MASTERS } from "../src/registry"

export function checkVariantSetLayout(schema: any): string[] {
	const errors: string[] = []

	for (const comp of schema.components || []) {
		const entry = MASTERS.get(comp.name)
		if (!entry) continue
		const variants = entry.variants || []
		if (variants.length <= 1) continue // single-variant components are bare COMPONENTs
		if (entry.node.type !== "COMPONENT_SET") continue // structure checked in assert-bindings

		const seen = new Map<string, string>()
		for (const v of variants) {
			const c = v.component
			const x = c && typeof c.x === "number" ? c.x : 0
			const y = c && typeof c.y === "number" ? c.y : 0
			const key = `${x},${y}`
			const label = JSON.stringify(v.props || {})
			const prev = seen.get(key)
			if (prev)
				errors.push(`${comp.name}: variants ${prev} & ${label} overlap at (${key}) — grid layout failed (stacking)`)
			else seen.set(key, label)
		}
	}

	return errors
}
