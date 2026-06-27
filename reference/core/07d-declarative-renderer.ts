// ------------------------------------------------------------------ FASE 2: DECLARATIVE COMPONENT RENDERER
// An ADDITIVE engine that builds components from plain-data SPECS instead of
// imperative builder code. Each spec node maps 1:1 onto the SAME safe helpers
// the hand-written catalog uses (af / pad / gap / radius / setFillToken /
// setStrokeToken / applyEffectStyle / align / pinWidth / add / txt / iconGlyph),
// so the 5 Golden Rules are honoured automatically and no chaos can creep in.
//
// It is registered ALONGSIDE the imperative catalog (NOT replacing it) so the two
// approaches can be compared side by side on the canvas. See docs/FASE-2-declarative.md.
//
// Node kinds:
//   "stack" | "row"  -> auto-layout frame (VERTICAL / HORIZONTAL)
//   "box"            -> fixed-size frame atom (width x height; optional radius/fill/stroke)
//   "text"           -> styled text via txt(text, textStyle, color)
//   "icon"           -> iconGlyph(size, color, fallback)
//   "divider"        -> thin rule frame (thickness via height; fill via fill; span with fillParent.fillW/fillH)
//   "spacer"         -> empty growable frame (use fillParent.grow to push siblings apart)
//   "image"          -> media placeholder frame (bg fill + centered icon glyph)
// Shared frame fields: width (number => pinWidth | "fill" | "hug"), align [primary,counter],
//   pad [vTok,hTok], gap [tok,fallback], radius [tok,fallback], fill [tok,fallback],
//   stroke [tok,weight,fallback], effect (styleName), noFill (true), opacity (number).
// Placement field (how a node fills ITS parent): fillParent { fillW?, fillH?, grow? }.
interface SpecNode {
  kind: "stack" | "row" | "box" | "text" | "icon" | "divider" | "spacer" | "image";
  name?: string;
  width?: number | "fill" | "hug";
  height?: number;
  align?: [string, string];
  pad?: [string, string];
  gap?: [string, number];
  radius?: [string, number];
  fill?: [string, string];
  stroke?: [string, number, string];
  effect?: string;
  noFill?: boolean;
  opacity?: number;
  text?: string;
  textStyle?: string;
  color?: string;
  iconSize?: string;
  iconColor?: string;
  iconFallback?: string;
  fillParent?: AddOpts;
  children?: SpecNode[];
}

// Apply shared layout/skin to an existing auto-layout frame (or component node) + render children.
async function applySpecFrame(f: any, n: SpecNode, dir: Dir): Promise<void> {
  try { f.layoutMode = dir; } catch (e) {}
  try { f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; } catch (e) {}
  if (n.align) align(f, n.align[0], n.align[1]);
  if (typeof n.width === "number") pinWidth(f, n.width); // Golden Rule 1: resize-then-restore-hug
  if (n.pad) pad(f, n.pad[0], n.pad[1]);
  if (n.gap) gap(f, n.gap[0], n.gap[1]);
  if (n.radius) radius(f, n.radius[0], n.radius[1]);
  if (n.noFill) { try { f.fills = []; } catch (e) {} }
  else if (n.fill) setFillToken(f, n.fill[0], n.fill[1]);
  if (n.stroke) setStrokeToken(f, n.stroke[0], n.stroke[1], n.stroke[2]);
  if (n.effect) await applyEffectStyle(f, n.effect);
  if (n.children) {
    for (let i = 0; i < n.children.length; i++) {
      const childSpec = n.children[i];
      const childNode = await renderSpecNode(childSpec); // Golden Rule 2: append THEN size
      add(f, childNode, childSpec.fillParent);
    }
  }
  if (n.opacity != null) { try { f.opacity = n.opacity; } catch (e) {} }
}

// Render one spec node into a brand-new SceneNode (caller appends it via add()).
async function renderSpecNode(n: SpecNode): Promise<SceneNode> {
  if (n.kind === "text") return await txt(n.text || "", n.textStyle || "text/body/md", n.color || "color/fg/default");
  if (n.kind === "icon") return iconGlyph(n.iconSize || "size/icon/sm", n.iconColor || "color/fg/muted", n.iconFallback || "#94a3b8");
  if (n.kind === "box") {
    const b = figma.createFrame();
    b.name = n.name || "box";
    try { b.layoutMode = "NONE"; } catch (e) {}
    const w = typeof n.width === "number" ? n.width : 10;
    const h = typeof n.height === "number" ? n.height : 10;
    try { b.resize(Math.max(1, w), Math.max(1, h)); } catch (e) {} // Golden Rule 1C: fixed box
    if (n.radius) radius(b, n.radius[0], n.radius[1]);
    if (n.noFill) { try { b.fills = []; } catch (e) {} }
    else if (n.fill) setFillToken(b, n.fill[0], n.fill[1]);
    if (n.stroke) setStrokeToken(b, n.stroke[0], n.stroke[1], n.stroke[2]);
    return b;
  }
  if (n.kind === "divider") {
    const d = figma.createFrame();
    d.name = n.name || "divider";
    try { d.layoutMode = "NONE"; } catch (e) {}
    const dw = typeof n.width === "number" ? n.width : 100;
    const dh = typeof n.height === "number" ? n.height : 1;
    try { d.resize(Math.max(1, dw), Math.max(1, dh)); } catch (e) {} // span via fillParent.fillW/fillH
    if (n.radius) radius(d, n.radius[0], n.radius[1]);
    if (n.noFill) { try { d.fills = []; } catch (e) {} }
    else setFillToken(d, n.fill ? n.fill[0] : "color/border/default", n.fill ? n.fill[1] : "#e2e8f0");
    return d;
  }
  if (n.kind === "spacer") {
    const s = figma.createFrame();
    s.name = n.name || "spacer";
    try { s.layoutMode = "NONE"; } catch (e) {}
    const sw = typeof n.width === "number" ? n.width : 1;
    const sh = typeof n.height === "number" ? n.height : 1;
    try { s.resize(Math.max(1, sw), Math.max(1, sh)); } catch (e) {}
    try { s.fills = []; } catch (e) {} // invisible; grows via fillParent.grow
    return s;
  }
  if (n.kind === "image") {
    const im = af(n.name || "image", "VERTICAL");
    try { im.primaryAxisSizingMode = "FIXED"; im.counterAxisSizingMode = "FIXED"; } catch (e) {}
    try { im.primaryAxisAlignItems = "CENTER"; im.counterAxisAlignItems = "CENTER"; } catch (e) {}
    const iw = typeof n.width === "number" ? n.width : 120;
    const ih = typeof n.height === "number" ? n.height : 80;
    try { im.resize(Math.max(1, iw), Math.max(1, ih)); } catch (e) {}
    if (n.radius) radius(im, n.radius[0], n.radius[1]);
    if (n.noFill) { try { im.fills = []; } catch (e) {} }
    else setFillToken(im, n.fill ? n.fill[0] : "color/bg/muted", n.fill ? n.fill[1] : "#f1f5f9");
    if (n.stroke) setStrokeToken(im, n.stroke[0], n.stroke[1], n.stroke[2]);
    try { im.appendChild(iconGlyph(n.iconSize || "size/icon/lg", n.iconColor || "color/fg/muted", n.iconFallback || "#94a3b8")); } catch (e) {}
    return im;
  }
  const dir: Dir = n.kind === "row" ? "HORIZONTAL" : "VERTICAL";
  const f = af(n.name || n.kind, dir);
  await applySpecFrame(f, n, dir);
  return f;
}

// Apply a ROOT spec onto an existing component node `c` (the makeSingle / makeVariantSet contract).
async function buildSpecInto(c: any, root: SpecNode): Promise<void> {
  const dir: Dir = root.kind === "row" ? "HORIZONTAL" : "VERTICAL";
  await applySpecFrame(c, root, dir);
}

// ---- PROOF SPECS: declarative twins of imperative components (compare on canvas) ----
// Each mirrors its imperative counterpart closely but is described entirely as data.
const SPEC_BUTTON_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { Type: "Primary" }, spec: {
    kind: "row", align: ["CENTER", "CENTER"], pad: ["space/200", "space/400"], gap: ["space/200", 8], radius: ["radius/md", 10],
    fill: ["color/brand/solid", "#2563eb"], effect: "effect/shadow/sm",
    children: [
      { kind: "icon", iconSize: "size/icon/sm", iconColor: "color/fg/onBrand", iconFallback: "#ffffff" },
      { kind: "text", text: "Button", textStyle: "text/label/md", color: "color/fg/onBrand" },
    ],
  } },
  { props: { Type: "Secondary" }, spec: {
    kind: "row", align: ["CENTER", "CENTER"], pad: ["space/200", "space/400"], gap: ["space/200", 8], radius: ["radius/md", 10],
    fill: ["color/bg/surface", "#ffffff"], stroke: ["color/border/strong", 1, "#cbd5e1"],
    children: [
      { kind: "icon", iconSize: "size/icon/sm", iconColor: "color/fg/default", iconFallback: "#475569" },
      { kind: "text", text: "Button", textStyle: "text/label/md", color: "color/fg/default" },
    ],
  } },
  { props: { Type: "Ghost" }, spec: {
    kind: "row", align: ["CENTER", "CENTER"], pad: ["space/200", "space/400"], gap: ["space/200", 8], radius: ["radius/md", 10],
    noFill: true,
    children: [
      { kind: "icon", iconSize: "size/icon/sm", iconColor: "color/fg/brand", iconFallback: "#2563eb" },
      { kind: "text", text: "Button", textStyle: "text/label/md", color: "color/fg/brand" },
    ],
  } },
];

const SPEC_CARD: SpecNode = {
  kind: "stack", width: 320, pad: ["space/500", "space/500"], gap: ["space/300", 12], radius: ["radius/lg", 16],
  fill: ["color/bg/surface", "#ffffff"], stroke: ["color/border/subtle", 1, "#e2e8f0"], effect: "effect/shadow/md",
  children: [
    { kind: "box", name: "media", width: 280, height: 120, radius: ["radius/md", 10], fill: ["color/bg/muted", "#f1f5f9"], fillParent: { fillW: true } },
    { kind: "row", name: "badge", align: ["CENTER", "CENTER"], pad: ["space/100", "space/200"], radius: ["radius/full", 999], fill: ["color/brand/subtle", "#eff6ff"],
      children: [ { kind: "text", text: "New", textStyle: "text/label/sm", color: "color/fg/brand" } ] },
    { kind: "text", text: "Card title", textStyle: "text/heading/sm", color: "color/fg/default", fillParent: { fillW: true } },
    { kind: "text", text: "Supporting copy that explains the card in a sentence or two.", textStyle: "text/body/sm", color: "color/fg/muted", fillParent: { fillW: true } },
    { kind: "row", name: "actions", gap: ["space/200", 8],
      children: [
        { kind: "row", name: "button", align: ["CENTER", "CENTER"], pad: ["space/200", "space/400"], radius: ["radius/md", 10], fill: ["color/brand/solid", "#2563eb"],
          children: [ { kind: "text", text: "Action", textStyle: "text/label/md", color: "color/fg/onBrand" } ] },
      ] },
  ],
};

const SPEC_TOAST: SpecNode = {
  kind: "row", width: 360, align: ["MIN", "CENTER"], pad: ["space/300", "space/400"], gap: ["space/300", 12], radius: ["radius/md", 10],
  fill: ["color/bg/surface", "#ffffff"], stroke: ["color/border/subtle", 1, "#e2e8f0"], effect: "effect/shadow/lg",
  children: [
    { kind: "icon", iconSize: "size/icon/md", iconColor: "color/state/success", iconFallback: "#16a34a" },
    { kind: "text", text: "Success notification", textStyle: "text/label/md", color: "color/fg/default", fillParent: { grow: 1 } },
    { kind: "icon", iconSize: "size/icon/sm", iconColor: "color/fg/muted", iconFallback: "#94a3b8" },
  ],
};

// ---- v3.21.0: 6 more declarative twins (proof the engine scales) ----
const SPEC_BADGE_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { Tone: "Brand", Style: "Solid" }, spec: {
    kind: "row", align: ["CENTER", "CENTER"], pad: ["space/100", "space/200"], gap: ["space/50", 2], radius: ["radius/full", 999],
    fill: ["color/brand/solid", "#2563eb"], children: [ { kind: "text", text: "Brand", textStyle: "text/label/sm", color: "color/fg/onBrand" } ],
  } },
  { props: { Tone: "Success", Style: "Subtle" }, spec: {
    kind: "row", align: ["CENTER", "CENTER"], pad: ["space/100", "space/200"], gap: ["space/50", 2], radius: ["radius/full", 999],
    fill: ["color/state/success-subtle", "#f0fdf4"], children: [ { kind: "text", text: "Success", textStyle: "text/label/sm", color: "color/state/success" } ],
  } },
  { props: { Tone: "Danger", Style: "Subtle" }, spec: {
    kind: "row", align: ["CENTER", "CENTER"], pad: ["space/100", "space/200"], gap: ["space/50", 2], radius: ["radius/full", 999],
    fill: ["color/state/danger-subtle", "#fef2f2"], children: [ { kind: "text", text: "Danger", textStyle: "text/label/sm", color: "color/state/danger" } ],
  } },
  { props: { Tone: "Neutral", Style: "Solid" }, spec: {
    kind: "row", align: ["CENTER", "CENTER"], pad: ["space/100", "space/200"], gap: ["space/50", 2], radius: ["radius/full", 999],
    fill: ["color/bg/inverse", "#0f172a"], children: [ { kind: "text", text: "Neutral", textStyle: "text/label/sm", color: "color/fg/onInverse" } ],
  } },
];

const SPEC_ALERT_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { Tone: "Info" }, spec: {
    kind: "row", width: 380, align: ["MIN", "MIN"], pad: ["space/300", "space/400"], gap: ["space/300", 12], radius: ["radius/md", 10], fill: ["color/state/info-subtle", "#eff6ff"],
    children: [
      { kind: "icon", iconSize: "size/icon/md", iconColor: "color/state/info", iconFallback: "#2563eb" },
      { kind: "stack", name: "text", gap: ["space/100", 4], fillParent: { grow: 1 }, children: [
        { kind: "text", text: "Info title", textStyle: "text/label/md", color: "color/fg/default", fillParent: { fillW: true } },
        { kind: "text", text: "Supporting message for this alert state.", textStyle: "text/body/sm", color: "color/fg/muted", fillParent: { fillW: true } },
      ] },
    ],
  } },
  { props: { Tone: "Success" }, spec: {
    kind: "row", width: 380, align: ["MIN", "MIN"], pad: ["space/300", "space/400"], gap: ["space/300", 12], radius: ["radius/md", 10], fill: ["color/state/success-subtle", "#f0fdf4"],
    children: [
      { kind: "icon", iconSize: "size/icon/md", iconColor: "color/state/success", iconFallback: "#16a34a" },
      { kind: "stack", name: "text", gap: ["space/100", 4], fillParent: { grow: 1 }, children: [
        { kind: "text", text: "Success title", textStyle: "text/label/md", color: "color/fg/default", fillParent: { fillW: true } },
        { kind: "text", text: "Supporting message for this alert state.", textStyle: "text/body/sm", color: "color/fg/muted", fillParent: { fillW: true } },
      ] },
    ],
  } },
  { props: { Tone: "Warning" }, spec: {
    kind: "row", width: 380, align: ["MIN", "MIN"], pad: ["space/300", "space/400"], gap: ["space/300", 12], radius: ["radius/md", 10], fill: ["color/state/warning-subtle", "#fffbeb"],
    children: [
      { kind: "icon", iconSize: "size/icon/md", iconColor: "color/state/warning", iconFallback: "#d97706" },
      { kind: "stack", name: "text", gap: ["space/100", 4], fillParent: { grow: 1 }, children: [
        { kind: "text", text: "Warning title", textStyle: "text/label/md", color: "color/fg/default", fillParent: { fillW: true } },
        { kind: "text", text: "Supporting message for this alert state.", textStyle: "text/body/sm", color: "color/fg/muted", fillParent: { fillW: true } },
      ] },
    ],
  } },
  { props: { Tone: "Danger" }, spec: {
    kind: "row", width: 380, align: ["MIN", "MIN"], pad: ["space/300", "space/400"], gap: ["space/300", 12], radius: ["radius/md", 10], fill: ["color/state/danger-subtle", "#fef2f2"],
    children: [
      { kind: "icon", iconSize: "size/icon/md", iconColor: "color/state/danger", iconFallback: "#dc2626" },
      { kind: "stack", name: "text", gap: ["space/100", 4], fillParent: { grow: 1 }, children: [
        { kind: "text", text: "Danger title", textStyle: "text/label/md", color: "color/fg/default", fillParent: { fillW: true } },
        { kind: "text", text: "Supporting message for this alert state.", textStyle: "text/body/sm", color: "color/fg/muted", fillParent: { fillW: true } },
      ] },
    ],
  } },
];

const SPEC_MENUITEM_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { State: "Default" }, spec: {
    kind: "row", width: 220, align: ["MIN", "CENTER"], pad: ["space/200", "space/300"], gap: ["space/200", 8], radius: ["radius/md", 10], noFill: true,
    children: [
      { kind: "icon", iconSize: "size/icon/sm", iconColor: "color/fg/muted", iconFallback: "#94a3b8" },
      { kind: "text", text: "Menu item", textStyle: "text/label/md", color: "color/fg/default", fillParent: { grow: 1 } },
    ],
  } },
  { props: { State: "Active" }, spec: {
    kind: "row", width: 220, align: ["MIN", "CENTER"], pad: ["space/200", "space/300"], gap: ["space/200", 8], radius: ["radius/md", 10], fill: ["color/brand/subtle", "#eff6ff"],
    children: [
      { kind: "icon", iconSize: "size/icon/sm", iconColor: "color/fg/brand", iconFallback: "#94a3b8" },
      { kind: "text", text: "Menu item", textStyle: "text/label/md", color: "color/fg/brand", fillParent: { grow: 1 } },
    ],
  } },
];

const SPEC_LISTITEM: SpecNode = {
  kind: "row", width: 360, align: ["MIN", "CENTER"], pad: ["space/300", "space/300"], gap: ["space/300", 12],
  fill: ["color/bg/surface", "#ffffff"], stroke: ["color/border/subtle", 1, "#e2e8f0"],
  children: [
    { kind: "box", name: "avatar", width: 32, height: 32, radius: ["radius/full", 999], fill: ["color/brand/subtle", "#eff6ff"] },
    { kind: "stack", name: "text", gap: ["space/50", 2], fillParent: { grow: 1 }, children: [
      { kind: "text", text: "List item title", textStyle: "text/label/md", color: "color/fg/default" },
      { kind: "text", text: "Secondary line", textStyle: "text/body/sm", color: "color/fg/muted" },
    ] },
    { kind: "row", name: "badge", align: ["CENTER", "CENTER"], pad: ["space/100", "space/200"], radius: ["radius/full", 999], fill: ["color/state/success-subtle", "#f0fdf4"],
      children: [ { kind: "text", text: "Active", textStyle: "text/label/sm", color: "color/state/success" } ] },
  ],
};

const SPEC_BREADCRUMB: SpecNode = {
  kind: "row", align: ["MIN", "CENTER"], gap: ["space/200", 8], noFill: true,
  children: [
    { kind: "text", text: "Home", textStyle: "text/label/sm", color: "color/fg/muted" },
    { kind: "text", text: "/", textStyle: "text/label/sm", color: "color/fg/muted" },
    { kind: "text", text: "Library", textStyle: "text/label/sm", color: "color/fg/muted" },
    { kind: "text", text: "/", textStyle: "text/label/sm", color: "color/fg/muted" },
    { kind: "text", text: "Tokens", textStyle: "text/label/sm", color: "color/fg/default" },
  ],
};

const SPEC_STATCARD: SpecNode = {
  kind: "stack", width: 220, gap: ["space/100", 4], pad: ["space/500", "space/500"], radius: ["radius/lg", 16],
  fill: ["color/bg/surface", "#ffffff"], stroke: ["color/border/subtle", 1, "#e2e8f0"], effect: "effect/shadow/sm",
  children: [
    { kind: "text", text: "Revenue", textStyle: "text/label/sm", color: "color/fg/muted", fillParent: { fillW: true } },
    { kind: "text", text: "$48.2k", textStyle: "text/heading/lg", color: "color/fg/default", fillParent: { fillW: true } },
    { kind: "row", name: "trend", align: ["MIN", "CENTER"], gap: ["space/50", 2],
      children: [ { kind: "text", text: "\u25B2 12%", textStyle: "text/label/sm", color: "color/state/success" } ] },
  ],
};

// ===== v3.31 (Fase 2): +6 built-in spec twins (Input / Avatar / Tabs / ProgressBar / Switch / Tooltip) =====
const SPEC_INPUT_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { State: "Default" }, spec: {
    kind: "row", width: 280, align: ["MIN", "CENTER"], pad: ["space/200", "space/300"], gap: ["space/200", 8], radius: ["radius/md", 10],
    fill: ["color/bg/surface", "#ffffff"], stroke: ["color/border/subtle", 1, "#cbd5e1"],
    children: [ { kind: "text", text: "Placeholder", textStyle: "text/body/md", color: "color/fg/muted", fillParent: { grow: 1 } } ],
  } },
  { props: { State: "Focus" }, spec: {
    kind: "row", width: 280, align: ["MIN", "CENTER"], pad: ["space/200", "space/300"], gap: ["space/200", 8], radius: ["radius/md", 10],
    fill: ["color/bg/surface", "#ffffff"], stroke: ["color/brand/solid", 2, "#2563eb"],
    children: [ { kind: "text", text: "Typing a value", textStyle: "text/body/md", color: "color/fg/default", fillParent: { grow: 1 } } ],
  } },
  { props: { State: "Error" }, spec: {
    kind: "row", width: 280, align: ["MIN", "CENTER"], pad: ["space/200", "space/300"], gap: ["space/200", 8], radius: ["radius/md", 10],
    fill: ["color/bg/surface", "#ffffff"], stroke: ["color/state/danger", 2, "#dc2626"],
    children: [ { kind: "text", text: "Invalid value", textStyle: "text/body/md", color: "color/state/danger", fillParent: { grow: 1 } } ],
  } },
  { props: { State: "Disabled" }, spec: {
    kind: "row", width: 280, align: ["MIN", "CENTER"], pad: ["space/200", "space/300"], gap: ["space/200", 8], radius: ["radius/md", 10],
    fill: ["color/bg/muted", "#f1f5f9"], stroke: ["color/border/subtle", 1, "#e2e8f0"], opacity: 0.6,
    children: [ { kind: "text", text: "Disabled", textStyle: "text/body/md", color: "color/fg/muted", fillParent: { grow: 1 } } ],
  } },
];

const SPEC_AVATAR_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { Size: "sm" }, spec: {
    kind: "row", name: "avatar", align: ["CENTER", "CENTER"], pad: ["space/100", "space/100"], radius: ["radius/full", 999], fill: ["color/brand/subtle", "#eff6ff"],
    children: [ { kind: "text", text: "AB", textStyle: "text/label/sm", color: "color/fg/brand" } ],
  } },
  { props: { Size: "md" }, spec: {
    kind: "row", name: "avatar", align: ["CENTER", "CENTER"], pad: ["space/200", "space/200"], radius: ["radius/full", 999], fill: ["color/brand/subtle", "#eff6ff"],
    children: [ { kind: "text", text: "AB", textStyle: "text/label/md", color: "color/fg/brand" } ],
  } },
  { props: { Size: "lg" }, spec: {
    kind: "row", name: "avatar", align: ["CENTER", "CENTER"], pad: ["space/300", "space/300"], radius: ["radius/full", 999], fill: ["color/brand/subtle", "#eff6ff"],
    children: [ { kind: "text", text: "AB", textStyle: "text/heading/sm", color: "color/fg/brand" } ],
  } },
];

const SPEC_TABS: SpecNode = {
  kind: "row", align: ["MIN", "CENTER"], gap: ["space/200", 8], pad: ["space/100", "space/100"], noFill: true,
  children: [
    { kind: "row", name: "tab-active", align: ["CENTER", "CENTER"], pad: ["space/200", "space/300"], radius: ["radius/md", 8], fill: ["color/brand/subtle", "#eff6ff"],
      children: [ { kind: "text", text: "Overview", textStyle: "text/label/md", color: "color/fg/brand" } ] },
    { kind: "row", name: "tab", align: ["CENTER", "CENTER"], pad: ["space/200", "space/300"], radius: ["radius/md", 8], noFill: true,
      children: [ { kind: "text", text: "Activity", textStyle: "text/label/md", color: "color/fg/muted" } ] },
    { kind: "row", name: "tab", align: ["CENTER", "CENTER"], pad: ["space/200", "space/300"], radius: ["radius/md", 8], noFill: true,
      children: [ { kind: "text", text: "Settings", textStyle: "text/label/md", color: "color/fg/muted" } ] },
  ],
};

const SPEC_PROGRESS_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { Value: "25%" }, spec: {
    kind: "row", name: "track", width: 280, align: ["MIN", "CENTER"], radius: ["radius/full", 999], fill: ["color/bg/muted", "#f1f5f9"],
    children: [ { kind: "box", name: "fill", width: 70, height: 8, radius: ["radius/full", 999], fill: ["color/brand/solid", "#2563eb"] } ],
  } },
  { props: { Value: "50%" }, spec: {
    kind: "row", name: "track", width: 280, align: ["MIN", "CENTER"], radius: ["radius/full", 999], fill: ["color/bg/muted", "#f1f5f9"],
    children: [ { kind: "box", name: "fill", width: 140, height: 8, radius: ["radius/full", 999], fill: ["color/brand/solid", "#2563eb"] } ],
  } },
  { props: { Value: "75%" }, spec: {
    kind: "row", name: "track", width: 280, align: ["MIN", "CENTER"], radius: ["radius/full", 999], fill: ["color/bg/muted", "#f1f5f9"],
    children: [ { kind: "box", name: "fill", width: 210, height: 8, radius: ["radius/full", 999], fill: ["color/brand/solid", "#2563eb"] } ],
  } },
];

const SPEC_TOGGLE_DEFS: Array<{ props: Record<string, string>; spec: SpecNode }> = [
  { props: { State: "Off" }, spec: {
    kind: "row", name: "switch", width: 44, align: ["MIN", "CENTER"], pad: ["space/50", "space/50"], radius: ["radius/full", 999], fill: ["color/bg/muted", "#e2e8f0"],
    children: [ { kind: "box", name: "knob", width: 16, height: 16, radius: ["radius/full", 999], fill: ["color/bg/surface", "#ffffff"] } ],
  } },
  { props: { State: "On" }, spec: {
    kind: "row", name: "switch", width: 44, align: ["MAX", "CENTER"], pad: ["space/50", "space/50"], radius: ["radius/full", 999], fill: ["color/brand/solid", "#2563eb"],
    children: [ { kind: "box", name: "knob", width: 16, height: 16, radius: ["radius/full", 999], fill: ["color/bg/surface", "#ffffff"] } ],
  } },
];

const SPEC_TOOLTIP: SpecNode = {
  kind: "stack", align: ["CENTER", "MIN"], gap: ["space/50", 0], noFill: true,
  children: [
    { kind: "row", name: "bubble", align: ["CENTER", "CENTER"], pad: ["space/200", "space/300"], radius: ["radius/md", 8], fill: ["color/bg/inverse", "#0f172a"],
      children: [ { kind: "text", text: "Tooltip text", textStyle: "text/label/sm", color: "color/fg/onInverse" } ] },
    { kind: "box", name: "caret", width: 10, height: 10, radius: ["radius/sm", 2], fill: ["color/bg/inverse", "#0f172a"] },
  ],
};

// ===== v3.32 (Fase 2): demonstrator twin using the new divider / spacer / image node-kinds =====
const SPEC_MEDIACARD: SpecNode = {
  kind: "stack", width: 280, gap: ["space/300", 12], pad: ["space/400", "space/400"], radius: ["radius/lg", 16],
  fill: ["color/bg/surface", "#ffffff"], stroke: ["color/border/subtle", 1, "#e2e8f0"], effect: "effect/shadow/sm",
  children: [
    { kind: "image", name: "thumb", width: 248, height: 120, radius: ["radius/md", 10], iconSize: "size/icon/lg", iconColor: "color/fg/muted", iconFallback: "#94a3b8", fillParent: { fillW: true } },
    { kind: "text", text: "Media title", textStyle: "text/heading/sm", color: "color/fg/default", fillParent: { fillW: true } },
    { kind: "text", text: "A short supporting description for this media card.", textStyle: "text/body/sm", color: "color/fg/muted", fillParent: { fillW: true } },
    { kind: "divider", name: "rule", height: 1, fill: ["color/border/subtle", "#e2e8f0"], fillParent: { fillW: true } },
    { kind: "row", name: "footer", align: ["MIN", "CENTER"], gap: ["space/200", 8], fillParent: { fillW: true }, children: [
      { kind: "text", text: "Author", textStyle: "text/label/sm", color: "color/fg/muted" },
      { kind: "spacer" },
      { kind: "text", text: "5 min read", textStyle: "text/label/sm", color: "color/fg/muted" },
    ] },
  ],
};
