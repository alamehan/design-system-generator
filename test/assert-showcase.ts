// Showcase assertion (Fase S). Verifies the "DSG · Showcase" documentation cards: one per component,
// each DISPLAYING the correct counts (Variants / Properties / Nested Instances) and the title. Paint-
// cleanliness of the showcase (every fill/stroke bound) is enforced by checkRawPaints, which now also
// visits SHOWCASES. Counts come from the component metadata so they stay honest as components evolve.
//
// Returns string[] of failures (empty = green).

import { MASTERS, SHOWCASES } from "../src/registry"

function allText(node: any, out: string[] = []): string[] {
	if (!node) return out
	if (node.type === "TEXT") out.push(String(node.characters != null ? node.characters : ""))
	for (const ch of node.children || []) allText(ch, out)
	return out
}

// instance nodes declared in one variant's SpecNode tree — must match showcase.ts countInstances.
function countInstances(node: any): number {
	if (!node || typeof node !== "object") return 0
	let n = node.kind === "instance" ? 1 : 0
	for (const ch of node.children || []) n += countInstances(ch)
	return n
}

export function checkShowcase(schema: any): string[] {
	const errors: string[] = []
	for (const comp of schema.components || []) {
		const sc = SHOWCASES.get(comp.name)
		if (!sc) { errors.push(`${comp.name}: no showcase card built`); continue }
		const entry = MASTERS.get(comp.name)
		const V = entry ? (entry.variants || []).length : 0
		const axes = Object.keys(comp.props || {})
		const P = Array.isArray(comp.properties) ? comp.properties.length : axes.length
		const firstNode = comp.variants && comp.variants[0] && comp.variants[0].node
		const N = typeof comp.nested === "number" ? comp.nested : countInstances(firstNode)
		const texts = allText(sc.node)
		const has = (s: string) => texts.some((t) => t.indexOf(s) >= 0)
		if (!has(comp.name)) errors.push(`${comp.name}: showcase missing the title`)
		if (!has(`${V} Variants`)) errors.push(`${comp.name}: showcase must display "${V} Variants"`)
		if (!has(`${P} Properties`)) errors.push(`${comp.name}: showcase must display "${P} Properties"`)
		if (!has(`${N} Nested Instances`)) errors.push(`${comp.name}: showcase must display "${N} Nested Instances"`)
	}
	return errors
}
