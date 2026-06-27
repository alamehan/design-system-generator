// ------------------------------------------------------------------ SAFE auto-layout toolkit
// af(): auto-layout frame with sane defaults (transparent, hug).
function af(name: string, dir: Dir): FrameNode {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = dir;
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "AUTO";
  f.fills = [];
  // PERF: clip by default so Figma can cull offscreen content. Auto-layout frames hug
  // their content exactly, so clipping has no visual cost — and drop-shadow/focus-ring
  // effects still render outside bounds regardless of clipsContent.
  f.clipsContent = true;
  return f;
}
interface AddOpts { fillW?: boolean; fillH?: boolean; grow?: number; }
// add(): THE golden helper. Append first, THEN apply sizing/grow. Never the reverse.
function add<T extends SceneNode>(parent: any, child: T, opts?: AddOpts): T {
  parent.appendChild(child);
  if (opts) {
    if (opts.grow != null) { try { (child as any).layoutGrow = opts.grow; } catch (e) {} }
    if (opts.fillW) { try { (child as any).layoutSizingHorizontal = "FILL"; } catch (e) {} }
    if (opts.fillH) { try { (child as any).layoutSizingVertical = "FILL"; } catch (e) {} }
  }
  return child;
}
function align(f: any, primary: string, counter: string): void {
  try { f.primaryAxisAlignItems = primary; } catch (e) {}
  try { f.counterAxisAlignItems = counter; } catch (e) {}
}
function tagNode(n: any): void { try { n.setPluginData(DSG_TAG, "1"); } catch (e) {} }
// pinWidth: lock an auto-layout frame's WIDTH while the OTHER axis keeps hugging.
// CRITICAL: node.resize() resets BOTH sizing modes to FIXED, so the modes MUST be set
// AFTER resize — otherwise the hug axis stays stuck at the placeholder height and every
// child overflows/overlaps. This was the real root cause of the component chaos.
function pinWidth(node: any, w: number): void {
  try { node.resize(Math.max(1, w), Math.max(1, node.height || 10)); } catch (e) {}
  try {
    if (node.layoutMode === "VERTICAL") { node.counterAxisSizingMode = "FIXED"; node.primaryAxisSizingMode = "AUTO"; }
    else { node.primaryAxisSizingMode = "FIXED"; node.counterAxisSizingMode = "AUTO"; }
  } catch (e) {}
}

// ------------------------------------------------------------------ token binders (paint / number / styles)
function setFillToken(node: any, token: string, fallback: string): void {
  const e = REG.colors.get(token);
  const paint = solid(e ? e.hex : fallback);
  if (e && e.variable && HAS_BIND_PAINT) {
    try { node.fills = [FVARS.setBoundVariableForPaint(paint, "color", e.variable)]; return; } catch (err) {}
  }
  try { node.fills = [paint]; } catch (err) {}
}
function setStrokeToken(node: any, token: string, weight: number, fallback: string): void {
  const e = REG.colors.get(token);
  const paint = solid(e ? e.hex : fallback);
  if (e && e.variable && HAS_BIND_PAINT) {
    try { node.strokes = [FVARS.setBoundVariableForPaint(paint, "color", e.variable)]; } catch (err) { try { node.strokes = [paint]; } catch (e2) {} }
  } else { try { node.strokes = [paint]; } catch (err) {} }
  try { node.strokeWeight = weight; } catch (err) {}
  // Bind the stroke weight to a border-width primitive variable when the value is on-scale
  // (0/1/2/4/8). Value is unchanged, so visuals are identical — the weight is now token-bound.
  const bw = REG.numbers.get("border-width/border-" + weight);
  if (bw && bw.variable && fnOn(node, "setBoundVariable")) { try { node.setBoundVariable("strokeWeight", bw.variable); } catch (err) {} }
  try { node.strokeAlign = "INSIDE"; } catch (err) {}
}
function setTextFillToken(node: any, token: string, fallback: string): void { setFillToken(node, token, fallback); }
function bindNum(node: any, field: string, token: string, fallback: number): void {
  const e = REG.numbers.get(token);
  const val = e ? e.value : fallback;
  try { node[field] = val; } catch (err) {}
  if (e && e.variable && fnOn(node, "setBoundVariable")) { try { node.setBoundVariable(field, e.variable); } catch (err) {} }
}
function pad(node: any, vTok: string, hTok: string): void {
  bindNum(node, "paddingTop", vTok, 8); bindNum(node, "paddingBottom", vTok, 8);
  bindNum(node, "paddingLeft", hTok, 12); bindNum(node, "paddingRight", hTok, 12);
}
function padAll(node: any, t: number, r: number, b: number, l: number): void {
  try { node.paddingTop = t; node.paddingRight = r; node.paddingBottom = b; node.paddingLeft = l; } catch (e) {}
}
function gap(node: any, token: string, fallback: number): void { bindNum(node, "itemSpacing", token, fallback); }
function radius(node: any, token: string, fallback: number): void {
  const e = REG.numbers.get(token);
  const val = e ? e.value : fallback;
  try { node.cornerRadius = val; } catch (err) {}
  if (e && e.variable && fnOn(node, "setBoundVariable")) { try { node.setBoundVariable("topLeftRadius", e.variable); node.setBoundVariable("topRightRadius", e.variable); node.setBoundVariable("bottomLeftRadius", e.variable); node.setBoundVariable("bottomRightRadius", e.variable); } catch (err) {} }
}

// ------------------------------------------------------------------ text helpers
function makeText(chars: string, weight: "regular" | "medium" | "semibold" | "bold", size: number, colorToken?: string, colorFallback?: string): TextNode {
  const t = figma.createText();
  try { t.fontName = fontFor(weight); } catch (e) {}
  // CENTRAL LAYOUT FIX: hug content by default. Without this, text nodes keep a tiny
  // fixed box, the glyphs overflow it, and every sibling overlaps. When add() later
  // applies FILL, Figma converts this to HEIGHT (wrap) automatically.
  try { t.textAutoResize = "WIDTH_AND_HEIGHT"; } catch (e) {}
  try { t.characters = chars; } catch (e) {}
  try { t.fontSize = size; } catch (e) {}
  if (colorToken) setTextFillToken(t, colorToken, colorFallback || "#0f172a");
  return t;
}
async function applyTextStyle(node: any, styleName: string): Promise<void> {
  const id = REG.textStyles.get(styleName);
  if (id && fnOn(node, "setTextStyleIdAsync")) { try { await node.setTextStyleIdAsync(id); return; } catch (e) {} }
  if (id) { try { node.textStyleId = id; } catch (e) {} }
}
async function applyEffectStyle(node: any, styleName: string): Promise<void> {
  const key = REG.effectStyles.get(styleName) ? styleName : (EFFECT_ALIAS[styleName] || styleName);
  const id = REG.effectStyles.get(key);
  if (id && fnOn(node, "setEffectStyleIdAsync")) { try { await node.setEffectStyleIdAsync(id); return; } catch (e) {} }
  if (id) { try { node.effectStyleId = id; } catch (e) {} }
}
async function applyGridStyle(node: any, styleName: string): Promise<void> {
  const id = REG.gridStyles.get(styleName);
  if (id && fnOn(node, "setGridStyleIdAsync")) { try { await node.setGridStyleIdAsync(id); return; } catch (e) {} }
  if (id) { try { node.gridStyleId = id; } catch (e) {} }
}
// styled text bound to a text style + color token; caller appends via add().
async function txt(chars: string, styleName: string, colorToken: string): Promise<TextNode> {
  const key = TEXT[styleName] ? styleName : (TEXT_ALIAS[styleName] || "Body/Base");
  const spec = TEXT[key];
  const t = makeText(chars, spec.weight, spec.size, colorToken, "#0f172a");
  await applyTextStyle(t, key);
  return t;
}

// ------------------------------------------------------------------ page helpers
async function ensurePagesLoaded(): Promise<void> {
  if (fnOn(figma, "loadAllPagesAsync")) { try { await figma.loadAllPagesAsync(); } catch (e) {} }
}
function createDsgPage(name: string): PageNode {
  // Reuse a previously-generated DSG page of the same name (refresh it in place) instead of
  // piling up a new "DSG ·" page on every re-run. Only pages WE tagged are ever reused/cleared,
  // so a user's own same-named page is never touched. (figma.root pages are loaded in runOne.)
  try {
    for (const pg of figma.root.children) {
      if (pg.name === name && pg.getPluginData(DSG_TAG) === "1") {
        for (const ch of pg.children.slice()) { try { ch.remove(); } catch (e) {} }
        return pg;
      }
    }
  } catch (e) {}
  const p = figma.createPage();
  p.name = name;
  try { p.setPluginData(DSG_TAG, "1"); } catch (e) {}
  return p;
}
async function gotoPage(p: PageNode): Promise<void> {
  if (fnOn(figma, "setCurrentPageAsync")) { try { await figma.setCurrentPageAsync(p); return; } catch (e) {} }
  try { figma.currentPage = p; } catch (e) {}
}


