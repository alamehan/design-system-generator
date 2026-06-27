// P2.2 variant-set layout assertions. Proves a component set is a PROPER set, not a pile
// of overlapping variants. This is the antidote to the "menumpuk" (stacking) bug: the
// combineAsVariants API leaves variants at (0,0) with no auto-layout, so they overlap in
// real Figma. We require the set to own an auto-layout with spacing AND a dashed border whose
// color + weight are bound to design-system variables (never a raw #9747FF paint).
//
// Returns string[] of failures (empty = green).

import { MASTERS } from "../src/registry"

function fieldBound(node: any, field: string): boolean {
	return !!(node && node.boundVariables && node.boundVariables[field] && node.boundVariables[field].id)
}

export function checkVariantSetLayout(schema: any): string[] {
	const errors: string[] = []

	for (const comp of schema.components || []) {
		const entry = MASTERS.get(comp.name)
		if (!entry) continue
		const variants = comp.variants || []
		if (variants.length <= 1) continue // single-variant components are bare COMPONENTs

		const set = entry.node
		if (set.type !== "COMPONENT_SET") continue // structure checked in assert-bindings

		// 1) auto-layout so variants are arranged, not stacked at (0,0)
		if (!set.layoutMode || set.layoutMode === "NONE")
			errors.push(`${comp.name}: variant set has no auto-layout (variants would stack/overlap)`)
		// 2) positive spacing so adjacent variants are visibly separated
		if (!(typeof set.itemSpacing === "number" && set.itemSpacing > 0))
			errors.push(`${comp.name}: variant set itemSpacing must be > 0 to separate variants`)
		// 3) padding so the dashed border doesn't hug the variants
		if (!(set.paddingTop > 0 && set.paddingLeft > 0))
			errors.push(`${comp.name}: variant set needs padding around variants`)
		// 4) conventional dashed component-set border — MUST exist and be fully TOKEN-BOUND
		//    (both color and weight). This is the visible purple dashed frame around the set.
		const stroke = Array.isArray(set.strokes) ? set.strokes[0] : null
		if (!stroke) errors.push(`${comp.name}: variant set is missing its dashed border stroke`)
		const dashed = Array.isArray(set.dashPattern) && set.dashPattern.length > 0
		if (!dashed) errors.push(`${comp.name}: variant set border must be dashed (dashPattern empty)`)
		const strokeColorBound = !!(stroke && stroke.boundVariables && stroke.boundVariables.color && stroke.boundVariables.color.id)
		if (!strokeColorBound)
			errors.push(`${comp.name}: variant set stroke COLOR must be bound to a variable, not raw`)
		if (!fieldBound(set, "strokeWeight"))
			errors.push(`${comp.name}: variant set stroke WEIGHT must be bound to a variable, not raw`)

		// 5) the set's OWN auto-layout (gap/padding/radius) must be BOUND to variables, not raw
		if (!fieldBound(set, "itemSpacing"))
			errors.push(`${comp.name}: variant set itemSpacing must be bound to a variable, not a raw value`)
		if (!(fieldBound(set, "paddingTop") && fieldBound(set, "paddingLeft")))
			errors.push(`${comp.name}: variant set padding must be bound to variables, not raw values`)
		if (!fieldBound(set, "topLeftRadius"))
			errors.push(`${comp.name}: variant set cornerRadius must be bound to a variable, not a raw value`)
	}

	return errors
}
