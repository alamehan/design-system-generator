// Orchestrator: validate the schema, then run the three passes in order.
// Shared by the plugin entry (src/main.ts) and the headless harness (test/harness.ts).

import { buildComponents } from "./passes/components"
import { buildPages } from "./passes/pages"
import { buildTokens } from "./passes/tokens"
import { validate } from "./schema"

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
	const pages = await buildPages(schema)
	return { tokens, components, pages }
}

// ─── Staged runs (the UI's "Foundations / Components / Pages" buttons) ───────────────────────
// Each stage AUTO-ENSURES its prerequisites so a stage is always correct regardless of click
// order, and stays bound to the foundations: components need tokens (REG), pages need components
// (MASTERS). Every pass is idempotent (reuses Figma variables/components/pages by name), so
// re-running a stage updates in place — it never duplicates. `runFoundations` deliberately does
// NOT build components/pages (so "Foundations only" really is only variables + styles).

export async function runFoundations(schema: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const tokens = await buildTokens(schema)
	return { tokens }
}

export async function runComponents(schema: any): Promise<Partial<RunReport>> {
	await ensurePagesLoaded()
	const tokens = await buildTokens(schema) // prereq: REG must be populated before binding
	const components = await buildComponents(schema)
	return { tokens, components }
}

export async function runPages(schema: any): Promise<RunReport> {
	await ensurePagesLoaded()
	const tokens = await buildTokens(schema) // prereq
	const components = await buildComponents(schema) // prereq: pages place instances of MASTERS
	const pages = await buildPages(schema)
	return { tokens, components, pages }
}
