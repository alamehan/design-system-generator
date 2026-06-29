// Showcase CARD — wraps a component's REAL master set (not a duplicate) in a documentation frame:
// a title banner, three count pills (Variants / Properties / Nested Instances), and the component
// set itself below. Built by buildComponents on the "DSG · Components" page — NOT a separate page,
// so there is no redundancy. A Figma COMPONENT_SET can't hold arbitrary text, so the title/counts
// live in the wrapping frame around the set (the cleanest faithful option).
//
// The card is plugin CHROME: its paints bind to DS tokens when those exist (themeable for design/)
// and degrade to a literal otherwise (e.g. the minimal toy schema) — so it is NOT enforced by the
// "no raw paint" assertion, which is for design-system OUTPUT (components + pages).

import { CFG, MasterEntry, TYPO } from "../registry"
import { add, af, align, applyTextStyle, gap, pad, radius, setFillToken, setStrokeToken } from "./layout"

function weightToStyle(w: number): string {
	if (w >= 700) return "Bold"
	if (w >= 600) return "Semi Bold"
	if (w >= 500) return "Medium"
	return "Regular"
}

async function txt(value: string, styleTok: string, colorTok: string, fallback: string): Promise<any> {
	const spec = TYPO.get(styleTok) || { family: "sans", weight: 400, size: 14, line: 20 }
	const fam = (CFG as any)[spec.family] || CFG.sans || "Inter"
	const style = weightToStyle(spec.weight)
	try { await figma.loadFontAsync({ family: fam, style }) } catch {}
	const t = figma.createText()
	try { t.fontName = { family: fam, style } } catch {}
	try { t.textAutoResize = "WIDTH_AND_HEIGHT" } catch {}
	try { t.characters = String(value) } catch {}
	try { t.fontSize = spec.size } catch {}
	setFillToken(t, colorTok, fallback)
	await applyTextStyle(t, styleTok)
	return t
}

async function pill(text: string): Promise<any> {
	const f = af("pill", "HORIZONTAL")
	align(f, "CENTER", "CENTER")
	pad(f, "space/sm", "space/lg")
	radius(f, "radius/md", 6)
	setStrokeToken(f, "brand/accent", "stroke/thin", "#A855F7", 1)
	add(f, await txt(text, "body/md-bold", "brand/accent-strong", "#7E22CE"))
	return f
}

// count instance nodes declared in one variant's SpecNode tree (real nested-instance count).
function countInstances(node: any): number {
	if (!node || typeof node !== "object") return 0
	let n = node.kind === "instance" ? 1 : 0
	for (const ch of node.children || []) n += countInstances(ch)
	return n
}

// Build the card around the component's real set (entry.node). Returns the card frame; the caller
// (buildComponents) appends it to the page and tracks it for idempotent reuse.
export async function buildShowcaseCard(comp: any, entry: MasterEntry): Promise<any> {
	const V = (entry.variants || []).length
	const axes = Object.keys(comp.props || {})
	const P = Array.isArray(comp.properties) ? comp.properties.length : axes.length
	const firstNode = comp.variants && comp.variants[0] && comp.variants[0].node
	const N = typeof comp.nested === "number" ? comp.nested : countInstances(firstNode)

	const card = af("Showcase: " + comp.name, "VERTICAL")
	setFillToken(card, "neutral/pure-white", "#FFFFFF")
	pad(card, "space/lg", "space/lg")
	gap(card, "space/lg", 12)
	radius(card, "radius/lg", 8)

	// title banner
	const banner = af("banner", "HORIZONTAL")
	align(banner, "CENTER", "CENTER")
	pad(banner, "space/lg", "space/lg")
	radius(banner, "radius/md", 6)
	setFillToken(banner, "brand/accent-surface-soft", "#F3E8FF")
	add(banner, await txt(comp.name, "title/lg-bold", "brand/accent-strong", "#7E22CE"))
	add(card, banner, { fillW: true })

	// concise description + when-to-use — so a viewer understands the component at a glance
	if (comp.description)
		add(card, await txt(String(comp.description), "body/md", "system/text-body", "#475569"), { fillW: true })
	if (comp.usage)
		add(card, await txt("When to use — " + String(comp.usage), "body/sm", "system/text-mute", "#6B7280"), { fillW: true })

	// 3 count pills
	const pills = af("pills", "HORIZONTAL")
	gap(pills, "space/sm", 8)
	add(pills, await pill(`${V} Variants`))
	add(pills, await pill(`${P} Properties`))
	add(pills, await pill(`${N} Nested Instances`))
	add(card, pills)

	// the REAL component set (moved in — no duplication)
	if (entry.node) add(card, entry.node)
	return card
}
