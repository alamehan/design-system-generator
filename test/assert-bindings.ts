// P2 binding-completeness assertions. Walks each component's spec node alongside its
// rendered master node (same order) and proves that every visual prop backed by a token
// WITH a variable actually became a bound variable on the node — not a raw value.
// This is the antidote to the old DSG failure of shipping unbound values.
//
// Returns { errors, bound }: errors[] for failures, bound = number of verified bindings.

import { MASTERS, REG } from "../src/registry"

type Result = { errors: string[]; bound: number }

function colorBound(node: any, slot: "fills" | "strokes"): boolean {
	const paints = node && node[slot]
	if (!Array.isArray(paints) || !paints.length) return false
	const p = paints[0]
	return !!(p && p.boundVariables && p.boundVariables.color && p.boundVariables.color.id)
}

function fieldBound(node: any, field: string): boolean {
	return !!(node && node.boundVariables && node.boundVariables[field] && node.boundVariables[field].id)
}

export function checkBindings(schema: any): Result {
	const errors: string[] = []
	let bound = 0

	const hasColorVar = (tok: string) => {
		const e = REG.colors.get(tok)
		return !!(e && e.variable)
	}
	const hasNumVar = (tok: string) => {
		const e = REG.numbers.get(tok)
		return !!(e && e.variable)
	}

	const walk = (spec: any, node: any, where: string) => {
		if (!spec || !node) return

		// fill
		if (spec.fill && spec.fill[0] && hasColorVar(spec.fill[0])) {
			if (colorBound(node, "fills")) bound++
			else errors.push(`${where}: fill ${spec.fill[0]} not bound to a variable`)
		}
		// stroke color
		if (spec.stroke && spec.stroke[0] && hasColorVar(spec.stroke[0])) {
			if (colorBound(node, "strokes")) bound++
			else errors.push(`${where}: stroke ${spec.stroke[0]} not bound to a variable`)
		}
		// stroke weight (number variable, e.g. stroke/thin) — must be bound, not raw
		if (spec.stroke && spec.stroke[1] && hasNumVar(spec.stroke[1])) {
			if (fieldBound(node, "strokeWeight")) bound++
			else errors.push(`${where}: strokeWeight ${spec.stroke[1]} not bound to a variable`)
		}
		// text color (text nodes use fills)
		if (spec.kind === "text" && spec.color && hasColorVar(spec.color)) {
			if (colorBound(node, "fills")) bound++
			else errors.push(`${where}: text color ${spec.color} not bound to a variable`)
		}
		// icon color — placeholder square uses a bound FILL (stub); a real Tabler glyph uses bound STROKES.
		if (spec.kind === "icon" && spec.color && hasColorVar(spec.color)) {
			if (colorBound(node, "fills") || colorBound(node, "strokes")) bound++
			else errors.push(`${where}: icon color ${spec.color} not bound to a variable`)
		}
		// instance — a resolved INSTANCE is token-backed THROUGH its master (whose every paint is bound,
		// and verified independently when checkBindings walks that master). Count it so a variant composed
		// purely of instances (e.g. StatusChip = a recolored Chip) isn't mis-flagged "zero bindings". Any
		// per-instance `recolor` override (fill/stroke re-bound on the instance root) is counted too.
		if (spec.kind === "instance") {
			if (node.type === "INSTANCE") bound++
			const rc = spec.recolor
			if (rc) {
				if (rc.fill && rc.fill[0] && hasColorVar(rc.fill[0]) && colorBound(node, "fills")) bound++
				if (rc.stroke && rc.stroke[0] && hasColorVar(rc.stroke[0]) && colorBound(node, "strokes")) bound++
			}
		}
		// padding
		if (spec.pad) {
			const checks: Array<[string, string]> = [
				["paddingTop", spec.pad[0]],
				["paddingBottom", spec.pad[0]],
				["paddingLeft", spec.pad[1]],
				["paddingRight", spec.pad[1]],
			]
			for (const [field, tok] of checks) {
				if (tok && hasNumVar(tok)) {
					if (fieldBound(node, field)) bound++
					else errors.push(`${where}: ${field} (${tok}) not bound`)
				}
			}
		}
		// gap
		if (spec.gap && spec.gap[0] && hasNumVar(spec.gap[0])) {
			if (fieldBound(node, "itemSpacing")) bound++
			else errors.push(`${where}: itemSpacing (${spec.gap[0]}) not bound`)
		}
		// radius
		if (spec.radius && spec.radius[0] && hasNumVar(spec.radius[0])) {
			const corners = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]
			const allBound = corners.every((c) => fieldBound(node, c))
			if (allBound) bound++
			else errors.push(`${where}: cornerRadius (${spec.radius[0]}) not fully bound`)
		}
		// effect style
		if (spec.effect && REG.effectStyles.has(spec.effect)) {
			if (node.effectStyleId) bound++
			else errors.push(`${where}: effect ${spec.effect} did not set effectStyleId`)
		}
		// text style
		if (spec.kind === "text" && spec.style && REG.textStyles.has(spec.style)) {
			if (node.textStyleId) bound++
			else errors.push(`${where}: text style ${spec.style} did not set textStyleId`)
		}

		// recurse children in order
		const sk = spec.children || []
		const nk = node.children || []
		if (sk.length && nk.length !== sk.length)
			errors.push(`${where}: child count mismatch spec=${sk.length} rendered=${nk.length}`)
		for (let i = 0; i < sk.length; i++) walk(sk[i], nk[i], `${where} > [${i}]`)
	}

	for (const comp of schema.components || []) {
		const entry = MASTERS.get(comp.name)
		if (!entry) {
			errors.push(`component ${comp.name} not in MASTERS`)
			continue
		}
		const variants = comp.variants || []

		// variant-set structure
		if (variants.length > 1) {
			if (entry.node.type !== "COMPONENT_SET")
				errors.push(`${comp.name}: expected COMPONENT_SET for ${variants.length} variants, got ${entry.node.type}`)
			else if ((entry.node.children || []).length !== variants.length)
				errors.push(`${comp.name}: variant set has ${(entry.node.children || []).length} children, expected ${variants.length}`)
		} else if (entry.node.type !== "COMPONENT") {
			errors.push(`${comp.name}: expected COMPONENT, got ${entry.node.type}`)
		}

		// walk each variant's spec vs its rendered component root
		for (let i = 0; i < variants.length; i++) {
			const rendered = entry.variants[i] && entry.variants[i].component
			if (!rendered) {
				errors.push(`${comp.name} variant ${i} has no rendered component`)
				continue
			}
			const before = bound
			walk(variants[i].node, rendered, `${comp.name}[${JSON.stringify(variants[i].props || {})}]`)
			if (bound === before)
				errors.push(`${comp.name} variant ${i}: zero bindings verified (token-backed props expected)`)
		}
	}

	return { errors, bound }
}
