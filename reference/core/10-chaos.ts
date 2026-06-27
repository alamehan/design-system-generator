const PAGES_GROUPS: Array<{ cat: string; items: Array<[string, string]> }> = [
  { cat: "Marketing & web", items: [["Landing page", ""], ["Pricing", ""]] },
  { cat: "Product app", items: [["Analytics dashboard", ""], ["Data table", ""], ["Kanban board", ""]] },
  { cat: "Authentication", items: [["Sign in", ""], ["Sign up", ""]] },
  { cat: "Account & settings", items: [["Settings", ""], ["Profile", ""]] },
  { cat: "Commerce & system", items: [["Product detail", ""], ["Checkout", ""], ["Not found (404)", ""]] },
];

// ====================================================================================
//  MODULE 3 — SAMPLE PAGES (consistent shell pattern + curated screen collection)
// ====================================================================================
async function buildPages(opts: RunOptions, warnings: string[], created: CreatedRef[]): Promise<number> {
  await ensureTokens(opts, warnings, created);
  await loadFonts(warnings);
  const page = createDsgPage("DSG \u00b7 Pages");
  await gotoPage(page);
  ensureMastersLoaded(); // reuse real components in the screens below
  const shell = await pageShell(page, "Pages", "Sample pages", "Sample Pages", "Real, end-to-end screens assembled entirely from DSG components and tokens \u2014 proof the system composes into production-ready UI. Re-theme everything by editing the same variables.");
  const sheet = shell.sheet;
  let ok = 0; let s = 0; const total = 12; const bump = (l: string) => { s++; progress("pages", s, total, l); };
  const sections: any[] = [
    { eyebrow: "Marketing", title: "Marketing & web", desc: "Public-facing pages that sell the product.", screens: [["Landing page", 1180, "Hero", scrLanding], ["Pricing", 1180, "3 tiers", scrPricing]] },
    { eyebrow: "Product", title: "Product app", desc: "The signed-in application surface.", screens: [["Analytics dashboard", 1180, "App", scrDashboard], ["Data table", 1180, "CRUD", scrTable], ["Kanban board", 1180, "Board", scrKanban]] },
    { eyebrow: "Auth", title: "Authentication", desc: "Sign-in and onboarding flows.", screens: [["Sign in", 420, "", scrSignIn], ["Sign up", 420, "", scrSignUp]] },
    { eyebrow: "Account", title: "Account & settings", desc: "Manage profile and preferences.", screens: [["Settings", 1180, "Form", scrSettings], ["Profile", 760, "", scrProfile]] },
    { eyebrow: "Commerce", title: "Commerce & system", desc: "Storefront and system states.", screens: [["Product detail", 1180, "PDP", scrProductDetail], ["Checkout", 760, "", scrCheckout], ["Not found", 760, "404", scr404]] },
  ];
  for (const sec of sections) {
    checkCancel();
    const body = await sectionBlock(sheet, sec.eyebrow, sec.title, sec.desc);
    const row = galleryRow(body);
    for (const def of sec.screens) {
      checkCancel();
      await safeAsync("page " + def[0], async () => {
        const canvas = await screenCard(row, String(def[0]), Number(def[1]), String(def[2]));
        const fn = def[3] as any; await fn(canvas);
        ok++; return true;
      }, warnings);
      bump(String(def[0])); await tick();
    }
  }
  const tb = await sectionBlock(sheet, "Coverage", "Pages Tracker", "Sample screens shipped, grouped by surface \u2014 all assembled from DSG components & tokens.");
  await safeAsync("pages tracker", async () => { await trackerGrid(tb, PAGES_GROUPS, true); return true; }, warnings);
  try { figma.currentPage.selection = [shell.outer]; figma.viewport.scrollAndZoomIntoView([shell.outer]); } catch (e) {}
  log("success", "Pages built: " + ok + " sample screens across " + sections.length + " surfaces, fully token-bound.");
  return ok;
}

// ====================================================================================
//  MODULE 4 — GENERATE CHAOS  (the deliberate "disease factory" for the Auditor)
// ------------------------------------------------------------------------------------
//  A curated library of intentionally-broken specimens. Each one embeds a KNOWN,
//  COUNTED set of violations and the page ends with an expectation manifest (a human
//  tracker + machine-readable pluginData) so a Design System Auditor run can be
//  reconciled exactly — no more, no fewer findings than planted. Rendered on the SAME
//  pageShell/sectionBlock/trackerGrid pattern as Foundations, Components & Pages.
//
//  AI BUILD GUIDE — to add a violation:
//    1. Pick (or extend) an AuditDomain.
//    2. In the matching section call:  const host = await spec(grid, code, title, sub)
//    3. Append deliberately-RAW nodes to `host` (use solid()/rgba()/raw sizes — never
//       tokens; the rawness IS the violation). Only the card chrome stays token-bound.
//    4. Call  reg(code, domain, count, note)  with the exact number you planted.
// ====================================================================================

// Re-running Chaos must REFRESH its document-scope specimens, not pile up duplicates. Remove any
// previously-planted chaos styles & variable collections first. Their names are deliberately
// distinctive (the siren / ghost emoji prefixes the specimens use, or the exact bad-name specimen),
// so this only ever touches chaos artifacts — never the real design-system styles or collections.
async function clearPriorChaos(): Promise<void> {
  const isChaosName = (nm: string): boolean => {
    const n = nm || "";
    return n.indexOf("🚨") === 0 || n.indexOf("👻") === 0 || n === "myStyleFINAL2";
  };
  const rm = (arr: any[]): void => { for (const it of (arr || [])) { try { if (isChaosName(it.name)) it.remove(); } catch (e) {} } };
  try {
    if (fnOn(figma, "getLocalPaintStylesAsync")) rm(await (figma as any).getLocalPaintStylesAsync());
    if (fnOn(figma, "getLocalTextStylesAsync")) rm(await (figma as any).getLocalTextStylesAsync());
    if (fnOn(figma, "getLocalEffectStylesAsync")) rm(await (figma as any).getLocalEffectStylesAsync());
    const V: any = (figma as any).variables;
    if (V && fnOn(V, "getLocalVariableCollectionsAsync")) rm(await V.getLocalVariableCollectionsAsync());
  } catch (e) {}
}

async function buildChaos(opts: RunOptions, warnings: string[], created: CreatedRef[]): Promise<ModuleResult> {
  await ensureTokens(opts, warnings, created);   // tokens must exist so the Auditor has a source of truth to compare against
  await loadFonts(warnings);
  await clearPriorChaos();   // refresh: drop chaos specimens planted by a prior run so they don't pile up
  const VARS: any = (figma as any).variables;
  const expected: ChaosExpectation[] = [];
  const reg = (code: string, domain: AuditDomain, count: number, note?: string) => { expected.push({ code: code, domain: domain, count: count, note: note }); };
  // Relevance: the "near-miss brand" specimen is derived from the user's RESOLVED brand colour
  // (not a hardcoded hue), so the Auditor's delta-E check is exercised against THIS system's brand.
  const _ccfg = await resolveConfig();
  const _brandHex: string = (_ccfg && _ccfg.colors && _ccfg.colors.roles && _ccfg.colors.roles.brand && _ccfg.colors.roles.brand[6]) || "#4f46e5";
  const _nudge = (hx: string, d: number): string => { const n = parseInt(String(hx).replace("#", ""), 16) || 0; const cl = (v: number) => Math.max(0, Math.min(255, v)); const r = cl(((n >> 16) & 255) + d), g = cl(((n >> 8) & 255) - d), b = cl((n & 255) + d); const h2 = (v: number) => { const s = v.toString(16); return s.length < 2 ? "0" + s : s; }; return "#" + h2(r) + h2(g) + h2(b); };

  const page = createDsgPage("DSG \u00b7 Chaos");
  await gotoPage(page);
  const shell = await pageShell(page, "Chaos", "Chaos lab", "Generate Chaos",
    "A deliberately broken specimen library \u2014 every off-token value, accessibility failure and hygiene issue, counted. Run the Design System Auditor on this page, then reconcile its findings against the expectation manifest at the bottom.");
  const sheet = shell.sheet;

  // -- specimen card: token-bound chrome (code chip + title + caption) hosting raw nodes --
  async function spec(grid: FrameNode, code: string, title: string, sub: string): Promise<FrameNode> {
    const card = af("spec/" + code, "VERTICAL"); pinWidth(card, 300); gap(card, "space/200", 8); pad(card, "space/400", "space/400"); radius(card, "radius/lg", 12);
    setFillToken(card, "color/bg/surface", "#ffffff"); setStrokeToken(card, "color/border/subtle", 1, "#e2e8f0");
    const top = af("top", "HORIZONTAL"); align(top, "MIN", "CENTER"); gap(top, "space/200", 8); add(card, top, { fillW: true });
    const chip = af("code", "HORIZONTAL"); pad(chip, "space/50", "space/200"); radius(chip, "radius/pill", 999); setFillToken(chip, "color/brand/solid", "#4f46e5");
    add(chip, await txt(code, "Label/Small", "color/fg/onBrand")); add(top, chip);
    add(top, await txt(title, "Label/Large", "color/fg/default"), { grow: 1 });
    if (sub) add(card, await txt(sub, "Body/XSmall", "color/fg/subtle"), { fillW: true });
    const host = af("host", "VERTICAL"); gap(host, "space/200", 8); align(host, "MIN", "MIN"); add(card, host, { fillW: true });
    add(grid, card);
    return host;
  }
  // a wrapping inner row, and a quick raw-swatch helper for the specimen bodies
  const rowIn = (parent: FrameNode): FrameNode => { const r = af("row", "HORIZONTAL"); (r as any).layoutWrap = "WRAP"; align(r, "MIN", "MIN"); gap(r, "space/200", 8); try { (r as any).counterAxisSpacing = 8; } catch (e) {} add(parent, r, { fillW: true }); return r; };
  const sw = (parent: FrameNode, hex: string, w?: number, h?: number, name?: string): FrameNode => { const r = figma.createFrame(); r.resize(w || 64, h || 40); r.cornerRadius = 6; r.fills = [solid(hex)]; r.name = name || ("swatch " + hex); add(parent, r); return r; };

  let sIdx = 0; const SECTIONS = 9;
  const sectionGrid = async (eyebrow: string, title: string, desc: string): Promise<FrameNode> => {
    const body = await sectionBlock(sheet, eyebrow, title, desc);
    const grid = af("grid", "HORIZONTAL"); (grid as any).layoutWrap = "WRAP"; align(grid, "MIN", "MIN"); gap(grid, "space/400", 16); try { (grid as any).counterAxisSpacing = 16; } catch (e) {} add(body, grid, { fillW: true });
    sIdx++; progress("chaos", sIdx, SECTIONS, title); await tick();
    return grid;
  };

  // ---- COLORS ----
  checkCancel();
  let g = await sectionGrid("Colors", "Colors & paint", "Raw, off-palette and near-miss colors with no variable binding.");
  { const h = await spec(g, "C01", "Off-palette fills", "3 fills with no matching color token."); const r = rowIn(h); for (const hex of ["#ff3366", "#12ab9c", "#7a2bf5"]) sw(r, hex, 72, 40, "\uD83D\uDEA8 C01/off-palette " + hex); reg("C01", "Colors", 3, "off-palette fills"); }
  { const h = await spec(g, "C02", "Near-miss brand", "2 fills a hair off color/brand/solid \u2014 fixable."); const r = rowIn(h); for (const hex of [_nudge(_brandHex, 5), _nudge(_brandHex, -7)]) sw(r, hex, 72, 40, "\uD83D\uDEA8 C02/near-miss " + hex); reg("C02", "Colors", 2, "near-miss brand"); }
  { const h = await spec(g, "C03", "Raw strokes", "2 unbound stroke colors."); const r = rowIn(h); for (const hex of ["#999999", "#334466"]) { const x = figma.createFrame(); x.resize(120, 30); x.cornerRadius = 6; x.fills = [solid("#ffffff")]; x.strokes = [solid(hex)]; x.strokeWeight = 2; x.name = "\uD83D\uDEA8 C03/raw-stroke " + hex; add(r, x); } reg("C03", "Colors", 2, "raw strokes"); }
  { const h = await spec(g, "C04", "Raw text color", "1 text node with a hardcoded fill, no token."); const t = makeText("Hardcoded #b91c1c text", "regular", 14, undefined, "#b91c1c"); t.name = "\uD83D\uDEA8 C04/raw-text-color"; add(h, t); reg("C04", "Colors", 1, "raw text color"); }
  { const h = await spec(g, "C05", "Raw gradient, no style", "1 inline gradient that should be a shared style."); const x = figma.createFrame(); x.resize(160, 44); x.cornerRadius = 8; x.fills = [{ type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: rgba("#2b7fff", 1) }, { position: 1, color: rgba("#7c3aed", 1) }] } as GradientPaint]; x.name = "\uD83D\uDEA8 C05/raw-gradient"; add(h, x); reg("C05", "Colors", 1, "raw gradient"); }
  { const h = await spec(g, "C06", "Multi-fill raw stack", "1 node stacking several raw paints."); const x = figma.createFrame(); x.resize(160, 44); x.cornerRadius = 8; x.fills = [solid("#1e293b"), solid("#22d3ee", 0.4), solid("#f472b6", 0.3)]; x.name = "\uD83D\uDEA8 C06/multi-fill"; add(h, x); reg("C06", "Colors", 1, "multi raw fill"); }
  { const h = await spec(g, "C07", "Raw container background", "1 frame background hex, not a bg token."); const x = figma.createFrame(); x.resize(160, 44); x.cornerRadius = 8; x.fills = [solid("#fafafa")]; x.strokes = [solid("#94a3b8")]; x.strokeWeight = 1; x.name = "\uD83D\uDEA8 C07/raw-bg"; add(h, x); reg("C07", "Colors", 1, "raw container bg"); }

  // ---- DIMENSIONS ----
  checkCancel();
  g = await sectionGrid("Dimensions", "Spacing, radius & size", "Values that miss the spacing, radius, size and border scales.");
  { const h = await spec(g, "D01", "Off-scale spacing", "itemSpacing 7 + paddings 13/11 off the 4px scale."); const f = figma.createFrame(); f.layoutMode = "VERTICAL"; f.itemSpacing = 7; f.paddingTop = 13; f.paddingBottom = 13; f.paddingLeft = 11; f.paddingRight = 11; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "FIXED"; f.resize(220, 10); f.fills = [solid("#f1f5f9")]; for (let i = 0; i < 3; i++) { const bar = figma.createFrame(); bar.resize(180, 10); bar.cornerRadius = 3; bar.fills = [solid("#cbd5e1")]; add(f, bar, { fillW: true }); } f.name = "\uD83D\uDEA8 D01/off-scale-spacing"; add(h, f); reg("D01", "Dimensions", 3, "off-scale spacing"); }
  { const h = await spec(g, "D02", "Off-scale gap", "itemSpacing 13 + counterAxisSpacing 7."); const f = figma.createFrame(); f.layoutMode = "HORIZONTAL"; (f as any).layoutWrap = "WRAP"; f.itemSpacing = 13; safe("D02 cas", () => { (f as any).counterAxisSpacing = 7; }, warnings); f.primaryAxisSizingMode = "FIXED"; f.counterAxisSizingMode = "AUTO"; f.resize(200, 50); f.fills = [solid("#f1f5f9")]; for (let i = 0; i < 6; i++) { const b = figma.createFrame(); b.resize(40, 20); b.cornerRadius = 3; b.fills = [solid("#cbd5e1")]; f.appendChild(b); } f.name = "\uD83D\uDEA8 D02/off-scale-gap"; add(h, f); reg("D02", "Dimensions", 2, "off-scale gap"); }
  { const h = await spec(g, "D03", "Off-scale radius", "radii 5/9/13 off the radius scale."); const r = rowIn(h); for (const rad of [5, 9, 13]) { const x = sw(r, "#e2e8f0", 56, 40, "\uD83D\uDEA8 D03/r" + rad); x.cornerRadius = rad; } reg("D03", "Dimensions", 3, "off-scale radius"); }
  { const h = await spec(g, "D04", "Mixed corner radii", "1 node with 4 different corners (3/7/11/5)."); const x = figma.createFrame(); x.resize(80, 56); x.fills = [solid("#cbd5e1")]; x.topLeftRadius = 3; x.topRightRadius = 7; x.bottomRightRadius = 11; x.bottomLeftRadius = 5; x.name = "\uD83D\uDEA8 D04/mixed-radii"; add(h, x); reg("D04", "Dimensions", 1, "mixed radii"); }
  { const h = await spec(g, "D05", "Off-scale border width", "strokeWeight 3/5/6 (scale 0/1/2/4/8)."); const r = rowIn(h); for (const w of [3, 5, 6]) { const x = figma.createFrame(); x.resize(56, 40); x.cornerRadius = 6; x.fills = [solid("#1e293b")]; x.strokes = [solid("#64748b")]; x.strokeWeight = w; x.name = "\uD83D\uDEA8 D05/w" + w; add(r, x); } reg("D05", "Dimensions", 3, "off-scale border"); }
  { const h = await spec(g, "D06", "Raw size", "fixed 137\u00d753 not on the size scale."); const x = figma.createFrame(); x.resize(137, 53); x.cornerRadius = 6; x.fills = [solid("#cbd5e1")]; x.name = "\uD83D\uDEA8 D06/raw-size"; add(h, x); reg("D06", "Dimensions", 1, "raw size"); }
  { const h = await spec(g, "D07", "Rotation off-grid", "1 node rotated 7\u00b0."); const x = figma.createFrame(); x.resize(80, 40); x.cornerRadius = 6; x.fills = [solid("#cbd5e1")]; x.name = "\uD83D\uDEA8 D07/rotated-7"; add(h, x); safe("D07 rot", () => { (x as any).rotation = 7; }, warnings); reg("D07", "Dimensions", 1, "rotation"); }
  { const h = await spec(g, "D08", "Manual spacer rect", "spacing faked with an empty rect, not a gap."); const f = figma.createFrame(); f.layoutMode = "HORIZONTAL"; f.itemSpacing = 0; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = [solid("#1e293b")]; const a = figma.createFrame(); a.resize(40, 30); a.fills = [solid("#475569")]; f.appendChild(a); const spc = figma.createFrame(); spc.resize(17, 30); spc.fills = []; spc.name = "\uD83D\uDEA8 D08/manual-spacer"; f.appendChild(spc); const b = figma.createFrame(); b.resize(40, 30); b.fills = [solid("#475569")]; f.appendChild(b); f.name = "\uD83D\uDEA8 D08/spacer-hack"; add(h, f); reg("D08", "Dimensions", 1, "manual spacer"); }

  // ---- TYPOGRAPHY ----
  checkCancel();
  g = await sectionGrid("Typography", "Type & text", "Text detached from the type scale and text styles.");
  { const h = await spec(g, "T01", "Off-scale font sizes", "sizes 15/17/19/27 not on the scale."); for (const sz of [15, 17, 19, 27]) { const t = makeText("Text " + sz + "px off-scale", "regular", sz, undefined, "#1e293b"); t.name = "\uD83D\uDEA8 T01/size-" + sz; add(h, t); } reg("T01", "Typography", 4, "off-scale sizes"); }
  { const h = await spec(g, "T02", "Mixed weights in one node", "multiple font weights, no text style."); const t = makeText("Regular Bold Medium mixed", "regular", 16, undefined, "#1e293b"); t.name = "\uD83D\uDEA8 T02/mixed-weight"; add(h, t); safe("T02 b", () => { t.setRangeFontName(8, 12, fontFor("bold")); }, warnings); safe("T02 m", () => { t.setRangeFontName(13, 19, fontFor("medium")); }, warnings); reg("T02", "Typography", 1, "mixed weight"); }
  { const h = await spec(g, "T03", "Raw line-height", "lineHeight 21px off-scale."); const t = makeText("Raw line-height 21px sample", "regular", 14, undefined, "#1e293b"); safe("T03 lh", () => { t.lineHeight = { value: 21, unit: "PIXELS" }; }, warnings); t.name = "\uD83D\uDEA8 T03/lh-21"; add(h, t); reg("T03", "Typography", 1, "raw line-height"); }
  { const h = await spec(g, "T04", "Raw letter-spacing", "tracking 1.3px off-scale."); const t = makeText("Raw tracking 1.3", "regular", 14, undefined, "#1e293b"); safe("T04 ls", () => { t.letterSpacing = { value: 1.3, unit: "PIXELS" }; }, warnings); t.name = "\uD83D\uDEA8 T04/ls-1.3"; add(h, t); reg("T04", "Typography", 1, "raw letter-spacing"); }
  { const h = await spec(g, "T05", "Align / case / decoration", "JUSTIFIED + UPPER + UNDERLINE off-convention."); const t = makeText("justified upper underline sample text here for the box", "regular", 13, undefined, "#1e293b"); add(h, t, { fillW: true }); safe("T05 a", () => { t.textAlignHorizontal = "JUSTIFIED"; }, warnings); safe("T05 c", () => { t.textCase = "UPPER"; }, warnings); safe("T05 d", () => { t.textDecoration = "UNDERLINE"; }, warnings); t.name = "\uD83D\uDEA8 T05/align-case-deco"; reg("T05", "Typography", 1, "align/case/deco"); }
  { const h = await spec(g, "T06", "Mixed style in one node", "different sizes & colors within one node."); const t = makeText("BIG small red blue mixed", "regular", 14, undefined, "#1e293b"); t.name = "\uD83D\uDEA8 T06/mixed-style"; add(h, t); safe("T06 sz", () => { t.setRangeFontSize(0, 3, 22); }, warnings); safe("T06 c1", () => { t.setRangeFills(10, 13, [solid("#ef4444")]); }, warnings); safe("T06 c2", () => { t.setRangeFills(14, 18, [solid("#3b82f6")]); }, warnings); reg("T06", "Typography", 1, "mixed style"); }
  { const h = await spec(g, "T07", "No text style applied", "loose text with no text style at all."); const t = makeText("Loose text, no text style.", "regular", 16, undefined, "#1e293b"); t.name = "\uD83D\uDEA8 T07/no-text-style"; add(h, t); reg("T07", "Typography", 1, "no text style"); }

  // ---- EFFECTS ----
  checkCancel();
  g = await sectionGrid("Effects", "Shadows, blur & opacity", "Effects applied raw instead of through effect styles.");
  { const h = await spec(g, "E01", "Raw drop shadow", "1 drop shadow not linked to an effect style."); const x = figma.createFrame(); x.resize(180, 52); x.cornerRadius = 8; x.fills = [solid("#ffffff")]; x.effects = [{ type: "DROP_SHADOW", color: rgba("#000000", 0.25), offset: { x: 0, y: 6 }, radius: 12, spread: 0, visible: true, blendMode: "NORMAL" } as Effect]; x.name = "\uD83D\uDEA8 E01/raw-shadow"; add(h, x); reg("E01", "Effects", 1, "raw shadow"); }
  { const h = await spec(g, "E02", "Inner + multi effect", "raw inner-shadow stacked with a drop shadow."); const x = figma.createFrame(); x.resize(180, 52); x.cornerRadius = 8; x.fills = [solid("#1e293b")]; x.effects = [{ type: "INNER_SHADOW", color: rgba("#000000", 0.5), offset: { x: 3, y: 7 }, radius: 5, spread: 3, visible: true, blendMode: "NORMAL" } as Effect, { type: "DROP_SHADOW", color: rgba("#000000", 0.3), offset: { x: 0, y: 13 }, radius: 9, spread: 1, visible: true, blendMode: "NORMAL" } as Effect]; x.name = "\uD83D\uDEA8 E02/raw-effects"; add(h, x); reg("E02", "Effects", 1, "inner + multi"); }
  { const h = await spec(g, "E03", "Layer blur off-scale", "layer-blur radius 13."); const x = figma.createFrame(); x.resize(160, 40); x.cornerRadius = 8; x.fills = [solid("#7c3aed")]; x.effects = [{ type: "LAYER_BLUR", radius: 13, visible: true } as Effect]; x.name = "\uD83D\uDEA8 E03/layer-blur-13"; add(h, x); reg("E03", "Effects", 1, "layer blur"); }
  { const h = await spec(g, "E04", "Background blur off-scale", "background-blur radius 7."); const x = figma.createFrame(); x.resize(160, 40); x.cornerRadius = 8; x.fills = [solid("#ffffff", 0.1)]; x.effects = [{ type: "BACKGROUND_BLUR", radius: 7, visible: true } as Effect]; x.name = "\uD83D\uDEA8 E04/bg-blur-7"; add(h, x); reg("E04", "Effects", 1, "background blur"); }
  { const h = await spec(g, "E05", "Opacity off-scale", "node opacity 0.45 + paint opacity 0.37."); const r = rowIn(h); const a = sw(r, "#94a3b8", 70, 40, "\uD83D\uDEA8 E05/op-0.45"); a.opacity = 0.45; const b = figma.createFrame(); b.resize(70, 40); b.cornerRadius = 6; b.fills = [solid("#94a3b8", 0.37)]; b.name = "\uD83D\uDEA8 E05/paint-op-0.37"; add(r, b); reg("E05", "Effects", 2, "opacity off-scale"); }
  { const h = await spec(g, "E06", "Blend mode off-convention", "MULTIPLY where NORMAL is expected."); const x = sw(h, "#22d3ee", 160, 40, "\uD83D\uDEA8 E06/blend-multiply"); safe("E06 b", () => { (x as any).blendMode = "MULTIPLY"; }, warnings); reg("E06", "Effects", 1, "blend mode"); }

  // ---- ACCESSIBILITY ----
  checkCancel();
  g = await sectionGrid("Accessibility", "Contrast & focus (WCAG)", "Issues an accessibility audit must catch.");
  { const h = await spec(g, "A01", "Text contrast fail", "body text far below WCAG AA on its background."); const f = figma.createFrame(); f.layoutMode = "VERTICAL"; f.paddingTop = 12; f.paddingBottom = 12; f.paddingLeft = 12; f.paddingRight = 12; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.cornerRadius = 8; f.fills = [solid("#64748b")]; f.name = "\uD83D\uDEA8 A01/text-contrast-fail"; const t = makeText("Low-contrast text (~1.2:1)", "regular", 13, undefined, "#8b97a8"); f.appendChild(t); add(h, f); reg("A01", "Accessibility", 1, "text contrast"); }
  { const h = await spec(g, "A02", "UI contrast fail", "control & border blend into the surface (<3:1)."); const f = figma.createFrame(); f.layoutMode = "HORIZONTAL"; f.paddingTop = 10; f.paddingBottom = 10; f.paddingLeft = 16; f.paddingRight = 16; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.cornerRadius = 8; f.fills = [solid("#eef2f7")]; f.strokes = [solid("#f1f5f9")]; f.strokeWeight = 1; f.name = "\uD83D\uDEA8 A02/ui-contrast-fail"; const t = makeText("Button", "regular", 13, undefined, "#aeb7c2"); f.appendChild(t); add(h, f); reg("A02", "Accessibility", 1, "ui contrast"); }
  { const h = await spec(g, "A03", "No focus indicator", "focusable control with no focus-ring style."); const f = figma.createFrame(); f.layoutMode = "HORIZONTAL"; f.paddingTop = 10; f.paddingBottom = 10; f.paddingLeft = 16; f.paddingRight = 16; f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.cornerRadius = 8; f.fills = [solid("#2b7fff")]; f.name = "\uD83D\uDEA8 A03/no-focus-indicator"; const t = makeText("Focusable, no ring", "regular", 13, undefined, "#ffffff"); f.appendChild(t); add(h, f); reg("A03", "Accessibility", 1, "no focus ring"); }

  // ---- COMPONENTS ----
  checkCancel();
  g = await sectionGrid("Components", "Component hygiene", "Outdated, unstructured and dirtied components & instances.");
  let legacy: ComponentNode | null = null;
  { const h = await spec(g, "K01", "Legacy component", "outdated component, raw fill, empty export settings."); safe("K01", () => { const comp = figma.createComponent(); comp.name = "\uD83D\uDEA8 K01/Legacy Button v1"; comp.layoutMode = "HORIZONTAL"; comp.itemSpacing = 8; comp.paddingTop = 9; comp.paddingBottom = 9; comp.paddingLeft = 13; comp.paddingRight = 13; comp.primaryAxisSizingMode = "AUTO"; comp.counterAxisSizingMode = "AUTO"; comp.cornerRadius = 5; comp.fills = [solid("#4f46e5")]; comp.exportSettings = []; const t = makeText("Legacy", "regular", 12, undefined, "#ffffff"); comp.appendChild(t); add(h, comp); legacy = comp; }, warnings); reg("K01", "Components", 1, "legacy component"); }
  { const h = await spec(g, "K02", "Messy variant set", "no properties, raw names, empty description."); safe("K02", () => { const mk = (nm: string, hex: string) => { const c = figma.createComponent(); c.name = nm; c.resize(70, 30); c.fills = [solid(hex)]; return c; }; const a = mk("Btn primary", "#4f46e5"); const b = mk("Btn secondary", "#64748b"); const set = figma.combineAsVariants([a, b], h); (set as ComponentSetNode).name = "\uD83D\uDEA8 K02/Bad Variant Set"; }, warnings); reg("K02", "Components", 1, "messy variants"); }
  { const h = await spec(g, "K03", "Dirty instance", "raw fill override + un-bound sub-layer."); safe("K03", () => { if (!legacy) throw new Error("no legacy master"); const inst = (legacy as ComponentNode).createInstance(); inst.name = "\uD83D\uDEA8 K03/dirty-instance"; inst.fills = [solid("#dc2626")]; const kids = inst.findAll((n) => n.type === "TEXT"); for (const k of kids) { (k as TextNode).fills = [solid("#fde047")]; } add(h, inst); }, warnings); reg("K03", "Components", 1, "dirty instance"); }
  { const h = await spec(g, "K04", "Detached instance", "instance detached \u2014 master link severed."); safe("K04", () => { if (!legacy) throw new Error("no legacy master"); const inst = (legacy as ComponentNode).createInstance(); const det = inst.detachInstance(); const node: any = det || inst; node.name = "\uD83D\uDEA8 K04/detached-orphan"; add(h, node); }, warnings); reg("K04", "Components", 1, "detached instance"); }

  // ---- VARIABLES & MODES ----
  checkCancel();
  g = await sectionGrid("Variables", "Variables & modes", HAS_VARS ? "Mis-scoped, non-adaptive and poorly-named variables." : "Variables API unavailable in this Figma build \u2014 specimens skipped.");
  if (HAS_VARS && VARS) {
    { const h = await spec(g, "Vb1", "Wrong scopes", "COLOR scoped to GAP, FLOAT scoped to FONT_SIZE."); let n = 0; safe("Vb1", () => { const coll = VARS.createVariableCollection("\uD83D\uDEA8 Chaos Bad Scopes"); const m = coll.modes && coll.modes[0] ? coll.modes[0].modeId : null; const v1 = VARS.createVariable("\uD83D\uDEA8 Vb1/color-with-gap", coll, "COLOR"); try { v1.scopes = ["GAP"]; } catch (e) {} if (m) v1.setValueForMode(m, { r: 1, g: 0, b: 0 }); n++; const v2 = VARS.createVariable("\uD83D\uDEA8 Vb1/spacing-with-fontsize", coll, "FLOAT"); try { v2.scopes = ["FONT_SIZE"]; } catch (e) {} if (m) v2.setValueForMode(m, 16); n++; }, warnings); add(h, makeText(n + " mis-scoped variables created.", "regular", 12, undefined, "#64748b")); reg("Vb1", "Variables", 2, "wrong scopes"); }
    { const h = await spec(g, "Vb2", "Non-adaptive across modes", "token identical in Light & Dark \u2014 won't theme."); safe("Vb2", () => { const col = VARS.createVariableCollection("\uD83D\uDEA8 Chaos Non-adaptive"); const m0 = col.modes[0].modeId; try { col.renameMode(m0, "Light"); } catch (e) {} let mD = ""; try { mD = col.addMode("Dark"); } catch (e) {} const v = VARS.createVariable("\uD83D\uDEA8 Vb2/non-adaptive", col, "COLOR"); const same = { r: 0.39, g: 0.45, b: 0.55 }; v.setValueForMode(m0, same); if (mD) v.setValueForMode(mD, same); const x = figma.createFrame(); x.resize(120, 40); x.cornerRadius = 8; try { let p = solid("#64748b"); if (VARS.setBoundVariableForPaint) p = VARS.setBoundVariableForPaint(p, "color", v); x.fills = [p]; } catch (e) { x.fills = [solid("#64748b")]; } x.name = "\uD83D\uDEA8 Vb2/non-adaptive"; add(h, x); }, warnings); reg("Vb2", "Variables", 1, "non-adaptive"); }
    { const h = await spec(g, "Vb3", "Bad name, no description", "variable named myColor2_FINAL, no hierarchy/desc."); safe("Vb3", () => { const col = VARS.createVariableCollection("\uD83D\uDEA8 Chaos Bad Name"); const m0 = col.modes[0].modeId; const v = VARS.createVariable("myColor2_FINAL", col, "COLOR"); v.setValueForMode(m0, { r: 1, g: 0, b: 0.67 }); }, warnings); add(h, makeText("Created: myColor2_FINAL (no slash hierarchy, empty description).", "regular", 12, undefined, "#64748b")); reg("Vb3", "Variables", 1, "bad name"); }
  } else {
    const h = await spec(g, "Vb0", "Skipped", "no Variables API in this environment."); add(h, makeText("Variable specimens require the Figma Variables API.", "regular", 12, undefined, "#64748b"));
  }

  // ---- STYLES SSOT ----
  checkCancel();
  g = await sectionGrid("Styles", "Style SSOT", "Ghost, duplicate and badly-named shared styles.");
  { const h = await spec(g, "S01", "Ghost paint styles", "duplicate brand paint styles + a near-dupe."); let n = 0; if ((figma as any).createPaintStyle) { for (const p of [["\uD83D\uDC7B Ghost/brand-primary COPY", "#6366f1"], ["\uD83D\uDC7B Ghost/brand copy 2", "#6365f0"]]) { safe("S01 " + p[0], () => { const s = figma.createPaintStyle(); s.name = p[0]; s.paints = [solid(p[1])]; n++; }, warnings); } } add(h, makeText(n + " ghost paint styles created.", "regular", 12, undefined, "#64748b")); reg("S01", "Styles", 2, "ghost paint styles"); }
  { const h = await spec(g, "S02", "Bad-name style", "paint style named myStyleFINAL2."); safe("S02", () => { const s = figma.createPaintStyle(); s.name = "myStyleFINAL2"; s.paints = [solid("#ff00aa")]; }, warnings); add(h, makeText("Created: myStyleFINAL2 (no hierarchy).", "regular", 12, undefined, "#64748b")); reg("S02", "Styles", 1, "bad-name style"); }
  { const h = await spec(g, "S03", "Ghost text style", "a duplicate of Body/Base."); safe("S03", () => { const s = figma.createTextStyle(); s.name = "\uD83D\uDC7B Ghost/Body Base copy"; s.fontName = fontFor("regular"); s.fontSize = 16; s.lineHeight = { value: 24, unit: "PIXELS" }; }, warnings); add(h, makeText("Created: Ghost/Body Base copy.", "regular", 12, undefined, "#64748b")); reg("S03", "Styles", 1, "ghost text style"); }
  { const h = await spec(g, "S04", "Ghost effect style", "a duplicate of Shadow/MD."); safe("S04", () => { const s = figma.createEffectStyle(); s.name = "\uD83D\uDC7B Ghost/Shadow MD copy"; s.effects = [{ type: "DROP_SHADOW", color: rgba("#000000", 0.1), offset: { x: 0, y: 4 }, radius: 6, spread: 0, visible: true, blendMode: "NORMAL" } as Effect]; }, warnings); add(h, makeText("Created: Ghost/Shadow MD copy.", "regular", 12, undefined, "#64748b")); reg("S04", "Styles", 1, "ghost effect style"); }

  // ---- INTEGRITY & HYGIENE ----
  checkCancel();
  g = await sectionGrid("Integrity", "Integrity & hygiene", "Hidden, empty, junk and overflow nodes that pollute a file.");
  { const h = await spec(g, "I01", "Hidden empty frame", "1 invisible empty frame."); const x = figma.createFrame(); x.resize(40, 40); x.fills = []; x.visible = false; x.name = "\uD83D\uDEA8 I01/hidden-empty"; add(h, x); add(h, makeText("(contains a hidden empty frame)", "regular", 11, undefined, "#94a3b8")); reg("I01", "Integrity", 1, "hidden empty"); }
  { const h = await spec(g, "I02", "Whitespace-only text", "1 text node with only spaces."); const t = makeText("   ", "regular", 14, undefined, "#0f172a"); t.name = "\uD83D\uDEA8 I02/empty-text"; add(h, t); add(h, makeText("(contains a whitespace-only text node)", "regular", 11, undefined, "#94a3b8")); reg("I02", "Integrity", 1, "empty text"); }
  { const h = await spec(g, "I03", "Locked node", "1 locked layer."); const x = sw(h, "#cbd5e1", 120, 28, "\uD83D\uDEA8 I03/locked"); x.locked = true; reg("I03", "Integrity", 1, "locked node"); }
  { const h = await spec(g, "I04", "Zero-opacity node", "1 fully transparent layer."); const x = sw(h, "#cbd5e1", 120, 28, "\uD83D\uDEA8 I04/zero-opacity"); x.opacity = 0; add(h, makeText("(an invisible zero-opacity rect sits above)", "regular", 11, undefined, "#94a3b8")); reg("I04", "Integrity", 1, "zero opacity"); }
  { const h = await spec(g, "I05", "1px sliver", "1 degenerate 1px-wide node."); const r = rowIn(h); sw(r, "#cbd5e1", 1, 28, "\uD83D\uDEA8 I05/1px-sliver"); add(r, makeText("\u2190 1px sliver", "regular", 11, undefined, "#94a3b8")); reg("I05", "Integrity", 1, "1px sliver"); }
  { const h = await spec(g, "I06", "Default layer name", "1 node left named \u201cFrame\u201d."); const x = figma.createFrame(); x.resize(120, 28); x.fills = [solid("#cbd5e1")]; add(h, x); reg("I06", "Integrity", 1, "default name"); }
  { const h = await spec(g, "I07", "Empty frame", "1 frame with no children & no purpose."); const x = figma.createFrame(); x.resize(120, 36); x.fills = [solid("#1e293b")]; x.name = "\uD83D\uDEA8 I07/empty-frame"; add(h, x); reg("I07", "Integrity", 1, "empty frame"); }
  { const h = await spec(g, "I08", "Redundant nesting", "single-child frames nested 3 deep for nothing."); const a = figma.createFrame(); a.resize(80, 44); a.fills = [solid("#1e293b")]; a.name = "\uD83D\uDEA8 I08/redundant-nest"; const b = figma.createFrame(); b.resize(60, 32); b.fills = []; const c = figma.createFrame(); c.resize(40, 22); c.fills = []; b.appendChild(c); a.appendChild(b); add(h, a); reg("I08", "Integrity", 1, "redundant nesting"); }
  { const h = await spec(g, "I09", "Duplicate stacked nodes", "2 identical nodes stacked exactly."); const r = rowIn(h); sw(r, "#cbd5e1", 60, 28, "\uD83D\uDEA8 I09/dup-stacked"); sw(r, "#cbd5e1", 60, 28, "\uD83D\uDEA8 I09/dup-stacked"); reg("I09", "Integrity", 1, "duplicate stacked"); }
  { const h = await spec(g, "I10", "Text overflow", "WIDTH_AND_HEIGHT text overflowing a fixed box."); const f = figma.createFrame(); f.resize(140, 40); f.fills = [solid("#1e293b")]; f.cornerRadius = 8; f.clipsContent = false; f.name = "\uD83D\uDEA8 I10/text-overflow"; const t = makeText("This text overflows the fixed box instead of wrapping", "regular", 12, undefined, "#e2e8f0"); f.appendChild(t); t.x = 8; t.y = 8; safe("I10 ar", () => { t.textAutoResize = "WIDTH_AND_HEIGHT"; }, warnings); add(h, f); reg("I10", "Integrity", 1, "text overflow"); }
  { const h = await spec(g, "I11", "Text clipped by box", "oversized text clipped by a fixed frame."); const f = figma.createFrame(); f.resize(120, 36); f.fills = [solid("#1e293b")]; f.cornerRadius = 8; f.clipsContent = true; f.name = "\uD83D\uDEA8 I11/text-clipped"; const t = makeText("Big text cut off here", "regular", 22, undefined, "#e2e8f0"); f.appendChild(t); t.x = 6; t.y = 4; add(h, f); reg("I11", "Integrity", 1, "text clipped"); }

  // ---- EXPECTATION MANIFEST + TRACKER ----
  checkCancel();
  const totalViol = expected.reduce((acc, x) => acc + x.count, 0);
  const groupsMap: Record<string, Array<[string, string]>> = {}; const order: string[] = [];
  for (const x of expected) { if (!groupsMap[x.domain]) { groupsMap[x.domain] = []; order.push(x.domain); } groupsMap[x.domain].push([x.code + (x.note ? " \u00b7 " + x.note : ""), "\u00d7" + x.count]); }
  const chaosGroups = order.map((d) => ({ cat: d, items: groupsMap[d] }));
  const tb = await sectionBlock(sheet, "Expectation manifest", "Chaos Tracker", "Every planted violation, grouped by audit domain. A correct Auditor run should report exactly these \u2014 no more, no fewer.");
  const legend = af("legend", "HORIZONTAL"); align(legend, "MIN", "CENTER"); gap(legend, "space/400", 16); add(tb, legend, { fillW: true });
  add(legend, await txt("\u2705 Planted & counted", "Label/Small", "color/state/success"));
  add(legend, await txt("\u00d7N = occurrences", "Label/Small", "color/fg/muted"));
  await trackerGrid(tb, chaosGroups, false);
  try { shell.outer.setPluginData("dsg-chaos-expected", JSON.stringify(expected)); shell.outer.setPluginData("dsg-chaos-total", String(totalViol)); } catch (e) {}

  // KPI strip, moved just under the page header to match the other pages' layout
  await statRow(sheet, [[String(expected.length), "Specimens"], [String(totalViol), "Violations"], [String(order.length), "Audit domains"], ["100%", "Counted"]]);
  try { const kid = sheet.children[sheet.children.length - 1]; (sheet as any).insertChild(2, kid); } catch (e) {}
