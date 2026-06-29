(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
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
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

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
  async function txt(value, styleTok, colorTok, fallback) {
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
      t.characters = String(value);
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
  async function pill(text) {
    const f = af("pill", "HORIZONTAL");
    align(f, "CENTER", "CENTER");
    pad(f, "space/sm", "space/lg");
    radius(f, "radius/md", 6);
    setStrokeToken(f, "brand/accent", "stroke/thin", "#A855F7", 1);
    add(f, await txt(text, "body/md-bold", "brand/accent-strong", "#7E22CE"));
    return f;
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
    for (const v7 of entry.variants || []) {
      const c = v7.component;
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
    const label = async (text, x, y) => {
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
      for (const v7 of entry.variants || []) {
        const ci = cols.indexOf(String(v7.props[colKey])), ri = rows.indexOf(String(v7.props[rowKey]));
        if (ci >= 0 && ri >= 0) try {
          v7.component.x = ci * cwL;
          v7.component.y = ri * ch;
        } catch (e) {
        }
      }
      place(set, PAD + rowW, PAD + COL);
      try {
        set.resize(Math.max(1, cols.length * cwL), Math.max(1, rows.length * ch));
      } catch (e) {
      }
      for (let i = 0; i < cols.length; i++) await label(`${colKey}: ${cols[i]}`, PAD + rowW + i * cwL, PAD);
      for (let j = 0; j < rows.length; j++) await label(`${rowKey}: ${rows[j]}`, PAD, PAD + COL + j * ch);
      try {
        block.resize(PAD * 2 + rowW + cols.length * cwL, PAD * 2 + COL + rows.length * ch);
      } catch (e) {
      }
    } else if (axes.length === 1) {
      const key = axes[0], vals = props[key] || [];
      if (vals.length > 12) {
        const K = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(vals.length))));
        for (const v7 of entry.variants || []) {
          const idx = vals.indexOf(String(v7.props[key]));
          if (idx >= 0) try {
            v7.component.x = idx % K * cw;
            v7.component.y = Math.floor(idx / K) * ch;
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
        for (const v7 of entry.variants || []) {
          const ri = vals.indexOf(String(v7.props[key]));
          if (ri >= 0) try {
            v7.component.x = 0;
            v7.component.y = ri * ch;
          } catch (e) {
          }
        }
        place(set, PAD + rowW, PAD);
        try {
          set.resize(Math.max(1, cw), Math.max(1, vals.length * ch));
        } catch (e) {
        }
        for (let j = 0; j < vals.length; j++) await label(`${key}: ${vals[j]}`, PAD, PAD + j * ch);
        try {
          block.resize(PAD * 2 + rowW + cw, PAD * 2 + vals.length * ch);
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
    const card = af("Showcase: " + comp.name, "VERTICAL");
    setFillToken(card, "neutral/pure-white", "#FFFFFF");
    pad(card, "space/lg", "space/lg");
    gap(card, "space/md", 10);
    radius(card, "radius/lg", 8);
    const banner = af("banner", "HORIZONTAL");
    align(banner, "CENTER", "CENTER");
    pad(banner, "space/lg", "space/lg");
    radius(banner, "radius/md", 6);
    setFillToken(banner, "brand/accent-surface-soft", "#F3E8FF");
    add(banner, await txt(comp.name, "title/lg-bold", "brand/accent-strong", "#7E22CE"));
    add(card, banner, { fillW: true });
    if (comp.description)
      add(card, await txt(String(comp.description), "body/md", "system/text-body", "#475569"), { fillW: true });
    if (comp.usage)
      add(card, await txt("When to use \u2014 " + String(comp.usage), "body/sm", "system/text-mute", "#6B7280"), { fillW: true });
    const pills = af("pills", "HORIZONTAL");
    gap(pills, "space/sm", 8);
    add(pills, await pill(`${V} Variants`));
    add(pills, await pill(`${P} Properties`));
    add(pills, await pill(`${N} Nested Instances`));
    add(card, pills);
    add(card, await buildVariantBlock(comp, entry));
    return card;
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
    "mail": '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10" /><path d="M3 7l9 6l9 -6" /></svg>'
  };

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
    const svg = glyph ? ICONS[glyph] : null;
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
    try {
      if (Array.isArray(node.fills) && node.fills.length) setFillToken(node, token, "#0f172a");
    } catch (e) {
    }
    try {
      if (Array.isArray(node.strokes) && node.strokes.length) bindStrokeColorOnly(node, token, "#0f172a");
    } catch (e) {
    }
    for (const ch of node.children || []) recolorIcon(ch, token);
  }
  async function makeInstance(node) {
    const m = MASTERS.get(node.component);
    if (!m) {
      instanceLog.unresolved.push(node.component);
      return af("missing:" + node.component, "HORIZONTAL");
    }
    let entry = m.variants[0];
    if (node.props) {
      const found = m.variants.find((v7) => propsMatch(v7.props, node.props));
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
    if (node.iconColor) recolorIcon(inst, node.iconColor);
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
      MASTERS.set(comp.name, { node: masterNode, variants: built });
      const card = await buildShowcaseCard(comp, MASTERS.get(comp.name));
      try {
        card.setPluginData(CARD_TAG, comp.name);
      } catch (e) {
      }
      removeOldCards(page, comp.name, card);
      try {
        page.appendChild(card);
      } catch (e) {
      }
      SHOWCASES.set(comp.name, { node: card });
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
    const v7 = typeof figma !== "undefined" && figma.variables;
    if (!v7) return [];
    try {
      if (typeof v7.getLocalVariableCollectionsAsync === "function") return await v7.getLocalVariableCollectionsAsync();
      if (typeof v7.getLocalVariableCollections === "function") return v7.getLocalVariableCollections();
    } catch (e) {
    }
    return [];
  }
  async function localVariables() {
    const v7 = typeof figma !== "undefined" && figma.variables;
    if (!v7) return [];
    try {
      if (typeof v7.getLocalVariablesAsync === "function") return await v7.getLocalVariablesAsync();
      if (typeof v7.getLocalVariables === "function") return v7.getLocalVariables();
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
    const reuseVar = (name, coll) => exVars.find((v7) => v7 && v7.name === name && v7.variableCollectionId === coll.id);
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
        const v7 = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "COLOR");
        try {
          v7.scopes = ["ALL_FILLS", "STROKE_COLOR"];
        } catch (e) {
        }
        try {
          v7.setValueForMode(baseMode, hexToRgb(String(hex)));
        } catch (e) {
        }
        primVar.set(name, v7);
        REG.colors.set(name, { hex: String(hex), variable: v7 });
      } else REG.colors.set(name, { hex: String(hex), variable: null });
    }
    for (const [name, val] of Object.entries(prims.number || {})) {
      if (primColl) {
        const v7 = reuseVar(name, primColl) || figma.variables.createVariable(name, primColl, "FLOAT");
        try {
          v7.scopes = numberScopes(name);
        } catch (e) {
        }
        try {
          v7.setValueForMode(baseMode, Number(val));
        } catch (e) {
        }
        primVar.set(name, v7);
        REG.numbers.set(name, { value: Number(val), variable: v7 });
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
        const v7 = reuseVar(name, themeColl) || figma.variables.createVariable(name, themeColl, "COLOR");
        try {
          v7.scopes = ["ALL_FILLS", "STROKE_COLOR"];
        } catch (e) {
        }
        themeModes.forEach((mode, i) => {
          const ref = byMode[mode];
          const tgt = primVar.get(ref);
          try {
            if (tgt) v7.setValueForMode(themeModeIds[i], figma.variables.createVariableAlias(tgt));
            else v7.setValueForMode(themeModeIds[i], hexToRgb((prims.color || {})[ref] || "#000000"));
          } catch (e) {
          }
        });
        REG.colors.set(name, { hex: String(fallbackHex), variable: v7 });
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
        const v7 = reuseVar(name, dimColl) || figma.variables.createVariable(name, dimColl, "FLOAT");
        try {
          v7.scopes = numberScopes(name);
        } catch (e) {
        }
        densityModes.forEach((mode, i) => {
          try {
            v7.setValueForMode(dimModeIds[i], Number(byMode[mode]) || 0);
          } catch (e) {
          }
        });
        REG.numbers.set(name, { value: firstVal, variable: v7 });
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
      for (const v7 of c.variants || [])
        if (!v7.node) errors.push("a variant of " + (c.name || "?") + " is missing node");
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
    for (const c of s.components || []) for (const v7 of c.variants || []) walk(v7.node);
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

  // design/foundations/index.ts
  var foundations_default = { primitives: primitives_default, semantic: semantic_default, dimensions: dimensions_default, typography: typography_default, effects: effects_default };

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
    "mail"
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
      v2("Outlined", "Disabled", muted, mute, { stroke: mutedBorder }),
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
      v3("Outlined", "Disabled", muted2, mute2, { stroke: mutedBorder2 }),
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
  var primary = (ink) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/sm", "space/lg"],
    gap: ["space/sm", 8],
    children: [
      { kind: "instance", component: "Icon", props: { glyph: "plus" }, iconColor: ink },
      { kind: "text", value: "Button", style: "body/md-bold", color: ink }
    ]
  });
  var dropdown = (ink) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["CENTER", "CENTER"],
    pad: ["space/sm", "space/sm"],
    children: [{ kind: "instance", component: "Icon", props: { glyph: "chevron-down" }, iconColor: ink }]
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
      v5("Outlined", "Disabled", muted3, mute3, { stroke: mutedBorder3 }),
      v5("Tonal", "Default", ["component/button-tonal", "#EFF6FF"], brand3),
      v5("Tonal", "Hover", ["component/button-tonal-hover", "#DBEAFE"], brand3),
      v5("Tonal", "Disabled", muted3, mute3)
    ]
  };

  // design/components/breadcrumb.ts
  var seg = (glyph, text, ink) => ({
    kind: "frame",
    dir: "row",
    width: "hug",
    align: ["MIN", "CENTER"],
    gap: ["space/xs", 6],
    pad: ["space/3xs", "space/xs"],
    radius: ["radius/md", 6],
    children: [
      { kind: "instance", component: "Icon", props: { glyph }, iconColor: ink },
      { kind: "text", value: text, style: "body/md-bold", color: ink }
    ]
  });
  var sep = () => ({ kind: "instance", component: "Icon", props: { glyph: "chevron-right" }, iconColor: "system/text-mute" });
  var row = (children) => ({ kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6], children });
  var breadcrumb_default = {
    name: "Breadcrumb",
    section: "Navigation",
    description: "A horizontal trail of links from the root to the current page.",
    usage: "Show the user's location within a deep navigation hierarchy.",
    props: { type: ["Basic", "Brand"] },
    properties: ["Type", "Items"],
    variants: [
      {
        props: { type: "Basic" },
        node: row([
          seg("layout-grid", "Home", "system/text-body"),
          sep(),
          seg("folder", "Main Folder", "system/text-body"),
          sep(),
          seg("folder", "Sub Folder", "system/text-body"),
          sep(),
          seg("folder", "Current", "system/text-head")
        ])
      },
      {
        props: { type: "Brand" },
        node: row([
          seg("layout-grid", "Home", "brand/brand"),
          sep(),
          seg("folder", "Main Folder", "brand/brand"),
          sep(),
          seg("folder", "Sub Folder", "brand/brand"),
          sep(),
          seg("folder", "Current", "brand/brand-strong")
        ])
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
            { kind: "text", value: "Label", style: "body/sm", color: "system/text-mute" },
            {
              kind: "frame",
              dir: "row",
              width: 240,
              align: ["MIN", "CENTER"],
              pad: ["space/sm", "space/md"],
              radius: ["radius/md", 6],
              fill: ["neutral/pure-white", "#FFFFFF"],
              stroke: ["system/border-strong", "stroke/thin", "#D1D5DB", 1],
              children: [{ kind: "text", value: "Placeholder", style: "body/md", color: "system/text-mute" }]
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
            { kind: "text", value: "Label", style: "body/sm", color: "system/text-mute" },
            {
              kind: "frame",
              dir: "row",
              width: 240,
              align: ["MIN", "CENTER"],
              pad: ["space/sm", "space/md"],
              radius: ["radius/md", 6],
              fill: ["neutral/pure-white", "#FFFFFF"],
              stroke: ["semantic/error", "stroke/thin", "#EF4444", 1],
              children: [{ kind: "text", value: "Placeholder", style: "body/md", color: "system/text-body" }]
            },
            { kind: "text", value: "This field is required", style: "body/sm", color: "semantic/error-strong" }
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
            { kind: "box", w: 18, h: 18, radius: ["radius/md", 6], fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-strong", "stroke/thin", "#D1D5DB", 1] },
            { kind: "text", value: "Checkbox", style: "body/md", color: "system/text-body" }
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
            { kind: "box", w: 18, h: 18, radius: ["radius/md", 6], fill: ["brand/brand", "#3B82F6"], stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1] },
            { kind: "text", value: "Checkbox", style: "body/md", color: "system/text-head" }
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
              fill: ["system/surface-strong", "#E5E7EB"],
              children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: ["neutral/pure-white", "#FFFFFF"] }]
            },
            { kind: "text", value: "Off", style: "body/md", color: "system/text-body" }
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
              fill: ["brand/brand", "#3B82F6"],
              children: [{ kind: "box", w: 16, h: 16, radius: ["radius/full", 9999], fill: ["neutral/pure-white", "#FFFFFF"] }]
            },
            { kind: "text", value: "On", style: "body/md", color: "system/text-head" }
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
          fill: ["brand/brand-surface-soft", "#DBEAFE"],
          stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
          children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "brand/brand-strong" }]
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
          fill: ["semantic/success-surface-soft", "#DCFCE7"],
          stroke: ["semantic/success", "stroke/thin", "#22C55E", 1],
          children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "semantic/success-strong" }]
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
          fill: ["semantic/warning-surface-soft", "#FEF3C7"],
          stroke: ["semantic/warning", "stroke/thin", "#F59E0B", 1],
          children: [{ kind: "text", value: "Chip", style: "label/sm-bold", color: "semantic/warning-strong" }]
        }
      }
    ]
  };

  // design/components/status-chip.ts
  var v6 = (type, bg, border, ink) => ({
    props: { type },
    node: {
      kind: "frame",
      dir: "row",
      width: "hug",
      align: ["CENTER", "CENTER"],
      pad: ["space/xxs", "space/lg"],
      radius: ["radius/full", 9999],
      fill: bg,
      stroke: [border[0], "stroke/thin", border[1], 1],
      children: [{ kind: "text", value: "Status", style: "body/md-bold", color: ink }]
    }
  });
  var status_chip_default = {
    name: "StatusChip",
    section: "Feedback",
    description: "A read-only status indicator with a semantic color preset per status.",
    usage: "Show record state (active, error, pending\u2026) in tables, lists and headers. Not interactive.",
    props: { type: ["Default", "Brand", "Success", "Warning", "Error", "Info", "Sem-Teal", "Sem-Lime", "Sem-Indigo", "Sem-Yellow", "Black"] },
    properties: ["Type", "Label"],
    variants: [
      v6("Default", ["system/surface-strong", "#F3F4F6"], ["system/border-strong", "#D1D5DB"], "system/text-head"),
      v6("Brand", ["brand/brand-surface-soft", "#DBEAFE"], ["brand/brand", "#3B82F6"], "brand/brand-strong"),
      v6("Success", ["semantic/success-surface-soft", "#DCFCE7"], ["semantic/success", "#22C55E"], "semantic/success-strong"),
      v6("Warning", ["semantic/warning-surface-soft", "#FEF3C7"], ["semantic/warning", "#F59E0B"], "semantic/warning-strong"),
      v6("Error", ["semantic/error-surface-soft", "#FEE2E2"], ["semantic/error", "#EF4444"], "semantic/error-strong"),
      v6("Info", ["semantic/info-surface-soft", "#E0F2FE"], ["semantic/info", "#0EA5E9"], "semantic/info-strong"),
      v6("Sem-Teal", ["semantic/sem-teal-surface-soft", "#CCFBF1"], ["semantic/sem-teal", "#14B8A6"], "semantic/sem-teal-strong"),
      v6("Sem-Lime", ["semantic/sem-lime-surface-soft", "#ECFCCB"], ["semantic/sem-lime", "#84CC16"], "semantic/sem-lime-strong"),
      v6("Sem-Indigo", ["semantic/sem-indigo-surface-soft", "#E0E7FF"], ["semantic/sem-indigo", "#6366F1"], "semantic/sem-indigo-strong"),
      v6("Sem-Yellow", ["semantic/sem-yellow-surface-soft", "#FEF9C3"], ["semantic/sem-yellow", "#FACC15"], "semantic/sem-yellow-strong"),
      v6("Black", ["neutral/pure-black", "#000000"], ["neutral/pure-black", "#000000"], "neutral/pure-white")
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
          fill: ["brand/brand-surface-soft", "#DBEAFE"],
          children: [{ kind: "text", value: "AB", style: "body/md-bold", color: "brand/brand-strong" }]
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
          fill: ["semantic/info-surface-soft", "#E0F2FE"],
          stroke: ["semantic/info", "stroke/thin", "#0EA5E9", 1],
          children: [
            { kind: "icon", size: 16, color: "semantic/info-strong" },
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/3xs", 2],
              children: [
                { kind: "text", value: "Heads up", style: "body/md-bold", color: "semantic/info-strong" },
                { kind: "text", value: "A longer description that should wrap neatly within the alert width.", style: "body/sm", color: "system/text-body", width: "fill" }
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
          fill: ["semantic/success-surface-soft", "#DCFCE7"],
          stroke: ["semantic/success", "stroke/thin", "#22C55E", 1],
          children: [
            { kind: "icon", size: 16, color: "semantic/success-strong" },
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/3xs", 2],
              children: [
                { kind: "text", value: "All done", style: "body/md-bold", color: "semantic/success-strong" },
                { kind: "text", value: "Your changes were saved and are now live for everyone.", style: "body/sm", color: "system/text-body", width: "fill" }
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
          fill: ["semantic/error-surface-soft", "#FEE2E2"],
          stroke: ["semantic/error", "stroke/thin", "#EF4444", 1],
          children: [
            { kind: "icon", size: 16, color: "semantic/error-strong" },
            {
              kind: "frame",
              dir: "col",
              width: "fill",
              align: ["MIN", "MIN"],
              gap: ["space/3xs", 2],
              children: [
                { kind: "text", value: "Something went wrong", style: "body/md-bold", color: "semantic/error-strong" },
                { kind: "text", value: "We could not complete the request. Please try again in a moment.", style: "body/sm", color: "system/text-body", width: "fill" }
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
          fill: ["neutral/pure-white", "#FFFFFF"],
          stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
          effect: "shadow/md",
          children: [
            { kind: "text", value: "Card title", style: "title/md-bold", color: "system/text-head" },
            { kind: "text", value: "Supporting text that describes the card in a sentence or two.", style: "body/md", color: "system/text-body", width: "fill" },
            { kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" },
            { kind: "text", value: "Footer meta", style: "body/sm", color: "system/text-mute" }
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
          fill: ["semantic/info-surface-soft", "#E0F2FE"],
          stroke: ["semantic/info", "stroke/thin", "#0EA5E9", 1],
          effect: "shadow/md",
          children: [
            { kind: "icon", size: 16, color: "semantic/info-strong" },
            { kind: "text", value: "Informational message goes here.", style: "body/sm", color: "semantic/info-strong", width: "fill" }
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
          fill: ["semantic/success-surface-soft", "#DCFCE7"],
          stroke: ["semantic/success", "stroke/thin", "#22C55E", 1],
          effect: "shadow/md",
          children: [
            { kind: "icon", size: 16, color: "semantic/success-strong" },
            { kind: "text", value: "Action completed successfully.", style: "body/sm", color: "semantic/success-strong", width: "fill" }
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
          fill: ["semantic/error-surface-soft", "#FEE2E2"],
          stroke: ["semantic/error", "stroke/thin", "#EF4444", 1],
          effect: "shadow/md",
          children: [
            { kind: "icon", size: 16, color: "semantic/error-strong" },
            { kind: "text", value: "Something went wrong.", style: "body/sm", color: "semantic/error-strong", width: "fill" }
          ]
        }
      }
    ]
  };

  // design/components/index.ts
  var components_default = [icon_default, button_default, icon_button_default, custom_button_default, split_button_default, breadcrumb_default, input_default, checkbox_default, switch_default, chip_default, status_chip_default, avatar_default, alert_default, card_default, toast_default];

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
      fill: ["system/surface-soft", "#F9FAFB"],
      children: [
        {
          kind: "frame",
          dir: "row",
          width: "fill",
          align: ["SPACE_BETWEEN", "CENTER"],
          children: [
            { kind: "text", value: "Settings", style: "title/md", color: "system/text-head" },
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
                { kind: "text", value: "Ada Byron", style: "body/md-bold", color: "system/text-head" },
                { kind: "text", value: "Product Designer", style: "body/sm", color: "system/text-mute" }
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
