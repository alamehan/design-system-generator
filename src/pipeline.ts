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
