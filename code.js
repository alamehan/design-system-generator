(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };

  // src/registry.ts
  var REG = {
    colors: /* @__PURE__ */ new Map(),
    numbers: /* @__PURE__ */ new Map(),
    textStyles: /* @__PURE__ */ new Map(),
    // token name -> Figma style id
    effectStyles: /* @__PURE__ */ new Map(),
    reset() {
      this.colors.clear();
      this.numbers.clear();
      this.textStyles.clear();
      this.effectStyles.clear();
    }
  };
  var CFG = { sans: "Inter", mono: "Roboto Mono" };
  var TYPO = /* @__PURE__ */ new Map();
  var MASTERS = /* @__PURE__ */ new Map();
  var PAGES = /* @__PURE__ */ new Map();

  // src/render/color.ts
  function hexToRgb(hex) {
    const h = (hex || "").replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const r = parseInt(f.slice(0, 2), 16) / 255;
    const g = parseInt(f.slice(2, 4), 16) / 255;
    const b = parseInt(f.slice(4, 6), 16) / 255;
    return { r: r || 0, g: g || 0, b: b || 0 };
  }
  function hexToRgba(hex) {
    const h = (hex || "").replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const { r, g, b } = hexToRgb(hex);
    const a = f.length >= 8 ? parseInt(f.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a: isNaN(a) ? 1 : a };
  }
  function solid(hex) {
    return { type: "SOLID", color: hexToRgb(hex) };
  }

  // src/render/layout.ts
  var TAG = "dsg";
  function hasVars() {
    return typeof figma !== "undefined" && !!figma.variables;
  }
  function af(name, dir) {
    const f = figma.createFrame();
    f.name = name;
    f.layoutMode = dir;
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "AUTO";
    f.fills = [];
    try {
      f.clipsContent = true;
    } catch (e) {
    }
    return f;
  }
  function add(parent, child, opts) {
    parent.appendChild(child);
    if (opts) {
      if (opts.grow != null) try {
        child.layoutGrow = opts.grow;
      } catch (e) {
      }
      if (opts.fillW) {
        if (child.type === "TEXT") try {
          child.textAutoResize = "HEIGHT";
        } catch (e) {
        }
        try {
          child.layoutSizingHorizontal = "FILL";
        } catch (e) {
        }
      }
      if (opts.fillH) try {
        child.layoutSizingVertical = "FILL";
      } catch (e) {
      }
    }
    return child;
  }
  function align(f, primary, counter) {
    try {
      f.primaryAxisAlignItems = primary;
    } catch (e) {
    }
    try {
      f.counterAxisAlignItems = counter;
    } catch (e) {
    }
  }
  function pinWidth(node, w) {
    try {
      node.resize(Math.max(1, w), Math.max(1, node.height || 10));
    } catch (e) {
    }
    try {
      if (node.layoutMode === "VERTICAL") {
        node.counterAxisSizingMode = "FIXED";
        node.primaryAxisSizingMode = "AUTO";
      } else {
        node.primaryAxisSizingMode = "FIXED";
        node.counterAxisSizingMode = "AUTO";
      }
    } catch (e) {
    }
  }
  function styleVariantSet(set) {
    try {
      set.layoutMode = "VERTICAL";
    } catch (e) {
    }
    try {
      set.primaryAxisSizingMode = "AUTO";
    } catch (e) {
    }
    try {
      set.counterAxisSizingMode = "AUTO";
    } catch (e) {
    }
    try {
      set.primaryAxisAlignItems = "MIN";
    } catch (e) {
    }
    try {
      set.counterAxisAlignItems = "MIN";
    } catch (e) {
    }
    gap(set, "space/sm", 8);
    pad(set, "space/lg", "space/lg");
    radius(set, "radius/md", 6);
    setStrokeToken(set, "color/component-set-border", "stroke/regular", "#8B5CF6", 2);
    try {
      set.strokeAlign = "OUTSIDE";
    } catch (e) {
    }
    try {
      set.dashPattern = [8, 4];
    } catch (e) {
    }
    try {
      set.fills = [];
    } catch (e) {
    }
  }
  function layoutMastersOnPage(masters) {
    const GAP = 80;
    let y = 0;
    for (const m of masters) {
      try {
        m.x = 0;
      } catch (e) {
      }
      try {
        m.y = y;
      } catch (e) {
      }
      const h = typeof m.height === "number" && m.height > 0 ? m.height : 200;
      y += h + GAP;
    }
  }
  function setFillToken(node, token, fallback) {
    const e = REG.colors.get(token);
    const paint = solid(e ? e.hex : fallback);
    if (e && e.variable && hasVars()) {
      try {
        node.fills = [figma.variables.setBoundVariableForPaint(paint, "color", e.variable)];
        return;
      } catch (e2) {
      }
    }
    try {
      node.fills = [paint];
    } catch (e2) {
    }
  }
  function setStrokeToken(node, token, weightToken, fallbackColor, fallbackWeight) {
    const e = REG.colors.get(token);
    const paint = solid(e ? e.hex : fallbackColor);
    if (e && e.variable && hasVars()) {
      try {
        node.strokes = [figma.variables.setBoundVariableForPaint(paint, "color", e.variable)];
      } catch (e2) {
        try {
          node.strokes = [paint];
        } catch (e3) {
        }
      }
    } else {
      try {
        node.strokes = [paint];
      } catch (e2) {
      }
    }
    bindNum(node, "strokeWeight", weightToken, fallbackWeight);
    try {
      node.strokeAlign = "INSIDE";
    } catch (e2) {
    }
  }
  function bindNum(node, field, token, fallback) {
    const e = REG.numbers.get(token);
    const val = e ? e.value : fallback;
    try {
      node[field] = val;
    } catch (e2) {
    }
    if (e && e.variable && typeof node.setBoundVariable === "function") {
      try {
        node.setBoundVariable(field, e.variable);
      } catch (e2) {
      }
    }
  }
  function pad(node, vTok, hTok) {
    bindNum(node, "paddingTop", vTok, 8);
    bindNum(node, "paddingBottom", vTok, 8);
    bindNum(node, "paddingLeft", hTok, 12);
    bindNum(node, "paddingRight", hTok, 12);
  }
  function gap(node, token, fallback) {
    bindNum(node, "itemSpacing", token, fallback);
  }
  function radius(node, token, fallback) {
    const e = REG.numbers.get(token);
    const val = e ? e.value : fallback;
    try {
      node.cornerRadius = val;
    } catch (e2) {
    }
    if (e && e.variable && typeof node.setBoundVariable === "function") {
      try {
        node.setBoundVariable("topLeftRadius", e.variable);
        node.setBoundVariable("topRightRadius", e.variable);
        node.setBoundVariable("bottomLeftRadius", e.variable);
        node.setBoundVariable("bottomRightRadius", e.variable);
      } catch (e2) {
      }
    }
  }
  async function applyEffectStyle(node, name) {
    const id = REG.effectStyles.get(name);
    if (!id) return;
    if (typeof node.setEffectStyleIdAsync === "function") {
      try {
        await node.setEffectStyleIdAsync(id);
        return;
      } catch (e) {
      }
    }
    try {
      node.effectStyleId = id;
    } catch (e) {
    }
  }
  async function applyTextStyle(node, name) {
    const id = REG.textStyles.get(name);
    if (!id) return;
    if (typeof node.setTextStyleIdAsync === "function") {
      try {
        await node.setTextStyleIdAsync(id);
        return;
      } catch (e) {
      }
    }
    try {
      node.textStyleId = id;
    } catch (e) {
    }
  }
  function getTaggedPage(name) {
    try {
      for (const pg of figma.root.children) {
        if (pg.name === name && pg.getPluginData(TAG) === "1") return pg;
      }
    } catch (e) {
    }
    const p = figma.createPage();
    p.name = name;
    try {
      p.setPluginData(TAG, "1");
    } catch (e) {
    }
    try {
      if (figma.root && Array.isArray(figma.root.children) && !figma.root.children.includes(p) && typeof figma.root.appendChild === "function")
        figma.root.appendChild(p);
    } catch (e) {
    }
    return p;
  }
  function createTaggedPage(name) {
    const pg = getTaggedPage(name);
    try {
      for (const ch of [...pg.children]) ch.remove();
    } catch (e) {
    }
    return pg;
  }

  // src/render/specnode.ts
  var instanceLog = { resolved: 0, unresolved: [] };
  function resetInstanceLog() {
    instanceLog.resolved = 0;
    instanceLog.unresolved = [];
  }
  function weightToStyle(w) {
    if (w >= 700) return "Bold";
    if (w >= 600) return "Semi Bold";
    if (w >= 500) return "Medium";
    return "Regular";
  }
  function propsMatch(have, want) {
    for (const k of Object.keys(want)) if (String(have[k]) !== String(want[k])) return false;
    return true;
  }
  function firstText(node) {
    if (!node) return null;
    if (node.type === "TEXT") return node;
    for (const ch of node.children || []) {
      const t = firstText(ch);
      if (t) return t;
    }
    return null;
  }
  async function applyFrame(f, node) {
    f.layoutMode = node.dir === "col" ? "VERTICAL" : "HORIZONTAL";
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "AUTO";
    if (node.align) align(f, node.align[0], node.align[1]);
    if (node.pad) pad(f, node.pad[0], node.pad[1]);
    if (node.gap) gap(f, node.gap[0], node.gap[1]);
    if (node.radius) radius(f, node.radius[0], node.radius[1]);
    if (node.fill) setFillToken(f, node.fill[0], node.fill[1]);
    else try {
      f.fills = [];
    } catch (e) {
    }
    if (node.stroke) setStrokeToken(f, node.stroke[0], node.stroke[1], node.stroke[2], node.stroke[3]);
    if (node.effect) await applyEffectStyle(f, node.effect);
    for (const ch of node.children || []) {
      const c = await renderSpecNode(ch);
      if (!c) continue;
      const opts = {};
      if (ch.width === "fill") opts.fillW = true;
      if (ch.grow != null) opts.grow = ch.grow;
      add(f, c, opts);
    }
    if (typeof node.width === "number") pinWidth(f, node.width);
  }
  async function buildSpecInto(target, spec) {
    await applyFrame(target, spec);
  }
  async function makeStyledText(node) {
    const spec = TYPO.get(node.style) || { family: "sans", weight: 400, size: 14, line: 20 };
    const fam = CFG[spec.family] || CFG.sans || "Inter";
    const style = weightToStyle(spec.weight);
    try {
      await figma.loadFontAsync({ family: fam, style });
    } catch (e) {
    }
    const t = figma.createText();
    try {
      t.fontName = { family: fam, style };
    } catch (e) {
    }
    try {
      t.textAutoResize = "WIDTH_AND_HEIGHT";
    } catch (e) {
    }
    try {
      t.characters = node.value != null ? String(node.value) : "";
    } catch (e) {
    }
    try {
      t.fontSize = spec.size;
    } catch (e) {
    }
    if (node.color) setFillToken(t, node.color, "#0f172a");
    await applyTextStyle(t, node.style);
    return t;
  }
  function makeBox(node) {
    const f = af("box", "HORIZONTAL");
    try {
      f.resize(node.w || 8, node.h || 8);
    } catch (e) {
    }
    try {
      f.primaryAxisSizingMode = "FIXED";
      f.counterAxisSizingMode = "FIXED";
    } catch (e) {
    }
    if (node.radius) radius(f, node.radius[0], node.radius[1]);
    if (node.fill) setFillToken(f, node.fill[0], node.fill[1]);
    if (node.stroke) setStrokeToken(f, node.stroke[0], node.stroke[1], node.stroke[2], node.stroke[3]);
    return f;
  }
  function makeIcon(node) {
    const size = typeof node.size === "number" ? node.size : 16;
    const f = af("icon", "HORIZONTAL");
    try {
      f.resize(size, size);
    } catch (e) {
    }
    try {
      f.primaryAxisSizingMode = "FIXED";
      f.counterAxisSizingMode = "FIXED";
    } catch (e) {
    }
    if (node.color) setFillToken(f, node.color, "#0f172a");
    return f;
  }
  function makeDivider(node) {
    const f = af("divider", "HORIZONTAL");
    try {
      f.resize(node.length || 100, 1);
    } catch (e) {
    }
    try {
      f.counterAxisSizingMode = "FIXED";
    } catch (e) {
    }
    if (node.fill) setFillToken(f, node.fill[0], node.fill[1]);
    else if (node.color) setFillToken(f, node.color, "#e5e7eb");
    return f;
  }
  function makeSpacer(node) {
    const f = af("spacer", "HORIZONTAL");
    if (typeof node.size === "number") {
      try {
        f.resize(node.size, node.size);
      } catch (e) {
      }
      try {
        f.primaryAxisSizingMode = "FIXED";
        f.counterAxisSizingMode = "FIXED";
      } catch (e) {
      }
    }
    return f;
  }
  async function makeInstance(node) {
    const m = MASTERS.get(node.component);
    if (!m) {
      instanceLog.unresolved.push(node.component);
      return af("missing:" + node.component, "HORIZONTAL");
    }
    let entry = m.variants[0];
    if (node.props) {
      const found = m.variants.find((v) => propsMatch(v.props, node.props));
      if (found) entry = found;
    }
    let inst;
    try {
      inst = entry.component.createInstance();
    } catch (e) {
      instanceLog.unresolved.push(node.component);
      return af("missing:" + node.component, "HORIZONTAL");
    }
    try {
      inst.name = node.component;
    } catch (e) {
    }
    if (node.overrides && node.overrides.text != null) {
      const t = firstText(inst);
      if (t) {
        try {
          if (t.fontName && typeof t.fontName === "object") await figma.loadFontAsync(t.fontName);
        } catch (e) {
        }
        try {
          t.characters = String(node.overrides.text);
        } catch (e) {
        }
      }
    }
    instanceLog.resolved++;
    return inst;
  }
  async function renderSpecNode(node) {
    if (!node || !node.kind) return null;
    switch (node.kind) {
      case "frame": {
        const f = af(node.name || "frame", node.dir === "col" ? "VERTICAL" : "HORIZONTAL");
        await applyFrame(f, node);
        return f;
      }
      case "text":
        return makeStyledText(node);
      case "box":
        return makeBox(node);
      case "icon":
        return makeIcon(node);
      case "divider":
        return makeDivider(node);
      case "spacer":
        return makeSpacer(node);
      case "instance":
        return makeInstance(node);
      default:
        return af("unknown:" + node.kind, "HORIZONTAL");
    }
  }

  // src/passes/components.ts
  function propsToName(props, base) {
    if (!props || !Object.keys(props).length) return base;
    return Object.keys(props).map((k) => `${k}=${props[k]}`).join(", ");
  }
  function isMaster(n) {
    return n && (n.type === "COMPONENT" || n.type === "COMPONENT_SET");
  }
  function removeOldMasters(page, name, keep) {
    for (const ch of [...page.children || []]) {
      if (ch !== keep && ch.name === name && isMaster(ch)) {
        try {
          ch.remove();
        } catch (e) {
        }
      }
    }
  }
  async function buildComponents(schema) {
    const page = getTaggedPage("DSG \xB7 Components");
    const names = [];
    for (const comp of schema.components || []) {
      const built = [];
      for (const variant of comp.variants || []) {
        const c = figma.createComponent();
        c.name = propsToName(variant.props, comp.name);
        await buildSpecInto(c, variant.node);
        try {
          page.appendChild(c);
        } catch (e) {
        }
        built.push({ props: variant.props || {}, component: c });
      }
      if (!built.length) continue;
      let masterNode;
      if (built.length > 1 && typeof figma.combineAsVariants === "function") {
        masterNode = figma.combineAsVariants(built.map((b) => b.component), page);
        masterNode.name = comp.name;
        styleVariantSet(masterNode);
      } else {
        masterNode = built[0].component;
        masterNode.name = comp.name;
        try {
          page.appendChild(masterNode);
        } catch (e) {
        }
      }
      removeOldMasters(page, comp.name, masterNode);
      MASTERS.set(comp.name, { node: masterNode, variants: built });
      names.push(comp.name);
    }
    layoutMastersOnPage((page.children || []).filter(isMaster));
    return { built: names.length, names };
  }

  // src/passes/pages.ts
  async function buildPages(schema) {
    resetInstanceLog();
    PAGES.clear();
    let built = 0;
    for (const pg of schema.pages || []) {
      const page = createTaggedPage("DSG \xB7 " + pg.name);
      const root = await renderSpecNode(pg.node);
      if (root) {
        try {
          page.appendChild(root);
        } catch (e) {
        }
        PAGES.set(pg.name, { node: root });
      }
      built++;
    }
    return {
      built,
      instancesResolved: instanceLog.resolved,
      unresolved: [...instanceLog.unresolved]
    };
  }

  // src/passes/tokens.ts
  function numberScopes(name) {
    if (name.indexOf("stroke/") === 0) return ["STROKE_FLOAT"];
    if (name.indexOf("radius/") === 0) return ["CORNER_RADIUS"];
    if (name.indexOf("space/") === 0) return ["GAP", "WIDTH_HEIGHT"];
    return ["GAP", "WIDTH_HEIGHT", "CORNER_RADIUS"];
  }
  function weightToStyle2(w) {
    if (w >= 700) return "Bold";
    if (w >= 600) return "Semi Bold";
    if (w >= 500) return "Medium";
    return "Regular";
  }
  async function localCollections() {
    const v = typeof figma !== "undefined" && figma.variables;
    if (!v) return [];
    try {
      if (typeof v.getLocalVariableCollectionsAsync === "function") return await v.getLocalVariableCollectionsAsync();
      if (typeof v.getLocalVariableCollections === "function") return v.getLocalVariableCollections();
    } catch (e) {
    }
    return [];
  }
  async function localVariables() {
    const v = typeof figma !== "undefined" && figma.variables;
    if (!v) return [];
    try {
      if (typeof v.getLocalVariablesAsync === "function") return await v.getLocalVariablesAsync();
      if (typeof v.getLocalVariables === "function") return v.getLocalVariables();
    } catch (e) {
    }
    return [];
  }
  async function localTextStyles() {
    try {
      if (typeof figma.getLocalTextStylesAsync === "function") return await figma.getLocalTextStylesAsync();
      if (typeof figma.getLocalTextStyles === "function") return figma.getLocalTextStyles();
    } catch (e) {
    }
    return [];
  }
  async function localEffectStyles() {
    try {
      if (typeof figma.getLocalEffectStylesAsync === "function") return await figma.getLocalEffectStylesAsync();
      if (typeof figma.getLocalEffectStyles === "function") return figma.getLocalEffectStyles();
    } catch (e) {
    }
    return [];
  }
  function setupModes(coll, names) {
    const ids = [];
    try {
      if (coll.modes && coll.modes[0]) {
        try {
          coll.renameMode(coll.modes[0].modeId, names[0]);
        } catch (e) {
        }
      }
      for (const name of names) {
        let m = (coll.modes || []).find((x) => x.name === name);
        if (!m) {
          const id = coll.addMode(name);
          m = (coll.modes || []).find((x) => x.modeId === id) || { modeId: id };
        }
        ids.push(m.modeId);
      }
    } catch (e) {
    }
    return ids;
  }
  async function loadFonts(schema) {
    var _a, _b, _c, _d;
    const fams = [((_b = (_a = schema.meta) == null ? void 0 : _a.fonts) == null ? void 0 : _b.sans) || "Inter", ((_d = (_c = schema.meta) == null ? void 0 : _c.fonts) == null ? void 0 : _d.mono) || "Roboto Mono"];
    const styles = ["Regular", "Medium", "Semi Bold", "Bold"];
    for (const family of fams)
      for (const style of styles) {
        try {
          await figma.loadFontAsync({ family, style });
        } catch (e) {
        }
      }
  }
  function toEffect(e) {
    return {
      type: e.type || "DROP_SHADOW",
      color: hexToRgba(e.color || "#00000020"),
      offset: { x: e.x || 0, y: e.y || 0 },
      radius: e.blur || 0,
      spread: e.spread || 0,
      visible: true,
      blendMode: "NORMAL"
    };
  }
  async function buildTokens(schema) {
    var _a, _b, _c, _d;
    REG.reset();
    TYPO.clear();
    CFG.sans = ((_b = (_a = schema.meta) == null ? void 0 : _a.fonts) == null ? void 0 : _b.sans) || "Inter";
    CFG.mono = ((_d = (_c = schema.meta) == null ? void 0 : _c.fonts) == null ? void 0 : _d.mono) || "Roboto Mono";
    await loadFonts(schema);
    const hasVars2 = typeof figma !== "undefined" && !!figma.variables;
    const tokens = schema.tokens || {};
    const prims = tokens.primitives || {};
    const primVar = /* @__PURE__ */ new Map();
    const exColls = hasVars2 ? await localCollections() : [];
    const exVars = hasVars2 ? await localVariables() : [];
    const exText = await localTextStyles();
    const exEffect = await localEffectStyles();
    const reuseColl = (name) => exColls.find((c) => c && c.name === name);
    const reuseVar = (name, coll) => exVars.find((v) => v && v.name === name && v.variableCollectionId === coll.id);
    const reuseText = (name) => exText.find((s) => s && s.name === name);
    const reuseEffect = (name) => exEffect.find((s) => s && s.name === name);
    let primColl = null;
    let baseMode = null;
    if (hasVars2) {
      primColl = reuseColl("1. Primitives") || figma.variables.createVariableCollection("1. Primitives");
      baseMode = setupModes(primColl, ["Base"])[0] || primColl.defaultModeId;
    }
    for (const [name, hex] of Object.entries(prims.color || {})) {
      if (primColl) {
        const v = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "COLOR");
        try {
          v.scopes = ["ALL_FILLS", "STROKE_COLOR"];
        } catch (e) {
        }
        try {
          v.setValueForMode(baseMode, hexToRgb(String(hex)));
        } catch (e) {
        }
        primVar.set(name, v);
        REG.colors.set(name, { hex: String(hex), variable: v });
      } else REG.colors.set(name, { hex: String(hex), variable: null });
    }
    for (const [name, val] of Object.entries(prims.number || {})) {
      if (primColl) {
        const v = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "FLOAT");
        try {
          v.scopes = numberScopes(name);
        } catch (e) {
        }
        try {
          v.setValueForMode(baseMode, Number(val));
        } catch (e) {
        }
        primVar.set(name, v);
        REG.numbers.set(name, { value: Number(val), variable: v });
      } else REG.numbers.set(name, { value: Number(val), variable: null });
    }
    const themeModes = schema.meta.themeModes;
    let themeColl = null;
    let themeModeIds = [];
    if (hasVars2) {
      themeColl = reuseColl("2. Theme") || figma.variables.createVariableCollection("2. Theme");
      themeModeIds = setupModes(themeColl, themeModes);
    }
    for (const [name, byMode] of Object.entries(tokens.semantic || {})) {
      const firstRef = byMode[themeModes[0]];
      const fallbackHex = (prims.color || {})[firstRef] || "#000000";
      if (themeColl) {
        const v = reuseVar(name, themeColl) || figma.variables.createVariable(name, themeColl, "COLOR");
        try {
          v.scopes = ["ALL_FILLS", "STROKE_COLOR"];
        } catch (e) {
        }
        themeModes.forEach((mode, i) => {
          const ref = byMode[mode];
          const tgt = primVar.get(ref);
          try {
            if (tgt) v.setValueForMode(themeModeIds[i], figma.variables.createVariableAlias(tgt));
            else v.setValueForMode(themeModeIds[i], hexToRgb((prims.color || {})[ref] || "#000000"));
          } catch (e) {
          }
        });
        REG.colors.set(name, { hex: String(fallbackHex), variable: v });
      } else REG.colors.set(name, { hex: String(fallbackHex), variable: null });
    }
    const densityModes = schema.meta.densityModes;
    let dimColl = null;
    let dimModeIds = [];
    if (hasVars2) {
      dimColl = reuseColl("3. Dimensions") || figma.variables.createVariableCollection("3. Dimensions");
      dimModeIds = setupModes(dimColl, densityModes);
    }
    for (const [name, byMode] of Object.entries(tokens.dimensions || {})) {
      const firstVal = Number(byMode[densityModes[0]]) || 0;
      if (dimColl) {
        const v = reuseVar(name, dimColl) || figma.variables.createVariable(name, dimColl, "FLOAT");
        try {
          v.scopes = numberScopes(name);
        } catch (e) {
        }
        densityModes.forEach((mode, i) => {
          try {
            v.setValueForMode(dimModeIds[i], Number(byMode[mode]) || 0);
          } catch (e) {
          }
        });
        REG.numbers.set(name, { value: firstVal, variable: v });
      } else REG.numbers.set(name, { value: firstVal, variable: null });
    }
    for (const [name, spec] of Object.entries(tokens.typography || {})) {
      TYPO.set(name, {
        family: spec.family || "sans",
        weight: spec.weight || 400,
        size: spec.size || 14,
        line: spec.line || 20
      });
      if (typeof figma.createTextStyle === "function") {
        try {
          const st = reuseText(name) || figma.createTextStyle();
          st.name = name;
          const fam = CFG[spec.family] || CFG.sans;
          const style = weightToStyle2(spec.weight || 400);
          try {
            await figma.loadFontAsync({ family: fam, style });
          } catch (e) {
          }
          try {
            st.fontName = { family: fam, style };
          } catch (e) {
          }
          try {
            st.fontSize = spec.size || 14;
          } catch (e) {
          }
          try {
            if (spec.line) st.lineHeight = { value: spec.line, unit: "PIXELS" };
          } catch (e) {
          }
          REG.textStyles.set(name, st.id);
        } catch (e) {
        }
      }
    }
    for (const [name, effs] of Object.entries(tokens.effects || {})) {
      if (typeof figma.createEffectStyle === "function") {
        try {
          const es = reuseEffect(name) || figma.createEffectStyle();
          es.name = name;
          es.effects = (effs || []).map(toEffect);
          REG.effectStyles.set(name, es.id);
        } catch (e) {
        }
      }
    }
    return {
      colors: REG.colors.size,
      numbers: REG.numbers.size,
      textStyles: REG.textStyles.size,
      effectStyles: REG.effectStyles.size
    };
  }

  // src/schema.ts
  function validate(s) {
    const errors = [];
    if (!s || typeof s !== "object") {
      errors.push("schema is not an object");
      return { ok: false, errors };
    }
    if (!s.meta || !s.meta.name) errors.push("meta.name missing");
    if (!s.meta || !Array.isArray(s.meta.themeModes) || !s.meta.themeModes.length)
      errors.push("meta.themeModes must be a non-empty array");
    if (!s.meta || !Array.isArray(s.meta.densityModes) || !s.meta.densityModes.length)
      errors.push("meta.densityModes must be a non-empty array");
    if (!s.tokens || typeof s.tokens !== "object") errors.push("tokens missing");
    if (!Array.isArray(s.components)) errors.push("components must be an array");
    if (!Array.isArray(s.pages)) errors.push("pages must be an array");
    for (const c of s.components || []) {
      if (!c.name) errors.push("a component is missing a name");
      if (!Array.isArray(c.variants) || !c.variants.length)
        errors.push("component " + (c.name || "?") + " has no variants");
      for (const v of c.variants || [])
        if (!v.node) errors.push("a variant of " + (c.name || "?") + " is missing node");
    }
    for (const p of s.pages || []) if (!p.node) errors.push("page " + (p.name || "?") + " is missing node");
    return { ok: errors.length === 0, errors };
  }
  function collectTokenRefs(s) {
    const colors = /* @__PURE__ */ new Set();
    const numbers = /* @__PURE__ */ new Set();
    const textStyles = /* @__PURE__ */ new Set();
    const effects = /* @__PURE__ */ new Set();
    const walk = (n) => {
      if (!n || typeof n !== "object") return;
      if (n.fill && n.fill[0]) colors.add(n.fill[0]);
      if (n.stroke && n.stroke[0]) colors.add(n.stroke[0]);
      if (n.stroke && n.stroke[1]) numbers.add(n.stroke[1]);
      if (n.color) colors.add(n.color);
      if (n.pad) {
        if (n.pad[0]) numbers.add(n.pad[0]);
        if (n.pad[1]) numbers.add(n.pad[1]);
      }
      if (n.gap && n.gap[0]) numbers.add(n.gap[0]);
      if (n.radius && n.radius[0]) numbers.add(n.radius[0]);
      if (n.kind === "text" && n.style) textStyles.add(n.style);
      if (n.effect) effects.add(n.effect);
      for (const ch of n.children || []) walk(ch);
    };
    for (const c of s.components || []) for (const v of c.variants || []) walk(v.node);
    for (const p of s.pages || []) walk(p.node);
    return {
      colors: [...colors],
      numbers: [...numbers],
      textStyles: [...textStyles],
      effects: [...effects]
    };
  }
  function isPlainObject(x) {
    return !!x && typeof x === "object" && !Array.isArray(x);
  }
  function deepMerge(base, overlay) {
    if (overlay === void 0) return base;
    if (!isPlainObject(base) || !isPlainObject(overlay)) return overlay;
    const out = __spreadValues({}, base);
    for (const k of Object.keys(overlay))
      out[k] = isPlainObject(base[k]) && isPlainObject(overlay[k]) ? deepMerge(base[k], overlay[k]) : overlay[k];
    return out;
  }
  function mergeByName(base, overlay) {
    const out = [...base || []];
    for (const item of overlay || []) {
      const i = out.findIndex((x) => x && x.name === item.name);
      if (i >= 0) out[i] = item;
      else out.push(item);
    }
    return out;
  }
  function mergeDoc(base, overlay) {
    if (!overlay || typeof overlay !== "object") return base;
    return {
      meta: deepMerge(base.meta, overlay.meta),
      tokens: deepMerge(base.tokens, overlay.tokens),
      components: mergeByName(base.components || [], overlay.components || []),
      pages: mergeByName(base.pages || [], overlay.pages || [])
    };
  }
  function checkDoc(doc) {
    const { errors } = validate(doc);
    const warnings = [];
    const tokens = doc && doc.tokens || {};
    const prims = tokens.primitives || {};
    const colorNames = /* @__PURE__ */ new Set([...Object.keys(prims.color || {}), ...Object.keys(tokens.semantic || {})]);
    const numberNames = /* @__PURE__ */ new Set([...Object.keys(prims.number || {}), ...Object.keys(tokens.dimensions || {})]);
    const textNames = new Set(Object.keys(tokens.typography || {}));
    const effectNames = new Set(Object.keys(tokens.effects || {}));
    const refs = collectTokenRefs(doc || {});
    for (const r of refs.colors) if (!colorNames.has(r)) warnings.push(`unknown color token "${r}" \u2014 not defined in foundations (would fall back to a raw value)`);
    for (const r of refs.numbers) if (!numberNames.has(r)) warnings.push(`unknown number token "${r}" \u2014 not defined in foundations`);
    for (const r of refs.textStyles) if (!textNames.has(r)) warnings.push(`unknown text style "${r}" \u2014 not defined in foundations`);
    for (const r of refs.effects) if (!effectNames.has(r)) warnings.push(`unknown effect style "${r}" \u2014 not defined in foundations`);
    const hasScopePrefix = (n) => /^(stroke|radius|space)\//.test(n);
    for (const n of Object.keys(prims.number || {})) if (!hasScopePrefix(n)) warnings.push(`number token "${n}" has no scope prefix (use stroke/ , radius/ , or space/) \u2014 its Figma scope would be imprecise`);
    for (const n of Object.keys(tokens.dimensions || {})) if (!hasScopePrefix(n)) warnings.push(`dimension "${n}" has no scope prefix (use space/) \u2014 its Figma scope would be imprecise`);
    const themeModes = doc && doc.meta && doc.meta.themeModes || [];
    for (const [n, byMode] of Object.entries(tokens.semantic || {})) for (const m of themeModes) if (!byMode || byMode[m] === void 0) warnings.push(`semantic color "${n}" is missing a value for theme mode "${m}"`);
    const densityModes = doc && doc.meta && doc.meta.densityModes || [];
    for (const [n, byMode] of Object.entries(tokens.dimensions || {})) for (const m of densityModes) if (!byMode || byMode[m] === void 0) warnings.push(`dimension "${n}" is missing a value for density mode "${m}"`);
    const allTokenNames = [
      ...Object.keys(prims.color || {}),
      ...Object.keys(prims.number || {}),
      ...Object.keys(tokens.semantic || {}),
      ...Object.keys(tokens.dimensions || {}),
      ...Object.keys(tokens.typography || {}),
      ...Object.keys(tokens.effects || {})
    ];
    for (const n of allTokenNames) if (n.indexOf("/") < 0) warnings.push(`token "${n}" has no "/" group \u2014 it won't nest in a Figma folder`);
    const compNames = new Set((doc && doc.components || []).map((c) => c && c.name));
    const walkInstances = (n, page) => {
      if (!n || typeof n !== "object") return;
      if (n.kind === "instance" && n.component && !compNames.has(n.component))
        warnings.push(`page "${page}": instance references unknown component "${n.component}"`);
      for (const ch of n.children || []) walkInstances(ch, page);
    };
    for (const p of doc && doc.pages || []) walkInstances(p.node, p.name || "?");
    return {
      ok: errors.length === 0 && warnings.length === 0,
      blocking: errors.length > 0,
      errors,
      warnings,
      summary: {
        colors: colorNames.size,
        numbers: numberNames.size,
        textStyles: textNames.size,
        effects: effectNames.size,
        components: (doc && doc.components || []).length,
        pages: (doc && doc.pages || []).length
      }
    };
  }

  // src/pipeline.ts
  async function ensurePagesLoaded() {
    if (typeof figma !== "undefined" && typeof figma.loadAllPagesAsync === "function") {
      try {
        await figma.loadAllPagesAsync();
      } catch (e) {
      }
    }
  }
  async function runAll(schema) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(schema);
    const components = await buildComponents(schema);
    const pages = await buildPages(schema);
    return { tokens, components, pages };
  }
  async function runFoundations(schema) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(schema);
    return { tokens };
  }
  async function runComponents(schema) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(schema);
    const components = await buildComponents(schema);
    return { tokens, components };
  }
  async function runPages(schema) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(schema);
    const components = await buildComponents(schema);
    const pages = await buildPages(schema);
    return { tokens, components, pages };
  }
  async function runCustomFoundations(base, overlay) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(mergeDoc(base, { tokens: overlay && overlay.tokens }));
    return { tokens };
  }
  async function runCustomComponents(base, overlay) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(mergeDoc(base, { tokens: overlay && overlay.tokens }));
    const components = await buildComponents({ components: overlay && overlay.components || [] });
    return { tokens, components };
  }
  async function runCustomPages(base, overlay) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(mergeDoc(base, { tokens: overlay && overlay.tokens }));
    const pages = await buildPages({ pages: overlay && overlay.pages || [] });
    return { tokens, pages };
  }

  // design/meta.ts
  var meta_default = {
    name: "E-Systems",
    fonts: { sans: "Fustat", mono: "DM Mono" },
    themeModes: ["Light", "Dark"],
    densityModes: ["Standard", "Compact"]
  };

  // design/foundations/primitives.ts
  var primitives_default = {
    color: {
      "base/white": "#FFFFFF",
      "gray/50": "#F9FAFB",
      "gray/100": "#F3F4F6",
      "gray/200": "#E5E7EB",
      "gray/300": "#D1D5DB",
      "gray/400": "#9CA3AF",
      "gray/500": "#6B7280",
      "gray/600": "#4B5563",
      "gray/700": "#374151",
      "gray/800": "#1F2937",
      "gray/900": "#111827",
      "gray/950": "#030712",
      "blue/100": "#DBEAFE",
      "blue/300": "#93C5FD",
      "blue/500": "#3B82F6",
      "blue/700": "#1D4ED8",
      "blue/950": "#172554",
      "green/100": "#DCFCE7",
      "green/400": "#4ADE80",
      "green/500": "#22C55E",
      "green/700": "#15803D",
      "green/950": "#052E16",
      "amber/100": "#FEF3C7",
      "amber/400": "#FBBF24",
      "amber/500": "#F59E0B",
      "amber/700": "#B45309",
      "amber/950": "#451A03",
      "red/100": "#FEE2E2",
      "red/400": "#F87171",
      "red/500": "#EF4444",
      "red/700": "#B91C1C",
      "red/950": "#450A0A",
      "sky/100": "#E0F2FE",
      "sky/400": "#38BDF8",
      "sky/500": "#0EA5E9",
      "sky/700": "#0369A1",
      "sky/950": "#082F49",
      "violet/300": "#C4B5FD",
      "violet/500": "#8B5CF6"
    },
    number: {
      "stroke/thin": 1,
      "stroke/regular": 2,
      "radius/md": 6,
      "radius/lg": 8,
      "radius/full": 9999
    }
  };

  // design/foundations/semantic.ts
  var semantic_default = {
    "color/text-head": { Light: "gray/800", Dark: "gray/100" },
    "color/text-body": { Light: "gray/600", Dark: "gray/400" },
    "color/text-mute": { Light: "gray/400", Dark: "gray/500" },
    "color/surface-soft": { Light: "gray/50", Dark: "gray/950" },
    "color/surface-strong": { Light: "gray/200", Dark: "gray/800" },
    "color/border-soft": { Light: "gray/200", Dark: "gray/800" },
    "color/border-strong": { Light: "gray/300", Dark: "gray/700" },
    "color/pure-white": { Light: "base/white", Dark: "gray/900" },
    "color/brand": { Light: "blue/500", Dark: "blue/300" },
    "color/brand-strong": { Light: "blue/700", Dark: "blue/500" },
    "color/brand-surface-soft": { Light: "blue/100", Dark: "blue/950" },
    "color/success": { Light: "green/500", Dark: "green/400" },
    "color/success-strong": { Light: "green/700", Dark: "green/500" },
    "color/success-surface-soft": { Light: "green/100", Dark: "green/950" },
    "color/warning": { Light: "amber/500", Dark: "amber/400" },
    "color/warning-strong": { Light: "amber/700", Dark: "amber/500" },
    "color/warning-surface-soft": { Light: "amber/100", Dark: "amber/950" },
    "color/error": { Light: "red/500", Dark: "red/400" },
    "color/error-strong": { Light: "red/700", Dark: "red/500" },
    "color/error-surface-soft": { Light: "red/100", Dark: "red/950" },
    "color/info": { Light: "sky/500", Dark: "sky/400" },
    "color/info-strong": { Light: "sky/700", Dark: "sky/500" },
    "color/info-surface-soft": { Light: "sky/100", Dark: "sky/950" },
    "color/component-set-border": { Light: "violet/500", Dark: "violet/300" }
  };

  // design/foundations/dimensions.ts
  var dimensions_default = {
    "space/3xs": { Standard: 2, Compact: 2 },
    "space/xxs": { Standard: 4, Compact: 2 },
    "space/xs": { Standard: 6, Compact: 4 },
    "space/sm": { Standard: 8, Compact: 6 },
    "space/md": { Standard: 10, Compact: 8 },
    "space/lg": { Standard: 12, Compact: 8 },
    "space/xl": { Standard: 14, Compact: 10 },
    "space/xxl": { Standard: 16, Compact: 12 }
  };

  // design/foundations/typography.ts
  var typography_default = {
    "title/md": { family: "sans", weight: 700, size: 18, line: 24 },
    "body/md": { family: "sans", weight: 400, size: 14, line: 20 },
    "body/md-bold": { family: "sans", weight: 700, size: 14, line: 20 },
    "body/sm": { family: "sans", weight: 400, size: 12, line: 16 },
    "label/sm-bold": { family: "sans", weight: 700, size: 11, line: 16 }
  };

  // design/foundations/effects.ts
  var effects_default = {
    "shadow/sm": [{ type: "DROP_SHADOW", x: 0, y: 1, blur: 2, color: "#0000000d" }],
    "shadow/md": [{ type: "DROP_SHADOW", x: 0, y: 4, blur: 6, color: "#0000001a" }]
  };

  // design/foundations/index.ts
  var foundations_default = { primitives: primitives_default, semantic: semantic_default, dimensions: dimensions_default, typography: typography_default, effects: effects_default };

  // design/components/button.ts
  var button_default = {
    name: "Button",
    section: "Actions",
    props: { type: ["Filled", "Outlined", "Tonal"] },
    variants: [
      {
        props: { type: "Filled" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/sm", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/brand", "#3B82F6"],
          effect: "shadow/sm",
          children: [{ kind: "text", value: "Button", style: "body/md-bold", color: "color/pure-white" }]
        }
      },
      {
        props: { type: "Outlined" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/sm", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/pure-white", "#FFFFFF"],
          stroke: ["color/brand", "stroke/thin", "#3B82F6", 1],
          children: [{ kind: "text", value: "Button", style: "body/md-bold", color: "color/brand" }]
        }
      },
      {
        props: { type: "Tonal" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/sm", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/brand-surface-soft", "#DBEAFE"],
          children: [{ kind: "text", value: "Button", style: "body/md-bold", color: "color/brand-strong" }]
        }
      }
    ]
  };

  // design/components/icon-button.ts
  var icon_button_default = {
    name: "IconButton",
    section: "Actions",
    props: {},
    variants: [
      {
        props: {},
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/sm", "space/sm"],
          radius: ["radius/md", 6],
          fill: ["color/brand-surface-soft", "#DBEAFE"],
          children: [{ kind: "icon", size: 16, color: "color/brand-strong" }]
        }
      }
    ]
  };

  // design/components/input.ts
  var input_default = {
    name: "Input",
    section: "Forms",
    props: { type: ["Default", "Error"] },
    variants: [
      {
        props: { type: "Default" },
        node: {
          kind: "frame",
          dir: "col",
          width: "hug",
          align: ["MIN", "MIN"],
          gap: ["space/xs", 6],
          children: [
            { kind: "text", value: "Label", style: "body/sm", color: "color/text-mute" },
            {
              kind: "frame",
              dir: "row",
              width: 240,
              align: ["MIN", "CENTER"],
              pad: ["space/sm", "space/md"],
              radius: ["radius/md", 6],
              fill: ["color/pure-white", "#FFFFFF"],
              stroke: ["color/border-strong", "stroke/thin", "#D1D5DB", 1],
              children: [{ kind: "text", value: "Placeholder", style: "body/md", color: "color/text-mute" }]
            }
          ]
        }
      },
      {
        props: { type: "Error" },
        node: {
          kind: "frame",
          dir: "col",
          width: "hug",
          align: ["MIN", "MIN"],
          gap: ["space/xs", 6],
          children: [
            { kind: "text", value: "Label", style: "body/sm", color: "color/text-mute" },
            {
              kind: "frame",
              dir: "row",
              width: 240,
              align: ["MIN", "CENTER"],
              pad: ["space/sm", "space/md"],
              radius: ["radius/md", 6],
              fill: ["color/pure-white", "#FFFFFF"],
              stroke: ["color/error", "stroke/thin", "#EF4444", 1],
              children: [{ kind: "text", value: "Placeholder", style: "body/md", color: "color/text-body" }]
            },
            { kind: "text", value: "This field is required", style: "body/sm", color: "color/error-strong" }
          ]
        }
      }
    ]
  };

  // design/components/checkbox.ts
  var checkbox_default = {
    name: "Checkbox",
    section: "Forms",
    props: { type: ["Off", "On"] },
    variants: [
      {
        props: { type: "Off" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "CENTER"],
          gap: ["space/sm", 8],
          children: [
            { kind: "box", w: 18, h: 18, radius: ["radius/md", 6], fill: ["color/pure-white", "#FFFFFF"], stroke: ["color/border-strong", "stroke/thin", "#D1D5DB", 1] },
            { kind: "text", value: "Checkbox", style: "body/md", color: "color/text-body" }
          ]
        }
      },
      {
        props: { type: "On" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "CENTER"],
          gap: ["space/sm", 8],
          children: [
            { kind: "box", w: 18, h: 18, radius: ["radius/md", 6], fill: ["color/brand", "#3B82F6"], stroke: ["color/brand", "stroke/thin", "#3B82F6", 1] },
            { kind: "text", value: "Checkbox", style: "body/md", color: "color/text-head" }
          ]
        }
      }
    ]
  };

  // design/components/switch.ts
  var switch_default = {
    name: "Switch",
    section: "Forms",
    props: { type: ["Off", "On"] },
    variants: [
      {
        props: { type: "Off" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "CENTER"],
          gap: ["space/sm", 8],
          children: [
            {
              kind: "frame",
              dir: "row",
              width: 36,
              align: ["MIN", "CENTER"],
              pad: ["space/3xs", "space/3xs"],
              radius: ["radius/full", 9999],
              fill: ["color/surface-strong", "#E5E7EB"],
              children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: ["color/pure-white", "#FFFFFF"] }]
            },
            { kind: "text", value: "Off", style: "body/md", color: "color/text-body" }
          ]
        }
      },
      {
        props: { type: "On" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "CENTER"],
          gap: ["space/sm", 8],
          children: [
            {
              kind: "frame",
              dir: "row",
              width: 36,
              align: ["MAX", "CENTER"],
              pad: ["space/3xs", "space/3xs"],
              radius: ["radius/full", 9999],
              fill: ["color/brand", "#3B82F6"],
              children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: ["color/pure-white", "#FFFFFF"] }]
            },
            { kind: "text", value: "On", style: "body/md", color: "color/text-head" }
          ]
        }
      }
    ]
  };

  // design/components/chip.ts
  var chip_default = {
    name: "Chip",
    section: "Data display",
    props: { type: ["Brand", "Success", "Warning"] },
    variants: [
      {
        props: { type: "Brand" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/3xs", "space/sm"],
          radius: ["radius/full", 9999],
          fill: ["color/brand-surface-soft", "#DBEAFE"],
          stroke: ["color/brand", "stroke/thin", "#3B82F6", 1],
          children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "color/brand-strong" }]
        }
      },
      {
        props: { type: "Success" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/3xs", "space/sm"],
          radius: ["radius/full", 9999],
          fill: ["color/success-surface-soft", "#DCFCE7"],
          stroke: ["color/success", "stroke/thin", "#22C55E", 1],
          children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "color/success-strong" }]
        }
      },
      {
        props: { type: "Warning" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/3xs", "space/sm"],
          radius: ["radius/full", 9999],
          fill: ["color/warning-surface-soft", "#FEF3C7"],
          stroke: ["color/warning", "stroke/thin", "#F59E0B", 1],
          children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "color/warning-strong" }]
        }
      }
    ]
  };

  // design/components/avatar.ts
  var avatar_default = {
    name: "Avatar",
    section: "Data display",
    props: {},
    variants: [
      {
        props: {},
        node: {
          kind: "frame",
          dir: "row",
          width: 40,
          align: ["CENTER", "CENTER"],
          pad: ["space/md", "space/sm"],
          radius: ["radius/full", 9999],
          fill: ["color/brand-surface-soft", "#DBEAFE"],
          children: [{ kind: "text", value: "AB", style: "body/md-bold", color: "color/brand-strong" }]
        }
      }
    ]
  };

  // design/components/alert.ts
  var alert_default = {
    name: "Alert",
    section: "Feedback",
    props: { type: ["Info", "Success", "Error"] },
    variants: [
      {
        props: { type: "Info" },
        node: {
          kind: "frame",
          dir: "row",
          width: 320,
          align: ["MIN", "MIN"],
          pad: ["space/lg", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/info-surface-soft", "#E0F2FE"],
          stroke: ["color/info", "stroke/thin", "#0EA5E9", 1],
          children: [
            { kind: "icon", size: 16, color: "color/info-strong" },
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/3xs", 2],
              children: [
                { kind: "text", value: "Heads up", style: "body/md-bold", color: "color/info-strong" },
                { kind: "text", value: "A longer description that should wrap neatly within the alert width.", style: "body/sm", color: "color/text-body", width: "fill" }
              ]
            }
          ]
        }
      },
      {
        props: { type: "Success" },
        node: {
          kind: "frame",
          dir: "row",
          width: 320,
          align: ["MIN", "MIN"],
          pad: ["space/lg", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/success-surface-soft", "#DCFCE7"],
          stroke: ["color/success", "stroke/thin", "#22C55E", 1],
          children: [
            { kind: "icon", size: 16, color: "color/success-strong" },
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/3xs", 2],
              children: [
                { kind: "text", value: "All done", style: "body/md-bold", color: "color/success-strong" },
                { kind: "text", value: "Your changes were saved and are now live for everyone.", style: "body/sm", color: "color/text-body", width: "fill" }
              ]
            }
          ]
        }
      },
      {
        props: { type: "Error" },
        node: {
          kind: "frame",
          dir: "row",
          width: 320,
          align: ["MIN", "MIN"],
          pad: ["space/lg", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/error-surface-soft", "#FEE2E2"],
          stroke: ["color/error", "stroke/thin", "#EF4444", 1],
          children: [
            { kind: "icon", size: 16, color: "color/error-strong" },
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/3xs", 2],
              children: [
                { kind: "text", value: "Something went wrong", style: "body/md-bold", color: "color/error-strong" },
                { kind: "text", value: "We could not complete the request. Please try again in a moment.", style: "body/sm", color: "color/text-body", width: "fill" }
              ]
            }
          ]
        }
      }
    ]
  };

  // design/components/card.ts
  var card_default = {
    name: "Card",
    section: "Containers",
    props: {},
    variants: [
      {
        props: {},
        node: {
          kind: "frame",
          dir: "col",
          width: 280,
          align: ["MIN", "MIN"],
          pad: ["space/xxl", "space/xxl"],
          gap: ["space/sm", 8],
          radius: ["radius/lg", 8],
          fill: ["color/pure-white", "#FFFFFF"],
          stroke: ["color/border-soft", "stroke/thin", "#E5E7EB", 1],
          effect: "shadow/md",
          children: [
            { kind: "text", value: "Card title", style: "title/md", color: "color/text-head" },
            { kind: "text", value: "Supporting text that describes the card in a sentence or two.", style: "body/md", color: "color/text-body", width: "fill" },
            { kind: "divider", fill: ["color/border-soft", "#E5E7EB"], width: "fill" },
            { kind: "text", value: "Footer meta", style: "body/sm", color: "color/text-mute" }
          ]
        }
      }
    ]
  };

  // design/components/toast.ts
  var toast_default = {
    name: "Toast",
    section: "Feedback",
    props: { type: ["Info", "Success", "Error"] },
    variants: [
      {
        props: { type: "Info" },
        node: {
          kind: "frame",
          dir: "row",
          width: 320,
          align: ["MIN", "CENTER"],
          pad: ["space/md", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/info-surface-soft", "#E0F2FE"],
          stroke: ["color/info", "stroke/thin", "#0EA5E9", 1],
          effect: "shadow/md",
          children: [
            { kind: "icon", size: 16, color: "color/info-strong" },
            { kind: "text", value: "Informational message goes here.", style: "body/sm", color: "color/info-strong", width: "fill" }
          ]
        }
      },
      {
        props: { type: "Success" },
        node: {
          kind: "frame",
          dir: "row",
          width: 320,
          align: ["MIN", "CENTER"],
          pad: ["space/md", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/success-surface-soft", "#DCFCE7"],
          stroke: ["color/success", "stroke/thin", "#22C55E", 1],
          effect: "shadow/md",
          children: [
            { kind: "icon", size: 16, color: "color/success-strong" },
            { kind: "text", value: "Action completed successfully.", style: "body/sm", color: "color/success-strong", width: "fill" }
          ]
        }
      },
      {
        props: { type: "Error" },
        node: {
          kind: "frame",
          dir: "row",
          width: 320,
          align: ["MIN", "CENTER"],
          pad: ["space/md", "space/lg"],
          gap: ["space/sm", 8],
          radius: ["radius/md", 6],
          fill: ["color/error-surface-soft", "#FEE2E2"],
          stroke: ["color/error", "stroke/thin", "#EF4444", 1],
          effect: "shadow/md",
          children: [
            { kind: "icon", size: 16, color: "color/error-strong" },
            { kind: "text", value: "Something went wrong.", style: "body/sm", color: "color/error-strong", width: "fill" }
          ]
        }
      }
    ]
  };

  // design/components/index.ts
  var components_default = [button_default, icon_button_default, input_default, checkbox_default, switch_default, chip_default, avatar_default, alert_default, card_default, toast_default];

  // design/pages/sample.ts
  var sample_default = {
    name: "Sample",
    node: {
      kind: "frame",
      dir: "col",
      width: 400,
      align: ["MIN", "MIN"],
      pad: ["space/xxl", "space/xxl"],
      gap: ["space/lg", 12],
      fill: ["color/surface-soft", "#F9FAFB"],
      children: [
        {
          kind: "frame",
          dir: "row",
          width: "fill",
          align: ["SPACE_BETWEEN", "CENTER"],
          children: [
            { kind: "text", value: "Settings", style: "title/md", color: "color/text-head" },
            { kind: "instance", component: "IconButton" }
          ]
        },
        {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "CENTER"],
          gap: ["space/sm", 8],
          children: [
            { kind: "instance", component: "Avatar", overrides: { text: "AB" } },
            {
              kind: "frame",
              dir: "col",
              width: "hug",
              align: ["MIN", "MIN"],
              gap: ["space/3xs", 2],
              children: [
                { kind: "text", value: "Ada Byron", style: "body/md-bold", color: "color/text-head" },
                { kind: "text", value: "Product Designer", style: "body/sm", color: "color/text-mute" }
              ]
            }
          ]
        },
        {
          kind: "frame",
          dir: "row",
          width: "hug",
          gap: ["space/xs", 6],
          children: [
            { kind: "instance", component: "Chip", props: { type: "Brand" }, overrides: { text: "Pro" } },
            { kind: "instance", component: "Chip", props: { type: "Success" }, overrides: { text: "Verified" } }
          ]
        },
        { kind: "instance", component: "Card", overrides: { text: "Account details" } },
        { kind: "instance", component: "Input", props: { type: "Default" }, overrides: { text: "Display name" } },
        { kind: "instance", component: "Input", props: { type: "Error" }, overrides: { text: "Email" } },
        { kind: "instance", component: "Checkbox", props: { type: "On" }, overrides: { text: "Email me product updates" } },
        { kind: "instance", component: "Switch", props: { type: "On" }, overrides: { text: "Two-factor authentication" } },
        { kind: "instance", component: "Alert", props: { type: "Info" }, overrides: { text: "Your storage is almost full." } },
        {
          kind: "frame",
          dir: "row",
          width: "hug",
          gap: ["space/sm", 8],
          children: [
            { kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "Save changes" } },
            { kind: "instance", component: "Button", props: { type: "Outlined" }, overrides: { text: "Cancel" } }
          ]
        },
        { kind: "instance", component: "Toast", props: { type: "Success" }, overrides: { text: "Settings saved" } }
      ]
    }
  };

  // design/pages/index.ts
  var pages_default = [sample_default];

  // design/index.ts
  var design_default = { meta: meta_default, tokens: foundations_default, components: components_default, pages: pages_default };

  // examples/presets.ts
  var presets = [
    // ── FOUNDATIONS ──────────────────────────────────────────────────────────────────────────
    {
      id: "theme-green",
      scope: "foundations",
      label: "Theme: brand \u2192 green",
      description: "Token overlay: re-point the brand color family to green. Run Foundations, then Components, to see it.",
      doc: {
        tokens: {
          semantic: {
            "color/brand": { Light: "green/500", Dark: "green/400" },
            "color/brand-strong": { Light: "green/700", Dark: "green/500" },
            "color/brand-surface-soft": { Light: "green/100", Dark: "green/950" }
          }
        }
      }
    },
    // ── COMPONENTS ───────────────────────────────────────────────────────────────────────────
    {
      id: "badge",
      scope: "components",
      label: "Badge (notification pill)",
      description: "A new single-variant component \u2014 a small red count pill. Bound to existing tokens.",
      doc: {
        components: [
          {
            name: "Badge",
            section: "Data display",
            props: {},
            variants: [
              {
                props: {},
                node: {
                  kind: "frame",
                  dir: "row",
                  width: "hug",
                  align: ["CENTER", "CENTER"],
                  pad: ["space/3xs", "space/sm"],
                  radius: ["radius/full", 9999],
                  fill: ["color/error", "#EF4444"],
                  children: [{ kind: "text", value: "9+", style: "label/sm-bold", color: "color/pure-white" }]
                }
              }
            ]
          }
        ]
      }
    },
    {
      id: "stat",
      scope: "components",
      label: "Stat (metric card)",
      description: "A new metric card: big value + label, on a bordered surface. Uses existing tokens & styles only.",
      doc: {
        components: [
          {
            name: "Stat",
            section: "Data display",
            props: {},
            variants: [
              {
                props: {},
                node: {
                  kind: "frame",
                  dir: "col",
                  width: 160,
                  align: ["MIN", "MIN"],
                  pad: ["space/lg", "space/lg"],
                  gap: ["space/3xs", 2],
                  radius: ["radius/lg", 8],
                  fill: ["color/pure-white", "#FFFFFF"],
                  stroke: ["color/border-soft", "stroke/thin", "#E5E7EB", 1],
                  children: [
                    { kind: "text", value: "1,248", style: "title/md", color: "color/text-head" },
                    { kind: "text", value: "Total users", style: "body/sm", color: "color/text-mute" }
                  ]
                }
              }
            ]
          }
        ]
      }
    },
    // ── PAGES ────────────────────────────────────────────────────────────────────────────────
    {
      id: "dashboard",
      scope: "pages",
      label: "Dashboard (uses existing components)",
      description: "A new page composed entirely from EXISTING base components (Chip, Button, Card, Alert). No custom component needed.",
      doc: {
        pages: [
          {
            name: "Dashboard",
            node: {
              kind: "frame",
              dir: "col",
              width: 420,
              align: ["MIN", "MIN"],
              pad: ["space/xxl", "space/xxl"],
              gap: ["space/lg", 12],
              fill: ["color/surface-soft", "#F9FAFB"],
              children: [
                { kind: "text", value: "Dashboard", style: "title/md", color: "color/text-head" },
                {
                  kind: "frame",
                  dir: "row",
                  width: "hug",
                  align: ["MIN", "CENTER"],
                  gap: ["space/sm", 8],
                  children: [
                    { kind: "instance", component: "Chip", props: { type: "Brand" }, overrides: { text: "Live" } },
                    { kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "New report" } }
                  ]
                },
                { kind: "instance", component: "Card", overrides: { text: "Revenue" } },
                { kind: "instance", component: "Alert", props: { type: "Success" }, overrides: { text: "All systems operational." } }
              ]
            }
          }
        ]
      }
    }
  ];
  var presets_default = presets;

  // src/main.ts
  figma.showUI(__html__, { width: 420, height: 640 });
  console.log("hello from DSG plugin");
  function summarizeReport(report, stage) {
    const t = report.tokens;
    const parts = [];
    if (t) parts.push(`tokens(colors=${t.colors}, numbers=${t.numbers}, text=${t.textStyles}, effects=${t.effectStyles})`);
    if (report.components) parts.push(`components=${report.components.built} [${report.components.names.join(", ")}]`);
    if (report.pages) parts.push(`pages=${report.pages.built}, instances=${report.pages.instancesResolved}`);
    return `stage "${stage}" \u2713 \u2014 ` + parts.join(" | ");
  }
  figma.ui.onmessage = async (msg) => {
    if (!msg || typeof msg.type !== "string") return;
    if (msg.type === "ready") {
      figma.ui.postMessage({
        type: "presets",
        presets: presets_default.map((p) => ({
          id: p.id,
          scope: p.scope,
          label: p.label,
          description: p.description,
          tokens: p.doc.tokens ? JSON.stringify(p.doc.tokens, null, 2) : "",
          components: p.doc.components ? JSON.stringify(p.doc.components, null, 2) : "",
          pages: p.doc.pages ? JSON.stringify(p.doc.pages, null, 2) : ""
        }))
      });
      return;
    }
    if (msg.type === "check" || msg.type === "run") {
      const overlay = msg.overlay && typeof msg.overlay === "object" ? msg.overlay : null;
      let merged;
      try {
        merged = mergeDoc(design_default, overlay);
      } catch (e) {
        figma.ui.postMessage({ type: "result", action: msg.type, ok: false, errors: ["merge failed: " + String(e && e.message || e)], warnings: [] });
        return;
      }
      const check = checkDoc(merged);
      if (msg.type === "check") {
        figma.ui.postMessage({ type: "result", action: "check", ok: check.ok, errors: check.errors, warnings: check.warnings, summary: check.summary });
        figma.notify(check.ok ? "DSG: input valid \u2713" : `DSG: ${check.errors.length} error(s) \xB7 ${check.warnings.length} warning(s)`);
        return;
      }
      if (check.blocking) {
        figma.ui.postMessage({ type: "result", action: "run", ok: false, refused: true, errors: check.errors, warnings: check.warnings, summary: check.summary });
        figma.notify("DSG: can't run \u2014 fix the structural errors first (see panel)");
        return;
      }
      const stage = msg.stage || "all";
      const kind = msg.kind === "custom" ? "custom" : "base";
      try {
        let report;
        if (kind === "custom") {
          if (stage === "foundations") report = await runCustomFoundations(design_default, overlay);
          else if (stage === "components") report = await runCustomComponents(design_default, overlay);
          else report = await runCustomPages(design_default, overlay);
        } else {
          if (stage === "foundations") report = await runFoundations(design_default);
          else if (stage === "components") report = await runComponents(design_default);
          else if (stage === "pages") report = await runPages(design_default);
          else report = await runAll(design_default);
        }
        figma.ui.postMessage({ type: "result", action: "run", ok: true, stage, kind, message: summarizeReport(report, stage), warnings: check.warnings });
        figma.notify(`DSG: ${stage}${kind === "custom" ? " (custom)" : ""} done \u2713`);
      } catch (e) {
        const message = String(e && e.message || e);
        figma.ui.postMessage({ type: "result", action: "run", ok: false, stage, kind, errors: [message], warnings: check.warnings });
        figma.notify("DSG error: " + message);
      }
    }
  };
})();
