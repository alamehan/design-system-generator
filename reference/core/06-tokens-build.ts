async function buildTokens(opts: RunOptions, warnings: string[], created: CreatedRef[]): Promise<number> {
  const reuse = (opts.rerun || "reuse") === "reuse";
  let ok = 0;
  // resolve the active Foundations config (default = today's values) BEFORE loading fonts
  const cfg = await resolveConfig();
  const isCustomCfg = !!(await loadStoredConfig());
  CFG_FONT = { sans: (cfg.typography.fontFamily.sans || "Inter"), mono: (cfg.typography.fontFamily.mono || "JetBrains Mono") };
  CFG_BRAND = (cfg.meta && cfg.meta.brandName) ? String(cfg.meta.brandName) : "Default";
  _fontsLoaded = false;
  await loadFonts(warnings);
  log("info", "Foundations config: \"" + cfg.meta.brandName + "\" (" + (isCustomCfg ? "custom" : "default") + (CFG_FONT.sans !== "Inter" ? ", font " + CFG_FONT.sans : "") + ").");
  REG.colors.clear(); REG.numbers.clear(); REG.textStyles.clear(); REG.effectStyles.clear(); REG.gridStyles.clear();
  _localVarsCache = null;

  // ---- primitive definitions: EXACT 1:1 replica of curated apex primitives (primitives.data.ts) ----
  const primColorDefs: Array<[string, string, string[], string]> = [];
  const primNumDefs: Array<[string, number, string[], string]> = [];
  const primStrDefs: Array<[string, string, string[], string]> = [];
  for (const p of PRIMITIVES) {
    if (p.t === "color") primColorDefs.push([p.n, String(p.v), sanitizeScopes(p.s), p.d]);
    else if (p.t === "number") primNumDefs.push([p.n, Number(p.v), sanitizeScopes(p.s), p.d]);
    else primStrDefs.push([p.n, String(p.v), sanitizeScopes(p.s), p.d]);
  }

  // value lookups for alias resolution + fallbacks
  const primHex = new Map<string, string>(); for (const [n, h] of primColorDefs) primHex.set(n, h);
  const primNum = new Map<string, number>(); for (const [n, v] of primNumDefs) primNum.set(n, v);
  // apply the universal Foundations config onto the freshly-built primitive arrays
  applyConfig(cfg, primColorDefs, primNumDefs, primStrDefs, primHex, primNum);
  { const _v = resolveStyleProfile(cfg); const _brand = (cfg.colors.roles.brand && cfg.colors.roles.brand[6]) || "?"; log("info", "Applied your foundations: brand " + _brand + ", neutral " + (cfg.meta.neutralFamily || "slate") + ", fonts " + CFG_FONT.sans + "/" + CFG_FONT.mono + ", roundness " + _v.roundness + "x, density " + _v.density + (isCustomCfg ? "" : " (universal defaults)") + "."); }
  // white/black + legacy-name lookups so semantic pre-seed + no-vars fallbacks still resolve
  primHex.set("color/white", primHex.get("base/white") || "#ffffff");
  primHex.set("color/black", primHex.get("base/black") || "#000000");
  const PRIMNUM_ALIAS: Array<[string, string]> = [["spacing/0-5", "spacing/space-0-5"], ["spacing/1", "spacing/space-1"], ["spacing/2", "spacing/space-2"], ["spacing/3", "spacing/space-3"], ["spacing/4", "spacing/space-4"], ["spacing/5", "spacing/space-5"], ["spacing/6", "spacing/space-6"], ["spacing/7", "spacing/space-7"], ["spacing/8", "spacing/space-8"], ["spacing/10", "spacing/space-10"], ["spacing/12", "spacing/space-12"], ["spacing/16", "spacing/space-16"], ["radius/none", "radius/radius-none"], ["radius/sm", "radius/radius-sm"], ["radius/md", "radius/radius-md"], ["radius/lg", "radius/radius-lg"], ["radius/xl", "radius/radius-xl"], ["radius/full", "radius/radius-full"]];
  for (const [o, n] of PRIMNUM_ALIAS) { if (primNum.has(n)) primNum.set(o, primNum.get(n) as number); }

  // pre-seed REG with non-bound fallbacks so visuals always work
  for (const [n, h] of primColorDefs) REG.colors.set(n, { hex: h, variable: null });
  for (const [n, v] of primNumDefs) REG.numbers.set(n, { value: v, variable: null });
  for (const t of THEME) REG.colors.set(t[0], { hex: primHex.get(t[1]) || "#000000", variable: null });
  for (const d of DIM) REG.numbers.set(d[0], { value: primNum.get(d[1]) || 0, variable: null });

  const varByName = new Map<string, any>();
  const total = primColorDefs.length + primNumDefs.length + primStrDefs.length + THEME.length + DIM.length + Object.keys(TEXT).length + Object.keys(SHADOWS).length + 2;
  let step = 0; const bump = (l: string) => { step++; progress("tokens", step, total, l); };

  if (HAS_VARS) {
    // ---------- 1. Primitives ----------
    checkCancel();
    const prim = await getOrCreateCollection("1. Primitives", reuse, warnings);
    if (prim) {
      created.push({ type: "VariableCollection", id: prim.id, name: "1. Primitives" });
      const baseMode = setupModes(prim, ["Base"], warnings)[0] || ((prim.modes && prim.modes[0]) ? prim.modes[0].modeId : prim.defaultModeId);
      for (const [n, h, sc, dd] of primColorDefs) {
        checkCancel();
        const v = await getOrCreateVar(n, prim, "COLOR", reuse, warnings);
        if (v) { setScopes(v, sc); descVar(v, dd || ("Primitive " + n + " (" + h + ").")); setVarValue(v, baseMode, hexToRgb(h), warnings); varByName.set(n, v); REG.colors.set(n, { hex: h, variable: v }); ok++; }
        bump("Primitive " + n);
      }
      for (const [n, vl, sc, dd] of primNumDefs) {
        checkCancel();
        const v = await getOrCreateVar(n, prim, "FLOAT", reuse, warnings);
        if (v) { setScopes(v, sc); descVar(v, dd || ("Primitive " + n + ".")); setVarValue(v, baseMode, vl, warnings); varByName.set(n, v); REG.numbers.set(n, { value: vl, variable: v }); ok++; }
        bump("Primitive " + n);
      }
      for (const [n, sv, sc, dd] of primStrDefs) {
        const v = await getOrCreateVar(n, prim, "STRING", reuse, warnings);
        if (v) { setScopes(v, sc); descVar(v, dd || ("Primitive " + n + ".")); setVarValue(v, baseMode, sv, warnings); varByName.set(n, v); ok++; }
        bump("Primitive " + n);
      }
      // convenience aliases so semantic refs resolve white/black + legacy scale names
      const reg2 = (oldN: string, newN: string) => { const vv = varByName.get(newN); if (vv) varByName.set(oldN, vv); };
      reg2("color/white", "base/white"); reg2("color/black", "base/black");
      for (const [o, n] of PRIMNUM_ALIAS) { const vv = varByName.get(n); if (vv) varByName.set(o, vv); }
      await tick();
    }

    // ---------- 2. Theme ----------
    checkCancel();
    const theme = await getOrCreateCollection("2. Theme", reuse, warnings);
    if (theme) {
      created.push({ type: "VariableCollection", id: theme.id, name: "2. Theme" });
      const tmo = orderModes(THEME_MODES, cfg.meta.defaultThemeMode);
      const ids = setupModes(theme, tmo.order, warnings);
      for (const [name, lt, dk, hc] of THEME) {
        checkCancel();
        const v = await getOrCreateVar(name, theme, "COLOR", reuse, warnings);
        if (v) {
          setScopes(v, ["ALL_FILLS", "STROKE_COLOR"]);
          descVar(v, "Semantic color " + name + ". light:" + lt + " dark:" + dk + " hc:" + hc + ".");
          const refs = [lt, dk, hc];
          for (let i = 0; i < tmo.order.length && i < ids.length; i++) {
            const ref = refs[tmo.idx[i]];
            const tgt = varByName.get(ref);
            if (tgt && HAS_ALIAS) setVarValue(v, ids[i], FVARS.createVariableAlias(tgt), warnings);
            else setVarValue(v, ids[i], hexToRgb(primHex.get(ref) || "#000000"), warnings);
          }
          REG.colors.set(name, { hex: primHex.get(lt) || "#000000", variable: v }); varByName.set(name, v); ok++;
        }
        bump("Theme " + name);
      }
      await tick();
    }

    // ---------- 3. Dimensions ----------
    checkCancel();
    const dim = await getOrCreateCollection("3. Dimensions", reuse, warnings);
    if (dim) {
      created.push({ type: "VariableCollection", id: dim.id, name: "3. Dimensions" });
      const dmo = orderModes(DENSITY_MODES, cfg.meta.defaultDensity);
      const ids = setupModes(dim, dmo.order, warnings);
      for (const [name, cz, cp] of DIM) {
        checkCancel();
        const v = await getOrCreateVar(name, dim, "FLOAT", reuse, warnings);
        if (v) {
          const isRadius = name.indexOf("radius/") === 0;
          setScopes(v, isRadius ? ["CORNER_RADIUS"] : ["WIDTH_HEIGHT", "GAP"]);
          descVar(v, "Semantic dimension " + name + ". comfortable:" + cz + " compact:" + cp + ".");
          const refs = [cz, cp];
          for (let i = 0; i < dmo.order.length && i < ids.length; i++) {
            const ref = refs[dmo.idx[i]];
            const tgt = varByName.get(ref);
            if (tgt && HAS_ALIAS) setVarValue(v, ids[i], FVARS.createVariableAlias(tgt), warnings);
            else setVarValue(v, ids[i], primNum.get(ref) || 0, warnings);
          }
          REG.numbers.set(name, { value: primNum.get(cz) || 0, variable: v }); varByName.set(name, v); ok++;
        }
        bump("Dimension " + name);
      }
      await tick();
    }
  } else {
    warnings.push("Variables API unavailable — building with fallback values + styles only.");
  }

  // ---------- Text styles (bound to font-size / font-family variables when possible) ----------
  for (const name of Object.keys(TEXT)) {
    checkCancel();
    const spec = TEXT[name];
    const styleId = await safeAsync("textStyle " + name, async () => {
      const all = reuse && fnOn(figma, "getLocalTextStylesAsync") ? await (figma as any).getLocalTextStylesAsync() : [];
      let st: any = all.find((s: any) => s && s.name === name) || null;
      if (!st) { st = figma.createTextStyle(); st.name = name; }
      let fname: any = fontFor(spec.weight);
      if (spec.family === "mono") {
        const tryMono = async (fam: string) => { try { await figma.loadFontAsync({ family: fam, style: "Regular" }); fname = { family: fam, style: "Regular" }; return true; } catch (e) { return false; } };
        if (!(await tryMono("JetBrains Mono"))) { if (!(await tryMono("Roboto Mono"))) { await tryMono("Source Code Pro"); } }
      }
      st.fontName = fname; st.fontSize = spec.size;
      st.lineHeight = { value: spec.line, unit: "PIXELS" };
      st.letterSpacing = { value: spec.spacing != null ? spec.spacing : 0, unit: "PIXELS" };
      const sizeChanged = !!(TEXT_DEFAULT[name] && TEXT_DEFAULT[name].size !== spec.size);
      const fsVar = (spec.fsName && !sizeChanged) ? varByName.get("font-size/text-" + spec.fsName) : null;
      if (fsVar && fnOn(st, "setBoundVariable")) { try { st.setBoundVariable("fontSize", fsVar); } catch (e) {} }
      const ffVar = varByName.get("font-family/" + (spec.family || "sans"));
      if (ffVar && fnOn(st, "setBoundVariable")) { try { st.setBoundVariable("fontFamily", ffVar); } catch (e) {} }
      return st.id as string;
    }, warnings);
    if (styleId) { REG.textStyles.set(name, styleId); created.push({ type: "TextStyle", id: styleId, name: name }); ok++; }
    bump("Text style " + name);
  }

  // ---------- Effect styles ----------
  for (const name of Object.keys(SHADOWS)) {
    checkCancel();
    const styleId = await safeAsync("effectStyle " + name, async () => {
      const all = reuse && fnOn(figma, "getLocalEffectStylesAsync") ? await (figma as any).getLocalEffectStylesAsync() : [];
      let st: any = all.find((s: any) => s && s.name === name) || null;
      if (!st) { st = figma.createEffectStyle(); st.name = name; }
      st.effects = SHADOWS[name];
      return st.id as string;
    }, warnings);
    if (styleId) { REG.effectStyles.set(name, styleId); created.push({ type: "EffectStyle", id: styleId, name: name }); ok++; }
    bump("Effect style " + name);
  }

  // ---------- Grid style ----------
  const gridId = await safeAsync("gridStyle grid/page", async () => {
    const all = reuse && fnOn(figma, "getLocalGridStylesAsync") ? await (figma as any).getLocalGridStylesAsync() : [];
    let st: any = all.find((s: any) => s && s.name === "grid/page") || null;
    if (!st) { st = figma.createGridStyle(); st.name = "grid/page"; }
    st.layoutGrids = [{ pattern: "COLUMNS", alignment: "STRETCH", gutterSize: 24, count: 12, offset: 64, visible: true, color: rgba("#2563eb", 0.08) } as LayoutGrid];
    return st.id as string;
  }, warnings);
  if (gridId) { REG.gridStyles.set("grid/page", gridId); created.push({ type: "GridStyle", id: gridId, name: "grid/page" }); ok++; }
  bump("Grid style grid/page");

  // ---------- Color paint style: brand/primary (#4F46E5 = indigo/600) ----------
  const paintId = await safeAsync("paintStyle brand/primary", async () => {
    const all = reuse && fnOn(figma, "getLocalPaintStylesAsync") ? await (figma as any).getLocalPaintStylesAsync() : [];
    let st: any = all.find((s: any) => s && s.name === "brand/primary") || null;
    if (!st) { st = figma.createPaintStyle(); st.name = "brand/primary"; }
    let paint: any = solid(primHex.get("color/blue/600") || "#2563eb");
    const v = varByName.get("color/blue/600");
    if (v && HAS_BIND_PAINT) { try { paint = FVARS.setBoundVariableForPaint(paint, "color", v); } catch (e) {} }
    st.paints = [paint];
    return st.id as string;
  }, warnings);
  if (paintId) { created.push({ type: "PaintStyle", id: paintId, name: "brand/primary" }); ok++; }
  bump("Color style brand/primary");

  // ---------- component-facing aliases (so v1.1 components still resolve until realigned) ----------
  const aliasColor = (oldN: string, newN: string) => { const e = REG.colors.get(newN); if (e) REG.colors.set(oldN, e); };
  const aliasNum = (oldN: string, newN: string) => { const e = REG.numbers.get(newN); if (e) REG.numbers.set(oldN, e); };
  aliasColor("color/bg/surface", "color/bg/default");
  aliasColor("color/fg/onBrand", "color/fg/on-accent");
  aliasColor("color/fg/onInverse", "color/fg/on-inverse");
  // Component-facing alias for the canonical brand-foreground token. Without it, every
  // brand-coloured label/icon (active tab, button text, avatar initials, "NEW" badges, ...)
  // resolved to nothing and fell back to near-black (#0f172a), UNBOUND - so it never followed
  // the user's configured brand. This was the lone omission from this alias block.
  aliasColor("color/fg/brand", "color/brand/fg");
  aliasColor("color/border/brand", "color/border/focus");
  aliasColor("color/state/danger", "color/danger/solid"); aliasColor("color/state/danger-subtle", "color/danger/subtle");
  aliasColor("color/state/success", "color/success/solid"); aliasColor("color/state/success-subtle", "color/success/subtle");
  aliasColor("color/state/warning", "color/warning/solid"); aliasColor("color/state/warning-subtle", "color/warning/subtle");
  aliasColor("color/state/info", "color/info/solid"); aliasColor("color/state/info-subtle", "color/info/subtle");
  aliasColor("color/white", "base/white"); aliasColor("color/black", "base/black");
  const spaceMap: Array<[string, string]> = [["space/50", "spacing/space-0-5"], ["space/100", "spacing/space-1"], ["space/150", "spacing/space-1-5"], ["space/200", "spacing/space-2"], ["space/300", "spacing/space-3"], ["space/400", "spacing/space-4"], ["space/500", "spacing/space-5"], ["space/600", "spacing/space-6"], ["space/700", "spacing/space-8"], ["space/800", "spacing/space-10"], ["space/900", "spacing/space-12"]];
  for (const [o, n] of spaceMap) aliasNum(o, n);
  const radMap: Array<[string, string]> = [["radius/sm", "radius/radius-sm"], ["radius/md", "radius/radius-md"], ["radius/lg", "radius/radius-lg"], ["radius/xl", "radius/radius-xl"], ["radius/full", "radius/radius-full"]];
  for (const [o, n] of radMap) aliasNum(o, n);

  // ---- Style Profile — Border weight + Surface tint (re-alias semantic colors; cascades to every component) ----
  try {
    const _spB = resolveStyleProfile(cfg);
    const _reAlias = (target: string, source: string) => { const e = REG.colors.get(source); if (e) REG.colors.set(target, { hex: e.hex, variable: e.variable }); };
    if (_spB.border === "hairline") { _reAlias("color/border/strong", "color/border/default"); _reAlias("color/border/default", "color/border/subtle"); }
    else if (_spB.border === "strong") { const _bd = REG.colors.get("color/border/default"); const _bs = REG.colors.get("color/border/strong"); if (_bd) REG.colors.set("color/border/subtle", { hex: _bd.hex, variable: _bd.variable }); if (_bs) REG.colors.set("color/border/default", { hex: _bs.hex, variable: _bs.variable }); _reAlias("color/border/strong", "color/fg/muted"); }
    if (_spB.surface === "crisp") { _reAlias("color/bg/canvas", "color/bg/default"); }
    else if (_spB.surface === "tinted") { _reAlias("color/bg/canvas", "color/bg/subtle"); _reAlias("color/bg/surface", "color/bg/default"); }
  } catch (e) {}

  REG.built = true;
  const collCount = HAS_VARS ? 3 : 0;
  log("success", "Variables & styles built: " + ok + " artefacts — " + collCount + " collections, " + REG.colors.size + " color tokens, " + REG.numbers.size + " numeric tokens, " + REG.textStyles.size + " text + " + REG.effectStyles.size + " effect styles.");
  return ok;
}
async function ensureTokens(opts: RunOptions, warnings: string[], created: CreatedRef[]): Promise<void> {
  if (REG.built && REG.colors.size > 0) return;
  const _pack = await resolvePack();
  if (_pack && packHasLibrary(_pack)) {
    // A full imported design system supplies its own tokens — build those (not the universal default).
    log("info", "Tokens not in memory — building the imported design system's tokens (dependency).");
    await buildPackTokens(_pack, opts, warnings, created);
    if (REG.colors.size > 0) { REG.built = true; return; }
  }
  log("info", "Tokens not in memory — building tokens first (dependency).");
  await buildTokens(opts, warnings, created);
}

