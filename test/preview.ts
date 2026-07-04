// Headless test for the Advanced tab's PREVIEW (src/preview/*) — the same discipline as the main
// harness: the preview must be ENGINE OUTPUT, not a re-implementation. buildPreviewModel runs the
// real pipeline against the augmented stub and serializes to pure ViewNode data, so we can assert
// here (no DOM) that what the user sees in the panel matches what a run would build in Figma:
// flex mapping, token-resolved paints, instance overrides, icon glyphs/recolor/rescale, hide,
// scope filtering (preview shows exactly what "Generate to Figma" would commit), determinism.
// Run: npm run test:preview

import design from "../design"
import { buildPreviewModel } from "../src/preview/model"
import { REG } from "../src/registry"

const errors: string[] = []
const ok = (cond: any, msg: string) => { if (!cond) errors.push(msg) }

function walk(v: any, fn: (n: any) => void): void {
	if (!v) return
	fn(v)
	for (const ch of v.children || []) walk(ch, fn)
}
function collect(v: any, pred: (n: any) => boolean): any[] {
	const out: any[] = []
	walk(v, (n) => { if (pred(n)) out.push(n) })
	return out
}
function rgbaOf(hex: string): string {
	const h = hex.replace("#", "")
	const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h
	const r = Math.round((parseInt(f.slice(0, 2), 16) / 255) * 255)
	const g = Math.round((parseInt(f.slice(2, 4), 16) / 255) * 255)
	const b = Math.round((parseInt(f.slice(4, 6), 16) / 255) * 255)
	return `rgba(${r},${g},${b},1)`
}

async function main() {
	const base = design as any

	// A — full-scope model covers the whole merged doc
	const all = await buildPreviewModel(base, null, "all")
	ok(!all.check.blocking, "base model must not be blocking")
	ok(all.components!.length === base.components.length, `scope all: components ${all.components!.length} != ${base.components.length}`)
	ok(all.pages!.length === base.pages.length, `scope all: pages ${all.pages!.length} != ${base.pages.length}`)
	ok(!!all.tokens, "scope all: token summary present")
	ok(all.tokens!.colors.length === REG.colors.size, "token summary colors must equal REG (engine output)")
	ok(all.tokens!.gradients.length > 0 && all.tokens!.gradients[0].css.indexOf("linear-gradient") === 0, "gradient summary must be a linear-gradient css")

	// A2 — the full-page CANVAS CONTRACT: exactly 1366 wide, ≥768 tall, sidebar stretches full height
	const pipe = all.pages!.find((p) => p.name === "Candidate Pipeline")
	ok(!!pipe && !!pipe.view, "Candidate Pipeline page must render")
	if (pipe && pipe.view) {
		ok(pipe.view.style.width === "1366px", "page canvas must be exactly 1366px wide, got " + pipe.view.style.width)
		ok(pipe.view.style.minHeight === "768px", "page canvas must have a 768px height floor, got " + pipe.view.style.minHeight)
		const rail = (pipe.view.children || [])[0]
		ok(!!rail && rail.style.alignSelf === "stretch", 'Sidebar rail must stretch the page height (height:"fill")')
	}

	// A3 — REGRESSION (preview "berantakan"): a height:"fill" COLUMN child must NOT collapse in a
	//      hug-height column parent. "1 1 0" + min-height:0 collapsed the content area to 0 (only the
	//      first band showed, rest clipped). Must be "1 0 auto" (grow if room, else content height).
	const mFill = await buildPreviewModel(base, { pages: [{ name: "HFill", node: {
		kind: "frame", dir: "col", width: 400, minHeight: 300, children: [
			{ kind: "frame", dir: "col", height: "fill", children: [{ kind: "text", value: "x", style: "body/md", color: "system/text-body" }] },
		],
	} }] }, "pages")
	const fillChild = (mFill.pages![0].view!.children || [])[0]
	ok(!!fillChild && fillChild.style.flex === "1 0 auto", `height:"fill" column child must be flex "1 0 auto", got ${fillChild && fillChild.style.flex}`)
	ok(!!fillChild && fillChild.style.minHeight !== "0", `height:"fill" column child must NOT pin min-height:0 (collapses in a hug parent), got ${fillChild && fillChild.style.minHeight}`)

	// B — Button Filled/Default: flex row, engine-resolved brand background, bold label, 2 real glyphs
	const btn = all.components!.find((c) => c.name === "Button")
	ok(!!btn, "Button must be in the model")
	const filled = btn!.variants.find((v) => v.label.indexOf("type=Filled") >= 0 && v.label.indexOf("state=Default") >= 0)
	ok(!!filled && !!filled.view, "Button type=Filled·state=Default variant must render")
	if (filled && filled.view) {
		const root = filled.view
		ok(root.style.display === "flex" && root.style.flexDirection === "row", "Button root must be a flex row")
		const brandHex = base.tokens.primitives.color[base.tokens.semantic["brand/brand"].Light]
		ok(root.style.background === rgbaOf(brandHex), `Button fill must be engine-resolved brand (${rgbaOf(brandHex)}), got ${root.style.background}`)
		const texts = collect(root, (n) => n.t === "text" && n.text === "Button")
		ok(texts.length === 1, "Button label text must appear exactly once")
		ok(texts[0] && texts[0].style.fontWeight === "700", "Button label must be bold (body/md-bold → 700)")
		const svgs = collect(root, (n) => n.t === "svg")
		ok(svgs.length === 2, `Button must show its 2 real icon glyphs, got ${svgs.length}`)
		ok(svgs.every((s) => String(s.svg).indexOf("<svg") === 0), "icon views must carry real svg markup")
		ok(svgs.every((s) => s.style.color === rgbaOf("#FFFFFF")), "Filled button icons must be recolored white (iconColor binding)")
	}

	// C — scope filtering mirrors what "Generate to Figma" commits: only the overlay's items show
	const overlay = {
		components: [{ name: "Badge", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", pad: ["space/3xs", "space/sm"], fill: ["semantic/error", "#EF4444"], children: [{ kind: "text", value: "9+", style: "label/sm-bold", color: "neutral/pure-white" }] } }] }],
		pages: [{ name: "Ovl", node: { kind: "frame", dir: "col", children: [{ kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Go" } }] } }],
	}
	const mc = await buildPreviewModel(base, overlay, "components")
	ok(mc.components!.length === 1 && mc.components![0].name === "Badge", "scope components: ONLY the overlay's components")
	const mp = await buildPreviewModel(base, overlay, "pages")
	ok(mp.pages!.length === 1 && mp.pages![0].name === "Ovl", "scope pages: ONLY the overlay's pages")
	const goTexts = collect(mp.pages![0].view, (n) => n.t === "text" && n.text === "Go")
	ok(goTexts.length === 1, "page instance override text must take effect in the preview")

	// C2 — "document" scope (the DEFAULT): mirrors the user's doc across ALL layers at once —
	//      its tokens (engine-resolved, filtered), its components, its pages; empty doc → hint note.
	const docOverlay = { tokens: { semantic: { "brand/my-thing": { Light: "blue/500", Dark: "blue/400" } } }, ...overlay }
	const md = await buildPreviewModel(base, docOverlay, "document")
	ok(md.components!.length === 1 && md.components![0].name === "Badge", "document scope: ONLY the doc's components")
	ok(md.pages!.length === 1 && md.pages![0].name === "Ovl", "document scope: ONLY the doc's pages")
	ok(!!md.tokens && md.tokens.colors.length === 1 && md.tokens.colors[0].name === "brand/my-thing", "document scope: ONLY the doc's tokens")
	const mNoTok = await buildPreviewModel(base, overlay, "document")
	ok(!mNoTok.tokens, "document scope: no tokens section when the doc has no tokens")
	const mEmpty = await buildPreviewModel(base, null, "document")
	ok(!!mEmpty.note, "document scope: empty doc must carry a hint note")
	ok((mEmpty.components || []).length === 0 && (mEmpty.pages || []).length === 0 && !mEmpty.tokens, "document scope: empty doc renders nothing")
	// the editor SKELETON ({ tokens:{}, components:[], pages:[] }) is effectively empty too:
	// no empty Tokens section, and the hint note still fires.
	const mSkel = await buildPreviewModel(base, { tokens: {}, components: [], pages: [] }, "document")
	ok(!mSkel.tokens, "document scope: skeleton tokens:{} must NOT render a tokens section")
	ok(!!mSkel.note, "document scope: skeleton doc must carry the hint note")

	// D — iconSize rescales the glyph (instance.rescale path)
	const mIcon = await buildPreviewModel(base, {
		components: [{ name: "TinyIcon", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: "system/text-head", iconSize: 10 }] } }] }],
	}, "components")
	const tiny = collect(mIcon.components![0].variants[0].view, (n) => n.t === "svg")
	ok(tiny.length === 1, "TinyIcon must render one glyph")
	ok(tiny[0] && tiny[0].style.width === "10px", `iconSize=10 must rescale the glyph to 10px, got ${tiny[0] && tiny[0].style.width}`)

	// D2 — iconGlyph swap: an IconButton's glyph is swappable per instance (Figma's swap-nested-
	//      Icon workflow, data-side) — the page toolbars depend on this.
	const mSwap = await buildPreviewModel(base, {
		components: [{ name: "SwapBtn", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "instance", component: "IconButton", props: { type: "Outlined", state: "Default" }, iconGlyph: "settings" }] } }] }],
	}, "components")
	const swapped = collect(mSwap.components![0].variants[0].view, (n) => n.t === "svg")
	ok(swapped.length === 1 && swapped[0].name === "icon:settings",
		`iconGlyph must swap the nested glyph to icon:settings, got ${swapped.length} svg(s), first=${swapped[0] && swapped[0].name}`)

	// D2b — iconGlyph + iconColor: the swapped glyph must recolor UNIFORMLY to the token (the
	//       layout-grid anomaly: without recolor-after-swap the new glyph kept mixed colors).
	const mSwapC = await buildPreviewModel(base, {
		components: [{ name: "SwapBtnC", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "instance", component: "IconButton", props: { type: "Outlined", state: "Default" }, iconGlyph: "layout-grid", iconColor: "brand/brand" }] } }] }],
	}, "components")
	const swapC = collect(mSwapC.components![0].variants[0].view, (n) => n.t === "svg")
	const brandHex = rgbaOf(base.tokens.primitives.color[base.tokens.semantic["brand/brand"].Light])
	ok(swapC.length === 1 && swapC[0].style.color === brandHex,
		`iconGlyph+iconColor must recolor the swapped glyph to brand (${brandHex}), got ${swapC[0] && swapC[0].style.color}`)

	// D3 — iconGlyph swaps ONLY the FIRST (content) glyph: a Chip's trailing affordance glyph
	//      (SM-2's chevron-right) must stay untouched.
	const mSwap2 = await buildPreviewModel(base, {
		components: [{ name: "SwapChip", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-2" }, iconGlyph: "folder" }] } }] }],
	}, "components")
	const chipSvgs = collect(mSwap2.components![0].variants[0].view, (n) => n.t === "svg")
	ok(chipSvgs.length === 2, `SwapChip must render 2 glyphs, got ${chipSvgs.length}`)
	ok(chipSvgs[0] && chipSvgs[0].name === "icon:folder", `first glyph must be swapped to icon:folder, got ${chipSvgs[0] && chipSvgs[0].name}`)
	ok(chipSvgs[1] && chipSvgs[1].name === "icon:chevron-right", `trailing glyph must stay icon:chevron-right, got ${chipSvgs[1] && chipSvgs[1].name}`)

	// E — hide:["Icon"] removes the glyphs from the rendered instance
	const mHide = await buildPreviewModel(base, {
		components: [{ name: "NoIconBtn", section: "x", props: {}, variants: [{ props: {}, node: { kind: "frame", dir: "row", children: [{ kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, hide: ["Icon"] }] } }] }],
	}, "components")
	const hidden = collect(mHide.components![0].variants[0].view, (n) => n.t === "svg")
	ok(hidden.length === 0, `hide:["Icon"] must hide the glyphs in the preview, got ${hidden.length} svg(s)`)

	// F — blocking doc → no render, check carries the errors
	const mBad = await buildPreviewModel(base, { components: [{ name: "Broken" }] }, "all")
	ok(mBad.check.blocking, "structurally broken overlay must be blocking")
	ok(!mBad.components, "blocking model must not render components")

	// H — REGRESSION (temuan_2): `iconColor` on a COMPOSITE instance (Tabs places Elevated
	//     Button/IconButton instances) must recolor ONLY the icon glyphs — never the instance's own
	//     filled root. The bug repainted the active tab's white Elevated pill to the ink color.
	const tabs = all.components!.find((c) => c.name === "Tabs")
	ok(!!tabs, "Tabs must be in the model")
	const white = rgbaOf("#FFFFFF")
	for (const t of ["Basic Icon Only", "Basic Text Only", "Basic Icon and Text"]) {
		const v = tabs!.variants.find((x) => x.label.indexOf(t) >= 0)
		ok(!!v && !!v.view, `Tabs ${t} must render`)
		const firstTab = v && v.view && (v.view.children || [])[0]
		ok(!!firstTab && firstTab.style.background === white,
			`Tabs ${t}: active (Elevated) tab root must stay WHITE, got ${firstTab && firstTab.style.background}`)
	}

	// I — LIVE CANVAS TOKENS: the preview must follow the FILE's current foundations, not the
	//     pristine base (the "generated brand→green but the preview stayed blue" bug). main.ts
	//     ships the canvas as a tokens overlay; the model merges base ⊕ live ⊕ doc.
	const live = { semantic: { "brand/brand": { Light: "green/500", Dark: "green/400" } } }
	const mLive = await buildPreviewModel(base, null, "all", live)
	const btnLive = mLive.components!.find((c) => c.name === "Button")
	const filledLive = btnLive!.variants.find((v) => v.label.indexOf("type=Filled") >= 0 && v.label.indexOf("state=Default") >= 0)
	const liveGreen = rgbaOf(base.tokens.primitives.color["green/500"])
	ok(!!filledLive && filledLive.view!.style.background === liveGreen,
		`live canvas tokens must recolor the preview (Button → green ${liveGreen}), got ${filledLive && filledLive.view!.style.background}`)

	// G — determinism: same input → byte-identical model
	const g1 = JSON.stringify(await buildPreviewModel(base, overlay, "all"))
	const g2 = JSON.stringify(await buildPreviewModel(base, overlay, "all"))
	ok(g1 === g2, "preview model must be deterministic")

	console.log("\n── DSG preview test ──")
	if (errors.length) {
		console.error("❌ FAIL (" + errors.length + ")")
		for (const e of errors) console.error("  • " + e)
		process.exit(1)
	}
	console.log("✅ PASS — preview model mirrors the engine (paints, overrides, icons, scopes) & is deterministic\n")
}

main().catch((e) => { console.error("preview test crashed:", e); process.exit(1) })
