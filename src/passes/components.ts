// Pass 2 — components. Each component variant is authored directly as a SpecNode and rendered into a
// Figma ComponentNode. Multiple variants are combined into a variant set, then the whole set is
// WRAPPED in a "showcase card" (title banner + Variants/Properties/Nested-Instances pills) so the
// page reads like the E-Systems design-system sheets — without duplicating the component. Masters are
// registered in MASTERS so pages can place instances; cards in SHOWCASES so the harness can verify.

import { MASTERS, SHOWCASES } from "../registry"
import { getTaggedPage, layoutMastersOnPage, styleVariantSet } from "../render/layout"
import { buildShowcaseCard } from "../render/showcase"
import { buildSpecInto } from "../render/specnode"

// Exported: src/rehydrate.ts finds the cards by this tag to RESTORE MASTERS in a new session.
export const CARD_TAG = "dsgComp"

function propsToName(props: Record<string, string> | undefined, base: string): string {
	if (!props || !Object.keys(props).length) return base
	return Object.keys(props)
		.map((k) => `${k}=${props[k]}`)
		.join(", ")
}

// Drop any PRE-EXISTING showcase card for this component (keeping the one we just built), so a re-run
// UPDATES it in place instead of duplicating — and LEAVES every other component's card untouched
// (additive: base + customs coexist). Cards are tagged with the component name in plugin data.
function removeOldCards(page: any, name: string, keep: any): void {
	for (const ch of [...(page.children || [])]) {
		if (ch === keep) continue
		let tag = ""
		try { tag = ch.getPluginData ? ch.getPluginData(CARD_TAG) : "" } catch {}
		if (tag === name) { try { ch.remove() } catch {} }
	}
}

function taggedCards(page: any): any[] {
	return (page.children || []).filter((ch: any) => {
		try { return ch.getPluginData && ch.getPluginData(CARD_TAG) } catch { return false }
	})
}

// ADDITIVE + reuse-by-name. Builds ONLY the components in `schema.components`, replacing a same-name
// card in place and LEAVING every other card on the page untouched. Does NOT clear the page or MASTERS
// (callers reset MASTERS for tests). This is what lets "Run X with custom" add just that component.
export async function buildComponents(schema: any): Promise<{ built: number; names: string[] }> {
	const page = getTaggedPage("DSG · Components")
	const names: string[] = []

	for (const comp of schema.components || []) {
		const built: Array<{ props: Record<string, string>; component: any }> = []
		for (const variant of comp.variants || []) {
			const c = figma.createComponent()
			c.name = propsToName(variant.props, comp.name)
			await buildSpecInto(c, variant.node)
			// figma.createComponent() places the node on figma.currentPage; combineAsVariants requires
			// every grouped node to live on the SAME page as the parent, so move it onto the DSG page.
			try { page.appendChild(c) } catch {}
			built.push({ props: variant.props || {}, component: c })
		}
		if (!built.length) continue

		let masterNode: any
		if (built.length > 1 && typeof figma.combineAsVariants === "function") {
			masterNode = figma.combineAsVariants(built.map((b) => b.component), page)
			masterNode.name = comp.name
			styleVariantSet(masterNode)
		} else {
			masterNode = built[0].component
			masterNode.name = comp.name
			try { page.appendChild(masterNode) } catch {}
		}
		MASTERS.set(comp.name, { node: masterNode, variants: built })

		// Wrap the real set in its showcase card (the set is MOVED into the card — no duplication).
		const card = await buildShowcaseCard(comp, MASTERS.get(comp.name)!)
		try { card.setPluginData(CARD_TAG, comp.name) } catch {}
		removeOldCards(page, comp.name, card)
		try { page.appendChild(card) } catch {}
		SHOWCASES.set(comp.name, { node: card })
		names.push(comp.name)
	}

	// Lay out ALL showcase cards (base + customs) in a column so nothing overlaps at (0,0).
	layoutMastersOnPage(taggedCards(page))

	return { built: names.length, names }
}
