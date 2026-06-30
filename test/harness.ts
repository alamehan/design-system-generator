// Headless verification harness — the antidote to the old DSG failure modes.
// Installs the fake Figma API, runs the full pipeline against a toy schema, then
// asserts correctness WITHOUT a real Figma runtime. Run with: npm run test

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { installStub } from "../src/figma-stub"
import { loadSchema, runAll } from "../src/pipeline"
import designSystem from "../design"
import { buildPages } from "../src/passes/pages"
import { buildTokens } from "../src/passes/tokens"
import { MASTERS, REG } from "../src/registry"
import { collectTokenRefs } from "../src/schema"
import { checkTokens } from "./assert-tokens"
import { checkBindings } from "./assert-bindings"
import { checkVariantSetLayout } from "./assert-variant-layout"
import { checkComponentLayout } from "./assert-component-layout"
import { checkRawPaints, checkFillRoles, checkGradients } from "./assert-paints"
import { checkPages } from "./assert-pages"
import { checkTextWrap } from "./assert-text"
import { checkComposites } from "./assert-composites"
import { checkIcons } from "./assert-icons"
import { checkShowcase } from "./assert-showcase"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function countDescendants(node: any): number {
	let n = 0
	for (const ch of node?.children || []) n += 1 + countDescendants(ch)
	return n
}

async function main() {
	const figma = installStub()
	// Default input = the real product, the modular design/ (composed by design/index.ts).
	// A `.json` path argument overrides it (examples/toy.json, or any conforming JSON) — this is
	// how universality is proven: the SAME engine eats both the TS-authored design/ and raw JSON.
	const arg = process.argv[2]
	const raw = arg ? JSON.parse(fs.readFileSync(arg, "utf8")) : designSystem
	const inputLabel = arg ? path.relative(process.cwd(), arg) : "design/ (E-Systems · modular TS)"

	const errors: string[] = []
	let schema: any
	try {
		schema = loadSchema(raw)
	} catch (e: any) {
		errors.push("schema invalid: " + String((e && e.message) || e))
	}

	let report: any
	if (schema) {
		try {
			report = await runAll(schema)
		} catch (e: any) {
			errors.push("a pass threw: " + String((e && e.stack) || e))
		}
	}

	let boundCount = 0
	if (schema && report) {
		const refs = collectTokenRefs(schema)
		// 1. every referenced token resolves in REG (no unbound refs)
		for (const r of refs.colors) if (!REG.colors.has(r)) errors.push("unbound color token: " + r)
		for (const r of refs.numbers) if (!REG.numbers.has(r)) errors.push("unbound number token: " + r)
		for (const r of refs.textStyles)
			if (!REG.textStyles.has(r)) errors.push("missing text style: " + r)
		for (const r of refs.effects)
			if (!REG.effectStyles.has(r)) errors.push("missing effect style: " + r)
		// no-halu: a component/page gradient ref must resolve to a real "Gradients/<name>" paint
		// style; otherwise it silently falls back to a raw paint. Closes the gradient gap.
		for (const r of refs.gradients)
			if (!REG.paintStyles.has(r)) errors.push("unbound gradient (paint-style): " + r)

		// 2. every component produced a node with > 0 descendants (no empty components)
		for (const [name, m] of MASTERS) {
			if (countDescendants(m.node) <= 0) errors.push("empty component: " + name)
		}

		// 3. every page instance resolved to a real master
		if (report.pages.unresolved.length)
			errors.push("unresolved instances: " + report.pages.unresolved.join(", "))

		// 4. counts: components in == masters out
		if (report.components.built !== (schema.components || []).length)
			errors.push(
				`component count mismatch: in=${(schema.components || []).length} out=${report.components.built}`,
			)

		// 5. variables actually bound on the toy (color/brand should bind onto the button fill)
		const brandReg = REG.colors.get("brand/brand") || REG.colors.get("color/brand")
		if (brandReg && !brandReg.variable) errors.push("brand color did not bind to a variable")

		// 6. P1 — token collections, modes, aliases, per-mode values, scopes
		for (const e of checkTokens(schema, figma)) errors.push(e)

		// 7. P2 — component binding completeness (spec ↔ rendered master, variant sets)
		const b = checkBindings(schema)
		boundCount = b.bound
		for (const e of b.errors) errors.push(e)

		// 8. P2.2 — variant sets are auto-laid-out (no stacking) with a dashed border
		for (const e of checkVariantSetLayout(schema)) errors.push(e)

		// 9. P3 — all components built + masters laid out on the page without overlap
		for (const e of checkComponentLayout(schema)) errors.push(e)

		// 9b. C1-a — composite resolution: a component that nests `instance` nodes (SplitButton,
		//     Breadcrumb) must actually RESOLVE them, never silently render a "missing:" frame
		//     (which no paint/layout assertion catches). Guards components-composing-components.
		for (const e of checkComposites(schema)) errors.push(e)

		// 9c. Fase I — every `icon` glyph referenced must exist in the embedded Tabler set (validates
		//     real icon names headlessly; catches a hallucinated/mistyped glyph before Figma).
		for (const e of checkIcons(schema)) errors.push(e)

		// 9d. Fase S — every component has a "DSG · Showcase" card displaying the correct counts
		//     (Variants / Properties / Nested Instances). Showcase paint-cleanliness is in checkRawPaints.
		for (const e of checkShowcase(schema)) errors.push(e)

		// 10. P3.1 — no raw/unbound paints anywhere (components + pages); bg uses surface tokens
		for (const e of checkRawPaints(schema)) errors.push(e)
		for (const e of checkFillRoles(schema)) errors.push(e)

		// 10b. Fase GRAD — every foundation gradient becomes a bound "Gradients/<name>" paint style
		//      (count matches data; token-stops bound to variables).
		for (const e of checkGradients(schema, figma)) errors.push(e)

		// 11. P4 — pages render real trees; each instance resolves to the correct master
		//     variant and its overrides actually take effect (not just counted as resolved)
		for (const e of checkPages(schema)) errors.push(e)

		// text-wrap hygiene — a FILL text must wrap (textAutoResize=HEIGHT), never overflow its parent
		for (const e of checkTextWrap(schema)) errors.push(e)

		// 12. P5 — every schema page materializes as its OWN distinct tagged Figma page
		//     ("DSG · Components" + one "DSG · <name>" per page). Proves buildPages handles N pages.
		const isTagged = (p: any) => typeof p?.getPluginData === "function" && p.getPluginData("dsg") === "1"
		const taggedNames = figma.root.children.filter(isTagged).map((p: any) => p.name)
		for (const pg of schema.pages || [])
			if (!taggedNames.includes("DSG · " + pg.name))
				errors.push(`page ${pg.name}: no tagged Figma page "DSG · ${pg.name}" was created`)
		const expectedTagged = 1 + (schema.pages || []).length
		if (taggedNames.length !== expectedTagged)
			errors.push(`tagged pages = ${taggedNames.length}, expected ${expectedTagged} (1 Components + ${(schema.pages || []).length} page(s))`)

		// 13. P5 — idempotent pages: re-running buildPages REUSES pages by tag+name, never
		//     duplicates them (the user clicks Run repeatedly). Re-run, expect the same page count.
		const pagesBefore = figma.root.children.length
		await buildPages(schema)
		const pagesAfter = figma.root.children.length
		if (pagesAfter !== pagesBefore)
			errors.push(`buildPages re-run duplicated pages: ${pagesBefore} -> ${pagesAfter} (must reuse tagged pages)`)

		// 14. token sweep — idempotent tokens: re-running buildTokens REUSES collections, variables,
		//     and styles by name instead of piling up "1. Primitives (2)" / duplicate variables.
		const cBefore = figma._created.collections.length
		const vBefore = figma._created.variables.length
		const tBefore = figma._created.textStyles.length
		const eBefore = figma._created.effectStyles.length
		const pBefore = figma._created.paintStyles.length
		await buildTokens(schema)
		if (figma._created.collections.length !== cBefore)
			errors.push(`re-run duplicated variable collections: ${cBefore} -> ${figma._created.collections.length}`)
		if (figma._created.variables.length !== vBefore)
			errors.push(`re-run duplicated variables: ${vBefore} -> ${figma._created.variables.length}`)
		if (figma._created.textStyles.length !== tBefore)
			errors.push(`re-run duplicated text styles: ${tBefore} -> ${figma._created.textStyles.length}`)
		if (figma._created.effectStyles.length !== eBefore)
			errors.push(`re-run duplicated effect styles: ${eBefore} -> ${figma._created.effectStyles.length}`)
		if (figma._created.paintStyles.length !== pBefore)
			errors.push(`re-run duplicated paint styles: ${pBefore} -> ${figma._created.paintStyles.length}`)
	}

	const summary = report
		? `tokens(colors=${report.tokens.colors}, numbers=${report.tokens.numbers}, text=${report.tokens.textStyles}, effects=${report.tokens.effectStyles}, paints=${report.tokens.paintStyles}) | collections=${figma._created.collections.length} | components=${report.components.built} [${report.components.names.join(", ")}] | variants=${[...MASTERS.values()].reduce((n, m) => n + m.variants.length, 0)} | bindings=${boundCount} | pages=${report.pages.built}, instances=${report.pages.instancesResolved}`
		: "(pipeline did not complete)"

	console.log("\n── DSG headless harness ──")
	console.log("input:   " + inputLabel)
	console.log("summary: " + summary)

	if (errors.length) {
		console.error("\n❌ FAIL (" + errors.length + ")")
		for (const e of errors) console.error("  • " + e)
		process.exit(1)
	}
	console.log("\n✅ PASS — all assertions green\n")
}

main().catch((e) => {
	console.error("harness crashed:", e)
	process.exit(1)
})
