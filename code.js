(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value2) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value: value2 }) : obj[key] = value2;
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
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

  // src/registry.ts
  var REG = {
    colors: /* @__PURE__ */ new Map(),
    numbers: /* @__PURE__ */ new Map(),
    textStyles: /* @__PURE__ */ new Map(),
    // token name -> Figma style id
    effectStyles: /* @__PURE__ */ new Map(),
    // Gradient paint styles: name -> { id (Figma paint-style id, or null under the stub / no API),
    // paint (the pre-resolved, variable-bound GRADIENT_LINEAR paint used to fill nodes directly) }.
    paintStyles: /* @__PURE__ */ new Map(),
    reset() {
      this.colors.clear();
      this.numbers.clear();
      this.textStyles.clear();
      this.effectStyles.clear();
      this.paintStyles.clear();
    }
  };
  var CFG = { sans: "Inter", mono: "Roboto Mono" };
  var TYPO = /* @__PURE__ */ new Map();
  var MASTERS = /* @__PURE__ */ new Map();
  var PAGES = /* @__PURE__ */ new Map();
  var SHOWCASES = /* @__PURE__ */ new Map();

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
  function linearGradientPaint(stops) {
    return {
      type: "GRADIENT_LINEAR",
      gradientTransform: [
        [1, 0, 0],
        [0, 1, 0]
      ],
      gradientStops: stops
    };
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
  function align(f, primary2, counter) {
    try {
      f.primaryAxisAlignItems = primary2;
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
      set.layoutMode = "NONE";
    } catch (e) {
    }
    try {
      set.fills = [];
    } catch (e) {
    }
  }
  function layoutMastersOnPage(cards) {
    const GAP = 64;
    let x = 0;
    for (const c of cards) {
      try {
        c.x = x;
      } catch (e) {
      }
      try {
        c.y = 0;
      } catch (e) {
      }
      const w = typeof c.width === "number" && c.width > 0 ? c.width : 320;
      x += w + GAP;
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
  function resolveGradientPaint(def) {
    const stops = (def && def.stops || []).map((s) => {
      const e = s.token ? REG.colors.get(s.token) : null;
      const hex = e && e.hex || s.hex || "#000000";
      const stop = { position: typeof s.position === "number" ? s.position : 0, color: hexToRgba(hex) };
      if (e && e.variable && hasVars()) stop.boundVariables = { color: { type: "VARIABLE_ALIAS", id: e.variable.id } };
      return stop;
    });
    return linearGradientPaint(stops);
  }
  async function applyGradientFill(node, name) {
    const entry = REG.paintStyles.get(name);
    if (!entry) {
      try {
        node.fills = [];
      } catch (e) {
      }
      return;
    }
    if (entry.paint) {
      try {
        node.fills = [entry.paint];
      } catch (e) {
      }
    }
    if (entry.id) {
      try {
        if (typeof node.setFillStyleIdAsync === "function") {
          await node.setFillStyleIdAsync(entry.id);
          return;
        }
      } catch (e) {
      }
      try {
        node.fillStyleId = entry.id;
      } catch (e) {
      }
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
  function bindStrokeColorOnly(node, token, fallback) {
    const e = REG.colors.get(token);
    const paint = solid(e ? e.hex : fallback);
    if (e && e.variable && hasVars()) {
      try {
        node.strokes = [figma.variables.setBoundVariableForPaint(paint, "color", e.variable)];
        return;
      } catch (e2) {
      }
    }
    try {
      node.strokes = [paint];
    } catch (e2) {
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

  // src/render/showcase.ts
  function weightToStyle(w) {
    if (w >= 700) return "Bold";
    if (w >= 600) return "Semi Bold";
    if (w >= 500) return "Medium";
    return "Regular";
  }
  async function txt(value2, styleTok, colorTok, fallback) {
    const spec = TYPO.get(styleTok) || { family: "sans", weight: 400, size: 14, line: 20 };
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
      t.characters = String(value2);
    } catch (e) {
    }
    try {
      t.fontSize = spec.size;
    } catch (e) {
    }
    setFillToken(t, colorTok, fallback);
    await applyTextStyle(t, styleTok);
    return t;
  }
  async function axisLabel(text) {
    const f = af("axis-label", "HORIZONTAL");
    pad(f, "space/3xs", "space/xs");
    radius(f, "radius/md", 4);
    setFillToken(f, "yellow/200", "#FEF08A");
    add(f, await txt(text, "body/sm-bold", "system/text-head", "#1F2937"));
    return f;
  }
  function countInstances(node) {
    if (!node || typeof node !== "object") return 0;
    let n = node.kind === "instance" ? 1 : 0;
    for (const ch of node.children || []) n += countInstances(ch);
    return n;
  }
  function cellSize(entry) {
    let w = 40, h = 24;
    for (const v8 of entry.variants || []) {
      const c = v8.component;
      if (c) {
        if (typeof c.width === "number") w = Math.max(w, c.width);
        if (typeof c.height === "number") h = Math.max(h, c.height);
      }
    }
    return { cw: w + 28, ch: h + 20 };
  }
  async function buildVariantBlock(comp, entry) {
    const props = comp.props || {};
    const axes = Object.keys(props);
    const set = entry.node;
    const { cw, ch } = cellSize(entry);
    const COL = 38, PAD = 18;
    const estW = (s) => Math.ceil(String(s).length * 6.6) + 20;
    if (set.type === "COMPONENT_SET") {
      try {
        set.fills = [];
      } catch (e) {
      }
      try {
        set.layoutMode = "NONE";
      } catch (e) {
      }
    }
    const block = af("variants", "HORIZONTAL");
    try {
      block.layoutMode = "NONE";
    } catch (e) {
    }
    try {
      block.clipsContent = false;
    } catch (e) {
    }
    setStrokeToken(block, "brand/brand", "stroke/thin", "#3B82F6", 1);
    try {
      block.strokeAlign = "INSIDE";
    } catch (e) {
    }
    try {
      block.dashPattern = [6, 4];
    } catch (e) {
    }
    const place = (node, x, y) => {
      try {
        block.appendChild(node);
        node.x = x;
        node.y = y;
      } catch (e) {
      }
    };
    const label2 = async (text, x, y) => {
      const l = await axisLabel(text);
      place(l, x, y);
    };
    if (axes.length >= 2) {
      const colKey = axes[0], rowKey = axes[1];
      const cols = props[colKey] || [], rows = props[rowKey] || [];
      let colLbl = 0;
      for (const c of cols) colLbl = Math.max(colLbl, estW(`${colKey}: ${c}`));
      let rowLbl = 0;
      for (const r of rows) rowLbl = Math.max(rowLbl, estW(`${rowKey}: ${r}`));
      const cwL = Math.max(cw, colLbl + 10);
      const rowW = Math.max(110, rowLbl + 12);
      for (const v8 of entry.variants || []) {
        const ci = cols.indexOf(String(v8.props[colKey])), ri = rows.indexOf(String(v8.props[rowKey]));
        if (ci >= 0 && ri >= 0) try {
          v8.component.x = ci * cwL;
          v8.component.y = ri * ch;
        } catch (e) {
        }
      }
      place(set, PAD + rowW, PAD + COL);
      try {
        set.resize(Math.max(1, cols.length * cwL), Math.max(1, rows.length * ch));
      } catch (e) {
      }
      for (let i = 0; i < cols.length; i++) await label2(`${colKey}: ${cols[i]}`, PAD + rowW + i * cwL, PAD);
      for (let j = 0; j < rows.length; j++) await label2(`${rowKey}: ${rows[j]}`, PAD, PAD + COL + j * ch);
      try {
        block.resize(PAD * 2 + rowW + cols.length * cwL, PAD * 2 + COL + rows.length * ch);
      } catch (e) {
      }
    } else if (axes.length === 1) {
      const key = axes[0], vals = props[key] || [];
      if (vals.length > 12) {
        const K = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(vals.length))));
        for (const v8 of entry.variants || []) {
          const idx = vals.indexOf(String(v8.props[key]));
          if (idx >= 0) try {
            v8.component.x = idx % K * cw;
            v8.component.y = Math.floor(idx / K) * ch;
          } catch (e) {
          }
        }
        const rows = Math.ceil(vals.length / K);
        place(set, PAD, PAD);
        try {
          set.resize(Math.max(1, K * cw), Math.max(1, rows * ch));
        } catch (e) {
        }
        try {
          block.resize(PAD * 2 + K * cw, PAD * 2 + rows * ch);
        } catch (e) {
        }
      } else {
        let rowLbl = 0;
        for (const x of vals) rowLbl = Math.max(rowLbl, estW(`${key}: ${x}`));
        const rowW = Math.max(110, rowLbl + 12);
        const ROWGAP = 20;
        const ys = [];
        let yCur = 0;
        for (const val of vals) {
          ys.push(yCur);
          const v8 = (entry.variants || []).find((vv) => String(vv.props[key]) === String(val));
          const h = v8 && v8.component && typeof v8.component.height === "number" && v8.component.height > 0 ? v8.component.height : ch - ROWGAP;
          yCur += h + ROWGAP;
        }
        for (const v8 of entry.variants || []) {
          const ri = vals.indexOf(String(v8.props[key]));
          if (ri >= 0) try {
            v8.component.x = 0;
            v8.component.y = ys[ri];
          } catch (e) {
          }
        }
        place(set, PAD + rowW, PAD);
        try {
          set.resize(Math.max(1, cw), Math.max(1, yCur));
        } catch (e) {
        }
        for (let j = 0; j < vals.length; j++) await label2(`${key}: ${vals[j]}`, PAD, PAD + ys[j]);
        try {
          block.resize(PAD * 2 + rowW + cw, PAD * 2 + yCur);
        } catch (e) {
        }
      }
    } else {
      place(set, PAD, PAD);
      try {
        block.resize(PAD * 2 + cw, PAD * 2 + ch);
      } catch (e) {
      }
    }
    return block;
  }
  async function buildShowcaseCard(comp, entry) {
    const V = (entry.variants || []).length;
    const axes = Object.keys(comp.props || {});
    const P = Array.isArray(comp.properties) ? comp.properties.length : axes.length;
    const firstNode = comp.variants && comp.variants[0] && comp.variants[0].node;
    const N = typeof comp.nested === "number" ? comp.nested : countInstances(firstNode);
    const card4 = af("Showcase: " + comp.name, "VERTICAL");
    setFillToken(card4, "neutral/pure-white", "#FFFFFF");
    setStrokeToken(card4, "system/border-soft", "stroke/thin", "#E5E7EB", 1);
    pad(card4, "space/xl", "space/xl");
    gap(card4, "space/md", 10);
    radius(card4, "radius/lg", 8);
    const header4 = af("header", "HORIZONTAL");
    align(header4, "SPACE_BETWEEN", "CENTER");
    gap(header4, "space/md", 12);
    add(header4, await txt(comp.name, "title/lg-bold", "system/text-head", "#1F2937"));
    add(header4, await txt(`${V} Variants \xB7 ${P} Properties \xB7 ${N} Nested Instances`, "body/sm", "system/text-mute", "#6B7280"));
    add(card4, header4, { fillW: true });
    if (comp.description)
      add(card4, await txt(String(comp.description), "body/md", "system/text-body", "#475569"), { fillW: true });
    if (comp.usage) {
      const callout = af("usage", "HORIZONTAL");
      pad(callout, "space/sm", "space/md");
      radius(callout, "radius/md", 6);
      setFillToken(callout, "system/surface-soft", "#F9FAFB");
      add(callout, await txt("When to use \u2014 " + String(comp.usage), "body/sm", "system/text-mute", "#6B7280"), { fillW: true });
      add(card4, callout, { fillW: true });
    }
    const rule2 = af("rule", "HORIZONTAL");
    try {
      rule2.resize(100, 1);
    } catch (e) {
    }
    try {
      rule2.counterAxisSizingMode = "FIXED";
    } catch (e) {
    }
    setFillToken(rule2, "system/border-soft", "#E5E7EB");
    add(card4, rule2, { fillW: true });
    add(card4, await buildVariantBlock(comp, entry));
    return card4;
  }

  // src/icons.generated.ts
  var ICONS = {
    "plus": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M12 5l0 14" /><path d="M5 12l14 0" /></svg>',
    "minus": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 12l14 0" /></svg>',
    "x": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M18 6l-12 12" /><path d="M6 6l12 12" /></svg>',
    "check": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 12l5 5l10 -10" /></svg>',
    "chevron-down": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M6 9l6 6l6 -6" /></svg>',
    "chevron-up": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M6 15l6 -6l6 6" /></svg>',
    "chevron-left": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M15 6l-6 6l6 6" /></svg>',
    "chevron-right": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M9 6l6 6l-6 6" /></svg>',
    "folder": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2" /></svg>',
    "search": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" /><path d="M21 21l-6 -6" /></svg>',
    "settings": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065" /><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /></svg>',
    "user": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /></svg>',
    "bell": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" /><path d="M9 17v1a3 3 0 0 0 6 0v-1" /></svg>',
    "edit": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>',
    "trash": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>',
    "dots": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /><path d="M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /></svg>',
    "dots-vertical": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /><path d="M11 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /><path d="M11 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /></svg>',
    "info-circle": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M12 9h.01" /><path d="M11 12h1v4h1" /></svg>',
    "circle-check": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>',
    "circle-x": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M10 10l4 4m0 -4l-4 4" /></svg>',
    "circle-plus": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M9 12h6" /><path d="M12 9v6" /></svg>',
    "alert-triangle": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0" /><path d="M12 16h.01" /></svg>',
    "layout-grid": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" /><path d="M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" /><path d="M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" /><path d="M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" /></svg>',
    "bolt": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" /></svg>',
    "loader-2": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M12 3a9 9 0 1 0 9 9" /></svg>',
    "arrow-right": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 12l14 0" /><path d="M13 18l6 -6" /><path d="M13 6l6 6" /></svg>',
    "eye": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" /><path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" /></svg>',
    "calendar": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M4 11h16" /><path d="M11 15h1" /><path d="M12 15v3" /></svg>',
    "lock": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6" /><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" /><path d="M8 11v-4a4 4 0 1 1 8 0v4" /></svg>',
    "mail": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10" /><path d="M3 7l9 6l9 -6" /></svg>',
    "arrows-sort": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 9l4 -4l4 4m-4 -4v14" /><path d="M21 15l-4 4l-4 -4m4 4v-14" /></svg>',
    "chevrons-left": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M11 7l-5 5l5 5" /><path d="M17 7l-5 5l5 5" /></svg>',
    "chevrons-right": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 7l5 5l-5 5" /><path d="M13 7l5 5l-5 5" /></svg>'
  };

  // src/icons.extra.ts
  var wrap = (body3) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none" />${body3}</svg>`;
  var EXTRA_ICONS = {
    "arrow-back-up": wrap(`<path d="M9 14l-4 -4l4 -4" /><path d="M5 10h11a4 4 0 1 1 0 8h-1" />`),
    "arrow-forward-up": wrap(`<path d="M15 14l4 -4l-4 -4" /><path d="M19 10h-11a4 4 0 1 0 0 8h1" />`),
    "bold": wrap(`<path d="M7 5h6a3.5 3.5 0 0 1 0 7h-6z" /><path d="M13 12h1a3.5 3.5 0 0 1 0 7h-7v-7" />`),
    "italic": wrap(`<path d="M11 5l6 0" /><path d="M7 19l6 0" /><path d="M14 5l-4 14" />`),
    "underline": wrap(`<path d="M7 5v5a5 5 0 0 0 10 0v-5" /><path d="M5 19h14" />`),
    "align-left": wrap(`<path d="M4 6l16 0" /><path d="M4 12l10 0" /><path d="M4 18l14 0" />`),
    "align-center": wrap(`<path d="M4 6l16 0" /><path d="M8 12l8 0" /><path d="M6 18l12 0" />`),
    "align-right": wrap(`<path d="M4 6l16 0" /><path d="M10 12l10 0" /><path d="M6 18l14 0" />`),
    "align-justified": wrap(`<path d="M4 6l16 0" /><path d="M4 12l16 0" /><path d="M4 18l12 0" />`),
    "indent-increase": wrap(`<path d="M20 6l-11 0" /><path d="M20 12l-7 0" /><path d="M20 18l-11 0" /><path d="M4 8l4 4l-4 4" />`),
    "indent-decrease": wrap(`<path d="M20 6l-11 0" /><path d="M20 12l-9 0" /><path d="M20 18l-11 0" /><path d="M8 8l-4 4l4 4" />`),
    "list": wrap(`<path d="M9 6l11 0" /><path d="M9 12l11 0" /><path d="M9 18l11 0" /><path d="M5 6l0 .01" /><path d="M5 12l0 .01" /><path d="M5 18l0 .01" />`),
    "list-numbers": wrap(`<path d="M11 6h9" /><path d="M11 12h9" /><path d="M12 18h8" /><path d="M4 16a2 2 0 1 1 4 0c0 .591 -.5 1 -1 1.5l-3 2.5h4" /><path d="M6 10v-6l-2 2" />`),
    "link": wrap(`<path d="M9 15l6 -6" /><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" /><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />`),
    "unlink": wrap(`<path d="M10 14a3.5 3.5 0 0 0 5 0l4 -4a3.5 3.5 0 0 0 -5 -5l-.5 .5" /><path d="M14 10a3.5 3.5 0 0 0 -5 0l-4 4a3.5 3.5 0 0 0 5 5l.5 -.5" /><path d="M16 21v-2" /><path d="M19 16h2" /><path d="M3 8h2" /><path d="M8 3v2" />`),
    "eye-off": wrap(`<path d="M10.585 10.587a2 2 0 0 0 2.829 2.828" /><path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87" /><path d="M3 3l18 18" />`)
  };

  // src/icons.ts
  var ICONS2 = __spreadValues(__spreadValues({}, ICONS), EXTRA_ICONS);

  // src/render/specnode.ts
  var instanceLog = { resolved: 0, unresolved: [] };
  function resetInstanceLog() {
    instanceLog.resolved = 0;
    instanceLog.unresolved = [];
  }
  function weightToStyle2(w) {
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
    if (node.gradient) await applyGradientFill(f, node.gradient);
    else if (node.fill) setFillToken(f, node.fill[0], node.fill[1]);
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
      if (ch.height === "fill") opts.fillH = true;
      if (ch.grow != null) opts.grow = ch.grow;
      add(f, c, opts);
    }
    if (typeof node.width === "number") pinWidth(f, node.width);
    if (typeof node.minHeight === "number") try {
      f.minHeight = node.minHeight;
    } catch (e) {
    }
  }
  async function buildSpecInto(target, spec) {
    await applyFrame(target, spec);
  }
  async function makeStyledText(node) {
    const spec = TYPO.get(node.style) || { family: "sans", weight: 400, size: 14, line: 20 };
    const fam = CFG[spec.family] || CFG.sans || "Inter";
    const style = weightToStyle2(spec.weight);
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
  async function makeBox(node) {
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
    if (node.gradient) await applyGradientFill(f, node.gradient);
    else if (node.fill) setFillToken(f, node.fill[0], node.fill[1]);
    if (node.stroke) setStrokeToken(f, node.stroke[0], node.stroke[1], node.stroke[2], node.stroke[3]);
    return f;
  }
  function colorizeIconStrokes(node, token, fallback) {
    try {
      if (Array.isArray(node.strokes) && node.strokes.length) bindStrokeColorOnly(node, token, fallback);
    } catch (e) {
    }
    for (const ch of node.children || []) colorizeIconStrokes(ch, token, fallback);
  }
  function makeIcon(node) {
    const size = typeof node.size === "number" ? node.size : 16;
    const glyph = node.glyph;
    const svg = glyph ? ICONS2[glyph] : null;
    if (svg && typeof figma !== "undefined" && typeof figma.createNodeFromSvg === "function") {
      try {
        const sized = svg.replace('width="24"', `width="${size}"`).replace('height="24"', `height="${size}"`);
        const n = figma.createNodeFromSvg(sized);
        try {
          n.name = "icon:" + glyph;
        } catch (e) {
        }
        try {
          n.fills = [];
        } catch (e) {
        }
        if (node.color) colorizeIconStrokes(n, node.color, "#0f172a");
        return n;
      } catch (e) {
      }
    }
    const f = af("icon" + (glyph ? ":" + glyph : ""), "HORIZONTAL");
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
  function recolorIcon(node, token) {
    const name = typeof node.name === "string" ? node.name : "";
    if (name === "icon" || name.indexOf("icon:") === 0) {
      recolorGlyph(node, token);
      return;
    }
    for (const ch of node.children || []) recolorIcon(ch, token);
  }
  function recolorGlyph(node, token) {
    try {
      if (Array.isArray(node.fills) && node.fills.length) setFillToken(node, token, "#0f172a");
    } catch (e) {
    }
    try {
      if (Array.isArray(node.strokes) && node.strokes.length) bindStrokeColorOnly(node, token, "#0f172a");
    } catch (e) {
    }
    for (const ch of node.children || []) recolorGlyph(ch, token);
  }
  async function makeInstance(node) {
    const m = MASTERS.get(node.component);
    if (!m) {
      instanceLog.unresolved.push(node.component);
      return af("missing:" + node.component, "HORIZONTAL");
    }
    let entry = m.variants[0];
    if (node.props) {
      const found = m.variants.find((v8) => propsMatch(v8.props, node.props));
      if (found) entry = found;
    }
    let inst6;
    try {
      inst6 = entry.component.createInstance();
    } catch (e) {
      instanceLog.unresolved.push(node.component);
      return af("missing:" + node.component, "HORIZONTAL");
    }
    try {
      inst6.name = node.component;
    } catch (e) {
    }
    if (node.overrides && node.overrides.text != null) {
      const t = firstText(inst6);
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
    if (node.iconColor) recolorIcon(inst6, node.iconColor);
    if (typeof node.iconSize === "number" && node.iconSize > 0) {
      try {
        if (typeof inst6.rescale === "function") inst6.rescale(node.iconSize / 20);
      } catch (e) {
      }
    }
    if (node.recolor) {
      const rc = node.recolor;
      if (rc.fill) try {
        setFillToken(inst6, rc.fill[0], rc.fill[1]);
      } catch (e) {
      }
      if (rc.stroke) try {
        setStrokeToken(inst6, rc.stroke[0], rc.stroke[1], rc.stroke[2], rc.stroke[3]);
      } catch (e) {
      }
      if (rc.text) {
        const tt = firstText(inst6);
        if (tt) try {
          setFillToken(tt, rc.text[0], rc.text[1]);
        } catch (e) {
        }
      }
    }
    if (Array.isArray(node.hide) && node.hide.length) {
      const names = new Set(node.hide.filter((h) => typeof h === "string"));
      for (const h of node.hide) {
        if (typeof h === "number") {
          const ch = inst6.children && inst6.children[h];
          if (ch) try {
            ch.visible = false;
          } catch (e) {
          }
        }
      }
      if (names.size) {
        const hideWalk = (n) => {
          if (names.has(n.name) || names.has(n.type)) try {
            n.visible = false;
          } catch (e) {
          }
          for (const ch of n.children || []) hideWalk(ch);
        };
        try {
          for (const ch of inst6.children || []) hideWalk(ch);
        } catch (e) {
        }
      }
    }
    instanceLog.resolved++;
    return inst6;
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
        return await makeBox(node);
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
  var CARD_TAG = "dsgComp";
  function propsToName(props, base) {
    if (!props || !Object.keys(props).length) return base;
    return Object.keys(props).map((k) => `${k}=${props[k]}`).join(", ");
  }
  function removeOldCards(page, name, keep) {
    for (const ch of [...page.children || []]) {
      if (ch === keep) continue;
      let tag = "";
      try {
        tag = ch.getPluginData ? ch.getPluginData(CARD_TAG) : "";
      } catch (e) {
      }
      if (tag === name) {
        try {
          ch.remove();
        } catch (e) {
        }
      }
    }
  }
  function taggedCards(page) {
    return (page.children || []).filter((ch) => {
      try {
        return ch.getPluginData && ch.getPluginData(CARD_TAG);
      } catch (e) {
        return false;
      }
    });
  }
  async function buildComponents(schema) {
    const page = getTaggedPage("DSG \xB7 Components");
    const names = [];
    for (const comp of schema.components || []) {
      const built = [];
      for (const variant6 of comp.variants || []) {
        const c = figma.createComponent();
        c.name = propsToName(variant6.props, comp.name);
        await buildSpecInto(c, variant6.node);
        try {
          page.appendChild(c);
        } catch (e) {
        }
        built.push({ props: variant6.props || {}, component: c });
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
      MASTERS.set(comp.name, { node: masterNode, variants: built });
      const card4 = await buildShowcaseCard(comp, MASTERS.get(comp.name));
      try {
        card4.setPluginData(CARD_TAG, comp.name);
      } catch (e) {
      }
      removeOldCards(page, comp.name, card4);
      try {
        page.appendChild(card4);
      } catch (e) {
      }
      SHOWCASES.set(comp.name, { node: card4 });
      names.push(comp.name);
    }
    layoutMastersOnPage(taggedCards(page));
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
  function weightToStyle3(w) {
    if (w >= 700) return "Bold";
    if (w >= 600) return "Semi Bold";
    if (w >= 500) return "Medium";
    return "Regular";
  }
  async function localCollections() {
    const v8 = typeof figma !== "undefined" && figma.variables;
    if (!v8) return [];
    try {
      if (typeof v8.getLocalVariableCollectionsAsync === "function") return await v8.getLocalVariableCollectionsAsync();
      if (typeof v8.getLocalVariableCollections === "function") return v8.getLocalVariableCollections();
    } catch (e) {
    }
    return [];
  }
  async function localVariables() {
    const v8 = typeof figma !== "undefined" && figma.variables;
    if (!v8) return [];
    try {
      if (typeof v8.getLocalVariablesAsync === "function") return await v8.getLocalVariablesAsync();
      if (typeof v8.getLocalVariables === "function") return v8.getLocalVariables();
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
  async function localPaintStyles() {
    try {
      if (typeof figma.getLocalPaintStylesAsync === "function") return await figma.getLocalPaintStylesAsync();
      if (typeof figma.getLocalPaintStyles === "function") return figma.getLocalPaintStyles();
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
    const exPaint = await localPaintStyles();
    const reuseColl = (name) => exColls.find((c) => c && c.name === name);
    const reuseVar = (name, coll) => exVars.find((v8) => v8 && v8.name === name && v8.variableCollectionId === coll.id);
    const reuseText = (name) => exText.find((s) => s && s.name === name);
    const reuseEffect = (name) => exEffect.find((s) => s && s.name === name);
    const reusePaint = (name) => exPaint.find((s) => s && s.name === name);
    let primColl = null;
    let baseMode = null;
    if (hasVars2) {
      primColl = reuseColl("1. Primitives") || figma.variables.createVariableCollection("1. Primitives");
      baseMode = setupModes(primColl, ["Base"])[0] || primColl.defaultModeId;
    }
    for (const [name, hex] of Object.entries(prims.color || {})) {
      if (primColl) {
        const v8 = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "COLOR");
        try {
          v8.scopes = ["ALL_FILLS", "STROKE_COLOR"];
        } catch (e) {
        }
        try {
          v8.setValueForMode(baseMode, hexToRgb(String(hex)));
        } catch (e) {
        }
        primVar.set(name, v8);
        REG.colors.set(name, { hex: String(hex), variable: v8 });
      } else REG.colors.set(name, { hex: String(hex), variable: null });
    }
    for (const [name, val] of Object.entries(prims.number || {})) {
      if (primColl) {
        const v8 = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "FLOAT");
        try {
          v8.scopes = numberScopes(name);
        } catch (e) {
        }
        try {
          v8.setValueForMode(baseMode, Number(val));
        } catch (e) {
        }
        primVar.set(name, v8);
        REG.numbers.set(name, { value: Number(val), variable: v8 });
      } else REG.numbers.set(name, { value: Number(val), variable: null });
    }
    const themeModes = schema.meta.themeModes;
    let themeColl = null;
    let themeModeIds = [];
    if (hasVars2) {
      themeColl = reuseColl("2. Theme") || figma.variables.createVariableCollection("2. Theme");
      themeModeIds = setupModes(themeColl, themeModes);
    }
    const refHex = (ref) => typeof ref === "string" && ref.charAt(0) === "#" ? ref : (prims.color || {})[ref] || "#000000";
    for (const [name, byMode] of Object.entries(tokens.semantic || {})) {
      const fallbackHex = refHex(byMode[themeModes[0]]);
      if (themeColl) {
        const v8 = reuseVar(name, themeColl) || figma.variables.createVariable(name, themeColl, "COLOR");
        try {
          v8.scopes = ["ALL_FILLS", "STROKE_COLOR"];
        } catch (e) {
        }
        themeModes.forEach((mode, i) => {
          const ref = byMode[mode];
          const tgt = primVar.get(ref);
          try {
            if (tgt) v8.setValueForMode(themeModeIds[i], figma.variables.createVariableAlias(tgt));
            else v8.setValueForMode(themeModeIds[i], hexToRgb(refHex(ref)));
          } catch (e) {
          }
        });
        REG.colors.set(name, { hex: String(fallbackHex), variable: v8 });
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
        const v8 = reuseVar(name, dimColl) || figma.variables.createVariable(name, dimColl, "FLOAT");
        try {
          v8.scopes = numberScopes(name);
        } catch (e) {
        }
        densityModes.forEach((mode, i) => {
          try {
            v8.setValueForMode(dimModeIds[i], Number(byMode[mode]) || 0);
          } catch (e) {
          }
        });
        REG.numbers.set(name, { value: firstVal, variable: v8 });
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
          const style = weightToStyle3(spec.weight || 400);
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
    for (const def of tokens.paintStyles || []) {
      const paint = resolveGradientPaint(def);
      let id = null;
      if (typeof figma.createPaintStyle === "function") {
        try {
          const ps = reusePaint("Gradients/" + def.name) || figma.createPaintStyle();
          ps.name = "Gradients/" + def.name;
          ps.paints = [paint];
          id = ps.id;
        } catch (e) {
        }
      }
      REG.paintStyles.set(def.name, { id, paint });
    }
    return {
      colors: REG.colors.size,
      numbers: REG.numbers.size,
      textStyles: REG.textStyles.size,
      effectStyles: REG.effectStyles.size,
      paintStyles: REG.paintStyles.size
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
      for (const v8 of c.variants || [])
        if (!v8.node) errors.push("a variant of " + (c.name || "?") + " is missing node");
    }
    for (const p of s.pages || []) if (!p.node) errors.push("page " + (p.name || "?") + " is missing node");
    return { ok: errors.length === 0, errors };
  }
  function collectTokenRefs(s) {
    const colors = /* @__PURE__ */ new Set();
    const numbers = /* @__PURE__ */ new Set();
    const textStyles = /* @__PURE__ */ new Set();
    const effects = /* @__PURE__ */ new Set();
    const gradients = /* @__PURE__ */ new Set();
    const walk = (n) => {
      if (!n || typeof n !== "object") return;
      if (n.gradient) gradients.add(n.gradient);
      if (n.fill && n.fill[0]) colors.add(n.fill[0]);
      if (n.stroke && n.stroke[0]) colors.add(n.stroke[0]);
      if (n.stroke && n.stroke[1]) numbers.add(n.stroke[1]);
      if (n.color) colors.add(n.color);
      if (n.iconColor) colors.add(n.iconColor);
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
    for (const c of s.components || []) for (const v8 of c.variants || []) walk(v8.node);
    for (const p of s.pages || []) walk(p.node);
    return {
      colors: [...colors],
      numbers: [...numbers],
      textStyles: [...textStyles],
      effects: [...effects],
      gradients: [...gradients]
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
    for (const item3 of overlay || []) {
      const i = out.findIndex((x) => x && x.name === item3.name);
      if (i >= 0) out[i] = item3;
      else out.push(item3);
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
    const gradientNames = new Set((tokens.paintStyles || []).map((g) => g && g.name));
    for (const r of refs.gradients) if (!gradientNames.has(r)) warnings.push(`unknown gradient "${r}" \u2014 not defined in foundations paint-styles`);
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
    const walkGrow = (n, where) => {
      if (!n || typeof n !== "object") return;
      if (n.kind === "frame" && n.width === "fill" && (!n.children || !n.children.length) && !n.fill && !n.gradient)
        warnings.push(`${where}: empty width:"fill" frame (grow-spacer hack) \u2014 a childless frame can't hug in Figma (stays ~100px tall); use align ["SPACE_BETWEEN", \u2026] on the parent instead`);
      for (const ch of n.children || []) walkGrow(ch, where);
    };
    for (const c of doc && doc.components || []) for (const v8 of c.variants || []) walkGrow(v8 && v8.node, `component "${c.name}"`);
    for (const pg of doc && doc.pages || []) walkGrow(pg && pg.node, `page "${pg.name || "?"}"`);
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
    const components = await buildComponents(schema);
    return { components };
  }
  async function runPages(schema) {
    await ensurePagesLoaded();
    const pages = await buildPages(schema);
    return { pages };
  }
  async function runCustomFoundations(base, overlay) {
    await ensurePagesLoaded();
    const tokens = await buildTokens(mergeDoc(base, { tokens: overlay && overlay.tokens }));
    return { tokens };
  }
  async function runCustomComponents(_base, overlay) {
    await ensurePagesLoaded();
    const components = await buildComponents({ components: overlay && overlay.components || [] });
    return { components };
  }
  async function runCustomPages(_base, overlay) {
    await ensurePagesLoaded();
    const pages = await buildPages({ pages: overlay && overlay.pages || [] });
    return { pages };
  }
  function overlayLayers(overlay) {
    const t = overlay && overlay.tokens || {};
    const p = t.primitives || {};
    const tokens = Object.keys(p.color || {}).length > 0 || Object.keys(p.number || {}).length > 0 || Object.keys(t.semantic || {}).length > 0 || Object.keys(t.dimensions || {}).length > 0 || Object.keys(t.typography || {}).length > 0 || Object.keys(t.effects || {}).length > 0 || Array.isArray(t.paintStyles) && t.paintStyles.length > 0;
    return {
      tokens,
      components: !!(overlay && Array.isArray(overlay.components) && overlay.components.length),
      pages: !!(overlay && Array.isArray(overlay.pages) && overlay.pages.length)
    };
  }
  async function runCustomDocument(base, overlay) {
    const layers = overlayLayers(overlay);
    const report = { layers };
    if (layers.tokens) report.tokens = (await runCustomFoundations(base, overlay)).tokens;
    if (layers.components) report.components = (await runCustomComponents(base, overlay)).components;
    if (layers.pages) report.pages = (await runCustomPages(base, overlay)).pages;
    return report;
  }

  // src/rehydrate.ts
  function rgbToHex(c) {
    const to = (v8) => Math.round(Math.max(0, Math.min(1, Number(v8) || 0)) * 255).toString(16).padStart(2, "0");
    return ("#" + to(c.r) + to(c.g) + to(c.b)).toUpperCase();
  }
  function styleToWeight(style) {
    if (/semi\s?bold/i.test(style)) return 600;
    if (/bold/i.test(style)) return 700;
    if (/medium/i.test(style)) return 500;
    return 400;
  }
  async function ensurePagesLoaded2() {
    try {
      if (typeof figma !== "undefined" && typeof figma.loadAllPagesAsync === "function")
        await figma.loadAllPagesAsync();
    } catch (e) {
    }
  }
  function firstModeValue(v8, coll) {
    const vals = v8.valuesByMode || {};
    const modeId = coll && coll.modes && coll.modes[0] && coll.modes[0].modeId;
    if (modeId !== void 0 && vals[modeId] !== void 0) return vals[modeId];
    const keys = Object.keys(vals);
    return keys.length ? vals[keys[0]] : void 0;
  }
  async function rehydrateFoundations(schema) {
    await ensurePagesLoaded2();
    const colls = await localCollections();
    const prim = colls.find((c) => c && c.name === "1. Primitives");
    const theme = colls.find((c) => c && c.name === "2. Theme");
    const dims = colls.find((c) => c && c.name === "3. Dimensions");
    if (!prim && !theme && !dims) return null;
    const textStyles = await localTextStyles();
    REG.reset();
    TYPO.clear();
    CFG.sans = schema && schema.meta && schema.meta.fonts && schema.meta.fonts.sans || "Inter";
    CFG.mono = schema && schema.meta && schema.meta.fonts && schema.meta.fonts.mono || "Roboto Mono";
    const vars = await localVariables();
    const inColl = (v8, coll) => !!coll && v8 && v8.variableCollectionId === coll.id;
    const primHexById = /* @__PURE__ */ new Map();
    for (const v8 of vars) {
      if (!inColl(v8, prim)) continue;
      try {
        const val = firstModeValue(v8, prim);
        if (v8.resolvedType === "COLOR" && val && typeof val === "object" && !val.type) {
          const hex = rgbToHex(val);
          primHexById.set(v8.id, hex);
          REG.colors.set(v8.name, { hex, variable: v8 });
        } else if (v8.resolvedType === "FLOAT" && typeof val === "number") {
          REG.numbers.set(v8.name, { value: val, variable: v8 });
        }
      } catch (e) {
      }
    }
    for (const v8 of vars) {
      try {
        if (inColl(v8, theme)) {
          const val = firstModeValue(v8, theme);
          let hex = "#000000";
          if (val && val.type === "VARIABLE_ALIAS") hex = primHexById.get(val.id) || "#000000";
          else if (val && typeof val === "object") hex = rgbToHex(val);
          REG.colors.set(v8.name, { hex, variable: v8 });
        } else if (inColl(v8, dims)) {
          const val = firstModeValue(v8, dims);
          if (typeof val === "number") REG.numbers.set(v8.name, { value: val, variable: v8 });
        }
      } catch (e) {
      }
    }
    for (const st of textStyles) {
      try {
        REG.textStyles.set(st.name, st.id);
        const fam = st.fontName && st.fontName.family;
        TYPO.set(st.name, {
          family: fam === CFG.mono ? "mono" : "sans",
          weight: styleToWeight(st.fontName && st.fontName.style || ""),
          size: typeof st.fontSize === "number" ? st.fontSize : 14,
          line: st.lineHeight && st.lineHeight.unit === "PIXELS" && typeof st.lineHeight.value === "number" ? st.lineHeight.value : Math.round((typeof st.fontSize === "number" ? st.fontSize : 14) * 14 / 10)
        });
      } catch (e) {
      }
    }
    for (const es of await localEffectStyles()) {
      try {
        REG.effectStyles.set(es.name, es.id);
      } catch (e) {
      }
    }
    for (const ps of await localPaintStyles()) {
      try {
        if (typeof ps.name === "string" && ps.name.indexOf("Gradients/") === 0)
          REG.paintStyles.set(ps.name.slice("Gradients/".length), { id: ps.id, paint: (ps.paints || [])[0] || null });
      } catch (e) {
      }
    }
    return {
      colors: REG.colors.size,
      numbers: REG.numbers.size,
      textStyles: REG.textStyles.size,
      effectStyles: REG.effectStyles.size,
      paintStyles: REG.paintStyles.size
    };
  }
  function parseVariantProps(name) {
    const props = {};
    for (const part of String(name || "").split(", ")) {
      const i = part.indexOf("=");
      if (i <= 0) return {};
      props[part.slice(0, i).trim()] = part.slice(i + 1);
    }
    return props;
  }
  function findMasterIn(card4) {
    let single2 = null;
    const queue = [card4];
    while (queue.length) {
      const n = queue.shift();
      if (!n) continue;
      if (n.type === "COMPONENT_SET") return n;
      if (n.type === "COMPONENT" && !single2) single2 = n;
      for (const ch of n.children || []) queue.push(ch);
    }
    return single2;
  }
  async function rehydrateComponents() {
    await ensurePagesLoaded2();
    let page = null;
    try {
      for (const pg of figma.root.children) {
        if (pg && pg.name === "DSG \xB7 Components" && typeof pg.getPluginData === "function" && pg.getPluginData(TAG) === "1") {
          page = pg;
          break;
        }
      }
    } catch (e) {
    }
    if (!page) return null;
    const names = [];
    for (const card4 of page.children || []) {
      let name = "";
      try {
        name = typeof card4.getPluginData === "function" ? card4.getPluginData(CARD_TAG) : "";
      } catch (e) {
      }
      if (!name) continue;
      const master = findMasterIn(card4);
      if (!master) continue;
      let variants5;
      if (master.type === "COMPONENT_SET")
        variants5 = (master.children || []).filter((ch) => ch && ch.type === "COMPONENT").map((ch) => ({ props: parseVariantProps(ch.name), component: ch }));
      else variants5 = [{ props: parseVariantProps(master.name), component: master }];
      if (!variants5.length) continue;
      MASTERS.set(name, { node: master, variants: variants5 });
      names.push(name);
    }
    return names.length ? { built: names.length, names } : null;
  }
  function rgbaToHex(c) {
    const to = (v8) => Math.round(Math.max(0, Math.min(1, Number(v8) || 0)) * 255).toString(16).padStart(2, "0");
    const a = c && typeof c.a === "number" && c.a < 1 ? to(c.a) : "";
    return ("#" + to(c && c.r) + to(c && c.g) + to(c && c.b) + a).toUpperCase();
  }
  async function liveTokensOverlay(schema) {
    await ensurePagesLoaded2();
    const colls = await localCollections();
    const prim = colls.find((c) => c && c.name === "1. Primitives");
    const theme = colls.find((c) => c && c.name === "2. Theme");
    const dims = colls.find((c) => c && c.name === "3. Dimensions");
    if (!prim && !theme && !dims) return null;
    const vars = await localVariables();
    const inColl = (v8, coll) => !!coll && v8 && v8.variableCollectionId === coll.id;
    const out = {};
    const primColors = {};
    const primNumbers = {};
    const primNameById = /* @__PURE__ */ new Map();
    for (const v8 of vars) {
      if (!inColl(v8, prim)) continue;
      try {
        const val = firstModeValue(v8, prim);
        if (v8.resolvedType === "COLOR" && val && typeof val === "object" && !val.type) {
          primColors[v8.name] = rgbToHex(val);
          primNameById.set(v8.id, v8.name);
        } else if (v8.resolvedType === "FLOAT" && typeof val === "number") primNumbers[v8.name] = val;
      } catch (e) {
      }
    }
    if (Object.keys(primColors).length || Object.keys(primNumbers).length) {
      out.primitives = {};
      if (Object.keys(primColors).length) out.primitives.color = primColors;
      if (Object.keys(primNumbers).length) out.primitives.number = primNumbers;
    }
    if (theme) {
      const semantic = {};
      for (const v8 of vars) {
        if (!inColl(v8, theme)) continue;
        try {
          const byMode = {};
          for (const m of theme.modes || []) {
            const val = (v8.valuesByMode || {})[m.modeId];
            if (val && val.type === "VARIABLE_ALIAS") byMode[m.name] = primNameById.get(val.id) || "#000000";
            else if (val && typeof val === "object") byMode[m.name] = rgbToHex(val);
          }
          if (Object.keys(byMode).length) semantic[v8.name] = byMode;
        } catch (e) {
        }
      }
      if (Object.keys(semantic).length) out.semantic = semantic;
    }
    if (dims) {
      const dimensions = {};
      for (const v8 of vars) {
        if (!inColl(v8, dims)) continue;
        try {
          const byMode = {};
          for (const m of dims.modes || []) {
            const val = (v8.valuesByMode || {})[m.modeId];
            if (typeof val === "number") byMode[m.name] = val;
          }
          if (Object.keys(byMode).length) dimensions[v8.name] = byMode;
        } catch (e) {
        }
      }
      if (Object.keys(dimensions).length) out.dimensions = dimensions;
    }
    const mono = schema && schema.meta && schema.meta.fonts && schema.meta.fonts.mono;
    const typography = {};
    for (const st of await localTextStyles()) {
      try {
        if (typeof st.name !== "string" || st.name.indexOf("/") < 0) continue;
        typography[st.name] = {
          family: st.fontName && st.fontName.family === mono ? "mono" : "sans",
          weight: styleToWeight(st.fontName && st.fontName.style || ""),
          size: typeof st.fontSize === "number" ? st.fontSize : 14,
          line: st.lineHeight && st.lineHeight.unit === "PIXELS" && typeof st.lineHeight.value === "number" ? st.lineHeight.value : Math.round((typeof st.fontSize === "number" ? st.fontSize : 14) * 14 / 10)
        };
      } catch (e) {
      }
    }
    if (Object.keys(typography).length) out.typography = typography;
    const effects = {};
    for (const es of await localEffectStyles()) {
      try {
        if (typeof es.name !== "string" || es.name.indexOf("/") < 0) continue;
        effects[es.name] = (es.effects || []).map((e) => ({
          type: e.type || "DROP_SHADOW",
          color: rgbaToHex(e.color || {}),
          x: (e.offset || {}).x || 0,
          y: (e.offset || {}).y || 0,
          blur: e.radius || 0,
          spread: e.spread || 0
        }));
      } catch (e) {
      }
    }
    if (Object.keys(effects).length) out.effects = effects;
    return Object.keys(out).length ? out : null;
  }
  async function detectExistingPages() {
    await ensurePagesLoaded2();
    try {
      for (const pg of figma.root.children) {
        if (pg && typeof pg.getPluginData === "function" && pg.getPluginData(TAG) === "1" && pg.name !== "DSG \xB7 Components") return true;
      }
    } catch (e) {
    }
    return false;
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
      "slate/50": "#F8FAFC",
      "slate/75": "#F4F7FA",
      "slate/100": "#F1F5F9",
      "slate/150": "#E9EEF4",
      "slate/200": "#E2E8F0",
      "slate/250": "#D6DEE8",
      "slate/300": "#CBD5E1",
      "slate/400": "#94A3B8",
      "slate/500": "#64748B",
      "slate/600": "#475569",
      "slate/700": "#334155",
      "slate/800": "#1E293B",
      "slate/900": "#0F172A",
      "slate/950": "#020617",
      "gray/50": "#F9FAFB",
      "gray/75": "#F6F7F8",
      "gray/100": "#F3F4F6",
      "gray/150": "#ECEDF0",
      "gray/200": "#E5E7EB",
      "gray/250": "#DBDEE3",
      "gray/300": "#D1D5DB",
      "gray/400": "#9CA3AF",
      "gray/500": "#6B7280",
      "gray/600": "#4B5563",
      "gray/700": "#374151",
      "gray/800": "#1F2937",
      "gray/850": "#18202F",
      "gray/900": "#111827",
      "gray/950": "#030712",
      "zinc/50": "#FAFAFA",
      "zinc/100": "#F4F4F5",
      "zinc/200": "#E4E4E7",
      "zinc/300": "#D4D4D8",
      "zinc/400": "#A1A1AA",
      "zinc/500": "#71717A",
      "zinc/600": "#52525B",
      "zinc/700": "#3F3F46",
      "zinc/800": "#27272A",
      "zinc/900": "#18181B",
      "zinc/950": "#09090B",
      "neutral/50": "#FAFAFA",
      "neutral/100": "#F5F5F5",
      "neutral/200": "#E5E5E5",
      "neutral/300": "#D4D4D4",
      "neutral/400": "#A3A3A3",
      "neutral/500": "#737373",
      "neutral/600": "#525252",
      "neutral/700": "#404040",
      "neutral/800": "#262626",
      "neutral/900": "#171717",
      "neutral/950": "#0A0A0A",
      "stone/50": "#FAFAF9",
      "stone/100": "#F5F5F4",
      "stone/200": "#E7E5E4",
      "stone/300": "#D6D3D1",
      "stone/400": "#A8A29E",
      "stone/500": "#78716C",
      "stone/600": "#57534E",
      "stone/700": "#44403C",
      "stone/800": "#292524",
      "stone/900": "#1C1917",
      "stone/950": "#0C0A09",
      "red/50": "#FEF2F2",
      "red/100": "#FEE2E2",
      "red/200": "#FECACA",
      "red/300": "#FCA5A5",
      "red/400": "#F87171",
      "red/500": "#EF4444",
      "red/600": "#DC2626",
      "red/700": "#B91C1C",
      "red/800": "#991B1B",
      "red/900": "#7F1D1D",
      "red/950": "#450A0A",
      "orange/50": "#FFF7ED",
      "orange/100": "#FFEDD5",
      "orange/200": "#FED7AA",
      "orange/300": "#FDBA74",
      "orange/400": "#FB923C",
      "orange/500": "#F97316",
      "orange/600": "#EA580C",
      "orange/700": "#C2410C",
      "orange/800": "#9A3412",
      "orange/900": "#7C2D12",
      "orange/950": "#431407",
      "amber/50": "#FFFBEB",
      "amber/100": "#FEF3C7",
      "amber/200": "#FDE68A",
      "amber/300": "#FCD34D",
      "amber/400": "#FBBF24",
      "amber/500": "#F59E0B",
      "amber/600": "#D97706",
      "amber/700": "#B45309",
      "amber/800": "#92400E",
      "amber/900": "#78350F",
      "amber/950": "#451A03",
      "yellow/50": "#FEFCE8",
      "yellow/100": "#FEF9C3",
      "yellow/200": "#FEF08A",
      "yellow/300": "#FDE047",
      "yellow/400": "#FACC15",
      "yellow/500": "#EAB308",
      "yellow/600": "#CA8A04",
      "yellow/700": "#A16207",
      "yellow/800": "#854D0E",
      "yellow/900": "#713F12",
      "yellow/950": "#422006",
      "lime/50": "#F7FEE7",
      "lime/100": "#ECFCCB",
      "lime/200": "#D9F99D",
      "lime/300": "#BEF264",
      "lime/400": "#A3E635",
      "lime/500": "#84CC16",
      "lime/600": "#65A30D",
      "lime/700": "#4D7C0F",
      "lime/800": "#3F6212",
      "lime/900": "#365314",
      "lime/950": "#1A2E05",
      "green/50": "#F0FDF4",
      "green/100": "#DCFCE7",
      "green/200": "#BBF7D0",
      "green/300": "#86EFAC",
      "green/400": "#4ADE80",
      "green/500": "#22C55E",
      "green/600": "#16A34A",
      "green/700": "#15803D",
      "green/800": "#166534",
      "green/900": "#14532D",
      "green/950": "#052E16",
      "emerald/50": "#ECFDF5",
      "emerald/100": "#D1FAE5",
      "emerald/200": "#A7F3D0",
      "emerald/300": "#6EE7B7",
      "emerald/400": "#34D399",
      "emerald/500": "#10B981",
      "emerald/600": "#059669",
      "emerald/700": "#047857",
      "emerald/800": "#065F46",
      "emerald/900": "#064E3B",
      "emerald/950": "#022C22",
      "teal/50": "#F0FDFA",
      "teal/100": "#CCFBF1",
      "teal/200": "#99F6E4",
      "teal/300": "#5EEAD4",
      "teal/400": "#2DD4BF",
      "teal/500": "#14B8A6",
      "teal/600": "#0D9488",
      "teal/700": "#0F766E",
      "teal/800": "#115E59",
      "teal/900": "#134E4A",
      "teal/950": "#042F2E",
      "cyan/50": "#ECFEFF",
      "cyan/100": "#CFFAFE",
      "cyan/200": "#A5F3FC",
      "cyan/300": "#67E8F9",
      "cyan/400": "#22D3EE",
      "cyan/500": "#06B6D4",
      "cyan/600": "#0891B2",
      "cyan/700": "#0E7490",
      "cyan/800": "#155E75",
      "cyan/900": "#164E63",
      "cyan/950": "#083344",
      "sky/50": "#F0F9FF",
      "sky/100": "#E0F2FE",
      "sky/150": "#CDECFE",
      "sky/200": "#BAE6FD",
      "sky/300": "#7DD3FC",
      "sky/400": "#38BDF8",
      "sky/500": "#0EA5E9",
      "sky/600": "#0284C7",
      "sky/700": "#0369A1",
      "sky/800": "#075985",
      "sky/900": "#0C4A6E",
      "sky/950": "#082F49",
      "blue/50": "#EFF6FF",
      "blue/100": "#DBEAFE",
      "blue/200": "#BFDBFE",
      "blue/300": "#93C5FD",
      "blue/400": "#60A5FA",
      "blue/500": "#3B82F6",
      "blue/600": "#2563EB",
      "blue/700": "#1D4ED8",
      "blue/800": "#1E40AF",
      "blue/900": "#1E3A8A",
      "blue/950": "#172554",
      "indigo/50": "#EEF2FF",
      "indigo/100": "#E0E7FF",
      "indigo/200": "#C7D2FE",
      "indigo/300": "#A5B4FC",
      "indigo/400": "#818CF8",
      "indigo/500": "#6366F1",
      "indigo/600": "#4F46E5",
      "indigo/700": "#4338CA",
      "indigo/800": "#3730A3",
      "indigo/900": "#312E81",
      "indigo/950": "#1E1B4B",
      "violet/50": "#F5F3FF",
      "violet/100": "#EDE9FE",
      "violet/200": "#DDD6FE",
      "violet/300": "#C4B5FD",
      "violet/400": "#A78BFA",
      "violet/500": "#8B5CF6",
      "violet/600": "#7C3AED",
      "violet/700": "#6D28D9",
      "violet/800": "#5B21B6",
      "violet/900": "#4C1D95",
      "violet/950": "#2E1065",
      "purple/50": "#FAF5FF",
      "purple/100": "#F3E8FF",
      "purple/200": "#E9D5FF",
      "purple/300": "#D8B4FE",
      "purple/400": "#C084FC",
      "purple/500": "#A855F7",
      "purple/600": "#9333EA",
      "purple/700": "#7E22CE",
      "purple/800": "#6B21A8",
      "purple/900": "#581C87",
      "purple/950": "#3B0764",
      "fuchsia/50": "#FDF4FF",
      "fuchsia/100": "#FAE8FF",
      "fuchsia/200": "#F5D0FE",
      "fuchsia/300": "#F0ABFC",
      "fuchsia/400": "#E879F9",
      "fuchsia/500": "#D946EF",
      "fuchsia/600": "#C026D3",
      "fuchsia/700": "#A21CAF",
      "fuchsia/800": "#86198F",
      "fuchsia/900": "#701A75",
      "fuchsia/950": "#4A044E",
      "pink/50": "#FDF2F8",
      "pink/100": "#FCE7F3",
      "pink/200": "#FBCFE8",
      "pink/300": "#F9A8D4",
      "pink/400": "#F472B6",
      "pink/500": "#EC4899",
      "pink/600": "#DB2777",
      "pink/700": "#BE185D",
      "pink/800": "#9D174D",
      "pink/900": "#831843",
      "pink/950": "#500724",
      "rose/50": "#FFF1F2",
      "rose/100": "#FFE4E6",
      "rose/200": "#FECDD3",
      "rose/300": "#FDA4AF",
      "rose/400": "#FB7185",
      "rose/500": "#F43F5E",
      "rose/600": "#E11D48",
      "rose/700": "#BE123C",
      "rose/800": "#9F1239",
      "rose/900": "#881337",
      "rose/950": "#4C0519",
      "brown/50": "#FDF8F6",
      "brown/100": "#F2E8E5",
      "brown/200": "#EADDD7",
      "brown/300": "#E0CEC7",
      "brown/400": "#D2BAB0",
      "brown/500": "#BFA094",
      "brown/600": "#A18072",
      "brown/700": "#977669",
      "brown/800": "#846358",
      "brown/900": "#43302B",
      "brown/950": "#3E1F0D",
      "light-blue/50": "#F0F9FF",
      "light-blue/100": "#E0F2FE",
      "light-blue/200": "#BAE6FD",
      "light-blue/300": "#7DD3FC",
      "light-blue/400": "#38BDF8",
      "light-blue/500": "#0EA5E9",
      "light-blue/600": "#0284C7",
      "light-blue/700": "#0369A1",
      "light-blue/800": "#075985",
      "light-blue/900": "#0C4A6E",
      "light-blue/950": "#082F49",
      "warm-gray/50": "#FAFAF9",
      "warm-gray/100": "#F5F5F4",
      "warm-gray/200": "#E7E5E4",
      "warm-gray/300": "#D6D3D1",
      "warm-gray/400": "#A8A29E",
      "warm-gray/500": "#78716C",
      "warm-gray/600": "#57534E",
      "warm-gray/700": "#44403C",
      "warm-gray/800": "#292524",
      "warm-gray/900": "#1C1917",
      "warm-gray/950": "#0C0A09",
      "true-gray/50": "#FAFAFA",
      "true-gray/100": "#F5F5F5",
      "true-gray/200": "#E5E5E5",
      "true-gray/300": "#D4D4D4",
      "true-gray/400": "#A3A3A3",
      "true-gray/500": "#737373",
      "true-gray/600": "#525252",
      "true-gray/700": "#404040",
      "true-gray/800": "#262626",
      "true-gray/900": "#171717",
      "true-gray/950": "#0A0A0A",
      "cool-gray/50": "#F9FAFB",
      "cool-gray/100": "#F3F4F6",
      "cool-gray/200": "#E5E7EB",
      "cool-gray/300": "#D1D5DB",
      "cool-gray/400": "#9CA3AF",
      "cool-gray/500": "#6B7280",
      "cool-gray/600": "#4B5563",
      "cool-gray/700": "#374151",
      "cool-gray/800": "#1F2937",
      "cool-gray/900": "#111827",
      "cool-gray/950": "#030712",
      "blue-gray/50": "#F8FAFC",
      "blue-gray/100": "#F1F5F9",
      "blue-gray/200": "#E2E8F0",
      "blue-gray/300": "#CBD5E1",
      "blue-gray/400": "#94A3B8",
      "blue-gray/500": "#64748B",
      "blue-gray/600": "#475569",
      "blue-gray/700": "#334155",
      "blue-gray/800": "#1E293B",
      "blue-gray/900": "#0F172A",
      "blue-gray/950": "#020617",
      "base/white": "#FFFFFF",
      "base/gray": "#8C8C8C",
      "base/black": "#000000",
      "company/elabram-blue": "#252461",
      "company/elabram-orange": "#F15A29",
      "company/elabram-yellow": "#FFF100",
      "illustration/skin-a1": "#FFC4C3",
      "illustration/skin-a2": "#FFA8A7",
      "illustration/skin-a3": "#F28F8F",
      "illustration/skin-a4": "#B16668",
      "illustration/skin-b1": "#FFBDA7",
      "illustration/skin-b2": "#F0997A",
      "illustration/skin-b3": "#F28F8F",
      "illustration/skin-b4": "#B16668",
      "illustration/skin-c1": "#F28F8F",
      "illustration/skin-c2": "#B16668",
      "illustration/skin-c3": "#FFA8A7",
      "illustration/skin-d1": "#C8856A",
      "illustration/skin-d2": "#AF6152",
      "illustration/skin-d3": "#FFA8A7",
      "illustration/skin-e1": "#B16668",
      "illustration/skin-e2": "#9A4A4D",
      "illustration/skin-e3": "#F28F8F",
      "illustration/hair-1": "#263238",
      "illustration/hair-2": "#E0E0E0",
      "illustration/hair-3": "#F0997A",
      "illustration/hair-4": "#FFBDA7",
      "other/proto-backdrop": "#000000",
      "other/white-40%": "#FFFFFF",
      "other/white-25%": "#FFFFFF",
      "social/facebook": "#1877F2",
      "social/instagram-gd-1": "#FAAD4F",
      "social/instagram-gd-2": "#DD2A7B",
      "social/instagram-gd-3": "#9537B0",
      "social/instagram-gd-4": "#515BD4",
      "social/tiktok-1": "#00F7EF",
      "social/tiktok-2": "#FF004F",
      "social/youtube": "#FF0209",
      "social/linkedin": "#007EBB"
    },
    number: {
      "stroke/none": 0,
      "stroke/thin": 1,
      "stroke/regular": 2,
      "radius/none": 0,
      "radius/md": 6,
      "radius/lg": 8,
      "radius/full": 9999,
      "radius/figma-frame": 16,
      "radius/figma-section": 32
    }
  };

  // design/foundations/semantic.ts
  var semantic_default = {
    "system/text-mute": { Light: "gray/400", Dark: "gray/500" },
    "system/text-body": { Light: "gray/600", Dark: "gray/400" },
    "system/text-head": { Light: "gray/800", Dark: "gray/100" },
    "system/surface-soft": { Light: "gray/50", Dark: "gray/950" },
    "system/surface-medium": { Light: "gray/75", Dark: "gray/850" },
    "system/surface-strong": { Light: "gray/100", Dark: "gray/800" },
    "system/border-soft": { Light: "gray/200", Dark: "gray/800" },
    "system/border-medium": { Light: "gray/250", Dark: "gray/800" },
    "system/border-strong": { Light: "gray/300", Dark: "gray/700" },
    "neutral/muted": { Light: "gray/200", Dark: "gray/800" },
    "neutral/pure-white": { Light: "base/white", Dark: "gray/900" },
    "neutral/pure-black": { Light: "base/black", Dark: "gray/100" },
    "neutral/pure-gray": { Light: "base/gray", Dark: "base/gray" },
    "brand/brand": { Light: "blue/500", Dark: "blue/300" },
    "brand/brand-strong": { Light: "blue/700", Dark: "blue/500" },
    "brand/brand-surface-soft": { Light: "blue/100", Dark: "blue/950" },
    "brand/brand-surface-strong": { Light: "blue/200", Dark: "blue/800" },
    "brand/accent": { Light: "purple/500", Dark: "purple/300" },
    "brand/accent-strong": { Light: "purple/700", Dark: "purple/500" },
    "brand/accent-surface-soft": { Light: "purple/100", Dark: "purple/950" },
    "brand/accent-surface-strong": { Light: "purple/200", Dark: "purple/800" },
    "brand/elabram-blue": { Light: "company/elabram-blue", Dark: "gray/50" },
    "brand/elabram-orange": { Light: "company/elabram-orange", Dark: "company/elabram-orange" },
    "brand/elabram-yellow": { Light: "company/elabram-yellow", Dark: "company/elabram-yellow" },
    "semantic/success": { Light: "green/500", Dark: "green/400" },
    "semantic/success-strong": { Light: "green/700", Dark: "green/500" },
    "semantic/success-surface-soft": { Light: "green/100", Dark: "green/950" },
    "semantic/success-surface-strong": { Light: "green/200", Dark: "green/800" },
    "semantic/warning": { Light: "amber/500", Dark: "amber/400" },
    "semantic/warning-strong": { Light: "amber/700", Dark: "amber/500" },
    "semantic/warning-surface-soft": { Light: "amber/100", Dark: "amber/950" },
    "semantic/warning-surface-strong": { Light: "amber/200", Dark: "amber/800" },
    "semantic/error": { Light: "red/500", Dark: "red/400" },
    "semantic/error-strong": { Light: "red/700", Dark: "red/500" },
    "semantic/error-surface-soft": { Light: "red/100", Dark: "red/950" },
    "semantic/error-surface-strong": { Light: "red/200", Dark: "red/800" },
    "semantic/info": { Light: "sky/500", Dark: "sky/400" },
    "semantic/info-strong": { Light: "sky/700", Dark: "sky/500" },
    "semantic/info-surface-soft": { Light: "sky/100", Dark: "sky/950" },
    "semantic/info-surface-strong": { Light: "sky/200", Dark: "sky/800" },
    "semantic/sem-teal": { Light: "teal/500", Dark: "teal/400" },
    "semantic/sem-teal-strong": { Light: "teal/700", Dark: "teal/500" },
    "semantic/sem-teal-surface-soft": { Light: "teal/100", Dark: "teal/950" },
    "semantic/sem-teal-surface-strong": { Light: "teal/200", Dark: "teal/800" },
    "semantic/sem-lime": { Light: "lime/500", Dark: "lime/400" },
    "semantic/sem-lime-strong": { Light: "lime/700", Dark: "lime/500" },
    "semantic/sem-lime-surface-soft": { Light: "lime/100", Dark: "lime/950" },
    "semantic/sem-lime-surface-strong": { Light: "lime/200", Dark: "lime/800" },
    "semantic/sem-indigo": { Light: "indigo/500", Dark: "indigo/400" },
    "semantic/sem-indigo-strong": { Light: "indigo/700", Dark: "indigo/500" },
    "semantic/sem-indigo-surface-soft": { Light: "indigo/100", Dark: "indigo/950" },
    "semantic/sem-indigo-surface-strong": { Light: "indigo/200", Dark: "indigo/800" },
    "semantic/sem-yellow": { Light: "yellow/400", Dark: "yellow/300" },
    "semantic/sem-yellow-strong": { Light: "yellow/700", Dark: "yellow/500" },
    "semantic/sem-yellow-surface-soft": { Light: "yellow/100", Dark: "yellow/950" },
    "semantic/sem-yellow-surface-strong": { Light: "yellow/200", Dark: "yellow/800" },
    "semantic/sem-sky": { Light: "sky/500", Dark: "sky/400" },
    "semantic/sem-sky-strong": { Light: "sky/700", Dark: "sky/500" },
    "semantic/sem-sky-surface-soft": { Light: "sky/100", Dark: "sky/950" },
    "semantic/sem-sky-surface-med": { Light: "sky/150", Dark: "sky/900" },
    "semantic/sem-sky-surface-strong": { Light: "sky/200", Dark: "sky/800" },
    "component/button-hover": { Light: "blue/600", Dark: "blue/400" },
    "component/sidebar-active": { Light: "blue/900", Dark: "blue/900" },
    "component/sidebar-background": { Light: "blue/950", Dark: "gray/900" },
    "component/button-tonal": { Light: "blue/50", Dark: "blue/900" },
    "component/button-tonal-hover": { Light: "blue/100", Dark: "blue/950" },
    "component/flag-id-red": { Light: "red/500", Dark: "red/500" },
    "component/flag-id-white": { Light: "base/white", Dark: "base/white" },
    "component/embed-topbar": { Light: "true-gray/800", Dark: "true-gray/800" },
    "component/embed-text": { Light: "base/white", Dark: "base/white" },
    "component/embed-darken": { Light: "true-gray/950", Dark: "true-gray/950" },
    "component/embed-separator": { Light: "true-gray/500", Dark: "true-gray/500" },
    "component/embed-canvas": { Light: "true-gray/600", Dark: "true-gray/600" },
    "component/embed-text-mute": { Light: "true-gray/400", Dark: "true-gray/400" },
    "gradient/gd-brand-strong-start": { Light: "blue/400", Dark: "blue/200" },
    "gradient/gd-brand-strong-end": { Light: "blue/600", Dark: "blue/400" },
    "gradient/gd-green-strong-start": { Light: "green/400", Dark: "green/200" },
    "gradient/gd-green-strong-end": { Light: "green/600", Dark: "green/400" },
    "gradient/gd-amber-start": { Light: "amber/400", Dark: "amber/200" },
    "gradient/gd-amber-end": { Light: "amber/600", Dark: "amber/400" },
    "gradient/gd-red-strong-start": { Light: "red/400", Dark: "red/200" },
    "gradient/gd-red-strong-end": { Light: "red/600", Dark: "red/400" },
    "gradient/gd-sky-start": { Light: "sky/400", Dark: "sky/200" },
    "gradient/gd-sky-end": { Light: "sky/600", Dark: "sky/400" },
    "gradient/gd-elabram-blue": { Light: "company/elabram-blue", Dark: "company/elabram-blue" },
    "gradient/gd-elabram-orange": { Light: "company/elabram-orange", Dark: "company/elabram-orange" },
    "gradient/gd-elabram-yellow": { Light: "company/elabram-yellow", Dark: "company/elabram-yellow" },
    "gradient/gd-elabram-ai-1": { Light: "teal/300", Dark: "teal/300" },
    "gradient/gd-elabram-ai-2": { Light: "indigo/500", Dark: "indigo/500" },
    "gradient/gd-elabram-ai-3": { Light: "pink/500", Dark: "pink/500" },
    "gradient/gd-elabram-ai-4": { Light: "orange/500", Dark: "orange/500" },
    "gradient/gd-elabram-ai-5": { Light: "yellow/300", Dark: "yellow/300" },
    "gradient/gd-mute-soft-start": { Light: "gray/200", Dark: "gray/200" },
    "gradient/gd-mute-soft-end": { Light: "gray/400", Dark: "gray/400" },
    "gradient/gd-mute-strong-start": { Light: "gray/300", Dark: "gray/300" },
    "gradient/gd-mute-strong-end": { Light: "gray/500", Dark: "gray/500" },
    "gradient/gd-brand-soft-start": { Light: "blue/200", Dark: "blue/100" },
    "gradient/gd-brand-soft-end": { Light: "blue/400", Dark: "blue/300" },
    "gradient/gd-indigo-start": { Light: "indigo/400", Dark: "indigo/200" },
    "gradient/gd-indigo-end": { Light: "indigo/600", Dark: "indigo/400" },
    "gradient/gd-green-soft-start": { Light: "green/200", Dark: "green/100" },
    "gradient/gd-green-soft-end": { Light: "green/400", Dark: "green/300" },
    "gradient/gd-red-soft-start": { Light: "red/200", Dark: "red/100" },
    "gradient/gd-red-soft-end": { Light: "red/400", Dark: "red/300" },
    "illustration/skin-light-base": { Light: "illustration/skin-a1", Dark: "illustration/skin-a1" },
    "illustration/skin-light-shadow": { Light: "illustration/skin-a2", Dark: "illustration/skin-a2" },
    "illustration/skin-light-tongue": { Light: "illustration/skin-a3", Dark: "illustration/skin-a3" },
    "illustration/skin-light-mouth": { Light: "illustration/skin-a4", Dark: "illustration/skin-a4" },
    "illustration/skin-fair-base": { Light: "illustration/skin-b1", Dark: "illustration/skin-b1" },
    "illustration/skin-fair-shadow": { Light: "illustration/skin-b2", Dark: "illustration/skin-b2" },
    "illustration/skin-fair-tongue": { Light: "illustration/skin-b3", Dark: "illustration/skin-b3" },
    "illustration/skin-fair-mouth": { Light: "illustration/skin-b4", Dark: "illustration/skin-b4" },
    "illustration/skin-med-base": { Light: "illustration/skin-c1", Dark: "illustration/skin-c1" },
    "illustration/skin-med-shadow": { Light: "illustration/skin-c2", Dark: "illustration/skin-c2" },
    "illustration/skin-med-tongue": { Light: "illustration/skin-c3", Dark: "illustration/skin-c3" },
    "illustration/skin-brown-base": { Light: "illustration/skin-d1", Dark: "illustration/skin-d1" },
    "illustration/skin-brown-shadow": { Light: "illustration/skin-d2", Dark: "illustration/skin-d2" },
    "illustration/skin-brown-tongue": { Light: "illustration/skin-d3", Dark: "illustration/skin-d3" },
    "illustration/skin-dark-base": { Light: "illustration/skin-e1", Dark: "illustration/skin-e1" },
    "illustration/skin-dark-shadow": { Light: "illustration/skin-e2", Dark: "illustration/skin-e2" },
    "illustration/skin-dark-tongue": { Light: "illustration/skin-e3", Dark: "illustration/skin-e3" },
    "illustration/hair-black": { Light: "illustration/hair-1", Dark: "illustration/hair-1" },
    "illustration/hair-white": { Light: "illustration/hair-2", Dark: "illustration/hair-2" },
    "illustration/hair-red": { Light: "illustration/hair-3", Dark: "illustration/hair-3" },
    "illustration/hair-blonde": { Light: "illustration/hair-4", Dark: "illustration/hair-4" },
    "other/proto-arrow-base": { Light: "red/500", Dark: "red/500" },
    "other/proto-arrow-shadow": { Light: "red/700", Dark: "red/700" },
    "other/proto-backdrop": { Light: "other/proto-backdrop", Dark: "other/proto-backdrop" },
    "other/figma-section": { Light: "slate/300", Dark: "slate/700" },
    "other/figma-bg-title": { Light: "slate/100", Dark: "slate/950" },
    "other/white-40%": { Light: "other/white-40%", Dark: "other/white-40%" },
    "other/white-25%": { Light: "other/white-25%", Dark: "other/white-25%" },
    "social/social-white": { Light: "base/white", Dark: "base/white" },
    "social/social-black": { Light: "base/black", Dark: "base/black" },
    "social/facebook": { Light: "social/facebook", Dark: "social/facebook" },
    "social/instagram-gd-1": { Light: "social/instagram-gd-1", Dark: "social/instagram-gd-1" },
    "social/instagram-gd-2": { Light: "social/instagram-gd-2", Dark: "social/instagram-gd-2" },
    "social/instagram-gd-3": { Light: "social/instagram-gd-3", Dark: "social/instagram-gd-3" },
    "social/instagram-gd-4": { Light: "social/instagram-gd-4", Dark: "social/instagram-gd-4" },
    "social/tiktok-1": { Light: "social/tiktok-1", Dark: "social/tiktok-1" },
    "social/tiktok-2": { Light: "social/tiktok-2", Dark: "social/tiktok-2" },
    "social/youtube": { Light: "social/youtube", Dark: "social/youtube" },
    "social/linkedin": { Light: "social/linkedin", Dark: "social/linkedin" },
    "component/set-border": { Light: "violet/500", Dark: "violet/300" }
  };

  // design/foundations/dimensions.ts
  var dimensions_default = {
    "space/none": { Standard: 0, Compact: 0 },
    "space/3xs": { Standard: 2, Compact: 2 },
    "space/xxs": { Standard: 4, Compact: 2 },
    "space/xs": { Standard: 6, Compact: 4 },
    "space/sm": { Standard: 8, Compact: 6 },
    "space/md": { Standard: 10, Compact: 8 },
    "space/lg": { Standard: 12, Compact: 8 },
    "space/xl": { Standard: 14, Compact: 10 },
    "space/xxl": { Standard: 16, Compact: 12 },
    "space/3xl": { Standard: 32, Compact: 24 }
  };

  // design/foundations/typography.ts
  var typography_default = {
    "label/sm": { family: "sans", weight: 400, size: 11, line: 16 },
    "label/sm-bold": { family: "sans", weight: 700, size: 11, line: 16 },
    "body/sm": { family: "sans", weight: 400, size: 12, line: 16 },
    "body/sm-bold": { family: "sans", weight: 700, size: 12, line: 16 },
    "body/md": { family: "sans", weight: 400, size: 14, line: 20 },
    "body/md-bold": { family: "sans", weight: 700, size: 14, line: 20 },
    "body/lg": { family: "sans", weight: 400, size: 16, line: 24 },
    "body/lg-bold": { family: "sans", weight: 700, size: 16, line: 24 },
    "title/md": { family: "sans", weight: 400, size: 18, line: 24 },
    "title/md-bold": { family: "sans", weight: 700, size: 18, line: 24 },
    "title/lg": { family: "sans", weight: 400, size: 22, line: 28 },
    "title/lg-bold": { family: "sans", weight: 700, size: 22, line: 28 }
  };

  // design/foundations/effects.ts
  var effects_default = {
    "shadow/sm": [{ type: "DROP_SHADOW", x: 0, y: 1, blur: 2, color: "#0000000d" }],
    "shadow/base": [
      { type: "DROP_SHADOW", x: 0, y: 1, blur: 2, color: "#0000000f" },
      { type: "DROP_SHADOW", x: 0, y: 1, blur: 3, color: "#0000001a" }
    ],
    "shadow/md": [
      { type: "DROP_SHADOW", x: 0, y: 2, blur: 4, color: "#0000000f" },
      { type: "DROP_SHADOW", x: 0, y: 4, blur: 6, color: "#0000001a" }
    ],
    "shadow/smooth": [
      { type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 1, color: "#00000005" },
      { type: "DROP_SHADOW", x: 0, y: 2, blur: 16, color: "#212b3614" }
    ],
    // Focus-state rings — flat colored halo (no offset/blur, 3px spread).
    "ring/focus": [{ type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 3, color: "#DBEAFEff" }],
    "ring/error": [{ type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 3, color: "#FEE2E2ff" }],
    "ring/success": [{ type: "DROP_SHADOW", x: 0, y: 0, blur: 0, spread: 3, color: "#DCFCE7ff" }]
  };

  // design/foundations/paint-styles.ts
  var T = (bare) => `gradient/${bare}`;
  var pair = (name, from, to) => ({
    name,
    stops: [
      { token: T(from), position: 0 },
      { token: T(to), position: 1 }
    ]
  });
  var multi = (name, bares) => ({
    name,
    stops: bares.map((b, i) => ({ token: T(b), position: bares.length === 1 ? 0 : i / (bares.length - 1) }))
  });
  var AI = ["gd-elabram-ai-1", "gd-elabram-ai-2", "gd-elabram-ai-3", "gd-elabram-ai-4", "gd-elabram-ai-5"];
  var paintStyles = [
    pair("Grad Mute Soft", "gd-mute-soft-start", "gd-mute-soft-end"),
    pair("Grad Mute Strong", "gd-mute-strong-start", "gd-mute-strong-end"),
    pair("Grad Brand Soft", "gd-brand-soft-start", "gd-brand-soft-end"),
    pair("Grad Brand Strong", "gd-brand-strong-start", "gd-brand-strong-end"),
    pair("Grad Green Soft", "gd-green-soft-start", "gd-green-soft-end"),
    pair("Grad Green Strong", "gd-green-strong-start", "gd-green-strong-end"),
    pair("Grad Amber", "gd-amber-start", "gd-amber-end"),
    pair("Grad Red Soft", "gd-red-soft-start", "gd-red-soft-end"),
    pair("Grad Red Strong", "gd-red-strong-start", "gd-red-strong-end"),
    pair("Grad Indigo", "gd-indigo-start", "gd-indigo-end"),
    pair("Grad Sky", "gd-sky-start", "gd-sky-end"),
    pair("Grad Elabram Accent", "gd-elabram-blue", "gd-elabram-orange"),
    multi("Grad Elabram AI Outlined", AI),
    multi("Grad Elabram AI Filled", AI),
    {
      name: "Grad Instagram",
      stops: [
        { hex: "#f09433", position: 0 },
        { hex: "#e6683c", position: 0.25 },
        { hex: "#dc2743", position: 0.5 },
        { hex: "#cc2366", position: 0.75 },
        { hex: "#bc1888", position: 1 }
      ]
    }
  ];
  var paint_styles_default = paintStyles;

  // design/foundations/index.ts
  var foundations_default = { primitives: primitives_default, semantic: semantic_default, dimensions: dimensions_default, typography: typography_default, effects: effects_default, paintStyles: paint_styles_default };

  // design/components/icon.ts
  var GLYPHS = [
    "plus",
    "minus",
    "x",
    "check",
    "chevron-down",
    "chevron-up",
    "chevron-left",
    "chevron-right",
    "folder",
    "search",
    "settings",
    "user",
    "bell",
    "edit",
    "trash",
    "dots",
    "dots-vertical",
    "info-circle",
    "circle-check",
    "circle-x",
    "circle-plus",
    "alert-triangle",
    "layout-grid",
    "bolt",
    "loader-2",
    "arrow-right",
    "eye",
    "calendar",
    "lock",
    "mail",
    // Editor toolbar + password reveal (real geometry in src/icons.extra.ts) — instanced by
    // RichTextEditor (toolbar) & FormInputUsed (eye-off). Adding them here lets those components
    // place an Icon INSTANCE instead of a raw glyph.
    "eye-off",
    "arrow-back-up",
    "arrow-forward-up",
    "bold",
    "italic",
    "underline",
    "align-left",
    "align-center",
    "align-right",
    "align-justified",
    "indent-increase",
    "indent-decrease",
    "list",
    "list-numbers",
    "link",
    "unlink",
    // Fase C2 (layout components): table-column sort glyph + first/last-page paginators.
    "arrows-sort",
    "chevrons-left",
    "chevrons-right"
  ];
  var v = (glyph) => ({
    props: { glyph },
    node: {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      children: [{ kind: "icon", glyph, size: 20, color: "system/text-head" }]
    }
  });
  var icon_default = {
    name: "Icon",
    section: "Foundations",
    description: "A single Tabler glyph rendered as a real vector. Swap any instance to another glyph.",
    usage: "Anywhere an icon is needed \u2014 inside buttons, inputs, chips, menus and breadcrumbs.",
    props: { glyph: GLYPHS },
    properties: ["Glyph", "Color"],
    variants: GLYPHS.map(v)
  };

  // design/components/button.ts
  var white = "neutral/pure-white";
  var brand = "brand/brand";
  var mute = "system/text-mute";
  var muted = ["neutral/muted", "#E5E7EB"];
  var brandBorder = ["brand/brand", "stroke/thin", "#3B82F6", 1];
  var mutedBorder = ["system/border-medium", "stroke/thin", "#DBDEE3", 1];
  var v2 = (type, state, fill, ink, opts = {}) => ({
    props: { type, state },
    node: __spreadProps(__spreadValues(__spreadValues(__spreadValues({
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: ["space/sm", "space/lg"],
      gap: ["space/sm", 8],
      radius: ["radius/md", 6]
    }, fill ? { fill } : {}), opts.stroke ? { stroke: opts.stroke } : {}), opts.effect ? { effect: opts.effect } : {}), {
      children: [
        { kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink },
        { kind: "text", value: "Button", style: "body/md-bold", color: ink },
        { kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink }
      ]
    })
  });
  var button_default = {
    name: "Button",
    section: "Actions",
    description: "Primary interactive element for triggering an action, with optional leading and trailing icons.",
    usage: "Filled for the primary action; Outlined or Tonal for secondary; Ghost for tertiary.",
    // `props` drives the Figma variant grid; `properties` + `nested` are showcase metadata only.
    props: { type: ["Filled", "Outlined", "Tonal", "Elevated", "Ghost"], state: ["Default", "Hover", "Disabled"] },
    properties: ["Type", "State", "Label", "Has Icon Left", "Has Icon Right", "Icon Left", "Icon Right"],
    variants: [
      v2("Filled", "Default", ["brand/brand", "#3B82F6"], white),
      v2("Filled", "Hover", ["component/button-hover", "#2563EB"], white),
      v2("Filled", "Disabled", muted, mute),
      v2("Outlined", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { stroke: brandBorder }),
      v2("Outlined", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand, { stroke: brandBorder }),
      v2("Outlined", "Disabled", ["neutral/pure-white", "#FFFFFF"], mute, { stroke: mutedBorder }),
      v2("Tonal", "Default", ["component/button-tonal", "#EFF6FF"], brand),
      v2("Tonal", "Hover", ["component/button-tonal-hover", "#DBEAFE"], brand),
      v2("Tonal", "Disabled", muted, mute),
      v2("Elevated", "Default", ["neutral/pure-white", "#FFFFFF"], brand, { effect: "shadow/base" }),
      v2("Elevated", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand, { effect: "shadow/md" }),
      v2("Elevated", "Disabled", muted, mute),
      v2("Ghost", "Default", null, brand),
      v2("Ghost", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand),
      v2("Ghost", "Disabled", null, mute)
    ]
  };

  // design/components/icon-button.ts
  var white2 = "neutral/pure-white";
  var brand2 = "brand/brand";
  var mute2 = "system/text-mute";
  var muted2 = ["neutral/muted", "#E5E7EB"];
  var brandBorder2 = ["brand/brand", "stroke/thin", "#3B82F6", 1];
  var mutedBorder2 = ["system/border-medium", "stroke/thin", "#DBDEE3", 1];
  var v3 = (type, state, fill, ink, opts = {}) => ({
    props: { type, state },
    node: __spreadProps(__spreadValues(__spreadValues(__spreadValues({
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: ["space/sm", "space/sm"],
      radius: ["radius/md", 6]
    }, fill ? { fill } : {}), opts.stroke ? { stroke: opts.stroke } : {}), opts.effect ? { effect: opts.effect } : {}), {
      children: [{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink }]
    })
  });
  var icon_button_default = {
    name: "IconButton",
    section: "Actions",
    description: "A square button containing only an icon \u2014 same styles and states as Button.",
    usage: "Compact actions in toolbars, cards and table rows. Always pair with a tooltip or aria-label.",
    props: { type: ["Filled", "Outlined", "Tonal", "Elevated", "Ghost"], state: ["Default", "Hover", "Disabled"] },
    properties: ["Type", "State", "Icon"],
    variants: [
      v3("Filled", "Default", ["brand/brand", "#3B82F6"], white2),
      v3("Filled", "Hover", ["component/button-hover", "#2563EB"], white2),
      v3("Filled", "Disabled", muted2, mute2),
      v3("Outlined", "Default", ["neutral/pure-white", "#FFFFFF"], brand2, { stroke: brandBorder2 }),
      v3("Outlined", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand2, { stroke: brandBorder2 }),
      v3("Outlined", "Disabled", ["neutral/pure-white", "#FFFFFF"], mute2, { stroke: mutedBorder2 }),
      v3("Tonal", "Default", ["component/button-tonal", "#EFF6FF"], brand2),
      v3("Tonal", "Hover", ["component/button-tonal-hover", "#DBEAFE"], brand2),
      v3("Tonal", "Disabled", muted2, mute2),
      v3("Elevated", "Default", ["neutral/pure-white", "#FFFFFF"], brand2, { effect: "shadow/base" }),
      v3("Elevated", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand2, { effect: "shadow/md" }),
      v3("Elevated", "Disabled", muted2, mute2),
      v3("Ghost", "Default", null, brand2),
      v3("Ghost", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand2),
      v3("Ghost", "Disabled", null, mute2)
    ]
  };

  // design/components/custom-button.ts
  var v4 = (state, fill, ink) => ({
    props: { state },
    node: {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: ["space/sm", "space/lg"],
      gap: ["space/sm", 8],
      radius: ["radius/md", 6],
      fill,
      children: [
        { kind: "instance", component: "Icon", props: { glyph: "folder" }, iconColor: ink },
        { kind: "text", value: "Button", style: "body/md-bold", color: ink },
        { kind: "instance", component: "Icon", props: { glyph: "chevron-down" }, iconColor: ink }
      ]
    }
  });
  var custom_button_default = {
    name: "CustomButton",
    section: "Actions",
    description: "A neutral, low-emphasis button with no brand color; turns muted gray on hover.",
    usage: "Breadcrumb segments and subtle, secondary navigation.",
    props: { state: ["Default", "Hover"] },
    properties: ["State", "Label", "Has Icon Left", "Has Icon Right", "Icon Left", "Icon Right"],
    variants: [
      v4("Default", ["system/surface-strong", "#F3F4F6"], "system/text-body"),
      v4("Hover", ["neutral/muted", "#E5E7EB"], "system/text-head")
    ]
  };

  // design/components/split-button.ts
  var white3 = "neutral/pure-white";
  var brand3 = "brand/brand";
  var mute3 = "system/text-mute";
  var muted3 = ["neutral/muted", "#E5E7EB"];
  var brandBorder3 = ["brand/brand", "stroke/thin", "#3B82F6", 1];
  var mutedBorder3 = ["system/border-medium", "stroke/thin", "#DBDEE3", 1];
  var inst = (glyph, ink) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: 18 });
  var primary = (ink) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/sm", "space/lg"],
    gap: ["space/sm", 8],
    children: [
      inst("plus", ink),
      { kind: "text", value: "Button", style: "body/md-bold", color: ink }
    ]
  });
  var dropdown = (ink) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/sm", "space/sm"],
    children: [inst("chevron-down", ink)]
  });
  var v5 = (type, state, fill, ink, opts = {}) => ({
    props: { type, state },
    node: __spreadProps(__spreadValues(__spreadValues({
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      radius: ["radius/md", 6]
    }, fill ? { fill } : {}), opts.stroke ? { stroke: opts.stroke } : {}), {
      children: [primary(ink), { kind: "box", w: 1, h: 20, fill: [ink, "#FFFFFF"] }, dropdown(ink)]
    })
  });
  var split_button_default = {
    name: "SplitButton",
    section: "Actions",
    description: "A primary action joined to a dropdown trigger that reveals related variants.",
    usage: "When one action is clearly primary but offers a few alternatives.",
    props: { type: ["Filled", "Outlined", "Tonal"], state: ["Default", "Hover", "Disabled"] },
    properties: ["Type", "State"],
    variants: [
      v5("Filled", "Default", ["brand/brand", "#3B82F6"], white3),
      v5("Filled", "Hover", ["component/button-hover", "#2563EB"], white3),
      v5("Filled", "Disabled", muted3, mute3),
      v5("Outlined", "Default", ["neutral/pure-white", "#FFFFFF"], brand3, { stroke: brandBorder3 }),
      v5("Outlined", "Hover", ["brand/brand-surface-soft", "#DBEAFE"], brand3, { stroke: brandBorder3 }),
      v5("Outlined", "Disabled", ["neutral/pure-white", "#FFFFFF"], mute3, { stroke: mutedBorder3 }),
      v5("Tonal", "Default", ["component/button-tonal", "#EFF6FF"], brand3),
      v5("Tonal", "Hover", ["component/button-tonal-hover", "#DBEAFE"], brand3),
      v5("Tonal", "Disabled", muted3, mute3)
    ]
  };

  // design/components/chip.ts
  var STYLES = {
    Neutral: {
      fill: ["system/surface-strong", "#F3F4F6"],
      stroke: ["system/border-strong", "stroke/thin", "#D1D5DB", 1],
      text: "system/text-head",
      icon: "system/text-body"
    },
    Colored: {
      fill: ["brand/brand-surface-soft", "#DBEAFE"],
      stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
      text: "brand/brand-strong",
      icon: "brand/brand"
    },
    Gradient: {
      gradient: "Grad Amber",
      text: "neutral/pure-white",
      icon: "neutral/pure-white",
      effect: "shadow/base"
    }
  };
  var SIZES = {
    "MD-1": { pad: ["space/xxs", "space/lg"], gap: ["space/xxs", 4], font: "body/md-bold", right: "info-circle", radius: ["radius/full", 9999] },
    "MD-2": { pad: ["space/xxs", "space/lg"], gap: ["space/xxs", 4], font: "body/md-bold", right: "x", radius: ["radius/md", 6] },
    "SM-1": { pad: ["space/3xs", "space/sm"], gap: ["space/xxs", 4], font: "label/sm-bold", right: "circle-check", radius: ["radius/full", 9999] },
    "SM-2": { pad: ["space/3xs", "space/sm"], gap: ["space/xxs", 4], font: "label/sm-bold", right: "chevron-right", radius: ["radius/md", 6] }
  };
  var STYLE_NAMES = ["Neutral", "Colored", "Gradient"];
  var TYPE_NAMES = ["MD-1", "MD-2", "SM-1", "SM-2"];
  var inst2 = (glyph, ink) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink });
  var chip = (styleName, typeName) => {
    const s = STYLES[styleName];
    const z = SIZES[typeName];
    const children = [inst2("bolt", s.icon), { kind: "text", value: "Value", style: z.font, color: s.text }, inst2(z.right, s.icon)];
    const node = {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: z.pad,
      gap: z.gap,
      radius: z.radius,
      children
    };
    if (s.gradient) node.gradient = s.gradient;
    else if (s.fill) node.fill = s.fill;
    if (s.stroke) node.stroke = s.stroke;
    if (s.effect) node.effect = s.effect;
    return { props: { style: styleName, type: typeName }, node };
  };
  var chip_default = {
    name: "Chip",
    section: "Data display",
    description: "Compact pill for tags, filters & selections \u2014 3 styles \xD7 5 types, bolt + value + trailing glyph.",
    usage: "Neutral for static tags, Colored for active filters, Gradient for decorative chips only.",
    props: { style: STYLE_NAMES, type: TYPE_NAMES },
    properties: ["Style", "Type", "Label", "LeftIcon", "RightIcon"],
    nested: 2,
    variants: STYLE_NAMES.flatMap((st) => TYPE_NAMES.map((tp) => chip(st, tp)))
  };

  // design/components/status-chip.ts
  var v6 = (type, surf, line, ink) => ({
    props: { type },
    node: {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      children: [
        {
          kind: "instance",
          component: "Chip",
          props: { style: "Colored", type: "MD-1" },
          overrides: { text: "Status" },
          recolor: { fill: surf, stroke: [line[0], "stroke/thin", line[1], 1], text: ink },
          iconColor: line[0]
        }
      ]
    }
  });
  var status_chip_default = {
    name: "StatusChip",
    section: "Feedback",
    description: "A read-only status indicator with a semantic color preset per status \u2014 a recolored Chip (MD-1).",
    usage: "Show record state (active, error, pending\u2026) in tables, lists and headers. Not interactive.",
    props: { type: ["Default", "Brand", "Success", "Warning", "Error", "Info", "Sem-Teal", "Sem-Lime", "Sem-Indigo", "Sem-Yellow", "Sem-Black"] },
    properties: ["Type"],
    nested: 1,
    variants: [
      v6("Default", ["system/surface-strong", "#F3F4F6"], ["system/border-strong", "#D1D5DB"], ["system/text-head", "#111827"]),
      v6("Brand", ["brand/brand-surface-soft", "#DBEAFE"], ["brand/brand", "#3B82F6"], ["brand/brand-strong", "#1E40AF"]),
      v6("Success", ["semantic/success-surface-soft", "#DCFCE7"], ["semantic/success", "#22C55E"], ["semantic/success-strong", "#15803D"]),
      v6("Warning", ["semantic/warning-surface-soft", "#FEF3C7"], ["semantic/warning", "#F59E0B"], ["semantic/warning-strong", "#B45309"]),
      v6("Error", ["semantic/error-surface-soft", "#FEE2E2"], ["semantic/error", "#EF4444"], ["semantic/error-strong", "#B91C1C"]),
      v6("Info", ["semantic/info-surface-soft", "#E0F2FE"], ["semantic/info", "#0EA5E9"], ["semantic/info-strong", "#0369A1"]),
      v6("Sem-Teal", ["semantic/sem-teal-surface-soft", "#CCFBF1"], ["semantic/sem-teal", "#14B8A6"], ["semantic/sem-teal-strong", "#0F766E"]),
      v6("Sem-Lime", ["semantic/sem-lime-surface-soft", "#ECFCCB"], ["semantic/sem-lime", "#84CC16"], ["semantic/sem-lime-strong", "#4D7C0F"]),
      v6("Sem-Indigo", ["semantic/sem-indigo-surface-soft", "#E0E7FF"], ["semantic/sem-indigo", "#6366F1"], ["semantic/sem-indigo-strong", "#3730A3"]),
      v6("Sem-Yellow", ["semantic/sem-yellow-surface-soft", "#FEF9C3"], ["semantic/sem-yellow", "#FACC15"], ["semantic/sem-yellow-strong", "#A16207"]),
      v6("Sem-Black", ["neutral/pure-black", "#000000"], ["neutral/pure-black", "#000000"], ["neutral/pure-white", "#FFFFFF"])
    ]
  };

  // design/components/toast.ts
  var head = "system/text-head";
  var body = "system/text-body";
  var TYPES = {
    Success: { glyph: "check", color: ["semantic/success", "#22C55E"], soft: ["semantic/success-surface-soft", "#DCFCE7"], title: "Saved successfully", desc: "Your changes have been saved." },
    Warning: { glyph: "alert-triangle", color: ["semantic/warning", "#F59E0B"], soft: ["semantic/warning-surface-soft", "#FEF3C7"], title: "Heads up", desc: "Please review before continuing." },
    Error: { glyph: "x", color: ["semantic/error", "#EF4444"], soft: ["semantic/error-surface-soft", "#FEE2E2"], title: "Something went wrong", desc: "We couldn't complete the request." },
    Info: { glyph: "info-circle", color: ["semantic/info", "#0EA5E9"], soft: ["semantic/info-surface-soft", "#E0F2FE"], title: "Did you know?", desc: "Here is some helpful information." },
    Wait: { glyph: "loader-2", color: ["semantic/sem-indigo", "#6366F1"], soft: ["semantic/sem-indigo-surface-soft", "#E0E7FF"], title: "Working on it", desc: "This may take a few moments." }
  };
  var STYLE_NAMES2 = ["Filled", "Outlined", "Others"];
  var TYPE_NAMES2 = ["Success", "Warning", "Error", "Info", "Wait"];
  var inst3 = (glyph, ink, size) => __spreadValues({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink }, size ? { iconSize: size } : {});
  var badge = (fill, stroke, iconInk, glyph) => {
    const n = { kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], pad: ["space/xs", "space/xs"], radius: ["radius/full", 9999], fill, children: [inst3(glyph, iconInk)] };
    if (stroke) n.stroke = stroke;
    return n;
  };
  var actionBtn = (ink, stroke) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/3xs", "space/sm"],
    radius: ["radius/md", 6],
    stroke,
    children: [{ kind: "text", value: "Action", style: "body/sm-bold", color: ink }]
  });
  var countPill = () => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/3xs", "space/xs"],
    radius: ["radius/full", 9999],
    fill: ["brand/brand", "#3B82F6"],
    children: [{ kind: "text", value: "99", style: "label/sm-bold", color: "neutral/pure-white" }]
  });
  var dismiss = () => inst3("x", "system/text-mute", 16);
  var toast = (styleName, typeName) => {
    const t = TYPES[typeName];
    const isOthers = styleName === "Others";
    let cardFill;
    let cardStroke;
    let effect = null;
    let bdg;
    if (styleName === "Filled") {
      cardFill = t.soft;
      cardStroke = [t.color[0], "stroke/thin", t.color[1], 1];
      bdg = badge(t.color, null, "neutral/pure-white", t.glyph);
    } else if (styleName === "Outlined") {
      cardFill = ["neutral/pure-white", "#FFFFFF"];
      cardStroke = [t.color[0], "stroke/thin", t.color[1], 1];
      effect = "shadow/smooth";
      bdg = badge(t.color, null, "neutral/pure-white", t.glyph);
    } else {
      cardFill = ["system/surface-strong", "#F3F4F6"];
      cardStroke = null;
      bdg = badge(["brand/brand-surface-soft", "#DBEAFE"], ["neutral/pure-white", "stroke/regular", "#FFFFFF", 2], "brand/brand", t.glyph);
      bdg.effect = "shadow/base";
    }
    const title3 = isOthers ? "Content Title" : t.title;
    const subtitle = isOthers ? "Supporting line of text." : t.desc;
    const trailing = isOthers ? countPill() : actionBtn(t.color[0], [t.color[0], "stroke/thin", t.color[1], 1]);
    const node = {
      kind: "frame",
      dir: "row",
      width: 380,
      align: ["MIN", "CENTER"],
      pad: ["space/sm", "space/lg"],
      gap: ["space/sm", 12],
      radius: ["radius/lg", 8],
      fill: cardFill,
      children: [
        bdg,
        {
          kind: "frame",
          dir: "col",
          width: "fill",
          align: ["MIN", "MIN"],
          gap: ["space/3xs", 2],
          children: [
            { kind: "text", value: title3, style: "body/md-bold", color: head },
            { kind: "text", value: subtitle, style: "body/sm", color: body, width: "fill" }
          ]
        },
        trailing,
        dismiss()
      ]
    };
    if (cardStroke) node.stroke = cardStroke;
    if (effect) node.effect = effect;
    return { props: { style: styleName, type: typeName }, node };
  };
  var toast_default = {
    name: "Toast",
    section: "Feedback",
    description: "Transient notification \u2014 status badge, title/subtitle, action & dismiss; 3 styles \xD7 5 types.",
    usage: "Use a toast manager; auto-dismiss success/info after 4s, keep errors persistent.",
    props: { style: STYLE_NAMES2, type: TYPE_NAMES2 },
    properties: ["Style", "Type", "Title", "Subtitle", "Icon", "Action", "HasAction", "Dismiss", "Count"],
    nested: 2,
    variants: STYLE_NAMES2.flatMap((st) => TYPE_NAMES2.map((tp) => toast(st, tp)))
  };

  // design/components/_form-input.ts
  var SHELL = {
    Inactive: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1] },
    Active: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-medium", "stroke/thin", "#CBD5E1", 1] },
    Focus: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1], effect: "ring/focus" },
    Error: { fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["semantic/error", "stroke/thin", "#EF4444", 1], effect: "ring/error" },
    Disabled: { fill: ["neutral/muted", "#F9FAFB"], stroke: ["system/border-strong", "stroke/thin", "#D1D5DB", 1] }
  };
  var isEmpty = (s) => s === "Inactive" || s === "Disabled";
  var placeholderInk = "system/text-mute";
  var valueInk = (s) => s === "Disabled" ? "system/text-mute" : "system/text-head";
  var clearIcon = () => ({ kind: "instance", component: "Icon", props: { glyph: "circle-x" }, iconColor: "system/text-mute", iconSize: 18 });
  var valueChip = () => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    gap: ["space/3xs", 4],
    pad: ["space/3xs", "space/xs"],
    radius: ["radius/md", 4],
    fill: ["brand/brand-surface-soft", "#DBEAFE"],
    children: [
      { kind: "text", value: "Value", style: "body/sm", color: "brand/brand-strong" },
      { kind: "instance", component: "Icon", props: { glyph: "x" }, iconColor: "brand/brand", iconSize: 12 }
    ]
  });
  var shell = (state, opts) => {
    var _a;
    const t = SHELL[state];
    const node = {
      kind: "frame",
      dir: opts.dir || "row",
      width: (_a = opts.width) != null ? _a : 280,
      align: opts.align || (opts.dir === "col" ? ["MIN", "MIN"] : ["MIN", "CENTER"]),
      pad: [opts.padY || "space/sm", "space/lg"],
      gap: ["space/sm", 8],
      radius: ["radius/md", 6],
      fill: t.fill,
      stroke: t.stroke,
      children: opts.children
    };
    if (typeof opts.minHeight === "number") node.minHeight = opts.minHeight;
    if (t.effect) node.effect = t.effect;
    return node;
  };

  // design/components/form-input-master.ts
  var inst4 = (glyph, ink, size) => __spreadValues({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink }, size ? { iconSize: size } : {});
  var chip2 = () => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    gap: ["space/3xs", 4],
    pad: ["space/3xs", "space/xs"],
    radius: ["radius/md", 4],
    fill: ["brand/brand-surface-soft", "#DBEAFE"],
    children: [{ kind: "text", value: "Value", style: "body/sm", color: "brand/brand-strong" }, inst4("x", "brand/brand", 12)]
  });
  var header = () => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["MIN", "CENTER"],
    children: [
      {
        kind: "frame",
        dir: "row",
        width: "fill",
        align: ["MIN", "CENTER"],
        gap: ["space/3xs", 2],
        children: [
          { kind: "text", value: "Label", style: "body/md-bold", color: "system/text-head" },
          { kind: "text", value: "*", style: "body/md-bold", color: "semantic/error" }
        ]
      },
      {
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MAX", "CENTER"],
        gap: ["space/3xs", 4],
        children: [
          { kind: "text", value: "Action", style: "body/sm", color: "brand/brand" },
          inst4("info-circle", "system/text-mute")
        ]
      }
    ]
  });
  var fieldRow = (multi3) => shell("Inactive", {
    dir: "row",
    width: "fill",
    children: [
      inst4("search", "system/text-body"),
      multi3 ? { kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 4], children: [chip2(), chip2()] } : { kind: "text", value: "Placeholder", style: "body/md", color: "system/text-mute", width: "fill" },
      { kind: "text", value: "Unit", style: "body/md", color: "system/text-mute" },
      inst4("circle-x", "system/text-mute"),
      inst4("chevron-down", "system/text-body")
    ]
  });
  var bottom = () => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["MIN", "CENTER"],
    children: [
      {
        kind: "frame",
        dir: "row",
        width: "fill",
        align: ["MIN", "CENTER"],
        gap: ["space/3xs", 4],
        children: [
          inst4("alert-triangle", "semantic/error"),
          { kind: "text", value: "Helper text", style: "body/sm", color: "semantic/error" }
        ]
      },
      { kind: "text", value: "0/60", style: "body/sm", color: "system/text-mute" }
    ]
  });
  var variant = (type, multi3) => ({
    props: { type },
    node: { kind: "frame", dir: "col", width: 360, align: ["MIN", "MIN"], gap: ["space/xxs", 4], children: [header(), fieldRow(multi3), bottom()] }
  });
  var form_input_master_default = {
    name: "FormInputMaster",
    section: "Forms",
    description: "The locked master blueprint for all form inputs \u2014 every affordance in one field.",
    usage: "Reference only \u2014 product UI composes Input / Textarea / RichTextEditor, not the master.",
    props: { type: ["Single Input", "Multi Input"] },
    properties: ["Type", "Label", "Required", "Action", "HasAction", "IconLeft", "HasIconLeft", "Placeholder", "Value", "Unit", "HasUnit", "HasClear", "HasDropdown", "Helper", "HasHelper", "CharCount", "MaxLength", "Size", "State", "Error", "Disabled"],
    nested: 5,
    variants: [variant("Single Input", false), variant("Multi Input", true)]
  };

  // design/components/form-input-field.ts
  var STATES = ["Inactive", "Active", "Focus", "Error", "Disabled"];
  var TYPES2 = ["Single Input", "Multi Input"];
  var single = (state) => {
    const kids = [];
    if (isEmpty(state)) {
      kids.push({ kind: "text", value: "Placeholder", style: "body/md", color: placeholderInk, width: "fill" });
    } else {
      kids.push({ kind: "text", value: "Placeholder", style: "body/md", color: valueInk(state), width: "fill" });
      kids.push(clearIcon());
    }
    return shell(state, { dir: "row", width: 280, children: kids });
  };
  var multi2 = (state) => {
    const kids = isEmpty(state) ? [{ kind: "text", value: "Placeholder(s)", style: "body/md", color: placeholderInk, width: "fill" }] : [
      { kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 4], children: [valueChip(), valueChip()] },
      clearIcon()
    ];
    return shell(state, { dir: "row", width: 280, children: kids });
  };
  var variant2 = (type, state) => ({
    props: { type, state },
    node: type === "Multi Input" ? multi2(state) : single(state)
  });
  var form_input_field_default = {
    name: "FormInputField",
    section: "Forms",
    description: "Reusable field shell (pattern) \u2014 bg/border/radius/padding for Single & Multi layouts.",
    usage: "Internal pattern \u2014 don't place directly in product UI; use Input/Textarea/RichTextEditor.",
    props: { type: TYPES2, state: STATES },
    properties: ["Type", "State"],
    variants: TYPES2.flatMap((t) => STATES.map((st) => variant2(t, st)))
  };

  // design/components/input.ts
  var body2 = "system/text-body";
  var head2 = "system/text-head";
  var TYPES3 = {
    "Basic": { ph: "e.g. Give an example", val: "Example items", right: "clear", multi: true },
    "Search": { ph: "Search items", val: "Example items", right: "clear", multi: true },
    "Search with Icon": { ph: "Search items", val: "Example items", left: "search", right: "clear", multi: true },
    "Dropdown": { ph: "Select an option", val: "Example option", right: "chevron", multi: true },
    "Date Picker": { ph: "Select a date", val: "Example date", right: "calendar", multi: true },
    "Password Shown": { ph: "Enter a password", val: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", right: "eye", multi: false },
    "Password Hide": { ph: "Enter a password", val: "Example password", right: "eye-off", multi: false },
    "Number": { ph: "e.g. Give an example", val: "Example number", right: "numstep", multi: false },
    "Special": { ph: "Select an option", val: "Example option", right: "valuedrop", multi: false }
  };
  var TYPE_NAMES3 = ["Basic", "Search", "Search with Icon", "Dropdown", "Date Picker", "Password Shown", "Password Hide", "Number", "Special"];
  var STATE_NAMES = ["Inactive", "Active (Single Input)", "Active (Multi Input)"];
  var ico = (glyph, ink, size = 18) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var chip3 = () => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    gap: ["space/3xs", 4],
    pad: ["space/3xs", "space/xs"],
    radius: ["radius/md", 4],
    fill: ["brand/brand-surface-soft", "#DBEAFE"],
    children: [{ kind: "text", value: "Value", style: "body/sm", color: "brand/brand-strong" }, ico("x", "brand/brand", 12)]
  });
  var rightNode = (cfg, state) => {
    switch (cfg.right) {
      case "clear":
        return state === "Inactive" ? null : ico("circle-x", "system/text-mute");
      case "chevron":
        return ico("chevron-down", body2);
      case "calendar":
        return ico("calendar", body2);
      case "eye":
        return ico("eye", body2);
      case "eye-off":
        return ico("eye-off", body2);
      case "numstep":
        return { kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/sm", 8], children: [ico("minus", body2), ico("plus", body2)] };
      case "valuedrop":
        return { kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/xs", 6], children: [{ kind: "text", value: "Value", style: "body/md", color: "system/text-mute" }, ico("chevron-down", body2)] };
    }
  };
  var variant3 = (type, state) => {
    const cfg = TYPES3[type];
    const shellState = state === "Inactive" ? "Inactive" : "Active";
    const kids = [];
    if (cfg.left) kids.push(ico(cfg.left, body2));
    if (state === "Active (Multi Input)") kids.push({ kind: "frame", dir: "row", width: "fill", align: ["MIN", "CENTER"], gap: ["space/3xs", 4], children: [chip3(), chip3()] });
    else if (state === "Inactive") kids.push({ kind: "text", value: cfg.ph, style: "body/md", color: placeholderInk, width: "fill" });
    else kids.push({ kind: "text", value: cfg.val, style: "body/md", color: head2, width: "fill" });
    const r = rightNode(cfg, state);
    if (r) kids.push(r);
    return { props: { type, state }, node: shell(shellState, { dir: "row", width: 280, children: kids }) };
  };
  var input_default = {
    name: "FormInputUsed",
    section: "Forms",
    description: "General single-line input \u2014 9 types across Inactive / Active (Single) / Active (Multi).",
    usage: "Always pair with a visible label; Multi-value variants render removable value chips.",
    props: { state: STATE_NAMES, type: TYPE_NAMES3 },
    properties: ["Type", "State"],
    variants: [
      ...TYPE_NAMES3.map((t) => variant3(t, "Inactive")),
      ...TYPE_NAMES3.map((t) => variant3(t, "Active (Single Input)")),
      ...TYPE_NAMES3.filter((t) => TYPES3[t].multi).map((t) => variant3(t, "Active (Multi Input)"))
    ]
  };

  // design/components/textarea.ts
  var STATES2 = ["Inactive", "Active", "Focus", "Error", "Disabled"];
  var variant4 = (state) => {
    const top = isEmpty(state) ? { kind: "text", value: "e.g. Give an example", style: "body/md", color: placeholderInk, width: "fill" } : {
      kind: "frame",
      dir: "row",
      width: "fill",
      align: ["MIN", "CENTER"],
      gap: ["space/sm", 8],
      children: [
        { kind: "text", value: "Example items", style: "body/md", color: valueInk(state), width: "fill" },
        clearIcon()
      ]
    };
    const box = shell(state, { dir: "col", width: "fill", padY: "space/sm", align: ["MIN", "MIN"], minHeight: 96, children: [top] });
    const counter = { kind: "frame", dir: "row", width: "fill", align: ["MAX", "CENTER"], children: [{ kind: "text", value: "0/60", style: "body/sm", color: "system/text-mute" }] };
    return { props: { state }, node: { kind: "frame", dir: "col", width: 320, align: ["MIN", "MIN"], gap: ["space/xs", 6], children: [box, counter] } };
  };
  var textarea_default = {
    name: "TextArea",
    section: "Forms",
    description: "Multi-line text input on the shared field shell, with a char counter \u2014 5 state variants.",
    usage: "Use for free-form multi-line text; show a char count when there is a length limit.",
    props: { state: STATES2 },
    properties: ["State"],
    variants: STATES2.map(variant4)
  };

  // design/components/rich-text-editor.ts
  var STATES3 = ["Inactive", "Active", "Focus", "Error", "Disabled"];
  var GROUPS = [
    [{ g: "arrow-back-up" }, { g: "arrow-forward-up" }],
    [{ g: "bold", on: true }, { g: "italic" }, { g: "underline" }],
    [{ g: "align-left", on: true }, { g: "align-center" }, { g: "align-right" }, { g: "align-justified" }],
    [{ g: "indent-increase" }, { g: "indent-decrease" }],
    [{ g: "list" }, { g: "list-numbers" }],
    [{ g: "link" }, { g: "unlink" }]
  ];
  var header2 = () => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["MIN", "CENTER"],
    children: [
      {
        kind: "frame",
        dir: "row",
        width: "fill",
        align: ["MIN", "CENTER"],
        gap: ["space/3xs", 2],
        children: [
          { kind: "text", value: "Label", style: "body/md-bold", color: "system/text-head" },
          { kind: "text", value: "*", style: "body/md-bold", color: "semantic/error" }
        ]
      },
      {
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MAX", "CENTER"],
        gap: ["space/3xs", 4],
        children: [
          { kind: "text", value: "Action", style: "body/sm", color: "brand/brand" },
          { kind: "instance", component: "Icon", props: { glyph: "info-circle" }, iconColor: "system/text-mute", iconSize: 16 }
        ]
      }
    ]
  });
  var iconBtn = (glyph, on, disabled) => __spreadProps(__spreadValues({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/3xs", "space/3xs"],
    radius: ["radius/md", 6]
  }, on && !disabled ? { fill: ["system/surface-strong", "#EEF0F3"] } : {}), {
    children: [{ kind: "instance", component: "Icon", props: { glyph }, iconColor: disabled ? "system/text-mute" : on ? "system/text-head" : "system/text-body", iconSize: 16 }]
  });
  var toolbar = (state) => {
    const disabled = state === "Disabled";
    return {
      kind: "frame",
      dir: "row",
      width: "fill",
      align: ["MIN", "CENTER"],
      pad: ["space/3xs", "space/3xs"],
      gap: ["space/sm", 10],
      children: GROUPS.map((grp) => ({
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MIN", "CENTER"],
        gap: ["space/3xs", 2],
        children: grp.map((it) => iconBtn(it.g, !!it.on, disabled))
      }))
    };
  };
  var variant5 = (state) => {
    const content = isEmpty(state) ? { kind: "text", value: "e.g. Give an example", style: "body/md", color: placeholderInk, width: "fill" } : { kind: "text", value: "Example items", style: "body/md", color: valueInk(state), width: "fill" };
    const box = shell(state, {
      dir: "col",
      width: "fill",
      padY: "space/sm",
      align: ["MIN", "MIN"],
      children: [
        toolbar(state),
        { kind: "divider" },
        // editor area: a min-height FLOOR (grows with content), not a spacer pad.
        { kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"], gap: ["space/xs", 6], minHeight: 88, children: [content] }
      ]
    });
    const counter = { kind: "frame", dir: "row", width: "fill", align: ["MAX", "CENTER"], children: [{ kind: "text", value: "0/10000", style: "body/sm", color: "system/text-mute" }] };
    return { props: { state }, node: { kind: "frame", dir: "col", width: 520, align: ["MIN", "MIN"], gap: ["space/xs", 6], children: [header2(), box, counter] } };
  };
  var rich_text_editor_default = {
    name: "RichTextEditor",
    section: "Forms",
    description: "WYSIWYG editor (header + real icon toolbar + multi-line area + counter) on the shared field shell.",
    usage: "Use for formatted long-form content (emails, cover letters); expose only needed toolbar actions.",
    props: { state: STATES3 },
    properties: ["State", "Label", "Action", "Content"],
    variants: STATES3.map(variant5)
  };

  // design/components/_form-control.ts
  var BRAND = ["brand/brand", "#3B82F6"];
  var MUTE = ["system/text-mute", "#6B7280"];
  var MUTED = ["neutral/muted", "#F9FAFB"];
  var WHITE = ["neutral/pure-white", "#FFFFFF"];
  var SURFACE_STRONG = ["system/surface-strong", "#E5E7EB"];
  var accentOf = (on, disabled) => disabled ? MUTED : on ? BRAND : MUTE;
  var checkbox = (type, state) => {
    const disabled = state === "Disabled";
    const on = type === "CheckboxSelected" || type === "CheckboxIndeterminate";
    const accent = accentOf(on, disabled);
    const tickColor = disabled ? "system/text-mute" : "neutral/pure-white";
    let child;
    if (type === "CheckboxSelected") child = { kind: "instance", component: "Icon", props: { glyph: "check" }, iconColor: tickColor, iconSize: 12 };
    else if (type === "CheckboxIndeterminate") child = { kind: "instance", component: "Icon", props: { glyph: "minus" }, iconColor: tickColor, iconSize: 12 };
    else child = { kind: "spacer", size: 12 };
    return {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: ["space/3xs", "space/3xs"],
      radius: ["radius/md", 6],
      fill: on ? accent : WHITE,
      stroke: [accent[0], "stroke/thin", accent[1], 1],
      children: [child]
    };
  };
  var radio = (type, state) => {
    const disabled = state === "Disabled";
    const on = type === "RadioSelected";
    const accent = accentOf(on, disabled);
    const child = on ? { kind: "box", w: 8, h: 8, radius: ["radius/full", 9999], fill: disabled ? MUTED : BRAND } : { kind: "spacer", size: 8 };
    return {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: ["space/3xs", "space/3xs"],
      radius: ["radius/full", 9999],
      fill: WHITE,
      stroke: [accent[0], "stroke/thin", accent[1], 1],
      children: [child]
    };
  };
  var toggle = (type, state) => {
    const disabled = state === "Disabled";
    const on = type === "SwitchSelected";
    const track2 = disabled ? MUTED : on ? BRAND : SURFACE_STRONG;
    return {
      kind: "frame",
      dir: "row",
      width: 36,
      align: [on ? "MAX" : "MIN", "CENTER"],
      pad: ["space/3xs", "space/3xs"],
      radius: ["radius/full", 9999],
      fill: track2,
      children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: WHITE }]
    };
  };
  var general = (state) => {
    const disabled = state === "Disabled";
    return {
      kind: "frame",
      dir: "row",
      width: 18,
      align: ["CENTER", "CENTER"],
      children: [{ kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: disabled ? "neutral/muted" : "system/text-mute", iconSize: 18 }]
    };
  };
  var control = (type, state) => {
    if (type === "GeneralPurpose") return general(state);
    if (type.indexOf("Checkbox") === 0) return checkbox(type, state);
    if (type.indexOf("Radio") === 0) return radio(type, state);
    return toggle(type, state);
  };
  var labelText = (text, state) => ({
    kind: "text",
    value: text,
    style: "body/md",
    color: state === "Disabled" ? "system/text-mute" : "system/text-head"
  });
  var row = (type, state, text = "Option") => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/sm", 8],
    children: [control(type, state), labelText(text, state)]
  });

  // design/components/form-control-master.ts
  var TYPES4 = [
    "RadioUnselected",
    "RadioSelected",
    "CheckboxUnselected",
    "CheckboxSelected",
    "CheckboxIndeterminate",
    "SwitchUnselected",
    "SwitchSelected",
    "GeneralPurpose"
  ];
  var STATES4 = ["Enabled", "Disabled"];
  var form_control_master_default = {
    name: "FormControlMaster",
    section: "Forms",
    description: "Atomic selection control (Checkbox, Radio, Switch, + add-slot) with Enabled/Disabled states. The building block nested by FormControl, menus and tabs.",
    usage: "Rarely placed directly \u2014 use FormControl for forms. Nest this where a single bare control is needed (menu rows, tab items, settings toggles).",
    props: { type: TYPES4, state: STATES4 },
    variants: TYPES4.flatMap(
      (type) => STATES4.map((state) => ({ props: { type, state }, node: row(type, state, "Option") }))
    )
  };

  // design/components/form-control.ts
  var opt = (type) => ({
    kind: "instance",
    component: "FormControlMaster",
    props: { type, state: "Enabled" }
  });
  var header3 = () => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["MIN", "CENTER"],
    gap: ["space/xs", 6],
    children: [
      {
        kind: "frame",
        dir: "row",
        width: "fill",
        align: ["MIN", "CENTER"],
        gap: ["space/3xs", 2],
        children: [
          { kind: "text", value: "Label", style: "body/md-bold", color: "system/text-head" },
          { kind: "text", value: "*", style: "body/md-bold", color: "semantic/error" }
        ]
      },
      { kind: "instance", component: "Icon", props: { glyph: "info-circle" }, iconColor: "system/text-mute" }
    ]
  });
  var group = (width, optionsDir, type, count) => ({
    kind: "frame",
    dir: "col",
    width,
    align: ["MIN", "MIN"],
    gap: ["space/sm", 8],
    children: [
      header3(),
      {
        kind: "frame",
        dir: optionsDir,
        width: "fill",
        align: ["MIN", "MIN"],
        gap: ["space/sm", 8],
        children: Array.from({ length: count }, () => opt(type))
      }
    ]
  });
  var form_control_default = {
    name: "FormControlUsed",
    section: "Forms",
    description: "A labelled group of selection options (radio, checkbox or switch), laid out vertically or horizontally. Nests FormControlMaster.",
    usage: "Single- or multi-choice form fields with a label, e.g. preferences, filters and settings groups.",
    props: { type: ["RadioVertical", "CheckboxVertical", "RadioHorizontal", "CheckboxHorizontal", "SwitchDefault"] },
    variants: [
      { props: { type: "RadioVertical" }, node: group(240, "col", "RadioUnselected", 3) },
      { props: { type: "CheckboxVertical" }, node: group(240, "col", "CheckboxUnselected", 3) },
      { props: { type: "RadioHorizontal" }, node: group(420, "row", "RadioUnselected", 3) },
      { props: { type: "CheckboxHorizontal" }, node: group(420, "row", "CheckboxUnselected", 3) },
      { props: { type: "SwitchDefault" }, node: group(240, "col", "SwitchUnselected", 1) }
    ]
  };

  // design/components/range-slider.ts
  var R = ["radius/full", 999];
  var rail = () => ({ kind: "box", w: 20, h: 6, radius: R, fill: ["neutral/muted", "#E5E7EB"] });
  var fillSeg = (tok, hex) => ({ kind: "box", w: 140, h: 6, radius: R, fill: [tok, hex] });
  var thumb = (tok, hex) => ({ kind: "box", w: 16, h: 16, radius: R, fill: [tok, hex] });
  var labels = (ink) => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["SPACE_BETWEEN", "CENTER"],
    pad: ["space/none", "space/sm"],
    children: [
      { kind: "text", value: "10", style: "body/sm-bold", color: ink },
      { kind: "text", value: "90", style: "body/sm-bold", color: ink }
    ]
  });
  var track = (segTok, segHex, thumbTok, thumbHex) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    children: [rail(), thumb(thumbTok, thumbHex), fillSeg(segTok, segHex), thumb(thumbTok, thumbHex), rail()]
  });
  var slider = (ink, segTok, segHex, thumbTok, thumbHex) => ({
    kind: "frame",
    dir: "col",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/3xs", 2],
    pad: ["space/3xs", "space/xs"],
    children: [labels(ink), track(segTok, segHex, thumbTok, thumbHex)]
  });
  var range_slider_default = {
    name: "RangeSlider",
    section: "Form",
    description: "A dual-thumb slider for selecting a numeric range between a min and a max value.",
    usage: "Let the user pick a lower and upper bound (price, age, dates) on a continuous scale.",
    props: { state: ["Enabled", "Disabled"] },
    properties: ["State", "Min", "Max", "Range"],
    nested: 0,
    variants: [
      {
        props: { state: "Enabled" },
        node: slider("system/text-head", "brand/brand", "#3B82F6", "brand/brand", "#3B82F6")
      },
      {
        props: { state: "Disabled" },
        node: slider("system/text-mute", "system/border-strong", "#D1D5DB", "system/border-strong", "#D1D5DB")
      }
    ]
  };

  // design/components/breadcrumb.ts
  var inst5 = (glyph, ink) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: 16 });
  var seg = (glyph, text, ink) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/xs", 6],
    pad: ["space/3xs", "space/xs"],
    radius: ["radius/md", 6],
    children: [
      inst5(glyph, ink),
      { kind: "text", value: text, style: "body/md-bold", color: ink }
    ]
  });
  var sep = () => inst5("chevron-right", "system/text-mute");
  var row2 = (children) => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children });
  var breadcrumb_default = {
    name: "Breadcrumbs",
    section: "Navigation",
    description: "A horizontal trail of links from the root to the current page.",
    usage: "Show the user's location within a deep navigation hierarchy.",
    props: { state: ["Basic", "Brand"] },
    properties: ["State"],
    variants: [
      {
        props: { state: "Basic" },
        node: row2([
          seg("layout-grid", "Home", "system/text-body"),
          sep(),
          seg("folder", "Main Folder", "system/text-body"),
          sep(),
          seg("folder", "Sub Folder", "system/text-body"),
          sep(),
          seg("folder", "Sub Folder", "system/text-body"),
          sep(),
          seg("folder", "Sub Folder", "system/text-body")
        ])
      },
      {
        props: { state: "Brand" },
        node: row2([
          seg("layout-grid", "Home", "brand/brand"),
          sep(),
          seg("folder", "Main Folder", "brand/brand"),
          sep(),
          seg("folder", "Sub Folder", "brand/brand"),
          sep(),
          seg("folder", "Sub Folder", "brand/brand"),
          sep(),
          seg("folder", "Sub Folder", "brand/brand-strong")
        ])
      }
    ]
  };

  // design/components/context-menu-item-master.ts
  var W = 148;
  var row3 = (textStyle, ink) => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["MIN", "CENTER"],
    gap: ["space/xs", 6],
    pad: ["space/xs", "space/sm"],
    children: [
      { kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink, iconSize: 18 },
      { kind: "text", value: "Option", style: textStyle, color: ink }
    ]
  });
  var item = (textStyle, cfg) => {
    const children = [row3(textStyle, cfg.ink)];
    if (cfg.underline) children.push({ kind: "box", w: W, h: 2, fill: cfg.underline });
    const node = { kind: "frame", dir: "col", width: W, radius: ["radius/md", 6], children };
    if (cfg.bg) node.fill = cfg.bg;
    if (cfg.border) node.stroke = ["system/border-medium", "stroke/thin", "#D1D5DB", 1];
    return node;
  };
  var BODY = "system/text-body";
  var MUTE2 = "system/text-mute";
  var WHITE2 = ["neutral/pure-white", "#FFFFFF"];
  var HOVER = ["system/surface-strong", "#F3F4F6"];
  var STATES5 = {
    "Basic Default": { ink: BODY },
    "Basic Filled": { ink: BODY, bg: WHITE2, border: true },
    "Basic Hover": { ink: BODY, bg: HOVER },
    "Basic Disabled": { ink: MUTE2 },
    "Underline Default": { ink: BODY, underline: ["system/border-strong", "#D1D5DB"] },
    "Underline Filled": { ink: "brand/brand", bg: WHITE2, underline: ["brand/brand", "#3B82F6"] },
    "Underline Hover": { ink: BODY, bg: HOVER, underline: ["brand/brand", "#3B82F6"] },
    "Underline Disabled": { ink: MUTE2, underline: ["neutral/muted", "#E5E7EB"] }
  };
  var TYPES5 = { Regular: "body/md", Bold: "body/md-bold" };
  var variants = [];
  for (const type of Object.keys(TYPES5))
    for (const state of Object.keys(STATES5))
      variants.push({ props: { type, state }, node: item(TYPES5[type], STATES5[state]) });
  var context_menu_item_master_default = {
    name: "ContextMenuItemMaster",
    section: "Menu",
    description: "The atomic menu row (icon + label) used to compose context menus, dropdowns and option lists.",
    usage: "Build any menu/dropdown by stacking these rows; pick the state (default/filled/hover/disabled) per row.",
    props: { type: ["Regular", "Bold"], state: Object.keys(STATES5) },
    properties: ["Type", "State"],
    nested: 0,
    variants
  };

  // design/components/context-menu.ts
  var W2 = 248;
  var MUTE3 = "system/text-mute";
  var SEL = ["system/surface-strong", "#F3F4F6"];
  var WHITE3 = ["neutral/pure-white", "#FFFFFF"];
  var SOFT = ["system/surface-soft", "#F9FAFB"];
  var BORDER = ["system/border-soft", "stroke/thin", "#E5E7EB", 1];
  var ic = (glyph, color, size = 18) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: color, iconSize: size });
  var tx = (value2, color, style = "body/md") => ({ kind: "text", value: value2, style, color });
  var gap2 = (size) => ({ kind: "spacer", size });
  var optionRow = (sel) => ({
    kind: "instance",
    component: "ContextMenuItemMaster",
    props: { type: "Regular", state: sel ? "Basic Hover" : "Basic Default" },
    width: "fill"
  });
  var plainRow = (sel) => ({
    kind: "instance",
    component: "ContextMenuItemMaster",
    props: { type: "Regular", state: sel ? "Basic Hover" : "Basic Default" },
    width: "fill",
    hide: ["Icon"]
  });
  var extRow = () => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["SPACE_BETWEEN", "CENTER"],
    pad: ["space/3xs", "space/sm"],
    radius: ["radius/md", 6],
    children: [
      { kind: "instance", component: "ContextMenuItemMaster", props: { type: "Regular", state: "Basic Default" } },
      { kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 8], children: [ic("eye", MUTE3, 16), ic("chevron-right", MUTE3, 16)] }
    ]
  });
  var checkRow = (sel) => __spreadValues({
    kind: "instance",
    component: "FormControlMaster",
    props: { type: sel ? "CheckboxSelected" : "CheckboxUnselected", state: "Enabled" },
    width: "fill"
  }, sel ? { recolor: { fill: SEL } } : {});
  var labelRow = () => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["SPACE_BETWEEN", "CENTER"],
    pad: ["space/xs", "space/sm"],
    radius: ["radius/md", 6],
    fill: SOFT,
    children: [
      { kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [ic("folder", MUTE3, 16), tx("Label", MUTE3, "body/sm-bold")] },
      ic("chevron-up", MUTE3, 16)
    ]
  });
  var search = () => ({ kind: "instance", component: "FormInputUsed", props: { type: "Search with Icon", state: "Inactive" }, width: "fill" });
  var card = (children, boxed) => {
    const n = { kind: "frame", dir: "col", width: W2, align: ["MIN", "CENTER"], gap: ["space/3xs", 2], pad: ["space/xs", "space/xs"], radius: ["radius/lg", 10], children };
    if (boxed) {
      n.fill = WHITE3;
      n.stroke = BORDER;
      n.effect = "shadow/sm";
    }
    return n;
  };
  var general2 = () => {
    const k = [];
    for (let g = 0; g < 2; g++) {
      for (let i = 0; i < 3; i++) k.push(optionRow(g === 0 && i === 0));
      if (g < 1) k.push(gap2(6));
    }
    return card(k, false);
  };
  var checkbox2 = () => {
    const k = [search(), gap2(4)];
    for (let i = 0; i < 3; i++) k.push(checkRow(i === 0));
    return card(k, true);
  };
  var dropdown2 = () => {
    const k = [search(), gap2(4)];
    for (let i = 0; i < 4; i++) k.push(plainRow(i === 0));
    return card(k, true);
  };
  var dropdownG = () => {
    const k = [search(), gap2(4)];
    k.push(labelRow());
    for (let i = 0; i < 2; i++) k.push(plainRow(i === 0));
    k.push(labelRow());
    for (let i = 0; i < 2; i++) k.push(plainRow(false));
    return card(k, true);
  };
  var extended = () => {
    const k = [];
    for (let i = 0; i < 4; i++) k.push(extRow());
    return card(k, false);
  };
  var context_menu_default = {
    name: "ContextMenuUsed",
    section: "Menu",
    description: "Ready-made menu surfaces: option list, checkbox list, searchable dropdown, grouped dropdown, and an extended action menu.",
    usage: "Drop in as a popover/dropdown surface; pick the type that matches the interaction (single-select, multi-select, grouped, etc.).",
    props: { type: ["Menu General", "Menu Checkbox", "Dropdown List", "Dropdown List G", "Menu Extended"] },
    properties: ["Type", "Search", "Selected", "Grouping", "Checkbox", "Trailing"],
    variants: [
      { props: { type: "Menu General" }, node: general2() },
      { props: { type: "Menu Checkbox" }, node: checkbox2() },
      { props: { type: "Dropdown List" }, node: dropdown2() },
      { props: { type: "Dropdown List G" }, node: dropdownG() },
      { props: { type: "Menu Extended" }, node: extended() }
    ]
  };

  // design/components/tabs.ts
  var BODY2 = "system/text-body";
  var MUTE4 = "system/text-mute";
  var BRAND2 = "brand/brand";
  var TRACK = ["system/surface-strong", "#F3F4F6"];
  var ic2 = (g, c, s = 18) => ({ kind: "instance", component: "Icon", props: { glyph: g }, iconColor: c, iconSize: s });
  var tx2 = (v8, c, st = "body/md") => ({ kind: "text", value: v8, style: st, color: c });
  var replaceTab = () => ({ kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"], gap: ["space/xs", 6], pad: ["space/xs", "space/sm"], radius: ["radius/md", 6], stroke: [BRAND2, "stroke/thin", "#3B82F6", 1], children: [ic2("layout-grid", BRAND2, 16), tx2("Replace Me", BRAND2, "body/sm-bold")] });
  var replaceRow = () => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [replaceTab(), replaceTab(), replaceTab(), replaceTab()] });
  var iconBtnTab = (active) => ({
    kind: "instance",
    component: "IconButton",
    props: { type: active ? "Elevated" : "Ghost", state: "Default" },
    iconColor: active ? BODY2 : MUTE4
  });
  var btnTab = (active, withIcon) => ({
    kind: "instance",
    component: "Button",
    props: { type: active ? "Elevated" : "Ghost", state: "Default" },
    overrides: { text: "Option" },
    recolor: { text: [active ? BODY2 : MUTE4, active ? "#374151" : "#6B7280"] },
    iconColor: active ? BODY2 : MUTE4,
    hide: withIcon ? [2] : ["Icon"]
  });
  var basicTrack = (tab) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/3xs", 2],
    pad: ["space/3xs", "space/3xs"],
    radius: ["radius/lg", 10],
    fill: TRACK,
    children: [tab(true), tab(false), tab(false), tab(false)]
  });
  var underTab = (active, hide) => __spreadValues({
    kind: "instance",
    component: "ContextMenuItemMaster",
    props: { type: "Regular", state: active ? "Underline Filled" : "Underline Default" }
  }, hide ? { hide } : {});
  var underRow = (hide) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "MIN"],
    gap: ["space/sm", 8],
    children: [underTab(true, hide), underTab(false, hide), underTab(false, hide), underTab(false, hide)]
  });
  var tabs_default = {
    name: "Tabs",
    section: "Navigation",
    description: "A tab switcher for toggling between views \u2014 segmented (filled) or underline style, icon and/or text.",
    usage: "Switch between sibling views/panels; use segmented for compact toolbars, underline for page-level sections.",
    props: { type: ["Replace Me", "Basic Icon Only", "Basic Text Only", "Basic Icon and Text", "Underline Icon Only", "Underline Text Only", "Underline Icon and Text"] },
    properties: ["Type"],
    nested: 4,
    variants: [
      { props: { type: "Replace Me" }, node: replaceRow() },
      { props: { type: "Basic Icon Only" }, node: basicTrack(iconBtnTab) },
      { props: { type: "Basic Text Only" }, node: basicTrack((a) => btnTab(a, false)) },
      { props: { type: "Basic Icon and Text" }, node: basicTrack((a) => btnTab(a, true)) },
      { props: { type: "Underline Icon Only" }, node: underRow(["TEXT"]) },
      { props: { type: "Underline Text Only" }, node: underRow(["Icon"]) },
      { props: { type: "Underline Icon and Text" }, node: underRow(null) }
    ]
  };

  // design/components/avatar.ts
  var SIZES2 = [
    { size: "XS", px: 24, glyph: 14 },
    { size: "SM", px: 32, glyph: 18 },
    { size: "MD", px: 40, glyph: 22 },
    { size: "LG", px: 64, glyph: 36 },
    { size: "XL", px: 128, glyph: 72 }
  ];
  var v7 = ({ size, px, glyph }) => ({
    props: { size },
    node: {
      kind: "frame",
      dir: "row",
      width: px,
      minHeight: px,
      align: ["CENTER", "CENTER"],
      radius: ["radius/full", 9999],
      fill: ["system/surface-strong", "#F3F4F6"],
      stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
      children: [
        { kind: "instance", component: "Icon", props: { glyph: "user" }, iconColor: "system/text-mute", iconSize: glyph }
      ]
    }
  });
  var avatar_default = {
    name: "Avatar",
    section: "Foundations",
    description: "Circular user picture at the five token sizes; the placeholder persona (user glyph) stands in for the reference's illustration assets.",
    usage: "AppBar account area, table photo cells, member lists, cards and panels. Swap the instance image per user in Figma.",
    props: { size: SIZES2.map((s) => s.size) },
    properties: ["Size", "Variant"],
    variants: SIZES2.map(v7)
  };

  // design/components/info-block.ts
  var ico2 = (glyph, ink, size = 18) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var iconWrap = (glyph) => ({
    kind: "frame",
    dir: "row",
    width: 36,
    minHeight: 36,
    align: ["CENTER", "CENTER"],
    radius: ["radius/full", 9999],
    fill: ["system/surface-strong", "#F3F4F6"],
    children: [ico2(glyph, "system/text-body", 18)]
  });
  var label = (value2) => ({ kind: "text", value: value2, style: "body/sm-bold", color: "system/text-mute" });
  var value = (v8) => ({ kind: "text", value: v8, style: "body/md", color: "system/text-head" });
  var bodyMD = (valueChildren) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/sm", 8],
    children: [
      iconWrap("calendar"),
      {
        kind: "frame",
        dir: "col",
        width: "hug",
        align: ["MIN", "MIN"],
        gap: ["space/3xs", 2],
        children: [label("Label"), ...valueChildren]
      }
    ]
  });
  var row4 = (children) => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children });
  var variants2 = [
    {
      props: { type: "TitleMD" },
      node: row4([ico2("info-circle", "system/text-body", 20), { kind: "text", value: "Section Title", style: "title/md-bold", color: "system/text-head" }])
    },
    { props: { type: "BodyMD" }, node: bodyMD([value("Value text")]) },
    {
      props: { type: "BodyMDRichSingle1Text" },
      node: bodyMD([row4([value("01 Jan 25 \u2013 31 Dec 25"), { kind: "text", value: "(Ongoing)", style: "body/md-bold", color: "semantic/success" }])])
    },
    {
      props: { type: "BodyMDRichSingle1Chip" },
      node: bodyMD([row4([{ kind: "instance", component: "StatusChip", props: { type: "Success" } }])])
    },
    {
      props: { type: "BodyMDRichSingle2" },
      node: bodyMD([value("Value text"), { kind: "text", value: "Secondary detail", style: "body/sm", color: "system/text-mute" }])
    },
    {
      // icons hidden — compact text chips, same treatment as TableRow(ChipMulti)
      props: { type: "BodyMDRichMulti" },
      node: bodyMD([row4([
        { kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] },
        { kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] }
      ])])
    },
    {
      props: { type: "BodyMDPlusAction" },
      node: row4([ico2("edit", "system/text-body"), value("Value text"), { kind: "text", value: "Edit", style: "body/md-bold", color: "brand/brand" }])
    },
    {
      props: { type: "BodyMDPlusCounter" },
      node: row4([
        ico2("folder", "system/text-body"),
        value("Value text"),
        {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["CENTER", "CENTER"],
          pad: ["space/3xs", "space/sm"],
          radius: ["radius/full", 9999],
          fill: ["system/surface-strong", "#F3F4F6"],
          children: [{ kind: "text", value: "12", style: "label/sm-bold", color: "system/text-body" }]
        }
      ])
    },
    {
      props: { type: "BodySMPlusLabel" },
      node: {
        kind: "frame",
        dir: "col",
        width: "hug",
        align: ["MIN", "MIN"],
        gap: ["space/3xs", 2],
        children: [
          { kind: "text", value: "Label", style: "label/sm-bold", color: "system/text-mute" },
          row4([ico2("calendar", "system/text-body", 16), { kind: "text", value: "Value text", style: "body/sm", color: "system/text-head" }])
        ]
      }
    },
    {
      props: { type: "Experience" },
      node: {
        kind: "frame",
        dir: "col",
        width: "hug",
        align: ["MIN", "MIN"],
        gap: ["space/3xs", 2],
        children: [
          { kind: "text", value: "Position Title", style: "body/sm-bold", color: "system/text-head" },
          { kind: "text", value: "Company Name \xB7 20XX\u2013Present", style: "label/sm", color: "system/text-body" }
        ]
      }
    }
  ];
  var info_block_default = {
    name: "InfoBlock",
    section: "Data display",
    description: "Flexible label/value display unit \u2014 section titles, icon+value rows with rich value forms, actions, counters and experience rows.",
    usage: "Compose inside panels, cards and detail views (never standalone): TitleMD as section headers, BodySMPlusLabel for field-value pairs, Experience for work-history rows.",
    props: { type: variants2.map((v8) => v8.props.type) },
    properties: ["Type"],
    variants: variants2
  };

  // design/components/pagination.ts
  var ico3 = (glyph, ink, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var pageBtn = (n, active = false) => __spreadProps(__spreadValues({
    kind: "frame",
    dir: "row",
    width: 32,
    minHeight: 32,
    align: ["CENTER", "CENTER"],
    radius: ["radius/md", 6]
  }, active ? { fill: ["brand/brand", "#3B82F6"] } : {}), {
    children: [{ kind: "text", value: n, style: active ? "body/md-bold" : "body/md", color: active ? "neutral/pure-white" : "system/text-body" }]
  });
  var navBtn = (glyph) => ({
    kind: "frame",
    dir: "row",
    width: 32,
    minHeight: 32,
    align: ["CENTER", "CENTER"],
    radius: ["radius/md", 6],
    children: [ico3(glyph, "system/text-body", 16)]
  });
  var pager = () => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/3xs", 2],
    children: [
      navBtn("chevrons-left"),
      navBtn("chevron-left"),
      pageBtn("1"),
      pageBtn("2", true),
      pageBtn("3"),
      pageBtn("4"),
      pageBtn("5"),
      navBtn("chevron-right"),
      navBtn("chevrons-right")
    ]
  });
  var pagination_default = {
    name: "Pagination",
    section: "Layout",
    description: "Page navigation: result count, first/prev \xB7 numbered pages \xB7 next/last, and (Default) an items-per-page select.",
    usage: "Default at the bottom of a DataTable; Compact inside toolbars and narrow panels.",
    props: { type: ["Default", "Compact"] },
    properties: ["Type", "Current Page", "Total Pages", "Items Per Page"],
    variants: [
      {
        props: { type: "Default" },
        node: {
          kind: "frame",
          dir: "row",
          width: 880,
          align: ["SPACE_BETWEEN", "CENTER"],
          pad: ["space/sm", "space/xxl"],
          fill: ["system/surface-strong", "#F3F4F6"],
          stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
          children: [
            { kind: "text", value: "Showing 1-7 of 20 Results", style: "body/md", color: "system/text-head" },
            pager(),
            {
              kind: "frame",
              dir: "row",
              width: "hug",
              align: ["MIN", "CENTER"],
              gap: ["space/sm", 8],
              children: [
                {
                  kind: "frame",
                  dir: "row",
                  width: "hug",
                  align: ["MIN", "CENTER"],
                  gap: ["space/sm", 8],
                  pad: ["space/xs", "space/sm"],
                  radius: ["radius/md", 6],
                  fill: ["neutral/pure-white", "#FFFFFF"],
                  stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
                  children: [
                    { kind: "text", value: "7", style: "body/md", color: "system/text-head" },
                    ico3("chevron-down", "system/text-mute", 16)
                  ]
                },
                { kind: "text", value: "Items per page", style: "body/md", color: "system/text-mute" }
              ]
            }
          ]
        }
      },
      {
        props: { type: "Compact" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "CENTER"],
          gap: ["space/lg", 12],
          pad: ["space/xs", "space/lg"],
          radius: ["radius/md", 6],
          fill: ["neutral/pure-white", "#FFFFFF"],
          stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
          children: [
            { kind: "text", value: "1 of 7 from 172 Results", style: "body/md", color: "system/text-head" },
            pager()
          ]
        }
      }
    ]
  };

  // design/components/table-column.ts
  var W3 = 160;
  var ico4 = (glyph, ink, size = 14) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var title = (v8 = "Column") => ({ kind: "text", value: v8, style: "body/md-bold", color: "system/text-head" });
  var sortRow = () => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["SPACE_BETWEEN", "CENTER"],
    children: [title(), ico4("arrows-sort", "system/text-mute", 14)]
  });
  var mini = (placeholder2, leading, trailing) => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["SPACE_BETWEEN", "CENTER"],
    gap: ["space/xs", 6],
    pad: ["space/xs", "space/sm"],
    radius: ["radius/md", 6],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
    children: [
      {
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MIN", "CENTER"],
        gap: ["space/xs", 6],
        children: [
          ...leading ? [ico4(leading, "system/text-mute", 14)] : [],
          { kind: "text", value: placeholder2, style: "body/sm", color: "system/text-mute" }
        ]
      },
      ...trailing ? [ico4(trailing, "system/text-mute", 14)] : []
    ]
  });
  var cell = (children, center = false) => ({
    kind: "frame",
    dir: "col",
    width: W3,
    minHeight: 76,
    align: [center ? "CENTER" : "MIN", center ? "CENTER" : "MIN"],
    gap: ["space/sm", 8],
    pad: ["space/sm", "space/sm"],
    fill: ["system/surface-strong", "#F3F4F6"],
    stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
    children
  });
  var variants3 = [
    { props: { type: "OnlyTitle" }, node: cell([title()]) },
    { props: { type: "TitleAndSort" }, node: cell([sortRow()]) },
    {
      props: { type: "WithSubtitle" },
      node: cell([title(), { kind: "text", value: "Subtitle", style: "label/sm", color: "system/text-mute" }])
    },
    {
      props: { type: "OnlyCheckbox" },
      node: cell([{ kind: "instance", component: "FormControlMaster", props: { type: "CheckboxUnselected", state: "Enabled" }, hide: ["TEXT"] }], true)
    },
    {
      props: { type: "TitleWithIcon1" },
      node: cell([{ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [title(), ico4("info-circle", "system/text-mute")] }])
    },
    {
      props: { type: "TitleWithIcon2" },
      node: cell([{ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children: [title(), ico4("settings", "system/text-mute")] }])
    },
    { props: { type: "FullSearch" }, node: cell([sortRow(), mini("Search items")]) },
    { props: { type: "FullSearchWithIcon" }, node: cell([sortRow(), mini("Search items", "search")]) },
    { props: { type: "FullSelect" }, node: cell([sortRow(), mini("Select an option", void 0, "chevron-down")]) },
    { props: { type: "FullDatePicker" }, node: cell([sortRow(), mini("Select date", void 0, "calendar")]) },
    {
      props: { type: "ReplaceMe" },
      node: {
        kind: "frame",
        dir: "col",
        width: W3,
        minHeight: 76,
        align: ["CENTER", "CENTER"],
        radius: ["radius/md", 6],
        fill: ["brand/brand-surface-soft", "#DBEAFE"],
        stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
        children: [{ kind: "text", value: "Replace Me", style: "body/md-bold", color: "brand/brand" }]
      }
    }
  ];
  var table_column_default = {
    name: "TableColumn",
    section: "Layout",
    description: "Header-cell pattern for DataTable columns: titles, sort, select-all checkbox, and inline search/select/date filters.",
    usage: "Compose side-by-side as a table's header band; pair filter cells (FullSearch/FullSelect) with matching row cells below.",
    props: { type: variants3.map((v8) => v8.props.type) },
    properties: ["Type", "Label", "Width", "Sort"],
    variants: variants3
  };

  // design/components/table-row.ts
  var W4 = 160;
  var ico5 = (glyph, ink, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var txt2 = (v8) => ({ kind: "text", value: v8, style: "body/md", color: "system/text-head" });
  var link = (v8) => ({ kind: "text", value: v8, style: "body/md-bold", color: "brand/brand" });
  var mute4 = (v8, style = "body/sm") => ({ kind: "text", value: v8, style, color: "system/text-mute" });
  var cell2 = (children, center = false) => ({
    kind: "frame",
    dir: "row",
    width: W4,
    minHeight: 48,
    align: [center ? "CENTER" : "MIN", "CENTER"],
    gap: ["space/xs", 6],
    pad: ["space/xs", "space/md"],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
    children
  });
  var col = (children) => ({ kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2], children });
  var actionBtn2 = (glyph, ink) => ({
    kind: "frame",
    dir: "row",
    width: 32,
    minHeight: 32,
    align: ["CENTER", "CENTER"],
    radius: ["radius/md", 6],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
    children: [ico5(glyph, ink, 16)]
  });
  var variants4 = [
    { props: { type: "TextOnly" }, node: cell2([txt2("Value")]) },
    { props: { type: "TextLink" }, node: cell2([link("Value")]) },
    { props: { type: "TextMulti" }, node: cell2([col([txt2("Value"), mute4("Secondary")])]) },
    { props: { type: "TextMultiLink" }, node: cell2([col([link("Value"), mute4("Secondary")])]) },
    {
      props: { type: "TextIndicator" },
      node: cell2([{ kind: "box", w: 8, h: 8, radius: ["radius/full", 9999], fill: ["semantic/success", "#22C55E"] }, txt2("Value")])
    },
    { props: { type: "TextCurrency1" }, node: cell2([txt2("IDR 12.000.000"), mute4("Gross", "label/sm")]) },
    { props: { type: "TextCurrency2" }, node: cell2([col([txt2("IDR 15.000.000"), mute4("Net", "label/sm")])]) },
    { props: { type: "ChipStatus" }, node: cell2([{ kind: "instance", component: "StatusChip", props: { type: "Success" } }]) },
    {
      // icons hidden so two chips FIT the 160px cell (full Chips overflowed the column edge)
      props: { type: "ChipMulti" },
      node: cell2([
        { kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] },
        { kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-1" }, overrides: { text: "Chip" }, hide: ["Icon"] }
      ])
    },
    { props: { type: "ActionIcons" }, node: cell2([actionBtn2("edit", "brand/brand"), actionBtn2("trash", "semantic/error")]) },
    {
      props: { type: "ActionDropdown" },
      node: cell2([{
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MIN", "CENTER"],
        gap: ["space/sm", 8],
        pad: ["space/xs", "space/sm"],
        radius: ["radius/md", 6],
        fill: ["neutral/pure-white", "#FFFFFF"],
        stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
        children: [
          { kind: "text", value: "Action", style: "body/md-bold", color: "brand/brand" },
          ico5("chevron-down", "brand/brand", 16)
        ]
      }])
    },
    {
      props: { type: "OnlyCheckbox" },
      node: cell2([{ kind: "instance", component: "FormControlMaster", props: { type: "CheckboxUnselected", state: "Enabled" }, hide: ["TEXT"] }], true)
    },
    { props: { type: "OnlyPhoto" }, node: cell2([{ kind: "instance", component: "Avatar", props: { size: "SM" } }], true) },
    {
      props: { type: "ChooseBox" },
      node: cell2([{ kind: "instance", component: "FormControlMaster", props: { type: "CheckboxSelected", state: "Enabled" }, hide: ["TEXT"] }], true)
    },
    {
      props: { type: "ChooseRadio" },
      node: cell2([{ kind: "instance", component: "FormControlMaster", props: { type: "RadioSelected", state: "Enabled" }, hide: ["TEXT"] }], true)
    },
    { props: { type: "EmptyValue" }, node: cell2([mute4("\u2014", "body/md")]) },
    {
      props: { type: "ReplaceMe" },
      node: {
        kind: "frame",
        dir: "row",
        width: W4,
        minHeight: 56,
        align: ["CENTER", "CENTER"],
        radius: ["radius/md", 6],
        fill: ["brand/brand-surface-soft", "#DBEAFE"],
        stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
        children: [{ kind: "text", value: "Replace Me", style: "body/md-bold", color: "brand/brand" }]
      }
    }
  ];
  var table_row_default = {
    name: "TableRow",
    section: "Layout",
    description: "Data-cell pattern for DataTable rows: text/link/multi, indicator, currency, chips, actions, pickers, photo and empty value.",
    usage: "Compose per column under a TableColumn header; mix types across one visual row (checkbox \xB7 photo \xB7 link \xB7 chip \xB7 actions).",
    props: { type: variants4.map((v8) => v8.props.type) },
    properties: ["Type", "Value", "Selected"],
    variants: variants4
  };

  // design/components/panel-section.ts
  var W5 = 480;
  var closeBtn = () => ({ kind: "instance", component: "Icon", props: { glyph: "x" }, iconColor: "system/text-mute", iconSize: 20 });
  var title2 = () => ({ kind: "text", value: "Panel Title", style: "title/md-bold", color: "system/text-head" });
  var zone = (padV, children) => ({
    kind: "frame",
    dir: "row",
    width: W5,
    align: ["SPACE_BETWEEN", "CENTER"],
    gap: ["space/sm", 8],
    pad: [padV, "space/xxl"],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
    children
  });
  var panel_section_default = {
    name: "PanelSection",
    section: "Layout",
    description: "The header / sub-header / footer zones that Panels and Modals are assembled from.",
    usage: "Compose inside Panel, Modal or DataTable shells \u2014 never standalone: HeaderTitle for titles, SubHeader for tabs, FooterDefault for Cancel/Save.",
    props: { type: ["HeaderTitle", "HeaderOption", "SubHeader", "FooterDefault"] },
    properties: ["Type"],
    variants: [
      { props: { type: "HeaderTitle" }, node: zone("space/xl", [title2(), closeBtn()]) },
      {
        props: { type: "HeaderOption" },
        node: zone("space/xl", [
          title2(),
          {
            kind: "frame",
            dir: "row",
            width: "hug",
            align: ["MIN", "CENTER"],
            gap: ["space/sm", 8],
            children: [
              { kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Action" }, hide: ["Icon"] },
              closeBtn()
            ]
          }
        ])
      },
      {
        props: { type: "SubHeader" },
        node: zone("space/sm", [{ kind: "instance", component: "Tabs", props: { type: "Basic Text Only" } }])
      },
      {
        props: { type: "FooterDefault" },
        node: zone("space/sm", [
          { kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Cancel" }, hide: ["Icon"] },
          { kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, overrides: { text: "Save" }, hide: ["Icon"] }
        ])
      }
    ]
  };

  // design/components/panel.ts
  var W6 = 480;
  var infoRow = (type) => ({ kind: "instance", component: "InfoBlock", props: { type } });
  var card2 = (children) => ({
    kind: "frame",
    dir: "col",
    width: "fill",
    align: ["MIN", "MIN"],
    gap: ["space/lg", 12],
    pad: ["space/xxl", "space/xxl"],
    radius: ["radius/md", 6],
    fill: ["neutral/pure-white", "#FFFFFF"],
    children
  });
  var shell2 = (bodyChildren) => ({
    kind: "frame",
    dir: "col",
    width: W6,
    align: ["MIN", "MIN"],
    radius: ["radius/lg", 10],
    stroke: ["system/border-strong", "stroke/thin", "#9CA3AF", 1],
    fill: ["neutral/pure-white", "#FFFFFF"],
    children: [
      { kind: "instance", component: "PanelSection", props: { type: "HeaderTitle" }, width: "fill" },
      {
        kind: "frame",
        dir: "col",
        width: "fill",
        align: ["MIN", "MIN"],
        gap: ["space/lg", 12],
        pad: ["space/lg", "space/xxl"],
        fill: ["system/surface-strong", "#F3F4F6"],
        children: bodyChildren
      },
      { kind: "instance", component: "PanelSection", props: { type: "FooterDefault" }, width: "fill" }
    ]
  });
  var panel_default = {
    name: "Panel",
    section: "Layout",
    description: "Slide-in side panel: PanelSection header/footer around a surface-strong body holding white content cards of InfoBlocks.",
    usage: "Detail views beside the main screen \u2014 SingleCard for one form/detail card, MultiCard for stacked groups. Blocking actions belong in a Modal instead.",
    props: { type: ["SingleCard", "MultiCard"] },
    properties: ["Type", "Title", "Width"],
    variants: [
      {
        props: { type: "SingleCard" },
        node: shell2([
          card2([infoRow("TitleMD"), infoRow("BodySMPlusLabel"), infoRow("BodyMD"), infoRow("BodyMDRichSingle1Chip")])
        ])
      },
      {
        props: { type: "MultiCard" },
        node: shell2([
          card2([infoRow("TitleMD"), infoRow("BodySMPlusLabel")]),
          card2([infoRow("TitleMD"), infoRow("Experience"), infoRow("Experience")])
        ])
      }
    ]
  };

  // design/components/modal.ts
  var W7 = 560;
  var placeholder = () => ({
    kind: "text",
    value: "Modal body content \u2014 replace with form fields, a document preview, or any composed blocks.",
    style: "body/md",
    color: "system/text-body",
    width: "fill"
  });
  var shell3 = (body3) => ({
    kind: "frame",
    dir: "col",
    width: W7,
    align: ["MIN", "MIN"],
    radius: ["radius/lg", 10],
    stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
    fill: ["neutral/pure-white", "#FFFFFF"],
    effect: "shadow/md",
    children: [
      { kind: "instance", component: "PanelSection", props: { type: "HeaderTitle" }, width: "fill" },
      body3,
      { kind: "instance", component: "PanelSection", props: { type: "FooterDefault" }, width: "fill" }
    ]
  });
  var modal_default = {
    name: "Modal",
    section: "Layout",
    description: "Overlay dialog shell: PanelSection header/footer around a System (surface + white card) or Browser (plain white) body.",
    usage: "DefaultSystem for confirmations and forms; DefaultBrowser for file/document previews. Complex detail views belong in a Panel instead.",
    props: { type: ["DefaultSystem", "DefaultBrowser"] },
    properties: ["Type", "Title", "Size"],
    variants: [
      {
        props: { type: "DefaultSystem" },
        node: shell3({
          kind: "frame",
          dir: "col",
          width: "fill",
          align: ["MIN", "MIN"],
          gap: ["space/lg", 12],
          pad: ["space/lg", "space/xxl"],
          fill: ["system/surface-strong", "#F3F4F6"],
          children: [
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/lg", 12],
              pad: ["space/xxl", "space/xxl"],
              radius: ["radius/md", 6],
              fill: ["neutral/pure-white", "#FFFFFF"],
              children: [placeholder()]
            }
          ]
        })
      },
      {
        props: { type: "DefaultBrowser" },
        node: shell3({
          kind: "frame",
          dir: "col",
          width: "fill",
          align: ["MIN", "MIN"],
          gap: ["space/lg", 12],
          pad: ["space/lg", "space/xxl"],
          fill: ["neutral/pure-white", "#FFFFFF"],
          children: [placeholder()]
        })
      }
    ]
  };

  // design/components/app-bar.ts
  var ico6 = (glyph, ink, size = 20) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var chip4 = (child) => ({
    kind: "frame",
    dir: "row",
    width: 40,
    minHeight: 40,
    align: ["CENTER", "CENTER"],
    radius: ["radius/lg", 10],
    fill: ["system/surface-strong", "#F3F4F6"],
    children: [child]
  });
  var app_bar_default = {
    name: "AppBar",
    section: "Layout",
    description: "Top navigation bar: brand wordmark left; locale, notifications and the account area (avatar + name/role) right.",
    usage: "Render once at the top of every full page. Page-specific actions belong in Panel headers, not here.",
    props: {},
    properties: ["Type"],
    variants: [
      {
        props: {},
        node: {
          kind: "frame",
          dir: "col",
          width: 1200,
          align: ["MIN", "MIN"],
          fill: ["neutral/pure-white", "#FFFFFF"],
          children: [
            {
              kind: "frame",
              dir: "row",
              width: "fill",
              align: ["SPACE_BETWEEN", "CENTER"],
              pad: ["space/md", "space/xxl"],
              children: [
                // brand wordmark (text + orange accent mark)
                {
                  kind: "frame",
                  dir: "row",
                  width: "hug",
                  align: ["MIN", "CENTER"],
                  gap: ["space/3xs", 2],
                  children: [
                    { kind: "text", value: "Elabram", style: "title/lg-bold", color: "brand/elabram-blue" },
                    { kind: "box", w: 14, h: 4, radius: ["radius/full", 9999], fill: ["brand/elabram-orange", "#F97316"] }
                  ]
                },
                // action cluster
                {
                  kind: "frame",
                  dir: "row",
                  width: "hug",
                  align: ["MIN", "CENTER"],
                  gap: ["space/md", 10],
                  children: [
                    chip4({ kind: "box", w: 20, h: 20, radius: ["radius/full", 9999], fill: ["component/flag-id-red", "#EF4444"] }),
                    chip4(ico6("bell", "brand/brand", 20)),
                    {
                      kind: "frame",
                      dir: "row",
                      width: "hug",
                      align: ["MIN", "CENTER"],
                      gap: ["space/sm", 8],
                      children: [
                        { kind: "instance", component: "Avatar", props: { size: "MD" } },
                        {
                          kind: "frame",
                          dir: "col",
                          width: "hug",
                          align: ["MIN", "MIN"],
                          gap: ["space/3xs", 2],
                          children: [
                            { kind: "text", value: "Raihan Allaam", style: "body/md-bold", color: "system/text-head" },
                            { kind: "text", value: "Key Account", style: "body/sm", color: "system/text-mute" }
                          ]
                        },
                        ico6("chevron-down", "brand/brand", 18)
                      ]
                    }
                  ]
                }
              ]
            },
            { kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" }
          ]
        }
      }
    ]
  };

  // design/components/sidebar.ts
  var item2 = (glyph, active = false) => __spreadProps(__spreadValues({
    kind: "frame",
    dir: "row",
    width: 40,
    minHeight: 40,
    align: ["CENTER", "CENTER"],
    radius: ["radius/md", 6]
  }, active ? { fill: ["component/sidebar-active", "#1E3A8A"] } : {}), {
    children: [{ kind: "instance", component: "Icon", props: { glyph }, iconColor: "neutral/pure-white", iconSize: 20 }]
  });
  var group2 = (children) => ({
    kind: "frame",
    dir: "col",
    width: "hug",
    align: ["MIN", "MIN"],
    gap: ["space/xxs", 4],
    pad: ["space/xxs", "space/xxs"],
    radius: ["radius/md", 6],
    fill: ["component/sidebar-background", "#172554"],
    children
  });
  var sidebar_default = {
    name: "Sidebar",
    section: "Layout",
    description: "Dark icon-only navigation rail: grouped menu items on the sidebar background, active item highlighted.",
    usage: "Fixed to the left edge of every full page; keep \u22645 items per group and mark the current route as active.",
    props: {},
    properties: ["State"],
    variants: [
      {
        props: {},
        node: {
          kind: "frame",
          dir: "col",
          width: "hug",
          align: ["MIN", "MIN"],
          gap: ["space/xs", 6],
          pad: ["space/xs", "space/xs"],
          radius: ["radius/lg", 10],
          fill: ["neutral/pure-black", "#000000"],
          children: [
            group2([item2("layout-grid", true), item2("user"), item2("folder"), item2("mail"), item2("calendar")]),
            group2([item2("search"), item2("bolt"), item2("eye")]),
            group2([item2("settings"), item2("lock")])
          ]
        }
      }
    ]
  };

  // design/components/stepper.ts
  var ico7 = (glyph, ink, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var dot = (n, state, px = 24) => ({
    kind: "frame",
    dir: "row",
    width: px,
    minHeight: px,
    align: ["CENTER", "CENTER"],
    radius: ["radius/full", 9999],
    fill: state === "next" ? ["system/surface-strong", "#F3F4F6"] : state === "done" ? ["brand/brand-surface-soft", "#DBEAFE"] : ["brand/brand", "#3B82F6"],
    children: [{
      kind: "text",
      value: n,
      style: "label/sm-bold",
      color: state === "active" ? "neutral/pure-white" : state === "done" ? "brand/brand-strong" : "system/text-mute"
    }]
  });
  var connector = (done) => ({
    kind: "frame",
    dir: "col",
    width: "hug",
    minHeight: 24,
    align: ["CENTER", "CENTER"],
    children: [{ kind: "box", w: 32, h: 2, radius: ["radius/full", 9999], fill: done ? ["brand/brand", "#3B82F6"] : ["system/border-medium", "#DBDEE3"] }]
  });
  var hStep = (n, label2, state) => ({
    kind: "frame",
    dir: "col",
    width: "hug",
    align: ["CENTER", "CENTER"],
    gap: ["space/3xs", 2],
    children: [
      dot(n, state),
      { kind: "text", value: label2, style: "label/sm-bold", color: state === "active" ? "brand/brand" : "system/text-mute" }
    ]
  });
  var vStep = (n, label2, state) => __spreadProps(__spreadValues({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["MIN", "CENTER"],
    gap: ["space/sm", 8],
    pad: ["space/xs", "space/sm"],
    radius: ["radius/md", 6]
  }, state === "active" ? { fill: ["system/surface-strong", "#F3F4F6"] } : {}), {
    children: [
      dot(n, state, 28),
      { kind: "text", value: label2, style: "body/md-bold", color: state === "next" ? "system/text-mute" : "system/text-head" }
    ]
  });
  var segment = (onCount, i) => ({
    kind: "box",
    w: 44,
    h: 6,
    radius: ["radius/full", 9999],
    fill: i < onCount ? ["brand/brand", "#3B82F6"] : ["system/surface-strong", "#F3F4F6"]
  });
  var stage = (count, label2, active = false) => __spreadProps(__spreadValues({
    kind: "frame",
    dir: "col",
    width: "hug",
    align: ["CENTER", "CENTER"],
    gap: ["space/3xs", 2],
    pad: ["space/sm", "space/lg"],
    radius: ["radius/md", 6]
  }, active ? { fill: ["brand/brand-surface-soft", "#DBEAFE"] } : {}), {
    children: [
      { kind: "text", value: count, style: "title/md-bold", color: active ? "brand/brand-strong" : "system/text-head" },
      { kind: "text", value: label2, style: "body/sm", color: active ? "brand/brand" : "system/text-mute" }
    ]
  });
  var sep2 = () => ico7("chevron-right", "system/text-mute", 16);
  var stepper_default = {
    name: "Stepper",
    section: "Navigation",
    description: "Step progress in three shapes: horizontal numbered dots (journeys), a vertical wizard step list, and a pipeline stage bar with counts.",
    usage: "Horizontal above detail tabs (approval journeys); Vertical as a wizard's left column; Stages as a pipeline header over a table.",
    props: { type: ["Horizontal", "Vertical", "Stages"] },
    properties: ["Type", "Current Step"],
    variants: [
      {
        props: { type: "Horizontal" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "MIN"],
          gap: ["space/3xs", 2],
          children: [
            hStep("1", "REVIEW", "done"),
            connector(true),
            hStep("2", "APPROVAL", "active"),
            connector(false),
            hStep("3", "SEND", "next"),
            connector(false),
            hStep("4", "ACTIVE", "next")
          ]
        }
      },
      {
        props: { type: "Vertical" },
        node: {
          kind: "frame",
          dir: "col",
          width: 280,
          align: ["MIN", "MIN"],
          gap: ["space/sm", 8],
          pad: ["space/lg", "space/lg"],
          radius: ["radius/lg", 8],
          fill: ["neutral/pure-white", "#FFFFFF"],
          stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
          children: [
            {
              kind: "frame",
              dir: "row",
              width: "hug",
              align: ["MIN", "CENTER"],
              gap: ["space/3xs", 2],
              children: [segment(2, 0), segment(2, 1), segment(2, 2), segment(2, 3), segment(2, 4)]
            },
            vStep("1", "Offer Setup", "done"),
            vStep("2", "Salary & Income", "active"),
            vStep("3", "Offer Terms", "next"),
            vStep("4", "Preview Offer", "next"),
            vStep("5", "Send Offer", "next")
          ]
        }
      },
      {
        props: { type: "Stages" },
        node: {
          kind: "frame",
          dir: "row",
          width: "hug",
          align: ["MIN", "CENTER"],
          gap: ["space/3xs", 2],
          children: [
            stage("172", "All Candidates", true),
            sep2(),
            stage("25", "Applied"),
            sep2(),
            stage("10", "Interviewed"),
            sep2(),
            stage("4", "Hired"),
            sep2(),
            stage("5", "Rejected")
          ]
        }
      }
    ]
  };

  // design/components/filter-field.ts
  var W8 = 320;
  var input = (type) => ({ kind: "instance", component: "FormInputUsed", props: { type, state: "Inactive" }, width: "fill" });
  var countPill2 = () => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    gap: ["space/3xs", 2],
    pad: ["space/3xs", "space/sm"],
    radius: ["radius/full", 9999],
    fill: ["brand/brand-surface-soft", "#DBEAFE"],
    stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
    children: [
      { kind: "text", value: "99", style: "label/sm-bold", color: "brand/brand-strong" },
      { kind: "instance", component: "Icon", props: { glyph: "circle-x" }, iconColor: "brand/brand", iconSize: 12 }
    ]
  });
  var shell4 = (body3) => ({
    kind: "frame",
    dir: "col",
    width: W8,
    align: ["MIN", "MIN"],
    gap: ["space/sm", 8],
    pad: ["space/lg", "space/xxl"],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
    children: [
      {
        kind: "frame",
        dir: "row",
        width: "fill",
        align: ["SPACE_BETWEEN", "CENTER"],
        children: [
          { kind: "instance", component: "InfoBlock", props: { type: "TitleMD" }, overrides: { text: "Filter Name" } },
          countPill2()
        ]
      },
      ...body3
    ]
  });
  var filter_field_default = {
    name: "FilterField",
    section: "Forms",
    description: "One filter row for the FilterPanel: labelled header with an active-count pill over a text/date/phone/min-max/slider control.",
    usage: "Stack vertically inside the directory's left filter panel; General for keywords, Date/Slider for ranges.",
    props: { type: ["General", "Date", "Phone", "MaxMin", "Slider"] },
    properties: ["Type", "Label", "Count"],
    variants: [
      { props: { type: "General" }, node: shell4([input("Basic")]) },
      { props: { type: "Date" }, node: shell4([input("Date Picker")]) },
      {
        props: { type: "Phone" },
        node: shell4([{
          kind: "frame",
          dir: "row",
          width: "fill",
          align: ["MIN", "CENTER"],
          gap: ["space/sm", 8],
          children: [
            {
              kind: "frame",
              dir: "row",
              width: "hug",
              align: ["MIN", "CENTER"],
              gap: ["space/xs", 6],
              pad: ["space/sm", "space/sm"],
              radius: ["radius/md", 6],
              fill: ["neutral/pure-white", "#FFFFFF"],
              stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
              children: [
                { kind: "text", value: "+62", style: "body/md", color: "system/text-head" },
                { kind: "instance", component: "Icon", props: { glyph: "chevron-down" }, iconColor: "system/text-mute", iconSize: 14 }
              ]
            },
            input("Number")
          ]
        }])
      },
      {
        props: { type: "MaxMin" },
        node: shell4([{
          kind: "frame",
          dir: "row",
          width: "fill",
          align: ["MIN", "CENTER"],
          gap: ["space/sm", 8],
          children: [input("Basic"), input("Basic")]
        }])
      },
      { props: { type: "Slider" }, node: shell4([{ kind: "instance", component: "RangeSlider", props: { state: "Enabled" }, width: "fill" }]) }
    ]
  };

  // design/components/candidate-card.ts
  var ico8 = (glyph, ink, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var mutedRow = (glyph, v8) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/xs", 6],
    children: [ico8(glyph, "system/text-body", 16), { kind: "text", value: v8, style: "body/sm", color: "system/text-head" }]
  });
  var pill = (v8, fillTok, inkTok, strokeTok) => __spreadProps(__spreadValues({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/3xs", "space/sm"],
    radius: ["radius/md", 4],
    fill: fillTok
  }, strokeTok ? { stroke: strokeTok } : {}), {
    children: [{ kind: "text", value: v8, style: "label/sm-bold", color: inkTok }]
  });
  var divider = () => ({ kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" });
  var exp = () => ({ kind: "instance", component: "InfoBlock", props: { type: "Experience" } });
  var card3 = (name1, name2, match, phone, email) => ({
    kind: "frame",
    dir: "col",
    width: 320,
    align: ["MIN", "MIN"],
    gap: ["space/lg", 12],
    pad: ["space/lg", "space/xxl"],
    radius: ["radius/md", 6],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-strong", "stroke/thin", "#9CA3AF", 1],
    effect: "shadow/smooth",
    children: [
      // profile head: avatar LEFT, two-line name link + chips RIGHT
      {
        kind: "frame",
        dir: "row",
        width: "fill",
        align: ["MIN", "MIN"],
        gap: ["space/sm", 8],
        children: [
          { kind: "instance", component: "Avatar", props: { size: "LG" } },
          {
            kind: "frame",
            dir: "col",
            width: "hug",
            align: ["MIN", "MIN"],
            gap: ["space/3xs", 2],
            children: [
              { kind: "text", value: name1, style: "body/md-bold", color: "brand/brand" },
              { kind: "text", value: name2, style: "body/md-bold", color: "brand/brand" },
              {
                kind: "frame",
                dir: "row",
                width: "hug",
                align: ["MIN", "CENTER"],
                gap: ["space/xs", 6],
                children: [
                  pill(match, ["semantic/warning-surface-soft", "#FEF3C7"], "semantic/warning-strong"),
                  pill("in 1,2k", ["brand/brand-surface-soft", "#DBEAFE"], "brand/brand-strong")
                ]
              },
              pill("Internship Hunt", ["semantic/success-surface-soft", "#DCFCE7"], "semantic/success-strong", ["semantic/success", "stroke/thin", "#22C55E", 1])
            ]
          }
        ]
      },
      divider(),
      // contact + salary info rows
      {
        kind: "frame",
        dir: "col",
        width: "hug",
        align: ["MIN", "MIN"],
        gap: ["space/xs", 6],
        children: [mutedRow("user", phone), mutedRow("mail", email), mutedRow("calendar", "IDR 12.000.000 \xB7 Gross")]
      },
      divider(),
      // work experience (InfoBlock Experience rows) + education
      {
        kind: "frame",
        dir: "col",
        width: "hug",
        align: ["MIN", "MIN"],
        gap: ["space/sm", 8],
        children: [exp(), exp(), { kind: "text", value: "See More", style: "body/sm-bold", color: "brand/brand" }]
      },
      divider(),
      // result tags
      {
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MIN", "CENTER"],
        gap: ["space/xs", 6],
        children: [
          pill("Result Tag", ["semantic/warning-surface-strong", "#FDE68A"], "system/text-head"),
          pill("Result Tag", ["semantic/warning-surface-strong", "#FDE68A"], "system/text-head")
        ]
      }
    ]
  });
  var candidate_card_default = {
    name: "CandidateCard",
    section: "Data display",
    description: "Candidate summary card for grid/list views: avatar, two-line name link, match/social chips, contact rows, experience and result tags.",
    usage: "Render in the directory grid or a panel body; keep at most 5 info rows visible and fold the rest behind See More.",
    props: { type: ["Default", "Example"] },
    properties: ["Type", "Selected"],
    variants: [
      { props: { type: "Default" }, node: card3("Fully Candidate Name", "(Max 2 Line)", "PC", "Phone Number", "Email") },
      { props: { type: "Example" }, node: card3("Christopher Aditya", "Rama Walker Sant...", "72%", "(+62) 813-5678-1234", "christopher_aditya@mail.c...") }
    ]
  };

  // design/components/index.ts
  var components_default = [
    icon_default,
    button_default,
    icon_button_default,
    custom_button_default,
    split_button_default,
    chip_default,
    status_chip_default,
    toast_default,
    form_input_master_default,
    form_input_field_default,
    input_default,
    textarea_default,
    rich_text_editor_default,
    form_control_master_default,
    form_control_default,
    range_slider_default,
    breadcrumb_default,
    context_menu_item_master_default,
    context_menu_default,
    tabs_default,
    avatar_default,
    info_block_default,
    pagination_default,
    table_column_default,
    table_row_default,
    panel_section_default,
    panel_default,
    modal_default,
    app_bar_default,
    sidebar_default,
    stepper_default,
    filter_field_default,
    candidate_card_default
  ];

  // design/pages/candidate-pipeline.ts
  var ico9 = (glyph, ink, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size });
  var ctxChip = (glyph, label2) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/xs", 6],
    pad: ["space/xs", "space/sm"],
    radius: ["radius/md", 6],
    fill: ["system/surface-strong", "#F3F4F6"],
    children: [ico9(glyph, "system/text-body", 14), { kind: "text", value: label2, style: "body/sm-bold", color: "system/text-head" }]
  });
  var selectPill = (marker, label2) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/sm", 8],
    pad: ["space/xs", "space/sm"],
    radius: ["radius/md", 6],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
    children: [marker, { kind: "text", value: label2, style: "body/md-bold", color: "system/text-head" }, ico9("chevron-down", "system/text-mute", 14)]
  });
  var actionDrop = (label2) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/sm", 8],
    pad: ["space/xs", "space/sm"],
    radius: ["radius/md", 6],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
    children: [{ kind: "text", value: label2, style: "body/md-bold", color: "brand/brand" }, ico9("chevron-down", "brand/brand", 16)]
  });
  var iconChip = (glyph) => ({
    kind: "frame",
    dir: "row",
    width: 36,
    minHeight: 36,
    align: ["CENTER", "CENTER"],
    radius: ["radius/md", 6],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
    children: [ico9(glyph, "brand/brand", 16)]
  });
  var cell3 = (children, center = false) => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    minHeight: 48,
    align: [center ? "CENTER" : "MIN", "CENTER"],
    gap: ["space/xs", 6],
    pad: ["space/xs", "space/md"],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
    children
  });
  var matchCell = (pct, tone) => cell3([
    {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: ["space/3xs", "space/sm"],
      radius: ["radius/full", 9999],
      fill: [`semantic/${tone}-surface-soft`, "#DCFCE7"],
      stroke: [`semantic/${tone}`, "stroke/thin", "#22C55E", 1],
      children: [{ kind: "text", value: pct, style: "label/sm-bold", color: `semantic/${tone}-strong` }]
    },
    { kind: "text", value: "View", style: "body/sm-bold", color: "brand/brand" }
  ]);
  var statusCell = (label2, type) => cell3([
    { kind: "instance", component: "StatusChip", props: { type }, overrides: { text: label2 } }
  ]);
  var tcol = (w, header4, cells) => ({
    kind: "frame",
    dir: "col",
    width: w,
    align: ["MIN", "MIN"],
    children: [__spreadProps(__spreadValues({}, header4), { width: "fill" }), ...cells.map((c) => __spreadProps(__spreadValues({}, c), { width: "fill" }))]
  });
  var tc = (type, title3) => __spreadValues({ kind: "instance", component: "TableColumn", props: { type } }, title3 ? { overrides: { text: title3 } } : {});
  var tr = (type, text) => __spreadValues({ kind: "instance", component: "TableRow", props: { type } }, text ? { overrides: { text } } : {});
  var band = (children) => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["SPACE_BETWEEN", "CENTER"],
    gap: ["space/lg", 12],
    pad: ["space/sm", "space/lg"],
    radius: ["radius/lg", 8],
    fill: ["neutral/pure-white", "#FFFFFF"],
    stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
    children
  });
  var cluster = (children, gapTok = ["space/sm", 8]) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: gapTok,
    children
  });
  var candidate_pipeline_default = {
    name: "Candidate Pipeline",
    node: {
      kind: "frame",
      dir: "row",
      width: 1366,
      minHeight: 768,
      align: ["MIN", "MIN"],
      fill: ["neutral/pure-white", "#FFFFFF"],
      children: [
        // full-height rail (60px hug) — stretches to the page height
        { kind: "instance", component: "Sidebar", height: "fill" },
        {
          kind: "frame",
          dir: "col",
          width: "fill",
          align: ["MIN", "MIN"],
          children: [
            { kind: "instance", component: "AppBar", width: "fill" },
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              height: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/lg", 12],
              pad: ["space/xl", "space/xl"],
              fill: ["system/surface-soft", "#F9FAFB"],
              children: [
                // ── context bar: job chips LEFT · urgency + actions RIGHT ─────────────
                band([
                  cluster([ctxChip("folder", "Job ID: 11442"), ctxChip("user", "Needed: 10"), ctxChip("alert-triangle", "Lack: 2")]),
                  cluster([
                    selectPill({ kind: "box", w: 10, h: 10, radius: ["radius/full", 9999], fill: ["semantic/error", "#EF4444"] }, "Urgent"),
                    selectPill(ico9("bolt", "semantic/error", 14), "Hard"),
                    actionDrop("Action"),
                    iconChip("layout-grid"),
                    {
                      kind: "frame",
                      dir: "row",
                      width: 36,
                      minHeight: 36,
                      align: ["CENTER", "CENTER"],
                      radius: ["radius/md", 6],
                      fill: ["semantic/error-surface-soft", "#FEE2E2"],
                      children: [ico9("x", "semantic/error", 16)]
                    }
                  ])
                ]),
                // ── pipeline: job identity + stage bar ────────────────────────────────
                band([
                  {
                    kind: "frame",
                    dir: "col",
                    width: "hug",
                    align: ["MIN", "MIN"],
                    gap: ["space/3xs", 2],
                    children: [
                      { kind: "text", value: "Project Manager", style: "title/md-bold", color: "system/text-head" },
                      { kind: "text", value: "PT. Huawei Device", style: "body/sm", color: "system/text-mute" }
                    ]
                  },
                  { kind: "instance", component: "Stepper", props: { type: "Stages" } }
                ]),
                // ── toolbar: bulk + toggle LEFT · pagination CENTER · view controls RIGHT ─
                band([
                  cluster([
                    actionDrop("Bulk Action"),
                    cluster([
                      { kind: "instance", component: "FormControlMaster", props: { type: "SwitchUnselected", state: "Enabled" }, hide: ["TEXT"] },
                      { kind: "text", value: "Recommended", style: "body/md-bold", color: "system/text-head" }
                    ], ["space/xs", 6])
                  ], ["space/lg", 12]),
                  { kind: "instance", component: "Pagination", props: { type: "Compact" } },
                  cluster([iconChip("arrow-right"), iconChip("loader-2"), iconChip("settings"), iconChip("layout-grid")], ["space/xs", 6])
                ]),
                // ── the data table: 7 column stacks (56+96+240+240+180+240+226 = 1278) ──
                {
                  kind: "frame",
                  dir: "row",
                  width: "fill",
                  align: ["MIN", "MIN"],
                  radius: ["radius/lg", 8],
                  children: [
                    tcol(56, tc("OnlyCheckbox"), [tr("OnlyCheckbox"), tr("OnlyCheckbox"), tr("OnlyCheckbox")]),
                    tcol(96, tc("OnlyTitle", "Photo"), [tr("OnlyPhoto"), tr("OnlyPhoto"), tr("OnlyPhoto")]),
                    tcol(240, tc("FullSearch", "Candidate Name"), [
                      tr("TextLink", "Drew Cano Bowo"),
                      tr("TextLink", "Rosalee Melvin Sari"),
                      tr("TextLink", "Joshua Wilson Rizky")
                    ]),
                    tcol(240, tc("FullSearch", "Last Position"), [
                      tr("TextOnly", "Project Coordinator"),
                      tr("TextOnly", "Program Manager"),
                      tr("TextOnly", "Agile Coach")
                    ]),
                    tcol(180, tc("FullSelect", "Matching"), [
                      matchCell("95%", "success"),
                      matchCell("79%", "warning"),
                      matchCell("55%", "error")
                    ]),
                    tcol(240, tc("FullSelect", "Status"), [
                      statusCell("Applied", "Default"),
                      statusCell("Submit to KAM", "Info"),
                      statusCell("Hired", "Success")
                    ]),
                    tcol(226, tc("OnlyTitle", "Action"), [tr("ActionDropdown"), tr("ActionDropdown"), tr("ActionDropdown")])
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  };

  // design/pages/index.ts
  var pages_default = [candidate_pipeline_default];

  // design/index.ts
  var design_default = { meta: meta_default, tokens: foundations_default, components: components_default, pages: pages_default };

  // examples/presets.ts
  var memberRow = (name, email, status) => ({
    kind: "frame",
    dir: "row",
    width: "fill",
    align: ["SPACE_BETWEEN", "CENTER"],
    pad: ["space/xs", "space/3xs"],
    children: [
      {
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MIN", "CENTER"],
        gap: ["space/sm", 8],
        children: [
          { kind: "box", w: 36, h: 36, radius: ["radius/full", 9999], fill: ["brand/brand-surface-soft", "#DBEAFE"] },
          {
            kind: "frame",
            dir: "col",
            width: "hug",
            align: ["MIN", "MIN"],
            gap: ["space/3xs", 2],
            children: [
              { kind: "text", value: name, style: "body/md-bold", color: "system/text-head" },
              { kind: "text", value: email, style: "body/sm", color: "system/text-mute" }
            ]
          }
        ]
      },
      {
        kind: "frame",
        dir: "row",
        width: "hug",
        align: ["MIN", "CENTER"],
        gap: ["space/sm", 8],
        children: [
          { kind: "instance", component: "StatusChip", props: { type: status } },
          { kind: "instance", component: "IconButton", props: { type: "Ghost", state: "Default" } }
        ]
      }
    ]
  });
  var rule = () => ({ kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" });
  var presets = [
    // ── THEME ────────────────────────────────────────────────────────────────────────────────
    {
      id: "theme-green",
      scope: "foundations",
      label: "Theme \xB7 Brand \u2192 green",
      description: "Re-point the brand color family to green \u2014 components & pages recolor live via the variables.",
      doc: {
        tokens: {
          semantic: {
            "brand/brand": { Light: "green/500", Dark: "green/400" },
            "brand/brand-strong": { Light: "green/700", Dark: "green/500" },
            "brand/brand-surface-soft": { Light: "green/100", Dark: "green/950" }
          }
        }
      }
    },
    // ── COMPONENTS ───────────────────────────────────────────────────────────────────────────
    {
      id: "badge",
      scope: "components",
      label: "Component \xB7 Badge",
      description: "A small red notification pill \u2014 the smallest useful custom component.",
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
                  fill: ["semantic/error", "#EF4444"],
                  children: [{ kind: "text", value: "9+", style: "label/sm-bold", color: "neutral/pure-white" }]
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
      label: "Component \xB7 Stat card",
      description: "A metric card: big value + label on a bordered surface.",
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
                  fill: ["neutral/pure-white", "#FFFFFF"],
                  stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
                  children: [
                    { kind: "text", value: "1,248", style: "title/md", color: "system/text-head" },
                    { kind: "text", value: "Total users", style: "body/sm", color: "system/text-mute" }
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
      label: "Page \xB7 Mini dashboard",
      description: "A small screen composed from a few base components (Chip, Button, Toast).",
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
              fill: ["system/surface-soft", "#F9FAFB"],
              children: [
                { kind: "text", value: "Dashboard", style: "title/md", color: "system/text-head" },
                {
                  kind: "frame",
                  dir: "row",
                  width: "hug",
                  align: ["MIN", "CENTER"],
                  gap: ["space/sm", 8],
                  children: [
                    { kind: "instance", component: "Chip", props: { style: "Colored", type: "MD-1" }, overrides: { text: "Live" } },
                    { kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "New report" } }
                  ]
                },
                { kind: "instance", component: "Toast", props: { style: "Filled", type: "Info" }, overrides: { text: "Revenue up 12%" } },
                { kind: "instance", component: "Toast", props: { style: "Filled", type: "Success" }, overrides: { text: "All systems operational." } }
              ]
            }
          }
        ]
      }
    },
    {
      id: "app-screen",
      scope: "pages",
      label: "Page \xB7 Full app screen",
      description: "A complete, realistic screen built ONLY from base components: breadcrumbs, header actions, tabs, search toolbar, a member list with status chips, and a toast.",
      doc: {
        pages: [
          {
            name: "App Screen",
            node: {
              kind: "frame",
              dir: "col",
              width: 960,
              align: ["MIN", "MIN"],
              pad: ["space/xxl", "space/xxl"],
              gap: ["space/lg", 12],
              fill: ["system/surface-soft", "#F9FAFB"],
              children: [
                { kind: "instance", component: "Breadcrumbs", props: { state: "Basic" } },
                {
                  kind: "frame",
                  dir: "row",
                  width: "fill",
                  align: ["SPACE_BETWEEN", "CENTER"],
                  children: [
                    {
                      kind: "frame",
                      dir: "col",
                      width: "hug",
                      align: ["MIN", "MIN"],
                      gap: ["space/3xs", 2],
                      children: [
                        { kind: "text", value: "Team members", style: "title/lg-bold", color: "system/text-head" },
                        { kind: "text", value: "Manage who has access to this workspace.", style: "body/sm", color: "system/text-mute" }
                      ]
                    },
                    {
                      kind: "frame",
                      dir: "row",
                      width: "hug",
                      align: ["MIN", "CENTER"],
                      gap: ["space/sm", 8],
                      children: [
                        { kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Export" } },
                        { kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, overrides: { text: "Invite member" } }
                      ]
                    }
                  ]
                },
                { kind: "instance", component: "Tabs", props: { type: "Basic Text Only" } },
                {
                  kind: "frame",
                  dir: "row",
                  width: "fill",
                  align: ["SPACE_BETWEEN", "CENTER"],
                  children: [
                    { kind: "instance", component: "FormInputUsed", props: { type: "Search with Icon", state: "Inactive" } },
                    {
                      kind: "frame",
                      dir: "row",
                      width: "hug",
                      align: ["MIN", "CENTER"],
                      gap: ["space/sm", 8],
                      children: [
                        { kind: "instance", component: "Button", props: { type: "Tonal", state: "Default" }, overrides: { text: "Filters" } },
                        { kind: "instance", component: "IconButton", props: { type: "Ghost", state: "Default" } }
                      ]
                    }
                  ]
                },
                {
                  kind: "frame",
                  dir: "col",
                  width: "fill",
                  align: ["MIN", "MIN"],
                  pad: ["space/lg", "space/lg"],
                  gap: ["space/sm", 8],
                  radius: ["radius/lg", 8],
                  fill: ["neutral/pure-white", "#FFFFFF"],
                  stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
                  children: [
                    memberRow("Raihan A.", "raihan.a@example.com", "Success"),
                    rule(),
                    memberRow("Sinta W.", "sinta.w@example.com", "Warning"),
                    rule(),
                    memberRow("Bagus P.", "bagus.p@example.com", "Default")
                  ]
                },
                { kind: "instance", component: "Toast", props: { style: "Filled", type: "Success" }, overrides: { text: "All changes saved." } }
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
  function summarizeReport(report, stage2) {
    const t = report.tokens;
    const parts = [];
    if (t) parts.push(`tokens(colors=${t.colors}, numbers=${t.numbers}, text=${t.textStyles}, effects=${t.effectStyles})`);
    if (report.components) parts.push(`components=${report.components.built} [${report.components.names.join(", ")}]`);
    if (report.pages) parts.push(`pages=${report.pages.built}, instances=${report.pages.instancesResolved}`);
    return `stage "${stage2}" \u2713 \u2014 ` + parts.join(" | ");
  }
  figma.ui.onmessage = async (msg) => {
    if (!msg || typeof msg.type !== "string") return;
    if (msg.type === "ready") {
      try {
        if (REG.colors.size === 0) await rehydrateFoundations(design_default);
      } catch (e) {
      }
      try {
        if (MASTERS.size === 0) await rehydrateComponents();
      } catch (e) {
      }
      let pagesExist = false;
      try {
        pagesExist = await detectExistingPages();
      } catch (e) {
      }
      const existing = { foundations: REG.colors.size > 0, components: MASTERS.size > 0, pages: pagesExist };
      let canvasTokens = null;
      try {
        canvasTokens = await liveTokensOverlay(design_default);
      } catch (e) {
      }
      let draft = "";
      try {
        draft = String(await figma.clientStorage.getAsync("dsg.advancedDraft") || "");
      } catch (e) {
      }
      figma.ui.postMessage({
        type: "init",
        baseDoc: design_default,
        draft,
        existing,
        canvasTokens,
        presets: presets_default.map((p) => ({ id: p.id, scope: p.scope, label: p.label, description: p.description, doc: p.doc }))
      });
      return;
    }
    if (msg.type === "saveDraft") {
      try {
        await figma.clientStorage.setAsync("dsg.advancedDraft", String(msg.text || ""));
      } catch (e) {
      }
      return;
    }
    if (msg.type === "resize") {
      const w = Math.max(360, Math.min(1400, Number(msg.width) || 420));
      const h = Math.max(480, Math.min(900, Number(msg.height) || 640));
      try {
        figma.ui.resize(w, h);
      } catch (e) {
      }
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
      const stage2 = msg.stage || "all";
      const kind = msg.kind === "custom" ? "custom" : "base";
      const layers = overlayLayers(overlay);
      if (kind === "custom" && stage2 === "document" && !layers.tokens && !layers.components && !layers.pages) {
        figma.ui.postMessage({ type: "result", action: "run", ok: false, stage: stage2, kind, errors: ["Document is empty \u2014 add tokens, components, or pages first (or switch scope to All to regenerate everything)."], warnings: [] });
        figma.notify("DSG: document is empty \u2014 nothing to generate");
        return;
      }
      try {
        let report;
        if (kind === "custom") {
          if (stage2 === "foundations") report = await runCustomFoundations(design_default, overlay);
          else if (stage2 === "components") report = await runCustomComponents(design_default, overlay);
          else if (stage2 === "pages") report = await runCustomPages(design_default, overlay);
          else if (stage2 === "document") report = await runCustomDocument(design_default, overlay);
          else report = await runAll(merged);
        } else {
          if (stage2 === "foundations") report = await runFoundations(design_default);
          else if (stage2 === "components") report = await runComponents(design_default);
          else if (stage2 === "pages") report = await runPages(design_default);
          else report = await runAll(design_default);
        }
        let canvasTokens = null;
        try {
          canvasTokens = await liveTokensOverlay(design_default);
        } catch (e) {
        }
        figma.ui.postMessage({ type: "result", action: "run", ok: true, stage: stage2, kind, layers, canvasTokens, message: summarizeReport(report, stage2), warnings: check.warnings });
        figma.notify(`DSG: ${stage2}${kind === "custom" ? " (custom)" : ""} done \u2713`);
      } catch (e) {
        const message = String(e && e.message || e);
        figma.ui.postMessage({ type: "result", action: "run", ok: false, stage: stage2, kind, errors: [message], warnings: check.warnings });
        figma.notify("DSG error: " + message);
      }
    }
  };
})();
