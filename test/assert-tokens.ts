// P1 token assertions. Introspects the figma stub's recorded variables/collections to
// prove buildTokens produced correct variable collections, modes, aliases, per-mode
// values, and scopes. Pure verification — used only by the headless harness.

export function checkTokens(schema: any, figma: any): string[] {
	const errors: string[] = []
	const created = figma._created
	if (!created) {
		errors.push("figma stub did not expose _created (cannot verify tokens)")
		return errors
	}

	const tokens = schema.tokens || {}
	const prims = tokens.primitives || {}
	const primColors = Object.keys(prims.color || {})
	const primNumbers = Object.keys(prims.number || {})
	const semantic = Object.keys(tokens.semantic || {})
	const dimensions = Object.keys(tokens.dimensions || {})

	// ---- naming: every token is grouped (name contains "/") so Figma nests it under a folder,
	//      never a stray root-level variable/style (the "some in folders, some outside" bug). ----
	for (const n of [
		...primColors, ...primNumbers, ...semantic, ...dimensions,
		...Object.keys(tokens.typography || {}), ...Object.keys(tokens.effects || {}),
	])
		if (!String(n).includes("/"))
			errors.push(`token "${n}" has no "/" group — would sit outside a folder in Figma (use group/name)`)

	const byName = (n: string) => created.collections.find((c: any) => c.name === n)
	const varsIn = (collName: string) =>
		created.variables.filter((v: any) => v._collection && v._collection.name === collName)
	const modeNames = (coll: any) => (coll ? coll.modes.map((m: any) => m.name) : [])
	const modeId = (coll: any, name: string) => {
		const m = coll && coll.modes.find((x: any) => x.name === name)
		return m ? m.modeId : null
	}
	const sameSet = (a: string[], b: string[]) =>
		a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|")

	// ---- 1. collections exist ----
	const primColl = byName("1. Primitives")
	const themeColl = byName("2. Theme")
	const dimColl = byName("3. Dimensions")
	if (!primColl) errors.push('missing collection "1. Primitives"')
	if (!themeColl) errors.push('missing collection "2. Theme"')
	if (!dimColl) errors.push('missing collection "3. Dimensions"')

	// ---- 2. modes match meta ----
	if (themeColl && !sameSet(modeNames(themeColl), schema.meta.themeModes))
		errors.push(
			`Theme modes ${JSON.stringify(modeNames(themeColl))} != meta.themeModes ${JSON.stringify(schema.meta.themeModes)}`,
		)
	if (dimColl && !sameSet(modeNames(dimColl), schema.meta.densityModes))
		errors.push(
			`Dimension modes ${JSON.stringify(modeNames(dimColl))} != meta.densityModes ${JSON.stringify(schema.meta.densityModes)}`,
		)
	if (primColl && primColl.modes.length !== 1)
		errors.push(`Primitives should have exactly 1 mode, got ${primColl.modes.length}`)

	// ---- 3. counts: in == out ----
	if (primColl && varsIn("1. Primitives").length !== primColors.length + primNumbers.length)
		errors.push(
			`primitive var count ${varsIn("1. Primitives").length} != ${primColors.length + primNumbers.length}`,
		)
	if (themeColl && varsIn("2. Theme").length !== semantic.length)
		errors.push(`theme var count ${varsIn("2. Theme").length} != ${semantic.length}`)
	if (dimColl && varsIn("3. Dimensions").length !== dimensions.length)
		errors.push(`dimension var count ${varsIn("3. Dimensions").length} != ${dimensions.length}`)

	// ---- 4. semantic vars: alias to a primitive per theme mode ----
	if (themeColl) {
		for (const name of semantic) {
			const v = varsIn("2. Theme").find((x: any) => x.name === name)
			if (!v) {
				errors.push(`semantic var missing: ${name}`)
				continue
			}
			for (const mode of schema.meta.themeModes) {
				const id = modeId(themeColl, mode)
				const val = id ? v.valuesByMode[id] : undefined
				if (val === undefined) {
					errors.push(`semantic ${name} has no value for mode ${mode}`)
				} else {
					const ref = tokens.semantic[name][mode]
					const refIsPrimitive = Object.prototype.hasOwnProperty.call(prims.color || {}, ref)
					if (refIsPrimitive && !(val && val.type === "VARIABLE_ALIAS"))
						errors.push(`semantic ${name}[${mode}] should be a VARIABLE_ALIAS to ${ref}`)
				}
			}
			if (!(v.scopes || []).includes("ALL_FILLS"))
				errors.push(`semantic ${name} missing ALL_FILLS scope`)
		}
	}

	// ---- 5. dimension vars: numeric value per density mode matches schema ----
	if (dimColl) {
		for (const name of dimensions) {
			const v = varsIn("3. Dimensions").find((x: any) => x.name === name)
			if (!v) {
				errors.push(`dimension var missing: ${name}`)
				continue
			}
			for (const mode of schema.meta.densityModes) {
				const id = modeId(dimColl, mode)
				const val = id ? v.valuesByMode[id] : undefined
				const expected = Number(tokens.dimensions[name][mode])
				if (val !== expected)
					errors.push(`dimension ${name}[${mode}] = ${val}, expected ${expected}`)
			}
			const isRadius = name.indexOf("radius/") === 0
			const scope = isRadius ? "CORNER_RADIUS" : "WIDTH_HEIGHT"
			if (!(v.scopes || []).includes(scope))
				errors.push(`dimension ${name} missing ${scope} scope`)
		}
	}

	// ---- 6. at least one mode actually differs (proves modes are meaningful) ----
	if (themeColl && schema.meta.themeModes.length > 1) {
		let anyDiff = false
		for (const name of semantic) {
			const refs = schema.meta.themeModes.map((m: string) => tokens.semantic[name][m])
			if (new Set(refs).size > 1) anyDiff = true
		}
		if (!anyDiff) errors.push("no semantic token differs across theme modes (modes are pointless)")
	}

	// ---- 7. density modes must be meaningful too (Compact must ACTUALLY differ from Standard) ----
	if (dimColl && schema.meta.densityModes.length > 1) {
		let anyDiff = false
		for (const name of dimensions) {
			const vals = schema.meta.densityModes.map((m: string) => Number(tokens.dimensions[name][m]))
			if (new Set(vals).size > 1) anyDiff = true
		}
		if (!anyDiff)
			errors.push("no dimension token differs across density modes (Compact is pointless)")
	}

	// ---- 8. primitive number vars carry precise, prefix-correct scopes ----
	if (primColl) {
		for (const name of primNumbers) {
			const v = varsIn("1. Primitives").find((x: any) => x.name === name)
			if (!v) continue
			const sc = v.scopes || []
			const need =
				name.indexOf("stroke/") === 0 ? "STROKE_FLOAT" :
				name.indexOf("radius/") === 0 ? "CORNER_RADIUS" :
				name.indexOf("space/") === 0 ? "GAP" : null
			if (need && !sc.includes(need))
				errors.push(`primitive number ${name} missing ${need} scope`)
			if (name.indexOf("stroke/") === 0 && (sc.includes("CORNER_RADIUS") || sc.includes("GAP")))
				errors.push(`primitive number ${name} has over-broad scope ${JSON.stringify(sc)} (stroke weight should be STROKE_FLOAT only)`)
		}
	}

	return errors
}
