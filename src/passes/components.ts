// Pass 2 — components. Each component variant is authored directly as a SpecNode and
// rendered into a Figma ComponentNode. Multiple variants are combined into a variant
// set. Masters are registered in MASTERS so pages can place instances.

import { MASTERS } from "../registry"
import { getTaggedPage, layoutMastersOnPage, styleVariantSet } from "../render/layout"
import { buildSpecInto } from "../render/specnode"

function propsToName(props: Record<string, string> | undefined, base: string): string {
	if (!props || !Object.keys(props).length) return base
	return Object.keys(props)
		.map((k) => `${k}=${props[k]}`)
		.join(", ")
}

function isMaster(n: any): boolean {
	return n && (n.type === "COMPONENT" || n.type === "COMPONENT_SET")
}

// Drop any PRE-EXISTING top-level master of this name (keeping the one we just built), so a
// re-run UPDATES a component in place instead of duplicating it (reuse-by-name).
function removeOldMasters(page: any, name: string, keep: any): void {
	for (const ch of [...(page.children || [])]) {
		if (ch !== keep && ch.name === name && isMaster(ch)) {
			try { ch.remove() } catch {}
		}
	}
}

// ADDITIVE + reuse-by-name (like tokens/pages). Builds ONLY the components in `schema.components`,
// replacing a same-name master in place, and LEAVES every other master on the page untouched —
// base components a custom run didn't mention, and customs a base run didn't mention. This is what
// lets "Run X with custom" add just that component without wiping the rest, and lets customs
// accumulate across runs. It does NOT clear the page or MASTERS (callers reset MASTERS for tests).
export async function buildComponents(schema: any): Promise<{ built: number; names: string[] }> {
	const page = getTaggedPage("DSG · Components")
	const names: string[] = []

	for (const comp of schema.components || []) {
		const built: Array<{ props: Record<string, string>; component: any }> = []
		for (const variant of comp.variants || []) {
			const c = figma.createComponent()
			c.name = propsToName(variant.props, comp.name)
			await buildSpecInto(c, variant.node)
			// CRITICAL: figma.createComponent() places the node on figma.currentPage (the user's
			// open page), NOT our tagged page. combineAsVariants(comps, page) requires every grouped
			// node to live on the SAME page as the parent, so move it onto the DSG page now.
			try { page.appendChild(c) } catch {}
			built.push({ props: variant.props || {}, component: c })
		}
		if (!built.length) continue

		let masterNode: any
		if (built.length > 1 && typeof figma.combineAsVariants === "function") {
			masterNode = figma.combineAsVariants(built.map((b) => b.component), page)
			masterNode.name = comp.name
			// combineAsVariants leaves the variants stacked at (0,0); give the set its own
			// auto-layout + spacing so they don't overlap, plus the dashed component-set border.
			styleVariantSet(masterNode)
		} else {
			masterNode = built[0].component
			masterNode.name = comp.name
			try { page.appendChild(masterNode) } catch {}
		}
		removeOldMasters(page, comp.name, masterNode)
		MASTERS.set(comp.name, { node: masterNode, variants: built })
		names.push(comp.name)
	}

	// Re-layout ALL masters on the page (base + any customs) so nothing overlaps at (0,0).
	layoutMastersOnPage((page.children || []).filter(isMaster))

	return { built: names.length, names }
}
