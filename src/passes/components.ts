// Pass 2 — components. Each component variant is authored directly as a SpecNode and
// rendered into a Figma ComponentNode. Multiple variants are combined into a variant
// set. Masters are registered in MASTERS so pages can place instances.

import { MASTERS } from "../registry"
import { createTaggedPage, layoutMastersOnPage, styleVariantSet } from "../render/layout"
import { buildSpecInto } from "../render/specnode"

function propsToName(props: Record<string, string> | undefined, base: string): string {
	if (!props || !Object.keys(props).length) return base
	return Object.keys(props)
		.map((k) => `${k}=${props[k]}`)
		.join(", ")
}

export async function buildComponents(schema: any): Promise<{ built: number; names: string[] }> {
	MASTERS.clear()
	const page = createTaggedPage("DSG · Components")
	const names: string[] = []
	const mastersOut: any[] = []

	for (const comp of schema.components || []) {
		const built: Array<{ props: Record<string, string>; component: any }> = []
		for (const variant of comp.variants || []) {
			const c = figma.createComponent()
			c.name = propsToName(variant.props, comp.name)
			await buildSpecInto(c, variant.node)
			// CRITICAL: figma.createComponent() places the node on figma.currentPage (the
			// user's open page), NOT our tagged page. combineAsVariants(comps, page) requires
			// every grouped node to live on the SAME page as the parent, so move it onto the
			// DSG page now. Without this, real Figma throws "Grouped nodes must be in the same
			// page as the parent" (the headless harness reproduces that error too).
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
		MASTERS.set(comp.name, { node: masterNode, variants: built })
		mastersOut.push(masterNode)
		names.push(comp.name)
	}

	// Spread the masters down the page so multiple components don't stack at (0,0).
	layoutMastersOnPage(mastersOut)

	return { built: names.length, names }
}
