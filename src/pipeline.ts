// Orchestrator: validate the schema, then run the three passes in order.
// Shared by the plugin entry (src/main.ts) and the headless harness (test/harness.ts).

import { buildComponents } from "./passes/components"
import { buildPages } from "./passes/pages"
import { buildTokens } from "./passes/tokens"
import { buildShowcase } from "./render/showcase"
import { mergeDoc, validate } from "./schema"

export function loadSchema(json: any): any {
	const { ok, errors } = validate(json)
	if (!ok) throw new Error("Invalid schema: " + errors.join("; "))
	return json
}

export type RunReport = {
	tokens: Awaited<ReturnType<typeof buildTokens>>
	components: Awaited<ReturnType<typeof buildComponents>>
	pages: Awaited<ReturnType<typeof buildPages>>
}

// Modern Figma ("dynamic-page" docs) requires all pages to be loaded before
// figma.root.children / page.children can be accessed. Safe no-op elsewhere.
async function ensurePagesLoaded(): Promise<void> {
	if (typeof figma !== "undefined" && typeof (figma as any).loadAllPagesAsync === "function") {
		try {
			await (figma as any).loadAllPagesAsync()
		} catch {}
	}
}

export async function runAll(schema: any): Promise<RunReport> {
	await ensurePagesLoaded()
	const tokens = await buildTokens(schema)
	const components = await buildComponents(schema)
	await buildShowcase(schema) // additive "DSG · Showcase" documentation page (after components)
	const pages = await buildPages(schema)
	return { tokens, components, pages }
}

// ─── Staged runs (the UI's "Foundations / Components / Pages" buttons) ───────────────────────
// Each stage does EXACTLY its own layer and NOTHING else — so running Components never re-runs
// buildTokens (which would reset the user's custom foundations back to base), and running Pages
// never rebuilds components. Prerequisites are NOT re-run here; they persist across clicks in a
// session (REG from the last Foundations run, MASTERS from the last Components run) and the UI
// GATES layers so a stage only runs once its inputs exist. This is the fix for "Run Components
// reverted my green brand to blue". (`runAll` below — used by ⚡ Generate all and the harness —
// still does the full pipeline from one document.)

export async function runFoundations(schema: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const tokens = await buildTokens(schema)
	return { tokens }
}

export async function runComponents(schema: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const components = await buildComponents(schema) // binds to the CURRENT foundations (REG); tokens untouched
	await buildShowcase(schema) // refresh the showcase page to match the rebuilt components
	return { components }
}

export async function runPages(schema: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const pages = await buildPages(schema) // composes from the CURRENT components (MASTERS); tokens/components untouched
	return { pages }
}

// ─── Custom (Advanced) runs — ADD an overlay's items for ONE layer, on top of what's there ──────
// Each custom run touches ONLY its own layer (same single-layer rule as the base runs above):
//   • Foundations applies the token overlay on top of base (idempotent reuse — adds/updates tokens,
//     keeps the rest). Existing components/pages recolor live via the variables.
//   • Components builds ONLY overlay.components (additive reuse-by-name) against the CURRENT
//     foundations (REG) — base + other customs preserved, tokens NOT touched.
//   • Pages builds ONLY overlay.pages against the CURRENT components (MASTERS) — tokens/components
//     NOT touched. (UI gates Pages behind a base Components run so MASTERS is ready.)
// `base` is accepted only by Foundations (to merge tokens over); Components/Pages ignore it.

export async function runCustomFoundations(base: any, overlay: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const tokens = await buildTokens(mergeDoc(base, { tokens: overlay && overlay.tokens }))
	return { tokens }
}

export async function runCustomComponents(_base: any, overlay: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const components = await buildComponents({ components: (overlay && overlay.components) || [] })
	return { components }
}

export async function runCustomPages(_base: any, overlay: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const pages = await buildPages({ pages: (overlay && overlay.pages) || [] })
	return { pages }
}
