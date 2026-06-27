// Schema types (loose by design — see docs/02-schema.md for the canonical spec) plus
// a lightweight validator and a token-reference collector used by the headless harness.

export type Json = any
export type SpecNode = any
export type Schema = any

export function validate(s: any): { ok: boolean; errors: string[] } {
	const errors: string[] = []
	if (!s || typeof s !== "object") {
		errors.push("schema is not an object")
		return { ok: false, errors }
	}
	if (!s.meta || !s.meta.name) errors.push("meta.name missing")
	if (!s.meta || !Array.isArray(s.meta.themeModes) || !s.meta.themeModes.length)
		errors.push("meta.themeModes must be a non-empty array")
	if (!s.meta || !Array.isArray(s.meta.densityModes) || !s.meta.densityModes.length)
		errors.push("meta.densityModes must be a non-empty array")
	if (!s.tokens || typeof s.tokens !== "object") errors.push("tokens missing")
	if (!Array.isArray(s.components)) errors.push("components must be an array")
	if (!Array.isArray(s.pages)) errors.push("pages must be an array")
	for (const c of s.components || []) {
		if (!c.name) errors.push("a component is missing a name")
		if (!Array.isArray(c.variants) || !c.variants.length)
			errors.push("component " + (c.name || "?") + " has no variants")
		for (const v of c.variants || [])
			if (!v.node) errors.push("a variant of " + (c.name || "?") + " is missing node")
	}
	for (const p of s.pages || []) if (!p.node) errors.push("page " + (p.name || "?") + " is missing node")
	return { ok: errors.length === 0, errors }
}

export type TokenRefs = {
	colors: string[]
	numbers: string[]
	textStyles: string[]
	effects: string[]
}

// Walk every SpecNode in components + pages and collect the token names they reference.
export function collectTokenRefs(s: any): TokenRefs {
	const colors = new Set<string>()
	const numbers = new Set<string>()
	const textStyles = new Set<string>()
	const effects = new Set<string>()
	const walk = (n: any) => {
		if (!n || typeof n !== "object") return
		if (n.fill && n.fill[0]) colors.add(n.fill[0])
		if (n.stroke && n.stroke[0]) colors.add(n.stroke[0])
		if (n.stroke && n.stroke[1]) numbers.add(n.stroke[1])
		if (n.color) colors.add(n.color)
		if (n.pad) {
			if (n.pad[0]) numbers.add(n.pad[0])
			if (n.pad[1]) numbers.add(n.pad[1])
		}
		if (n.gap && n.gap[0]) numbers.add(n.gap[0])
		if (n.radius && n.radius[0]) numbers.add(n.radius[0])
		if (n.kind === "text" && n.style) textStyles.add(n.style)
		if (n.effect) effects.add(n.effect)
		for (const ch of n.children || []) walk(ch)
	}
	for (const c of s.components || []) for (const v of c.variants || []) walk(v.node)
	for (const p of s.pages || []) walk(p.node)
	return {
		colors: [...colors],
		numbers: [...numbers],
		textStyles: [...textStyles],
		effects: [...effects],
	}
}
