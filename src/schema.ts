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
	gradients: string[]
}

// Walk every SpecNode in components + pages and collect the token names they reference.
export function collectTokenRefs(s: any): TokenRefs {
	const colors = new Set<string>()
	const numbers = new Set<string>()
	const textStyles = new Set<string>()
	const effects = new Set<string>()
	const gradients = new Set<string>()
	const walk = (n: any) => {
		if (!n || typeof n !== "object") return
		if (n.gradient) gradients.add(n.gradient)
		if (n.fill && n.fill[0]) colors.add(n.fill[0])
		if (n.stroke && n.stroke[0]) colors.add(n.stroke[0])
		if (n.stroke && n.stroke[1]) numbers.add(n.stroke[1])
		if (n.color) colors.add(n.color)
		if (n.iconColor) colors.add(n.iconColor)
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
		gradients: [...gradients],
	}
}

// ─── Overlay merge (UI input box) ───────────────────────────────────────────────────────────
// The plugin UI lets a user paste an OVERLAY document (partial schema). It is merged additively
// over the base `design/` so custom components/pages are ALWAYS bound to the real foundations.
// Rule: objects (meta, tokens) deep-merge with overlay winning; arrays of named items
// (components, pages) merge BY NAME — overlay replaces a same-name item, else appends. An empty
// overlay yields the base unchanged (current behavior).

function isPlainObject(x: any): boolean {
	return !!x && typeof x === "object" && !Array.isArray(x)
}

function deepMerge(base: any, overlay: any): any {
	if (overlay === undefined) return base
	if (!isPlainObject(base) || !isPlainObject(overlay)) return overlay
	const out: any = { ...base }
	for (const k of Object.keys(overlay))
		out[k] = isPlainObject(base[k]) && isPlainObject(overlay[k]) ? deepMerge(base[k], overlay[k]) : overlay[k]
	return out
}

function mergeByName(base: any[], overlay: any[]): any[] {
	const out = [...(base || [])]
	for (const item of overlay || []) {
		const i = out.findIndex((x) => x && x.name === item.name)
		if (i >= 0) out[i] = item
		else out.push(item)
	}
	return out
}

export function mergeDoc(base: any, overlay: any): any {
	if (!overlay || typeof overlay !== "object") return base
	return {
		meta: deepMerge(base.meta, overlay.meta),
		tokens: deepMerge(base.tokens, overlay.tokens),
		components: mergeByName(base.components || [], overlay.components || []),
		pages: mergeByName(base.pages || [], overlay.pages || []),
	}
}

// mergeOverlays: combine two PARTIAL documents (overlays) with the exact same semantics as
// mergeDoc — tokens/meta deep-merge (b wins), components/pages merge by name. Used by the
// Advanced tab's Builder to merge a preset into whatever document the user already has,
// WITHOUT forcing the result to carry the full base (it stays a partial overlay).
export function mergeOverlays(a: any, b: any): any {
	const x = a && typeof a === "object" ? a : {}
	const y = b && typeof b === "object" ? b : {}
	const out: any = {}
	if (x.meta || y.meta) out.meta = deepMerge(x.meta, y.meta)
	if (x.tokens || y.tokens) out.tokens = deepMerge(x.tokens, y.tokens)
	if (x.components || y.components) out.components = mergeByName(x.components || [], y.components || [])
	if (x.pages || y.pages) out.pages = mergeByName(x.pages || [], y.pages || [])
	return out
}

// ─── checkDoc: validate a (merged) document for the UI "Check" button ────────────────────────
// Returns BLOCKING errors (structural — would crash/garble a Run) separately from WARNINGS
// (unbound token refs / unknown component instances — these degrade gracefully via fallbacks,
// so a Run still works, but the user should know). `ok` is true only when both are empty.
export type CheckResult = {
	ok: boolean
	blocking: boolean
	errors: string[] // structural (from validate)
	warnings: string[] // unbound tokens + unknown instance refs
	summary: { colors: number; numbers: number; textStyles: number; effects: number; components: number; pages: number }
}

export function checkDoc(doc: any): CheckResult {
	const { errors } = validate(doc)
	const warnings: string[] = []
	const tokens = (doc && doc.tokens) || {}
	const prims = tokens.primitives || {}

	const colorNames = new Set<string>([...Object.keys(prims.color || {}), ...Object.keys(tokens.semantic || {})])
	const numberNames = new Set<string>([...Object.keys(prims.number || {}), ...Object.keys(tokens.dimensions || {})])
	const textNames = new Set<string>(Object.keys(tokens.typography || {}))
	const effectNames = new Set<string>(Object.keys(tokens.effects || {}))
	// Components/pages must reference DEFINED tokens & styles (never raw values). A reference the
	// foundations don't contain is a warning — at render time it falls back to a raw literal.
	const refs = collectTokenRefs(doc || {})
	for (const r of refs.colors) if (!colorNames.has(r)) warnings.push(`unknown color token "${r}" — not defined in foundations (would fall back to a raw value)`)
	for (const r of refs.numbers) if (!numberNames.has(r)) warnings.push(`unknown number token "${r}" — not defined in foundations`)
	for (const r of refs.textStyles) if (!textNames.has(r)) warnings.push(`unknown text style "${r}" — not defined in foundations`)
	for (const r of refs.effects) if (!effectNames.has(r)) warnings.push(`unknown effect style "${r}" — not defined in foundations`)
	const gradientNames = new Set<string>((((tokens as any).paintStyles as any[]) || []).map((g: any) => g && g.name))
	for (const r of refs.gradients) if (!gradientNames.has(r)) warnings.push(`unknown gradient "${r}" — not defined in foundations paint-styles`)

	// Foundation hygiene — so a NEW token merges in cleanly & seamlessly:
	//   (a) number tokens carry a scope-defining prefix (stroke/ , radius/ , space/),
	//   (b) every semantic/dimension token has a value for EVERY mode (no undefined mode),
	//   (c) every token name has a "group/name" slash so Figma nests it in a folder.
	const hasScopePrefix = (n: string) => /^(stroke|radius|space)\//.test(n)
	for (const n of Object.keys(prims.number || {})) if (!hasScopePrefix(n)) warnings.push(`number token "${n}" has no scope prefix (use stroke/ , radius/ , or space/) — its Figma scope would be imprecise`)
	for (const n of Object.keys(tokens.dimensions || {})) if (!hasScopePrefix(n)) warnings.push(`dimension "${n}" has no scope prefix (use space/) — its Figma scope would be imprecise`)
	const themeModes: string[] = (doc && doc.meta && doc.meta.themeModes) || []
	for (const [n, byMode] of Object.entries<any>(tokens.semantic || {})) for (const m of themeModes) if (!byMode || byMode[m] === undefined) warnings.push(`semantic color "${n}" is missing a value for theme mode "${m}"`)
	const densityModes: string[] = (doc && doc.meta && doc.meta.densityModes) || []
	for (const [n, byMode] of Object.entries<any>(tokens.dimensions || {})) for (const m of densityModes) if (!byMode || byMode[m] === undefined) warnings.push(`dimension "${n}" is missing a value for density mode "${m}"`)
	const allTokenNames = [
		...Object.keys(prims.color || {}), ...Object.keys(prims.number || {}),
		...Object.keys(tokens.semantic || {}), ...Object.keys(tokens.dimensions || {}),
		...Object.keys(tokens.typography || {}), ...Object.keys(tokens.effects || {}),
	]
	for (const n of allTokenNames) if (n.indexOf("/") < 0) warnings.push(`token "${n}" has no "/" group — it won't nest in a Figma folder`)

	// Layout hygiene — a childless width:"fill" frame is a "grow spacer" hack. In REAL Figma an empty
	// auto-layout frame cannot hug (it keeps its ~100px default size) and silently blows up the row
	// height (the ContextMenuUsed label/extended-row bug). The fix is alignment, not a filler node.
	const walkGrow = (n: any, where: string) => {
		if (!n || typeof n !== "object") return
		if (n.kind === "frame" && n.width === "fill" && (!n.children || !n.children.length) && !n.fill && !n.gradient)
			warnings.push(`${where}: empty width:"fill" frame (grow-spacer hack) — a childless frame can't hug in Figma (stays ~100px tall); use align ["SPACE_BETWEEN", …] on the parent instead`)
		for (const ch of n.children || []) walkGrow(ch, where)
	}
	for (const c of (doc && doc.components) || []) for (const v of c.variants || []) walkGrow(v && v.node, `component "${c.name}"`)
	for (const pg of (doc && doc.pages) || []) walkGrow(pg && pg.node, `page "${pg.name || "?"}"`)

	// Pages may use existing components (or raw SpecNodes); an instance must resolve to a real one.
	const compNames = new Set<string>(((doc && doc.components) || []).map((c: any) => c && c.name))
	const walkInstances = (n: any, page: string) => {
		if (!n || typeof n !== "object") return
		if (n.kind === "instance" && n.component && !compNames.has(n.component))
			warnings.push(`page "${page}": instance references unknown component "${n.component}"`)
		for (const ch of n.children || []) walkInstances(ch, page)
	}
	for (const p of (doc && doc.pages) || []) walkInstances(p.node, p.name || "?")

	return {
		ok: errors.length === 0 && warnings.length === 0,
		blocking: errors.length > 0,
		errors,
		warnings,
		summary: {
			colors: colorNames.size,
			numbers: numberNames.size,
			textStyles: textNames.size,
			effects: effectNames.size,
			components: ((doc && doc.components) || []).length,
			pages: ((doc && doc.pages) || []).length,
		},
	}
}
