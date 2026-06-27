// Pass 1 — tokens. Materializes primitives, semantic theme colors (per theme mode),
// dimensions (per density mode), text styles, and effect styles into Figma variables/
// styles, and populates REG so later passes can bind nodes. Feature-detects the
// Variables API; falls back to literal values + styles when unavailable.

import { hexToRgb, hexToRgba } from "../render/color"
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

function setupModes(coll: any, names: string[]): string[] {
	const ids: string[] = []
	try {
		if (coll.modes && coll.modes[0]) {
			try { coll.renameMode(coll.modes[0].modeId, names[0]) } catch {}
			ids.push(coll.modes[0].modeId)
		}
		for (let i = 1; i < names.length; i++) {
			const id = coll.addMode(names[i])
			ids.push(id)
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

	// ---- 1. Primitives ----
	let primColl: any = null
	let baseMode: string | null = null
	if (hasVars) {
		primColl = figma.variables.createVariableCollection("1. Primitives")
		baseMode = setupModes(primColl, ["Base"])[0] || primColl.defaultModeId
	}
	for (const [name, hex] of Object.entries(prims.color || {})) {
		if (primColl) {
			const v = figma.variables.createVariable(name, primColl, "COLOR")
			try { v.scopes = ["ALL_FILLS", "STROKE_COLOR"] } catch {}
			try { v.setValueForMode(baseMode, hexToRgb(String(hex))) } catch {}
			primVar.set(name, v)
			REG.colors.set(name, { hex: String(hex), variable: v })
		} else REG.colors.set(name, { hex: String(hex), variable: null })
	}
	for (const [name, val] of Object.entries(prims.number || {})) {
		if (primColl) {
			const v = figma.variables.createVariable(name, primColl, "FLOAT")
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
		themeColl = figma.variables.createVariableCollection("2. Theme")
		themeModeIds = setupModes(themeColl, themeModes)
	}
	for (const [name, byMode] of Object.entries<any>(tokens.semantic || {})) {
		const firstRef = byMode[themeModes[0]]
		const fallbackHex = (prims.color || {})[firstRef] || "#000000"
		if (themeColl) {
			const v = figma.variables.createVariable(name, themeColl, "COLOR")
			try { v.scopes = ["ALL_FILLS", "STROKE_COLOR"] } catch {}
			themeModes.forEach((mode, i) => {
				const ref = byMode[mode]
				const tgt = primVar.get(ref)
				try {
					if (tgt) v.setValueForMode(themeModeIds[i], figma.variables.createVariableAlias(tgt))
					else v.setValueForMode(themeModeIds[i], hexToRgb((prims.color || {})[ref] || "#000000"))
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
		dimColl = figma.variables.createVariableCollection("3. Dimensions")
		dimModeIds = setupModes(dimColl, densityModes)
	}
	for (const [name, byMode] of Object.entries<any>(tokens.dimensions || {})) {
		const firstVal = Number(byMode[densityModes[0]]) || 0
		if (dimColl) {
			const v = figma.variables.createVariable(name, dimColl, "FLOAT")
			try { v.scopes = numberScopes(name) } catch {}
			densityModes.forEach((mode, i) => {
				try { v.setValueForMode(dimModeIds[i], Number(byMode[mode]) || 0) } catch {}
			})
			REG.numbers.set(name, { value: firstVal, variable: v })
		} else REG.numbers.set(name, { value: firstVal, variable: null })
	}

	// ---- Typography -> text styles ----
	for (const [name, spec] of Object.entries<any>(tokens.typography || {})) {
		TYPO.set(name, {
			family: spec.family || "sans",
			weight: spec.weight || 400,
			size: spec.size || 14,
			line: spec.line || 20,
		})
		if (typeof figma.createTextStyle === "function") {
			try {
				const st = figma.createTextStyle()
				st.name = name
				const fam = (CFG as any)[spec.family] || CFG.sans
				try { st.fontName = { family: fam, style: spec.weight >= 600 ? "Semi Bold" : "Regular" } } catch {}
				try { st.fontSize = spec.size || 14 } catch {}
				try { if (spec.line) st.lineHeight = { value: spec.line, unit: "PIXELS" } } catch {}
				REG.textStyles.set(name, st.id)
			} catch {}
		}
	}

	// ---- Effects -> effect styles ----
	for (const [name, effs] of Object.entries<any>(tokens.effects || {})) {
		if (typeof figma.createEffectStyle === "function") {
			try {
				const es = figma.createEffectStyle()
				es.name = name
				es.effects = (effs || []).map(toEffect)
				REG.effectStyles.set(name, es.id)
			} catch {}
		}
	}

	return {
		colors: REG.colors.size,
		numbers: REG.numbers.size,
		textStyles: REG.textStyles.size,
		effectStyles: REG.effectStyles.size,
	}
}
