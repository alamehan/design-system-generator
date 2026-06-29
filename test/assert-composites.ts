// Composite-resolution assertion (C1-a). A component body MAY nest `instance` nodes of OTHER
// components — e.g. SplitButton composes Button + IconButton; Breadcrumb composes CustomButton.
// This is the same mechanism pages use, now INSIDE a component master.
//
// WHY this guard exists: makeInstance renders an unresolved instance as a frame named
// "missing:<component>". An empty/placeholder frame has no raw paint and is still laid out, so
// NO existing paint/layout/binding assertion catches it — a composite could silently fail (the
// classic "counting ≠ correctness" trap). And buildPages resets the instance log, so component-
// internal instance failures never reach the page's unresolved list either.
//
// This walks each composite master's BUILT variant subtrees and flags (a) any "missing:" frame,
// and (b) any variant that rendered FEWER INSTANCE nodes than its spec declared (a dropped child).
//
// Returns string[] of failures (empty = green).

import { MASTERS } from "../src/registry"

// instances DECLARED in the authored SpecNode tree (kind === "instance").
function countDeclared(node: any): number {
	if (!node || typeof node !== "object") return 0
	let n = node.kind === "instance" ? 1 : 0
	for (const ch of node.children || []) n += countDeclared(ch)
	return n
}

// INSTANCE nodes actually RENDERED in the Figma (stub) subtree.
function countRendered(node: any): number {
	let n = node && node.type === "INSTANCE" ? 1 : 0
	for (const ch of (node && node.children) || []) n += countRendered(ch)
	return n
}

function walkMissing(node: any, out: string[]): void {
	if (!node) return
	if (typeof node.name === "string" && node.name.indexOf("missing:") === 0) out.push(node.name)
	for (const ch of node.children || []) walkMissing(ch, out)
}

export function checkComposites(schema: any): string[] {
	const errors: string[] = []
	for (const comp of schema.components || []) {
		const m = MASTERS.get(comp.name)
		if (!m) continue // absence is reported by checkComponentLayout
		const declaredPer = (comp.variants || []).map((v: any) => countDeclared(v.node))
		if (declaredPer.every((d: number) => d === 0)) continue // not a composite — nothing to verify
		// m.variants[i] corresponds to comp.variants[i] (buildComponents pushes in order).
		;(m.variants || []).forEach((bv: any, i: number) => {
			const declared = declaredPer[i] || 0
			if (declared === 0) return
			const miss: string[] = []
			walkMissing(bv.component, miss)
			if (miss.length)
				errors.push(`${comp.name} ${JSON.stringify(bv.props)}: unresolved instance(s) -> ${[...new Set(miss)].join(", ")}`)
			const rendered = countRendered(bv.component)
			if (rendered < declared)
				errors.push(`${comp.name} ${JSON.stringify(bv.props)}: declared ${declared} instance(s) but rendered ${rendered}`)
		})
	}
	return errors
}
