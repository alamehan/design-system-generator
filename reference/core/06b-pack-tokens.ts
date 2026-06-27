// ====================================================================================
//  DSG PACK (dsg-pack@1) — universal preset ingestion  ·  Fase 1: TOKENS
// ------------------------------------------------------------------------------------
//  A "Pack" is one self-contained preset (e.g. "E-Systems") that DSG can ingest to
//  materialize an ENTIRE token system as Figma variables + styles. DSG stays
//  universal: this is a pure, additive interpreter. When NO pack is active (the
//  default), nothing here runs and DSG's output is byte-identical to before.
//  Source of truth for the pack shape: dsg-pack@1 (see SCHEMA-dsg-pack@1.md).
// ====================================================================================
const PACK_KEY = "dsg_pack_v1";

interface PackPrimitive { name: string; type: "color" | "number" | "string"; value: string | number; group?: string; }
interface PackThemeVal { kind: "alias" | "literal"; ref?: string; value?: string; }
interface PackThemeItem { group?: string; values: Record<string, PackThemeVal>; }
interface PackDimItem { group?: string; values: Record<string, number>; }
interface PackTextStyle { name: string; family?: string; weight?: number; size: number; line?: number; spacing?: number; }
interface PackEffectLayer { type: string; x?: number; y?: number; blur?: number; spread?: number; color?: RGBA; }
interface PackEffectStyle { name: string; kind: string; layers?: PackEffectLayer[]; radius?: number; }
interface PackPaintStop { position: number; color: string; }
interface PackPaintStyle { name: string; from?: string; to?: string; color?: string; solid?: string; stops?: PackPaintStop[]; category?: string; render?: string; }
interface PackComponentVariant { props: Record<string, string>; spec: any; }
interface PackComponentDef { name: string; section?: string; kind?: string; spec?: any; variants?: PackComponentVariant[]; }
interface DsgPackTokens {
  primitives?: { mode?: string; items: PackPrimitive[] };
  themes?: { modes: string[]; items: Record<string, PackThemeItem> };
  dimensions?: { modes: string[]; items: Record<string, PackDimItem> };
  textStyles?: PackTextStyle[];
  effectStyles?: PackEffectStyle[];
  paintStyles?: PackPaintStyle[];
  components?: PackComponentDef[];
}
interface DsgPackMeta { name?: string; fonts?: { sans?: string; mono?: string }; defaultThemeMode?: string; defaultDensity?: string; }
interface DsgPack { meta?: DsgPackMeta; tokens?: DsgPackTokens; }

// ------------------------------------------------------------------ pack storage
async function loadStoredPack(): Promise<DsgPack | null> {
  try { const raw = await figma.clientStorage.getAsync(PACK_KEY); if (!raw) return null; return typeof raw === "string" ? JSON.parse(raw) : raw; } catch (e) { return null; }
}
async function resolvePack(): Promise<DsgPack | null> {
  const p = await loadStoredPack();
  if (!p || !p.tokens) return null;
  return p;
}

// ------------------------------------------------------------------ pack utils
function parseColorStr(s: string): RGBA {
  const str = String(s).trim();
  const m = str.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const p = m[1].split(",").map((x) => parseFloat(x.trim()));
    return { r: (p[0] || 0) / 255, g: (p[1] || 0) / 255, b: (p[2] || 0) / 255, a: p.length > 3 ? (isNaN(p[3]) ? 1 : p[3]) : 1 };
  }
  let h = str.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length === 8) return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255, a: parseInt(h.slice(6, 8), 16) / 255 };
  const c = hexToRgb("#" + h);
  return { r: c.r, g: c.g, b: c.b, a: 1 };
}
function packNumScopes(name: string, group?: string): string[] {
  const g = group || "";
  if (name.indexOf("radius") >= 0 || g.indexOf("radius") >= 0) return ["CORNER_RADIUS"];
  if (name.indexOf("stroke") >= 0 || g.indexOf("stroke") >= 0) return ["STROKE_FLOAT"];
  if (name.indexOf("font-size") >= 0 || g.indexOf("font-size") >= 0) return ["FONT_SIZE"];
  if (name.indexOf("line-height") >= 0 || g.indexOf("line-height") >= 0) return ["LINE_HEIGHT"];
  if (name.indexOf("letter-spacing") >= 0 || g.indexOf("letter-spacing") >= 0) return ["LETTER_SPACING"];
  return ["WIDTH_HEIGHT", "GAP"];
}
function ensureModesByName(collection: any, names: string[], warnings: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  try {
    for (const nm of names) {
      const found = (collection.modes || []).find((m: any) => m && m.name === nm);
      if (found) { map[nm] = found.modeId; continue; }
      try { map[nm] = collection.addMode(nm); } catch (e) { warnings.push("pack addMode " + nm + ": " + String(e)); }
    }
  } catch (e) { warnings.push("pack ensureModes: " + String(e)); }
  return map;
}
function themeFirstHex(item: PackThemeItem, modes: string[], phex: Map<string, string>): string {
  const m = (modes || [])[0]; const val = item.values ? item.values[m] : null;
  if (!val) return "#000000";
  if (val.kind === "literal" && val.value) return String(val.value);
  if (val.kind === "alias" && val.ref) return phex.get(val.ref) || "#000000";
  return "#000000";
}
function packEffects(es: PackEffectStyle): Effect[] {
  const out: Effect[] = [];
  if (es.kind === "layerBlur") { out.push({ type: "LAYER_BLUR", radius: es.radius || 0, visible: true } as Effect); return out; }
  if (es.kind === "backgroundBlur") { out.push({ type: "BACKGROUND_BLUR", radius: es.radius || 0, visible: true } as Effect); return out; }
  for (const ly of (es.layers || [])) {
    const c = ly.color || { r: 0, g: 0, b: 0, a: 0.1 };
    out.push({ type: (ly.type === "INNER_SHADOW" ? "INNER_SHADOW" : "DROP_SHADOW"), color: c, offset: { x: ly.x || 0, y: ly.y || 0 }, radius: ly.blur || 0, spread: ly.spread || 0, visible: true, blendMode: "NORMAL" } as Effect);
  }
  return out;
}
function packPaint(ps: PackPaintStyle, phex: Map<string, string>): any {
  // Preferred: self-contained resolved stops from the pack (dsg-pack@1).
  if (ps.stops && ps.stops.length > 1) {
    return { type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: ps.stops.map((s) => ({ position: s.position, color: parseColorStr(String(s.color)) })) };
  }
  const solid = ps.solid || ps.color;
  if (solid) { const c = parseColorStr(solid); return { type: "SOLID", color: { r: c.r, g: c.g, b: c.b }, opacity: c.a }; }
  // Legacy fallback: from/to referencing primitive names.
  if (ps.from && ps.to) {
    const f = phex.get(ps.from); const tg = phex.get(ps.to);
    if (!f || !tg) return null;
    return { type: "GRADIENT_LINEAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: parseColorStr(f) }, { position: 1, color: parseColorStr(tg) }] };
  }
  return null;
}
async function loadPackFont(family: string, weight: number, warnings: string[]): Promise<FontName> {
  const style = weight >= 700 ? "Bold" : weight >= 600 ? "Semi Bold" : weight >= 500 ? "Medium" : "Regular";
  try { await figma.loadFontAsync({ family, style }); return { family, style }; }
  catch (e) {
    try { await figma.loadFontAsync({ family, style: "Regular" }); return { family, style: "Regular" }; }
    catch (e2) { warnings.push("pack font " + family + " unavailable — using " + FONT.regular.family + "."); return fontFor(weight >= 600 ? "bold" : weight >= 500 ? "medium" : "regular"); }
  }
}

// ------------------------------------------------------------------ pack token builder
async function buildPackTokens(pack: DsgPack, opts: RunOptions, warnings: string[], created: CreatedRef[]): Promise<number> {
  const t = pack.tokens; if (!t) return 0;
  const reuse = (opts.rerun || "reuse") === "reuse";
  const packName = (pack.meta && pack.meta.name) ? String(pack.meta.name) : "Pack";
  log("info", "\u2550\u2550 Pack \"" + packName + "\" \u2014 materializing token system \u2550\u2550");
  let ok = 0;
  _localVarsCache = null; // refetch so we reuse+overwrite the vars buildTokens just created (no duplicate names)
  const pvar = new Map<string, any>();    // primitive name -> Variable (for alias binding)
  const phex = new Map<string, string>(); // primitive name -> hex/rgba (fallbacks + gradient stops)

  if (HAS_VARS) {
    // ---------- 1. Primitives (Base) ----------
    if (t.primitives && t.primitives.items && t.primitives.items.length) {
      checkCancel();
      const coll = await getOrCreateCollection("1. Primitives", reuse, warnings);
      if (coll) {
        const baseName = t.primitives.mode || "Base";
        const modeIds = ensureModesByName(coll, [baseName], warnings);
        const baseId = modeIds[baseName];
        for (const it of t.primitives.items) {
          checkCancel();
          const ftype = it.type === "color" ? "COLOR" : it.type === "number" ? "FLOAT" : "STRING";
          const v = await getOrCreateVar(it.name, coll, ftype, reuse, warnings);
          if (v) {
            if (it.type === "color") {
              setScopes(v, ["ALL_FILLS", "STROKE_COLOR"]);
              setVarValue(v, baseId, parseColorStr(String(it.value)), warnings);
              phex.set(it.name, String(it.value));
              REG.colors.set(it.name, { hex: String(it.value), variable: v });
            } else if (it.type === "number") {
              setScopes(v, packNumScopes(it.name, it.group));
              setVarValue(v, baseId, Number(it.value), warnings);
              REG.numbers.set(it.name, { value: Number(it.value), variable: v });
            } else {
              setVarValue(v, baseId, String(it.value), warnings);
            }
            descVar(v, "Pack primitive " + it.name + (it.group ? " (" + it.group + ")" : "") + ".");
            pvar.set(it.name, v); ok++;
          }
        }
        await tick();
      }
    }
    // ---------- 2. Theme (Light / Dark / …) ----------
    if (t.themes && t.themes.items) {
      checkCancel();
      const coll = await getOrCreateCollection("2. Theme", reuse, warnings);
      if (coll) {
        const modes = t.themes.modes || ["Light", "Dark"];
        const modeIds = ensureModesByName(coll, modes, warnings);
        for (const key in t.themes.items) {
          checkCancel();
          const item = t.themes.items[key];
          const v = await getOrCreateVar(key, coll, "COLOR", reuse, warnings);
          if (v) {
            setScopes(v, ["ALL_FILLS", "STROKE_COLOR"]);
            descVar(v, "Pack semantic color " + key + (item.group ? " (" + item.group + ")" : "") + ".");
            for (const mode of modes) {
              const mid = modeIds[mode]; if (!mid) continue;
              const val = item.values ? item.values[mode] : null;
              if (!val) continue;
              if (val.kind === "alias" && val.ref) {
                const tgt = pvar.get(val.ref);
                if (tgt && HAS_ALIAS) setVarValue(v, mid, FVARS.createVariableAlias(tgt), warnings);
                else setVarValue(v, mid, parseColorStr(phex.get(val.ref) || "#000000"), warnings);
              } else if (val.kind === "literal" && val.value != null) {
                setVarValue(v, mid, parseColorStr(String(val.value)), warnings);
              }
            }
            REG.colors.set(key, { hex: themeFirstHex(item, modes, phex), variable: v });
            pvar.set(key, v); ok++;
          }
        }
        await tick();
      }
    }
    // ---------- 3. Dimensions (Standard / Compact / …) ----------
    if (t.dimensions && t.dimensions.items) {
      checkCancel();
      const coll = await getOrCreateCollection("3. Dimensions", reuse, warnings);
      if (coll) {
        const modes = t.dimensions.modes || ["Standard", "Compact"];
        const modeIds = ensureModesByName(coll, modes, warnings);
        for (const key in t.dimensions.items) {
          checkCancel();
          const item = t.dimensions.items[key];
          const v = await getOrCreateVar(key, coll, "FLOAT", reuse, warnings);
          if (v) {
            const isRadius = key.indexOf("radius/") === 0;
            setScopes(v, isRadius ? ["CORNER_RADIUS"] : (key.indexOf("stroke/") === 0 ? ["STROKE_FLOAT"] : ["WIDTH_HEIGHT", "GAP"]));
            descVar(v, "Pack dimension " + key + (item.group ? " (" + item.group + ")" : "") + ".");
            for (const mode of modes) {
              const mid = modeIds[mode]; if (!mid) continue;
              const num = item.values ? item.values[mode] : null;
              if (num == null) continue;
              setVarValue(v, mid, Number(num), warnings);
            }
            const fm = modes[0];
            REG.numbers.set(key, { value: (item.values && fm != null && item.values[fm] != null) ? Number(item.values[fm]) : 0, variable: v });
            ok++;
          }
        }
        await tick();
      }
    }
  } else {
    warnings.push("Pack: Variables API unavailable \u2014 building styles only.");
  }

  // ---------- Text styles ----------
  for (const ts of (t.textStyles || [])) {
    checkCancel();
    const id = await safeAsync("pack textStyle " + ts.name, async () => {
      const all = reuse && fnOn(figma, "getLocalTextStylesAsync") ? await (figma as any).getLocalTextStylesAsync() : [];
      let st: any = all.find((s: any) => s && s.name === ts.name) || null;
      if (!st) { st = figma.createTextStyle(); st.name = ts.name; }
      st.fontName = await loadPackFont(ts.family || "Inter", ts.weight || 400, warnings);
      st.fontSize = ts.size;
      if (ts.line != null) st.lineHeight = { value: ts.line, unit: "PIXELS" };
      st.letterSpacing = { value: ts.spacing != null ? ts.spacing : 0, unit: "PIXELS" };
      return st.id as string;
    }, warnings);
    if (id) { REG.textStyles.set(ts.name, id); created.push({ type: "TextStyle", id: id, name: ts.name }); ok++; }
  }
  // ---------- Effect styles ----------
  for (const es of (t.effectStyles || [])) {
    checkCancel();
    const id = await safeAsync("pack effectStyle " + es.name, async () => {
      const all = reuse && fnOn(figma, "getLocalEffectStylesAsync") ? await (figma as any).getLocalEffectStylesAsync() : [];
      let st: any = all.find((s: any) => s && s.name === es.name) || null;
      if (!st) { st = figma.createEffectStyle(); st.name = es.name; }
      st.effects = packEffects(es);
      return st.id as string;
    }, warnings);
    if (id) { REG.effectStyles.set(es.name, id); created.push({ type: "EffectStyle", id: id, name: es.name }); ok++; }
  }
  // ---------- Paint styles (gradients & specials; best-effort) ----------
  let deferred = 0;
  for (const ps of (t.paintStyles || [])) {
    checkCancel();
    const id = await safeAsync("pack paintStyle " + ps.name, async () => {
      const paint = packPaint(ps, phex);
      if (!paint) return null;
      const all = reuse && fnOn(figma, "getLocalPaintStylesAsync") ? await (figma as any).getLocalPaintStylesAsync() : [];
      let st: any = all.find((s: any) => s && s.name === ps.name) || null;
      if (!st) { st = figma.createPaintStyle(); st.name = ps.name; }
      st.paints = [paint];
      return st.id as string;
