// Headless test for the staged-run + overlay-input feature (the plugin UI's new behavior).
// Proves: mergeDoc (additive / override-by-name / base immutability), checkDoc (clean / warning /
// blocking / unknown-instance), that every SHIPPED PRESET passes check, that staged runs build
// exactly their layer (foundations doesn't build components, etc.), and a full overlay end-to-end
// (a custom component used by a custom page alongside existing components). Run: npm run test:staged

import { installStub } from "../src/figma-stub"
import design from "../design"
import presets from "../examples/presets"
import { mergeDoc, checkDoc } from "../src/schema"
import { runAll, runFoundations, runComponents, runPages, runCustomFoundations, runCustomComponents, runCustomPages } from "../src/pipeline"
import { REG, MASTERS, PAGES } from "../src/registry"

const errors: string[] = []
const ok = (cond: any, msg: string) => { if (!cond) errors.push(msg) }

async function main() {
	const figma = installStub()
	const base = design as any

	// A — empty overlay returns base untouched
	ok(mergeDoc(base, null) === base, "mergeDoc(base, null) must return base unchanged")

	// B — component overlay is ADDITIVE (appended by name)
	const badgeNode = { kind: "frame", dir: "row", children: [{ kind: "text", value: "9", style: "body/sm", color: "system/text-body" }] }
	const mB = mergeDoc(base, { components: [{ name: "Badge", section: "x", props: {}, variants: [{ props: {}, node: badgeNode }] }] })
	ok(mB.components.length === base.components.length + 1, `additive merge: expected ${base.components.length + 1}, got ${mB.components.length}`)
	ok(mB.components.some((c: any) => c.name === "Badge"), "additive merge: Badge must be present")

	// C — same-name component overlay REPLACES, does not append
	const mC = mergeDoc(base, { components: [{ name: "Button", section: "OVERRIDE", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "text", value: "x", style: "body/sm", color: "system/text-body" }] } }] }] })
	ok(mC.components.length === base.components.length, "override merge: count must be unchanged")
	ok((mC.components.find((c: any) => c.name === "Button") || {}).section === "OVERRIDE", "override merge: Button must be replaced")

	// D — token overlay deep-merges and does NOT mutate base
	const mD = mergeDoc(base, { tokens: { semantic: { "brand/brand": { Light: "green/500", Dark: "green/400" } } } })
	ok(mD.tokens.semantic["brand/brand"].Light === "green/500", "token override must apply")
	ok(mD.tokens.semantic["semantic/success"] !== undefined, "token override must keep other semantics")
	ok(base.tokens.semantic["brand/brand"].Light === "blue/500", "mergeDoc must NOT mutate base")

	// E — base is clean
	const cE = checkDoc(base)
	ok(cE.ok, "checkDoc(base) must be clean, got errors=" + JSON.stringify(cE.errors) + " warnings=" + JSON.stringify(cE.warnings))

	// F — unbound token = WARNING, never blocking (runtime degrades via fallback)
	const cF = checkDoc(mergeDoc(base, { components: [{ name: "X", section: "s", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", fill: ["color/NOPE", "#000"], children: [{ kind: "text", value: "hi", style: "body/sm", color: "system/text-body" }] } }] }] }))
	ok(!cF.blocking, "unbound token must NOT be blocking")
	ok(cF.warnings.some((w) => w.indexOf("color/NOPE") >= 0), "unbound token must produce a warning")

	// G — structural problem = BLOCKING error
	const cG = checkDoc(mergeDoc(base, { components: [{ name: "Bad" }] }))
	ok(cG.blocking && cG.errors.length > 0, "component without variants must be a blocking error")

	// H — page instance referencing an unknown component = WARNING
	const cH = checkDoc(mergeDoc(base, { pages: [{ name: "P", node: { kind: "frame", dir: "col", children: [{ kind: "instance", component: "Ghost" }] } }] }))
	ok(!cH.blocking, "unknown instance must NOT be blocking")
	ok(cH.warnings.some((w) => w.indexOf("Ghost") >= 0), "unknown instance must produce a warning")

	// I — every SHIPPED preset must pass check cleanly (a broken sample can never ship)
	for (const p of presets) {
		const c = checkDoc(mergeDoc(base, p.doc))
		ok(c.ok, `preset "${p.id}" must pass check — errors=${JSON.stringify(c.errors)} warnings=${JSON.stringify(c.warnings)}`)
	}

	// J — staged runs build EXACTLY their layer (with prerequisites), nothing more
	REG.reset(); MASTERS.clear(); PAGES.clear()
	await runFoundations(base)
	ok(REG.colors.size > 0, "foundations: REG must be populated")
	ok(MASTERS.size === 0, "foundations: must NOT build components")
	ok(PAGES.size === 0, "foundations: must NOT build pages")
	await runComponents(base)
	ok(MASTERS.size > 0, "components: MASTERS must be populated")
	ok(PAGES.size === 0, "components: must NOT build pages")
	await runPages(base)
	ok(PAGES.size > 0, "pages: PAGES must be populated")

	// K — page preset end-to-end via the real flow: full base, then add the custom page
	const dash: any = presets.find((p) => p.id === "dashboard")
	REG.reset(); MASTERS.clear(); PAGES.clear()
	await runAll(base) // full base setup (REG + MASTERS + Sample)
	const rk = await runCustomPages(base, dash.doc)
	ok(PAGES.has("Dashboard"), "dashboard preset: page must be built")
	ok(rk.pages!.unresolved.length === 0, "dashboard preset: instances must resolve to base components, unresolved=" + JSON.stringify(rk.pages!.unresolved))
	ok(figma.root.children.some((p: any) => p.name === "DSG · Sample"), "base Sample page must remain after a custom-pages run")

	// L — combined overlay exactly as the tabbed UI assembles it: { tokens, components, pages },
	// with a custom page that uses a custom component (cross-layer reference) + an existing one.
	const combined = {
		tokens: { semantic: { "brand/brand": { Light: "green/500", Dark: "green/400" } } },
		components: [{ name: "Stat2", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "col", children: [{ kind: "text", value: "42", style: "title/md", color: "system/text-head" }] } }] }],
		pages: [{ name: "Ovl", node: { kind: "frame", dir: "col", children: [{ kind: "instance", component: "Stat2" }, { kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Go" } }] } }],
	}
	const cm = checkDoc(mergeDoc(base, combined))
	ok(cm.ok, "combined overlay must pass check — errors=" + JSON.stringify(cm.errors) + " warnings=" + JSON.stringify(cm.warnings))
	ok(mergeDoc(base, combined).tokens.semantic["brand/brand"].Light === "green/500", "combined: token overlay must apply")
	REG.reset(); MASTERS.clear(); PAGES.clear()
	const rL = await runAll(mergeDoc(base, combined))
	ok(MASTERS.has("Stat2") && MASTERS.has("Button"), "combined: custom + base components must both build")
	ok(PAGES.has("Ovl"), "combined: custom page must build")
	ok(rL.pages.unresolved.length === 0, "combined: custom page instances must resolve (Stat2 + Button), unresolved=" + JSON.stringify(rL.pages.unresolved))

	// M — foundation hygiene warnings (so a NEW token enters cleanly)
	const cScope = checkDoc(mergeDoc(base, { tokens: { primitives: { number: { "elevation/1": 4 } } } }))
	ok(cScope.warnings.some((w) => w.indexOf("elevation/1") >= 0 && w.indexOf("scope prefix") >= 0), "number token without stroke/radius/space prefix must warn about scope")
	ok(!cScope.blocking, "scope-prefix issue must be a warning, not blocking")
	const cMode = checkDoc(mergeDoc(base, { tokens: { semantic: { "color/custom": { Light: "blue/500" } } } })) // missing Dark
	ok(cMode.warnings.some((w) => w.indexOf("color/custom") >= 0 && w.indexOf("Dark") >= 0), "semantic missing a theme mode must warn")
	const cSlash = checkDoc(mergeDoc(base, { tokens: { primitives: { color: { noslash: "#000000" } } } }))
	ok(cSlash.warnings.some((w) => w.indexOf("noslash") >= 0 && w.indexOf('"/"') >= 0), "token name without a / group must warn")

	// N — CUSTOM component runs are ADDITIVE: add only their component, preserving base + prior customs
	//     (this is the exact bug the user hit: Badge vanished when Stat was run).
	const mkComp = (name: string) => ({ name, section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "text", value: "·", style: "body/sm", color: "system/text-body" }] } }] })
	REG.reset(); MASTERS.clear(); PAGES.clear()
	await runFoundations(base) // REG (tokens) ready
	await runComponents(base) // base component library
	const baseCount = MASTERS.size
	ok(baseCount > 0, "base components built")
	await runCustomComponents(base, { components: [mkComp("Badge")] })
	ok(MASTERS.has("Badge"), "custom run must ADD Badge")
	ok(MASTERS.has("Button") && MASTERS.size === baseCount + 1, `custom run must add only Badge, preserving base (expected ${baseCount + 1}, got ${MASTERS.size})`)
	await runCustomComponents(base, { components: [mkComp("StatX")] })
	ok(MASTERS.has("StatX"), "second custom run must add StatX")
	ok(MASTERS.has("Badge"), "second custom run must PRESERVE the first custom (Badge) — not wipe it")
	ok(MASTERS.size === baseCount + 2, `both customs must accumulate (expected ${baseCount + 2}, got ${MASTERS.size})`)
	const compPage: any = figma.root.children.find((p: any) => p.name === "DSG · Components")
	const masterCount = () => (compPage.children || []).filter((n: any) => n.type === "COMPONENT" || n.type === "COMPONENT_SET").length
	const before = masterCount()
	await runCustomComponents(base, { components: [mkComp("Badge")] }) // re-run same custom
	ok(masterCount() === before, `re-running a custom must be idempotent on the page (${before} -> ${masterCount()})`)

	// O — CUSTOM page runs are additive: add a custom page, base pages remain
	REG.reset(); MASTERS.clear(); PAGES.clear()
	await runAll(base) // full base (REG + MASTERS + Sample)
	const rO = await runCustomPages(base, { pages: [{ name: "Ovl2", node: { kind: "frame", dir: "col", children: [{ kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Go" } }] } }] })
	ok(PAGES.has("Ovl2"), "custom pages run must build the custom page")
	ok(rO.pages!.unresolved.length === 0, "custom page must resolve base components (Button), unresolved=" + JSON.stringify(rO.pages!.unresolved))
	ok(figma.root.children.some((p: any) => p.name === "DSG · Sample"), "custom pages run must NOT remove the base Sample page")

	// P — REGRESSION (the exact user bug): a base Components/Pages run must NOT reset custom foundations.
	//     Each staged run touches ONLY its layer, so it never re-runs buildTokens (which would revert brand).
	const greenHex = base.tokens.primitives.color["green/500"]
	REG.reset(); MASTERS.clear(); PAGES.clear()
	await runFoundations(base) // brand = base blue
	await runCustomFoundations(base, { tokens: { semantic: { "brand/brand": { Light: "green/500", Dark: "green/400" } } } })
	ok(REG.colors.get("brand/brand")!.hex === greenHex, "custom foundations must set brand → green, got " + REG.colors.get("brand/brand")!.hex)
	await runComponents(base)
	ok(REG.colors.get("brand/brand")!.hex === greenHex, "base Components run must NOT reset foundations — brand must stay green, got " + REG.colors.get("brand/brand")!.hex)
	await runPages(base)
	ok(REG.colors.get("brand/brand")!.hex === greenHex, "base Pages run must NOT reset foundations — brand must stay green, got " + REG.colors.get("brand/brand")!.hex)

	console.log("\n── DSG staged / overlay test ──")
	if (errors.length) {
		console.error("❌ FAIL (" + errors.length + ")")
		for (const e of errors) console.error("  • " + e)
		process.exit(1)
	}
	console.log(`✅ PASS — merge, check, ${presets.length} presets, staged runs & overlay end-to-end all green\n`)
}

main().catch((e) => { console.error("staged test crashed:", e); process.exit(1) })
