// P4 page assertions. Proves buildPages renders each page into a real tree and that every
// `instance` spec node resolved to an INSTANCE pointing at the CORRECT master variant, with
// text overrides actually applied. The old harness only COUNTED instances (instancesResolved /
// unresolved); nothing proved an instance placed the right component or that an override took
// effect — exactly the "page composed from components" guarantee this project sells.
//
// Returns string[] of failures (empty = green).

import { MASTERS, PAGES } from "../src/registry"

function countDescendants(node: any): number {
	let n = 0
	for (const ch of node?.children || []) n += 1 + countDescendants(ch)
	return n
}

function propsMatch(have: Record<string, string>, want: Record<string, string>): boolean {
	for (const k of Object.keys(want || {})) if (String((have || {})[k]) !== String(want[k])) return false
	return true
}

function firstText(node: any): any {
	if (!node) return null
	if (node.type === "TEXT") return node
	for (const ch of node.children || []) {
		const t = firstText(ch)
		if (t) return t
	}
	return null
}

// Collect `instance` spec nodes in document order. An instance is a leaf placement, so we
// do not recurse into it.
function collectSpecInstances(node: any, acc: any[]): any[] {
	if (!node || typeof node !== "object") return acc
	if (node.kind === "instance") {
		acc.push(node)
		return acc
	}
	for (const ch of node.children || []) collectSpecInstances(ch, acc)
	return acc
}

// Collect rendered INSTANCE nodes in document order. Treat an INSTANCE as a leaf so we don't
// descend into its cloned subtree and accidentally pick up nested instances.
function collectRenderedInstances(node: any, acc: any[]): any[] {
	if (!node || typeof node !== "object") return acc
	if (node.type === "INSTANCE") {
		acc.push(node)
		return acc
	}
	for (const ch of node.children || []) collectRenderedInstances(ch, acc)
	return acc
}

export function checkPages(schema: any): string[] {
	const errors: string[] = []

	for (const pg of schema.pages || []) {
		const where = `page ${pg.name}`
		const entry = PAGES.get(pg.name)
		if (!entry || !entry.node) {
			errors.push(`${where}: produced no rendered root`)
			continue
		}
		if (countDescendants(entry.node) <= 0) errors.push(`${where}: rendered an empty tree`)

		// Spec instances (authored) must line up 1:1 with rendered INSTANCE nodes (resolved),
		// in document order. A missing master renders a placeholder FRAME (not an INSTANCE),
		// so a mismatch here surfaces unresolved placements too.
		const specInsts = collectSpecInstances(pg.node, [])
		const rendInsts = collectRenderedInstances(entry.node, [])
		if (specInsts.length !== rendInsts.length)
			errors.push(
				`${where}: ${specInsts.length} instance node(s) authored but ${rendInsts.length} rendered as INSTANCE (unresolved or wrong type)`,
			)

		const n = Math.min(specInsts.length, rendInsts.length)
		for (let i = 0; i < n; i++) {
			const s = specInsts[i]
			const r = rendInsts[i]
			const tag = `${where} instance[${i}] (${s.component})`

			const master = MASTERS.get(s.component)
			if (!master) {
				errors.push(`${tag}: references unknown component`)
				continue
			}

			// Correct variant: the instance's mainComponent must be the variant whose props
			// match the placement. Authoring props that match no variant is a real footgun
			// (the renderer falls back to variant 0), so flag it here.
			const hasProps = s.props && Object.keys(s.props).length > 0
			const matched = hasProps ? master.variants.find((v) => propsMatch(v.props, s.props)) : null
			if (hasProps && !matched) errors.push(`${tag}: props ${JSON.stringify(s.props)} match no variant`)
			const expected = matched || master.variants[0]

			if (r.type !== "INSTANCE") errors.push(`${tag}: did not render as an INSTANCE (got ${r.type})`)
			else if (expected && r.mainComponent !== expected.component)
				errors.push(`${tag}: resolved to the wrong variant`)

			// Overrides must actually take effect on the rendered instance.
			if (s.overrides && s.overrides.text != null) {
				const t = firstText(r)
				if (!t) errors.push(`${tag}: text override given but instance has no text node`)
				else if (String(t.characters) !== String(s.overrides.text))
					errors.push(`${tag}: text override not applied (want "${s.overrides.text}", got "${t.characters}")`)
			}
		}
	}

	return errors
}
