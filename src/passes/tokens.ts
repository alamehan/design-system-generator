// Pass 1 — tokens. Materializes primitives, semantic theme colors (per theme mode),
// dimensions (per density mode), text styles, and effect styles into Figma variables/
// styles, and populates REG so later passes can bind nodes. Feature-detects the
// Variables API; falls back to literal values + styles when unavailable.
//
// IDEMPOTENT: collections, variables, and styles are REUSED by name on re-run (look the
// existing locals up first), so clicking "Run" repeatedly in the same file updates them in
// place instead of piling up "1. Primitives (2)" / duplicate variables — mirrors tagged-page reuse.

import { hexToRgb, hexToRgba } from "../render/color"
import { resolveGradientPaint } from "../render/layout"
import { CFG, REG, TYPO } from "../registry"

// Precise, prefix-correct variable scopes so each number variable only shows up where it
// makes sense in Figma's binding UI (stroke weights under Stroke, radii under Corner radius,
// spacing under Gap/Size). Over-broad scopes were a real complaint from manual testing.
function numberScopes(name: string): string[] {
	if (name.indexOf("stroke/") === 0) return ["STROKE_FLOAT"]
	if (name.indexOf("radius/") === 0) return ["CORNER_RADIUS"]
	if (name.indexOf("space/") === 0) return ["GAP", "WIDTH_HEIGHT"]
	return ["GAP", "WIDTH_HEIGHT", "CORNER_RADIUS"]
}

// Map a numeric font weight to a Figma style name. MUST match makeStyledText (src/render/specnode.ts)
// so text styles and the text nodes that use them resolve to the SAME loaded font.
function weightToStyle(w: number): string {
	if (w >= 700) return "Bold"
	if (w >= 600) return "Semi Bold"
	if (w >= 500) return "Medium"
	return "Regular"
}

// ---- existing-local lookups (for idempotent reuse), async-first + feature-detected ----
// Exported: src/rehydrate.ts reads the same live locals to RESTORE a session's registries.
export async function localCollections(): Promise<any[]> {
	const v: any = typeof figma !== "undefined" && (figma as any).variables
	if (!v) return []
	try {
		if (typeof v.getLocalVariableCollectionsAsync === "function") return await v.getLocalVariableCollectionsAsync()
		if (typeof v.getLocalVariableCollections === "function") return v.getLocalVariableCollections()
	} catch {}
	return []
}
export async function localVariables(): Promise<any[]> {
	const v: any = typeof figma !== "undefined" && (figma as any).variables
	if (!v) return []
	try {
		if (typeof v.getLocalVariablesAsync === "function") return await v.getLocalVariablesAsync()
		if (typeof v.getLocalVariables === "function") return v.getLocalVariables()
	} catch {}
	return []
}
export async function localTextStyles(): Promise<any[]> {
	try {
		if (typeof (figma as any).getLocalTextStylesAsync === "function") return await (figma as any).getLocalTextStylesAsync()
		if (typeof (figma as any).getLocalTextStyles === "function") return (figma as any).getLocalTextStyles()
	} catch {}
	return []
}
export async function localEffectStyles(): Promise<any[]> {
	try {
		if (typeof (figma as any).getLocalEffectStylesAsync === "function") return await (figma as any).getLocalEffectStylesAsync()
		if (typeof (figma as any).getLocalEffectStyles === "function") return (figma as any).getLocalEffectStyles()
	} catch {}
	return []
}
export async function localPaintStyles(): Promise<any[]> {
	try {
		if (typeof (figma as any).getLocalPaintStylesAsync === "function") return await (figma as any).getLocalPaintStylesAsync()
		if (typeof (figma as any).getLocalPaintStyles === "function") return (figma as any).getLocalPaintStyles()
	} catch {}
	return []
}

// Reconcile a collection's modes to `names` BY NAME: rename the default mode, reuse existing
// modes by name, add only the missing ones. Never duplicates a mode on re-run.
function setupModes(coll: any, names: string[]): string[] {
	const ids: string[] = []
	try {
		if (coll.modes && coll.modes[0]) {
			try { coll.renameMode(coll.modes[0].modeId, names[0]) } catch {}
		}
		for (const name of names) {
			let m = (coll.modes || []).find((x: any) => x.name === name)
			if (!m) {
				const id = coll.addMode(name)
				m = (coll.modes || []).find((x: any) => x.modeId === id) || { modeId: id }
			}
			ids.push(m.modeId)
		}
	} catch {}
	return ids
}

async function loadFonts(schema: any): Promise<void> {
	const fams = [schema.meta?.fonts?.sans || "Inter", schema.meta?.fonts?.mono || "Roboto Mono"]
	const styles = ["Regular", "Medium", "Semi Bold", "Bold"]
	for (const family of fams)
		for (const style of styles) {
			try { await figma.loadFontAsync({ family, style }) } catch {}
		}
}

function toEffect(e: any): any {
	return {
		type: e.type || "DROP_SHADOW",
		color: hexToRgba(e.color || "#00000020"),
		offset: { x: e.x || 0, y: e.y || 0 },
		radius: e.blur || 0,
		spread: e.spread || 0,
		visible: true,
		blendMode: "NORMAL",
	}
}

export async function buildTokens(schema: any): Promise<{
	colors: number
	numbers: number
	textStyles: number
	effectStyles: number
	paintStyles: number
}> {
	REG.reset()
	TYPO.clear()
	CFG.sans = schema.meta?.fonts?.sans || "Inter"
	CFG.mono = schema.meta?.fonts?.mono || "Roboto Mono"
	await loadFonts(schema)

	const hasVars = typeof figma !== "undefined" && !!(figma as any).variables
	const tokens = schema.tokens || {}
	const prims = tokens.primitives || {}
	const primVar = new Map<string, any>()

	// Snapshot existing locals once so re-runs REUSE them by name (idempotent) instead of
	// creating duplicates. Names are unique within a run, so a start-of-run snapshot is enough.
	const exColls = hasVars ? await localCollections() : []
	const exVars = hasVars ? await localVariables() : []
	const exText = await localTextStyles()
	const exEffect = await localEffectStyles()
	const exPaint = await localPaintStyles()
	const reuseColl = (name: string) => exColls.find((c: any) => c && c.name === name)
	const reuseVar = (name: string, coll: any) =>
		exVars.find((v: any) => v && v.name === name && v.variableCollectionId === coll.id)
	const reuseText = (name: string) => exText.find((s: any) => s && s.name === name)
	const reuseEffect = (name: string) => exEffect.find((s: any) => s && s.name === name)
	const reusePaint = (name: string) => exPaint.find((s: any) => s && s.name === name)

	// ---- 1. Primitives ----
	let primColl: any = null
	let baseMode: string | null = null
	if (hasVars) {
		primColl = reuseColl("1. Primitives") || figma.variables.createVariableCollection("1. Primitives")
		baseMode = setupModes(primColl, ["Base"])[0] || primColl.defaultModeId
	}
	for (const [name, hex] of Object.entries(prims.color || {})) {
		if (primColl) {
			const v = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "COLOR")
			try { v.scopes = ["ALL_FILLS", "STROKE_COLOR"] } catch {}
			try { v.setValueForMode(baseMode, hexToRgb(String(hex))) } catch {}
			primVar.set(name, v)
			REG.colors.set(name, { hex: String(hex), variable: v })
		} else REG.colors.set(name, { hex: String(hex), variable: null })
	}
	for (const [name, val] of Object.entries(prims.number || {})) {
		if (primColl) {
			const v = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "FLOAT")
			try { v.scopes = numberScopes(name) } catch {}
			try { v.setValueForMode(baseMode, Number(val)) } catch {}
			primVar.set(name, v)
			REG.numbers.set(name, { value: Number(val), variable: v })
		} else REG.numbers.set(name, { value: Number(val), variable: null })
	}

	// ---- 2. Theme (semantic colors, per theme mode) ----
	const themeModes: string[] = schema.meta.themeModes
	let themeColl: any = null
	let themeModeIds: string[] = []
	if (hasVars) {
		themeColl = reuseColl("2. Theme") || figma.variables.createVariableCollection("2. Theme")
		themeModeIds = setupModes(themeColl, themeModes)
	}
	// A semantic mode value is normally a PRIMITIVE NAME (→ alias); a literal "#hex" is also
	// accepted (used by rehydrate.liveTokensOverlay to read back a non-alias value losslessly).
	const refHex = (ref: any) =>
		typeof ref === "string" && ref.charAt(0) === "#" ? ref : (prims.color || {})[ref] || "#000000"
	for (const [name, byMode] of Object.entries<any>(tokens.semantic || {})) {
		const fallbackHex = refHex(byMode[themeModes[0]])
		if (themeColl) {
			const v = reuseVar(name, themeColl) || figma.variables.createVariable(name, themeColl, "COLOR")
			try { v.scopes = ["ALL_FILLS", "STROKE_COLOR"] } catch {}
			themeModes.forEach((mode, i) => {
				const ref = byMode[mode]
				const tgt = primVar.get(ref)
				try {
					if (tgt) v.setValueForMode(themeModeIds[i], figma.variables.createVariableAlias(tgt))
					else v.setValueForMode(themeModeIds[i], hexToRgb(refHex(ref)))
				} catch {}
			})
			REG.colors.set(name, { hex: String(fallbackHex), variable: v })
		} else REG.colors.set(name, { hex: String(fallbackHex), variable: null })
	}

	// ---- 3. Dimensions (per density mode) ----
	const densityModes: string[] = schema.meta.densityModes
	let dimColl: any = null
	let dimModeIds: string[] = []
	if (hasVars) {
		dimColl = reuseColl("3. Dimensions") || figma.variables.createVariableCollection("3. Dimensions")
		dimModeIds = setupModes(dimColl, densityModes)
	}
	for (const [name, byMode] of Object.entries<any>(tokens.dimensions || {})) {
		const firstVal = Number(byMode[densityModes[0]]) || 0
		if (dimColl) {
			const v = reuseVar(name, dimColl) || figma.variables.createVariable(name, dimColl, "FLOAT")
			try { v.scopes = numberScopes(name) } catch {}
			densityModes.forEach((mode, i) => {
				try { v.setValueForMode(dimModeIds[i], Number(byMode[mode]) || 0) } catch {}
			})
			REG.numbers.set(name, { value: firstVal, variable: v })
		} else REG.numbers.set(name, { value: firstVal, variable: null })
	}

	// ---- Typography -> text styles (reused by name) ----
	for (const [name, spec] of Object.entries<any>(tokens.typography || {})) {
		TYPO.set(name, {
			family: spec.family || "sans",
			weight: spec.weight || 400,
			size: spec.size || 14,
			line: spec.line || 20,
		})
		if (typeof figma.createTextStyle === "function") {
			try {
				const st = reuseText(name) || figma.createTextStyle()
				st.name = name
				const fam = (CFG as any)[spec.family] || CFG.sans
				const style = weightToStyle(spec.weight || 400)
				// Load the font BEFORE setting fontName/size — otherwise (e.g. a weight the family
				// lacks) the assignment is rejected and the style silently keeps Figma's 12/Auto default.
				try { await figma.loadFontAsync({ family: fam, style }) } catch {}
				try { st.fontName = { family: fam, style } } catch {}
				try { st.fontSize = spec.size || 14 } catch {}
				try { if (spec.line) st.lineHeight = { value: spec.line, unit: "PIXELS" } } catch {}
				REG.textStyles.set(name, st.id)
			} catch {}
		}
	}

	// ---- Effects -> effect styles (reused by name) ----
	for (const [name, effs] of Object.entries<any>(tokens.effects || {})) {
		if (typeof figma.createEffectStyle === "function") {
			try {
				const es = reuseEffect(name) || figma.createEffectStyle()
				es.name = name
				es.effects = (effs || []).map(toEffect)
				REG.effectStyles.set(name, es.id)
			} catch {}
		}
	}

	// ---- Paint styles (gradients) — bound multi-stop gradients, reused by name (Fase GRAD) ----
	// Each gradient becomes a Figma paint style "Gradients/<name>" whose stops bind to the
	// gradient/gd-* variables. REG.paintStyles keeps the id (reference) AND the resolved paint
	// (which the renderer applies to nodes via applyGradientFill). Reused by name → idempotent.
	for (const def of (tokens.paintStyles || []) as any[]) {
		const paint = resolveGradientPaint(def)
		let id: string | null = null
		if (typeof (figma as any).createPaintStyle === "function") {
			try {
				const ps = reusePaint("Gradients/" + def.name) || (figma as any).createPaintStyle()
				ps.name = "Gradients/" + def.name
				ps.paints = [paint]
				id = ps.id
			} catch {}
		}
		REG.paintStyles.set(def.name, { id, paint })
	}

	return {
		colors: REG.colors.size,
		numbers: REG.numbers.size,
		textStyles: REG.textStyles.size,
		effectStyles: REG.effectStyles.size,
		paintStyles: REG.paintStyles.size,
	}
}
