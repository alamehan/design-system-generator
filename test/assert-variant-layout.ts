// Variant-grid layout assertion. The antidote to the "menumpuk" (stacking) bug: combineAsVariants
// leaves every variant at (0,0), so they overlap. The showcase now arranges variants into an explicit
// 2D GRID (prop-axis 0 → columns, axis 1 → rows) by positioning each variant component, and draws the
// dashed documentation frame + yellow axis labels AROUND the set (a COMPONENT_SET can't hold text).
//
// So the guard here is: in a multi-variant set, no two variant BOUNDING BOXES intersect — not just
// "not at the same (x,y)". The stronger interval check exists because the vertical list now stacks
// rows CUMULATIVELY on each variant's own height (the ContextMenuUsed spacing fix): a bug there
// (e.g. a stale y) would leave rows partially overlapping while their origins still differ, which
// the old exact-point check could never catch. (The dashed frame is showcase chrome now.)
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

		const boxes: Array<{ x: number; y: number; w: number; h: number; label: string }> = []
		for (const v of variants) {
			const c = v.component
			boxes.push({
				x: c && typeof c.x === "number" ? c.x : 0,
				y: c && typeof c.y === "number" ? c.y : 0,
				w: c && typeof c.width === "number" && c.width > 0 ? c.width : 1,
				h: c && typeof c.height === "number" && c.height > 0 ? c.height : 1,
				label: JSON.stringify(v.props || {}),
			})
		}
		for (let i = 0; i < boxes.length; i++)
			for (let j = i + 1; j < boxes.length; j++) {
				const a = boxes[i], b = boxes[j]
				const xOverlap = a.x < b.x + b.w && b.x < a.x + a.w
				const yOverlap = a.y < b.y + b.h && b.y < a.y + a.h
				if (xOverlap && yOverlap)
					errors.push(`${comp.name}: variants ${a.label} @(${a.x},${a.y} ${a.w}×${a.h}) & ${b.label} @(${b.x},${b.y} ${b.w}×${b.h}) overlap — grid layout failed (stacking)`)
			}
	}

	return errors
}
