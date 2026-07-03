// SESSION RESTORE — rebuilds the in-memory registries from what a PREVIOUS plugin session
// already generated on the canvas. The registries (REG/TYPO/CFG/MASTERS) are per-session memory,
// but the canvas outlives them: closing and reopening the plugin used to reset the UI gates and,
// worse, made the next run bind nothing (empty REG → raw fallbacks) and resolve nothing (empty
// MASTERS → "missing:" frames). Rehydration reads the LIVE document instead of re-running the
// base pipeline, so a user's custom foundations (brand → green) survive a restart untouched.
//
// Reads only what WE generated (recognized by our own markers):
//   • foundations — the three collections by name ("1. Primitives" / "2. Theme" / "3. Dimensions"),
//     values taken from each collection's FIRST mode (same convention as buildTokens' fallbacks);
//     theme aliases resolved through the primitives. Text/effect/paint styles by name;
//     TYPO recovered from the live text styles (reverse of weightToStyle).
//   • components — cards on the tagged "DSG · Components" page (plugin-data CARD_TAG = component
//     name); the master is the card's COMPONENT_SET (or single COMPONENT), variant props parsed
//     back from the "k=v, k=v" names our own propsToName wrote (Figma's variant convention).
//
// All feature-detected + try/catch (dual-runtime rule) and testable against the stub: build once,
// clear the registries (simulated restart), rehydrate, and the session must WORK (test/staged.ts T).

import { CFG, MASTERS, REG, TYPO } from "./registry"
import { TAG } from "./render/layout"
import { CARD_TAG } from "./passes/components"
import { localCollections, localVariables, localTextStyles, localEffectStyles, localPaintStyles } from "./passes/tokens"

function rgbToHex(c: any): string {
	const to = (v: number) => Math.round(Math.max(0, Math.min(1, Number(v) || 0)) * 255).toString(16).padStart(2, "0")
	return ("#" + to(c.r) + to(c.g) + to(c.b)).toUpperCase()
}

// Reverse of weightToStyle (src/passes/tokens.ts) — order matters: "Semi Bold" contains "Bold".
function styleToWeight(style: string): number {
	if (/semi\s?bold/i.test(style)) return 600
	if (/bold/i.test(style)) return 700
	if (/medium/i.test(style)) return 500
	return 400
}

async function ensurePagesLoaded(): Promise<void> {
	try {
		if (typeof figma !== "undefined" && typeof (figma as any).loadAllPagesAsync === "function")
			await (figma as any).loadAllPagesAsync()
	} catch {}
}

// The value a variable holds in its collection's FIRST mode (Light / Standard / Base) — the same
// mode buildTokens uses for REG's literal fallbacks, so a rehydrated REG matches a built one.
function firstModeValue(v: any, coll: any): any {
	const vals = v.valuesByMode || {}
	const modeId = coll && coll.modes && coll.modes[0] && coll.modes[0].modeId
	if (modeId !== undefined && vals[modeId] !== undefined) return vals[modeId]
	const keys = Object.keys(vals)
	return keys.length ? vals[keys[0]] : undefined
}

export async function rehydrateFoundations(schema: any): Promise<{ colors: number; numbers: number; textStyles: number; effectStyles: number; paintStyles: number } | null> {
	await ensurePagesLoaded()
	const colls = await localCollections()
	const prim = colls.find((c: any) => c && c.name === "1. Primitives")
	const theme = colls.find((c: any) => c && c.name === "2. Theme")
	const dims = colls.find((c: any) => c && c.name === "3. Dimensions")
	// Only OUR collections count as evidence of a previous DSG session — a file that merely has the
	// user's own text styles must not trigger a restore (and must not pollute the registries).
	if (!prim && !theme && !dims) return null
	const textStyles = await localTextStyles()

	REG.reset()
	TYPO.clear()
	CFG.sans = (schema && schema.meta && schema.meta.fonts && schema.meta.fonts.sans) || "Inter"
	CFG.mono = (schema && schema.meta && schema.meta.fonts && schema.meta.fonts.mono) || "Roboto Mono"

	const vars = await localVariables()
	const inColl = (v: any, coll: any) => !!coll && v && v.variableCollectionId === coll.id

	// Primitives first (literal values) so theme aliases can resolve against them.
	const primHexById = new Map<string, string>()
	for (const v of vars) {
		if (!inColl(v, prim)) continue
		try {
			const val = firstModeValue(v, prim)
			if (v.resolvedType === "COLOR" && val && typeof val === "object" && !val.type) {
				const hex = rgbToHex(val)
				primHexById.set(v.id, hex)
				REG.colors.set(v.name, { hex, variable: v })
			} else if (v.resolvedType === "FLOAT" && typeof val === "number") {
				REG.numbers.set(v.name, { value: val, variable: v })
			}
		} catch {}
	}
	for (const v of vars) {
		try {
			if (inColl(v, theme)) {
				const val = firstModeValue(v, theme)
				let hex = "#000000"
				if (val && val.type === "VARIABLE_ALIAS") hex = primHexById.get(val.id) || "#000000"
				else if (val && typeof val === "object") hex = rgbToHex(val)
				REG.colors.set(v.name, { hex, variable: v })
			} else if (inColl(v, dims)) {
				const val = firstModeValue(v, dims)
				if (typeof val === "number") REG.numbers.set(v.name, { value: val, variable: v })
			}
		} catch {}
	}

	// Styles by name; TYPO recovered from the live text styles so makeStyledText picks the right
	// family/weight/size even for styles a previous overlay added or tweaked.
	for (const st of textStyles) {
		try {
			REG.textStyles.set(st.name, st.id)
			const fam = st.fontName && st.fontName.family
			TYPO.set(st.name, {
				family: fam === CFG.mono ? "mono" : "sans",
				weight: styleToWeight((st.fontName && st.fontName.style) || ""),
				size: typeof st.fontSize === "number" ? st.fontSize : 14,
				line: st.lineHeight && st.lineHeight.unit === "PIXELS" && typeof st.lineHeight.value === "number"
					? st.lineHeight.value
					: Math.round(((typeof st.fontSize === "number" ? st.fontSize : 14) * 14) / 10),
			})
		} catch {}
	}
	for (const es of await localEffectStyles()) {
		try { REG.effectStyles.set(es.name, es.id) } catch {}
	}
	for (const ps of await localPaintStyles()) {
		try {
			if (typeof ps.name === "string" && ps.name.indexOf("Gradients/") === 0)
				REG.paintStyles.set(ps.name.slice("Gradients/".length), { id: ps.id, paint: (ps.paints || [])[0] || null })
		} catch {}
	}

	return {
		colors: REG.colors.size,
		numbers: REG.numbers.size,
		textStyles: REG.textStyles.size,
		effectStyles: REG.effectStyles.size,
		paintStyles: REG.paintStyles.size,
	}
}

// "type=Filled, state=Default" → { type:"Filled", state:"Default" }; a plain name (a single-variant
// master keeps the component name) → {}. Values with ", " or a "=" in them would mis-split, but
// they'd equally break Figma's own variant naming — not representable anyway.
function parseVariantProps(name: string): Record<string, string> {
	const props: Record<string, string> = {}
	for (const part of String(name || "").split(", ")) {
		const i = part.indexOf("=")
		if (i <= 0) return {}
		props[part.slice(0, i).trim()] = part.slice(i + 1)
	}
	return props
}

// The card's master: a COMPONENT_SET anywhere in the subtree wins (its children are the variant
// COMPONENTs); otherwise the first bare COMPONENT (single-variant master).
function findMasterIn(card: any): any {
	let single: any = null
	const queue = [card]
	while (queue.length) {
		const n = queue.shift()
		if (!n) continue
		if (n.type === "COMPONENT_SET") return n
		if (n.type === "COMPONENT" && !single) single = n
		for (const ch of n.children || []) queue.push(ch)
	}
	return single
}

export async function rehydrateComponents(): Promise<{ built: number; names: string[] } | null> {
	await ensurePagesLoaded()
	let page: any = null
	try {
		for (const pg of figma.root.children) {
			if (pg && pg.name === "DSG · Components" && typeof pg.getPluginData === "function" && pg.getPluginData(TAG) === "1") { page = pg; break }
		}
	} catch {}
	if (!page) return null

	const names: string[] = []
	for (const card of page.children || []) {
		let name = ""
		try { name = typeof card.getPluginData === "function" ? card.getPluginData(CARD_TAG) : "" } catch {}
		if (!name) continue
		const master = findMasterIn(card)
		if (!master) continue
		let variants: Array<{ props: Record<string, string>; component: any }>
		if (master.type === "COMPONENT_SET")
			variants = (master.children || []).filter((ch: any) => ch && ch.type === "COMPONENT").map((ch: any) => ({ props: parseVariantProps(ch.name), component: ch }))
		else variants = [{ props: parseVariantProps(master.name), component: master }]
		if (!variants.length) continue
		MASTERS.set(name, { node: master, variants })
		names.push(name)
	}
	return names.length ? { built: names.length, names } : null
}

// ─── liveTokensOverlay — the CANVAS as a tokens overlay (for the Advanced preview) ────────────
// The preview runs in the UI iframe against a fresh stub, so it cannot see the real canvas. This
// reconstructs the LIVE foundations as a plain `tokens` object (the same shape a schema carries):
// primitives from literal values, semantic per theme mode with aliases read back as PRIMITIVE
// NAMES, dimensions per density mode, typography/effects from live styles. main.ts ships it to the
// UI (init + after every run), and the preview merges base ⊕ THIS ⊕ the user's doc — so after
// "brand → green" is generated, the preview shows green too, not the base blue.
// Deliberately NOT reconstructed: gradient paint styles (stop→token bindings aren't cheaply
// readable back; the base definitions win in the merge — gradients are rarely overlaid).
// Foreign styles (no "/" in the name — not ours) are skipped so checkDoc stays noise-free.

function rgbaToHex(c: any): string {
	const to = (v: number) => Math.round(Math.max(0, Math.min(1, Number(v) || 0)) * 255).toString(16).padStart(2, "0")
	const a = c && typeof c.a === "number" && c.a < 1 ? to(c.a) : ""
	return ("#" + to(c && c.r) + to(c && c.g) + to(c && c.b) + a).toUpperCase()
}

export async function liveTokensOverlay(schema: any): Promise<any | null> {
	await ensurePagesLoaded()
	const colls = await localCollections()
	const prim = colls.find((c: any) => c && c.name === "1. Primitives")
	const theme = colls.find((c: any) => c && c.name === "2. Theme")
	const dims = colls.find((c: any) => c && c.name === "3. Dimensions")
	if (!prim && !theme && !dims) return null

	const vars = await localVariables()
	const inColl = (v: any, coll: any) => !!coll && v && v.variableCollectionId === coll.id
	const out: any = {}

	const primColors: any = {}
	const primNumbers: any = {}
	const primNameById = new Map<string, string>()
	for (const v of vars) {
		if (!inColl(v, prim)) continue
		try {
			const val = firstModeValue(v, prim)
			if (v.resolvedType === "COLOR" && val && typeof val === "object" && !val.type) {
				primColors[v.name] = rgbToHex(val)
				primNameById.set(v.id, v.name)
			} else if (v.resolvedType === "FLOAT" && typeof val === "number") primNumbers[v.name] = val
		} catch {}
	}
	if (Object.keys(primColors).length || Object.keys(primNumbers).length) {
		out.primitives = {}
		if (Object.keys(primColors).length) out.primitives.color = primColors
		if (Object.keys(primNumbers).length) out.primitives.number = primNumbers
	}

	if (theme) {
		const semantic: any = {}
		for (const v of vars) {
			if (!inColl(v, theme)) continue
			try {
				const byMode: any = {}
				for (const m of theme.modes || []) {
					const val = (v.valuesByMode || {})[m.modeId]
					if (val && val.type === "VARIABLE_ALIAS") byMode[m.name] = primNameById.get(val.id) || "#000000"
					else if (val && typeof val === "object") byMode[m.name] = rgbToHex(val) // literal (buildTokens accepts "#hex" refs)
				}
				if (Object.keys(byMode).length) semantic[v.name] = byMode
			} catch {}
		}
		if (Object.keys(semantic).length) out.semantic = semantic
	}

	if (dims) {
		const dimensions: any = {}
		for (const v of vars) {
			if (!inColl(v, dims)) continue
			try {
				const byMode: any = {}
				for (const m of dims.modes || []) {
					const val = (v.valuesByMode || {})[m.modeId]
					if (typeof val === "number") byMode[m.name] = val
				}
				if (Object.keys(byMode).length) dimensions[v.name] = byMode
			} catch {}
		}
		if (Object.keys(dimensions).length) out.dimensions = dimensions
	}

	const mono = schema && schema.meta && schema.meta.fonts && schema.meta.fonts.mono
	const typography: any = {}
	for (const st of await localTextStyles()) {
		try {
			if (typeof st.name !== "string" || st.name.indexOf("/") < 0) continue // not ours
			typography[st.name] = {
				family: st.fontName && st.fontName.family === mono ? "mono" : "sans",
				weight: styleToWeight((st.fontName && st.fontName.style) || ""),
				size: typeof st.fontSize === "number" ? st.fontSize : 14,
				line: st.lineHeight && st.lineHeight.unit === "PIXELS" && typeof st.lineHeight.value === "number"
					? st.lineHeight.value
					: Math.round(((typeof st.fontSize === "number" ? st.fontSize : 14) * 14) / 10),
			}
		} catch {}
	}
	if (Object.keys(typography).length) out.typography = typography

	const effects: any = {}
	for (const es of await localEffectStyles()) {
		try {
			if (typeof es.name !== "string" || es.name.indexOf("/") < 0) continue // not ours
			effects[es.name] = (es.effects || []).map((e: any) => ({
				type: e.type || "DROP_SHADOW",
				color: rgbaToHex(e.color || {}),
				x: (e.offset || {}).x || 0,
				y: (e.offset || {}).y || 0,
				blur: e.radius || 0,
				spread: e.spread || 0,
			}))
		} catch {}
	}
	if (Object.keys(effects).length) out.effects = effects

	return Object.keys(out).length ? out : null
}

// Any tagged page besides the components sheet — pages were generated at some point.
export async function detectExistingPages(): Promise<boolean> {
	await ensurePagesLoaded()
	try {
		for (const pg of figma.root.children) {
			if (pg && typeof pg.getPluginData === "function" && pg.getPluginData(TAG) === "1" && pg.name !== "DSG · Components") return true
		}
	} catch {}
	return false
}
