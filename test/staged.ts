// Headless test for the staged-run + overlay-input feature (the plugin UI's new behavior).
// Proves: mergeDoc (additive / override-by-name / base immutability), checkDoc (clean / warning /
// blocking / unknown-instance), that every SHIPPED PRESET passes check, that staged runs build
// exactly their layer (foundations doesn't build components, etc.), and a full overlay end-to-end
// (a custom component used by a custom page alongside existing components). Run: npm run test:staged

import { installStub } from "../src/figma-stub"
import design from "../design"
import presets from "../examples/presets"
import { mergeDoc, mergeOverlays, checkDoc } from "../src/schema"
import { runAll, runFoundations, runComponents, runPages, runCustomFoundations, runCustomComponents, runCustomPages, runCustomDocument, overlayLayers } from "../src/pipeline"
import { rehydrateFoundations, rehydrateComponents, detectExistingPages, liveTokensOverlay } from "../src/rehydrate"
import { REG, MASTERS, PAGES, TYPO } from "../src/registry"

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
	await runAll(base) // full base setup (REG + MASTERS + base page)
	const rk = await runCustomPages(base, dash.doc)
	ok(PAGES.has("Dashboard"), "dashboard preset: page must be built")
	ok(rk.pages!.unresolved.length === 0, "dashboard preset: instances must resolve to base components, unresolved=" + JSON.stringify(rk.pages!.unresolved))
	ok(figma.root.children.some((p: any) => p.name === "DSG · Candidate Pipeline"), "base Candidate Pipeline page must remain after a custom-pages run")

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
	await runAll(base) // full base (REG + MASTERS + base page)
	const rO = await runCustomPages(base, { pages: [{ name: "Ovl2", node: { kind: "frame", dir: "col", children: [{ kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Go" } }] } }] })
	ok(PAGES.has("Ovl2"), "custom pages run must build the custom page")
	ok(rO.pages!.unresolved.length === 0, "custom page must resolve base components (Button), unresolved=" + JSON.stringify(rO.pages!.unresolved))
	ok(figma.root.children.some((p: any) => p.name === "DSG · Candidate Pipeline"), "custom pages run must NOT remove the base Candidate Pipeline page")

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

	// R — grow-spacer hygiene: a childless width:"fill" frame must WARN (real Figma can't hug an
	//     empty frame — it stays ~100px and wrecks the row; the ContextMenuUsed temuan_1 bug).
	const cGrow = checkDoc(mergeDoc(base, { components: [{ name: "G", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "frame", dir: "row", width: "fill", children: [] }, { kind: "text", value: "x", style: "body/sm", color: "system/text-body" }] } }] }] }))
	ok(cGrow.warnings.some((w) => w.indexOf("grow-spacer") >= 0), "empty width:fill frame must warn (grow-spacer hack)")
	ok(!cGrow.blocking, "grow-spacer must be a warning, not blocking")

	// Q — mergeOverlays (Advanced tab Builder: preset ⊕ current doc) uses mergeDoc semantics on
	//     PARTIAL docs: tokens deep-merge (b wins), components/pages merge by name, result stays partial.
	const qa = { tokens: { semantic: { "brand/brand": { Light: "green/500", Dark: "green/400" } } }, components: [mkComp("A")] }
	const qb = { tokens: { semantic: { "brand/brand": { Light: "red/500", Dark: "red/400" }, "color/extra": { Light: "blue/500", Dark: "blue/400" } } }, components: [mkComp("A"), mkComp("B")], pages: [{ name: "P", node: { kind: "frame", dir: "col", children: [] } }] }
	const q = mergeOverlays(qa, qb)
	ok(q.tokens.semantic["brand/brand"].Light === "red/500", "mergeOverlays: b's token must win")
	ok(q.tokens.semantic["color/extra"] !== undefined, "mergeOverlays: tokens must deep-merge, not replace")
	ok(q.components.length === 2, "mergeOverlays: same-name component overrides, new appends")
	ok(q.pages.length === 1, "mergeOverlays: pages from either side are kept")
	ok(q.meta === undefined, "mergeOverlays: result must stay PARTIAL (no invented keys)")
	ok((qa.components as any[]).length === 1, "mergeOverlays must not mutate its inputs")

	// S — the Advanced tab's "document" run: overlayLayers detects REAL content only (the editor
	//     skeleton `tokens:{}` counts as absent — the old bug rebuilt all base foundations off it),
	//     and runCustomDocument commits exactly the doc's layers, in order, additively.
	const lEmpty = overlayLayers({ tokens: {}, components: [], pages: [] })
	ok(!lEmpty.tokens && !lEmpty.components && !lEmpty.pages, "overlayLayers: skeleton doc must have NO layers")
	const lTok = overlayLayers({ tokens: { semantic: { "brand/x": { Light: "blue/500", Dark: "blue/400" } } } })
	ok(lTok.tokens && !lTok.components && !lTok.pages, "overlayLayers: tokens-only doc detected")
	REG.reset(); MASTERS.clear(); PAGES.clear()
	await runAll(base) // full base session
	const brandBefore = REG.colors.get("brand/brand")!.hex
	const rSkel = await runCustomDocument(base, { tokens: {}, components: [], pages: [] })
	ok(!rSkel.tokens && !rSkel.components && !rSkel.pages, "runCustomDocument(skeleton) must build NOTHING")
	const docS = {
		tokens: { semantic: { "brand/brand": { Light: "green/500", Dark: "green/400" } } },
		components: [mkComp("DocBadge")],
		pages: [{ name: "DocPage", node: { kind: "frame", dir: "col", children: [{ kind: "instance", component: "DocBadge" }, { kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Go" } }] } }],
	}
	const rS = await runCustomDocument(base, docS)
	ok(rS.layers.tokens && rS.layers.components && rS.layers.pages, "document run must report its layers")
	ok(REG.colors.get("brand/brand")!.hex !== brandBefore, "document run must apply its token overlay (brand → green)")
	ok(MASTERS.has("DocBadge") && MASTERS.has("Button"), "document run must ADD its component, base preserved")
	ok(PAGES.has("DocPage"), "document run must build its page")
	ok(figma.root.children.some((p: any) => p.name === "DSG · Candidate Pipeline"), "document run must NOT remove the base Candidate Pipeline page")
	ok(rS.pages!.unresolved.length === 0, "document page must resolve its OWN component + base Button, unresolved=" + JSON.stringify(rS.pages!.unresolved))

	// T — SESSION RESTORE (rehydration): closing/reopening the plugin kills the registries but the
	//     canvas survives. Rehydrate must rebuild REG/TYPO/MASTERS from the LIVE document — custom
	//     token tweaks keep their live values, masters resolve again, and the restored session WORKS.
	REG.reset(); MASTERS.clear(); PAGES.clear()
	await runFoundations(base)
	await runCustomFoundations(base, { tokens: { semantic: { "brand/brand": { Light: "green/500", Dark: "green/400" } } } })
	await runComponents(base)
	await runPages(base)
	// simulated restart: registries die, the stub figma (the "canvas") is untouched
	REG.reset(); TYPO.clear(); MASTERS.clear(); PAGES.clear()
	const rf = await rehydrateFoundations(base)
	ok(!!rf && REG.colors.size > 0, "rehydrate: foundations restored from live variables")
	ok((REG.colors.get("brand/brand") || ({} as any)).hex === greenHex, "rehydrate: CUSTOM tweak (brand→green) survives restart, got " + (REG.colors.get("brand/brand") || ({} as any)).hex)
	ok(!!REG.colors.get("brand/brand")!.variable, "rehydrate: colors re-linked to live variables")
	ok(REG.numbers.size > 0 && REG.textStyles.size > 0 && REG.effectStyles.size > 0 && REG.paintStyles.size > 0, "rehydrate: numbers + text/effect/paint styles restored")
	ok(TYPO.size > 0 && (TYPO.get("body/md-bold") || ({} as any)).weight === 700, "rehydrate: TYPO recovered from live text styles (body/md-bold → 700)")
	const rc = await rehydrateComponents()
	ok(!!rc && base.components.every((c: any) => MASTERS.has(c.name)), "rehydrate: every base master restored from the components page")
	ok(MASTERS.has("Badge") && MASTERS.has("DocBadge"), "rehydrate: CUSTOM masters from earlier sessions restored too")
	const rBtn = MASTERS.get("Button")!
	ok(rBtn.variants.length === 15, "rehydrate: Button variant count restored, got " + rBtn.variants.length)
	ok(rBtn.variants.some((v) => v.props.type === "Filled" && v.props.state === "Hover"), "rehydrate: variant props parsed back from names (type=Filled, state=Hover)")
	ok(await detectExistingPages(), "rehydrate: existing tagged pages detected")
	// …and the restored session actually WORKS: a new custom component BINDS to the live variables
	const rPost = await runCustomComponents(base, { components: [{ name: "PostBadge", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", fill: ["brand/brand", "#000000"], children: [{ kind: "text", value: "9", style: "label/sm-bold", color: "neutral/pure-white" }] } }] }] })
	ok(rPost.components!.built === 1, "restored session: custom component builds")
	const postFill = ((MASTERS.get("PostBadge")!.variants[0].component.fills || [])[0]) || {}
	ok(postFill.boundVariables && postFill.boundVariables.color && postFill.boundVariables.color.id === REG.colors.get("brand/brand")!.variable.id, "restored session: custom fill must BIND to the live brand variable (not a raw fallback)")
	// …and a custom page resolves BOTH a rehydrated base master and the fresh custom one
	const rPage = await runCustomPages(base, { pages: [{ name: "PostRestore", node: { kind: "frame", dir: "col", children: [{ kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, overrides: { text: "Hi" } }, { kind: "instance", component: "PostBadge" }] } }] })
	ok(rPage.pages!.unresolved.length === 0, "restored session: page instances must resolve against rehydrated masters, unresolved=" + JSON.stringify(rPage.pages!.unresolved))

	// U — liveTokensOverlay: the CANVAS foundations read back as a schema-shaped tokens overlay
	//     (what main.ts ships to the Advanced preview). Canvas state here: brand→green (from T).
	const lt = await liveTokensOverlay(base)
	ok(!!lt, "liveTokensOverlay: must reconstruct from live collections")
	ok(lt.semantic && lt.semantic["brand/brand"] && lt.semantic["brand/brand"].Light === "green/500", "liveTokensOverlay: theme aliases read back as PRIMITIVE NAMES (brand→green), got " + JSON.stringify(lt.semantic && lt.semantic["brand/brand"]))
	ok(lt.primitives && lt.primitives.color && lt.primitives.color["green/500"] === greenHex, "liveTokensOverlay: primitive literals read back, got " + (lt.primitives && lt.primitives.color && lt.primitives.color["green/500"]))
	ok(lt.dimensions && lt.dimensions["space/sm"] && lt.dimensions["space/sm"].Standard === 8, "liveTokensOverlay: dimensions per density mode read back")
	ok(lt.typography && lt.typography["body/md-bold"] && lt.typography["body/md-bold"].weight === 700, "liveTokensOverlay: typography read back from live styles")
	ok(lt.effects && Object.keys(lt.effects).length > 0, "liveTokensOverlay: effects read back")
	const cLive = checkDoc(mergeDoc(base, { tokens: lt }))
	ok(!cLive.blocking, "liveTokensOverlay: merging the reconstruction over base must stay structurally valid")

	console.log("\n── DSG staged / overlay test ──")
	if (errors.length) {
		console.error("❌ FAIL (" + errors.length + ")")
		for (const e of errors) console.error("  • " + e)
		process.exit(1)
	}
	console.log(`✅ PASS — merge, check, ${presets.length} presets, staged runs & overlay end-to-end all green\n`)
}

main().catch((e) => { console.error("staged test crashed:", e); process.exit(1) })
