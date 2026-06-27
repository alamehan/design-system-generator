# FRESH-START HANDOFF — "Design System → Figma" generator + auditor

> **One file to hand a new AI (or yourself) to rebuild this cleanly, with zero drama.**
> Written after DSG (the current plugin) worked but became chaotic and missed the real goal.
> Read top-to-bottom. It contains: the true goal, an honest post-mortem, the *correct*
> architecture, the hard-won Figma-API knowledge to carry over verbatim, a simple build, a
> headless verification strategy (the thing that was missing), and a phased plan that proves
> each step before expanding. Keep the **old DSG repo** alongside as a reference quarry — do
> **not** extend it; lift the few golden pieces named in §6 and leave the rest.

---

## 0. TL;DR (the mission in one paragraph)

Build a Figma plugin that treats **a design system as a single JSON document** and **renders it
into Figma**: tokens → **variables/styles**, then **components** built *from* those variables,
then **sample pages** composed *from* those components (still bound to the same variables).
It must be **universal** — any design system's JSON works; the bundled E-Systems set is just one
example file, never hard-coded. A **second tool (the Auditor / DSA)** later reads a Figma design +
the same JSON and **flags & fixes** anything that deviates from the system; a **chaos generator**
plants counted, deliberate violations to benchmark the Auditor. Keep it **small, declarative,
pattern-based, and headlessly testable** so adding a new component = adding JSON, and an AI can
verify every change **without opening Figma**.

---

## 1. What you actually want (the true goal, crisp)

You curate a design system **by hand** as data in `new_things/token-and-component-json-mapping/`
(tokens + components). You want, **one click**, in this order:

1. **Variables & styles** generated in Figma from your token JSON.
2. **Components** generated, each built *from* those variables (every fill/stroke/size/text bound
   to a real variable — change a token, the component follows).
3. **Sample pages** generated, *composed from instances* of those components, still on the same
   variables.

Then: an AI learns the **pattern/script** and can produce JSON for *more* components for you.
And the whole thing is **universal** — not E-Systems-only; any design system in the world can be
described in the same JSON shape and generated. Not rigid.

Separately, the **chaos generator** marks what's wrong (off-system), and feeds the **Design
System Auditor** — a tool that audits a design and fixes everything to conform to the defined
system. That's the endgame the data-driven core unlocks.

**That is the entire product.** Everything below serves only this.

---

## 2. Why DSG failed (post-mortem — do NOT repeat these)

DSG *worked* (it generated stuff) but was the wrong shape for the goal. Root causes, most
important first:

1. **Wrong core abstraction — a baked-in "universal default" + a pack overlay.** DSG shipped
   ~61 hard-coded components and a default token system, and treated an imported design system as
   an *overlay on top*. So loading E-Systems generated **DSG's defaults AND E-Systems together**
   (the "DSG default ikut ter-generate" bug). The right model is the inverse: **the plugin owns
   NO design system; it renders whatever JSON you give it.** E-Systems is data, not a baseline.

2. **No headless verification → every change shipped blind.** The only safety net was a *byte
   identity* check (golden hashes), which proves the output didn't change — useless for proving a
   *new* component actually renders or binds. Because nothing could be verified without opening
   Figma, bugs (empty components, unbound colors, skipped pages) shipped repeatedly. **This single
   gap caused most of the pain.** The rebuild MUST be able to run the whole pipeline in Node with a
   stubbed Figma and assert correctness (§7).

3. **Two renderers (imperative + declarative).** Hand-written component builders *and* a
   data-driven SpecNode renderer lived side by side. Double the surface, double the bugs. The
   rebuild has **exactly one** renderer: data → Figma.

4. **Over-engineered build.** `code.ts` was *reassembled* from `src/core/*` parts + a compiled
   "primitives prelude", locked to golden byte-hashes, compiled only with `tsc` to reproduce
   published bytes. Fragile, slow to reason about, and it made every edit a ritual. The rebuild
   uses a **plain bundler (esbuild), one command, no goldens** (§5).

5. **Source format ≠ render format.** The E-Systems components were authored as *descriptions*
   (props + `tokens.base`/named groups + anatomy), not as renderable trees. A converter bridged
   them, and when it only read `tokens.base` the organisms came out as empty/raw cards. In the
   rebuild, **components are authored directly as the render format (SpecNodes)** — what you write
   is what renders. (A description→SpecNode converter can exist, but it's optional sugar, not the
   contract.)

6. **Sprawl + coupling.** 61 components, a Configure save/build/pack-mode UI, the chaos rig, the
   reassembly toolchain — all entangled. The rebuild keeps **one thin core** (schema + renderer +
   3 passes) and treats UI, chaos, and the auditor as **separate, optional layers**.

7. **Polishing over proving.** Effort went into polishing a wrong-shaped thing instead of proving
   a tiny correct thing end-to-end first. The rebuild is **phased and prove-as-you-go** (§8).

---

## 3. The correct architecture (best-of-the-best)

### 3.1 One principle

> **A design system is pure data. The plugin is a thin, deterministic, declarative interpreter
> that renders that data into Figma. Nothing about any specific design system is in the code.**

Universality, the "learn-the-pattern" goal, and the Auditor all fall out of this for free.

### 3.2 The schema (one JSON — the product surface)

```jsonc
{
  "meta": {
    "name": "E-Systems",
    "fonts": { "sans": "Fustat", "mono": "DM Mono" },
    "themeModes": ["Light", "Dark"],          // semantic color modes
    "densityModes": ["Standard", "Compact"]   // dimension modes
  },
  "tokens": {
    "primitives": {                            // raw values, mode-less
      "color": { "blue/500": "#3B82F6", "gray/800": "#1F2937", ... },
      "number": { "space/4": 16, "radius/md": 6, ... }
    },
    "semantic": {                              // aliases -> primitives, per theme mode
      "color/brand": { "Light": "blue/500", "Dark": "blue/300" },
      "color/text":  { "Light": "gray/800", "Dark": "gray/100" }, ...
    },
    "dimensions": {                            // per density mode
      "space/md": { "Standard": 16, "Compact": 12 }, ...
    },
    "typography": { "body/md": { "family": "sans", "weight": 400, "size": 14, "line": 20 }, ... },
    "effects":    { "shadow/sm": [{ "type": "DROP_SHADOW", "x": 0, "y": 1, "blur": 2, "color": "#0000000d" }], ... }
  },
  "components": [
    { "name": "Button", "section": "Atoms",
      "props": { "type": ["Filled", "Outlined"], "size": ["md", "sm"] },
      "variants": [
        { "props": { "type": "Filled", "size": "md" }, "node": { /* SpecNode */ } }, ...
      ] }
  ],
  "pages": [
    { "name": "Dashboard", "node": { /* SpecNode tree containing "instance" nodes */ } }
  ]
}
```

Everything references tokens **by name** (`color/brand`, `space/md`, `body/md`, `shadow/sm`).
Every renderable value carries a **literal fallback** so a missing token degrades gracefully.

### 3.3 The SpecNode grammar (the component DSL — *the* "pattern")

A component / page body is a tree of these. Keep the kind list **minimal and total**:

```
node =
  | { kind:"frame", dir:"row"|"col", width?, align?, pad?, gap?, radius?, fill?, stroke?, effect?, grow?, children:[node] }
  | { kind:"text",  value, style, color }                 // style/color = token names
  | { kind:"icon",  size, color, glyph? }
  | { kind:"box",   w, h, radius?, fill?, stroke? }        // fixed-size atom
  | { kind:"divider" } | { kind:"spacer" }
  | { kind:"instance", component, props?, overrides? }     // PLACE a built component (for pages)
```

- `width: "hug" | "fill" | <number>`; `pad: [vToken, hToken]`; `gap: [token, pxFallback]`;
  `fill: [token, hexFallback]`; `stroke: [token, weight, hexFallback]`; `effect: styleName`.
- The `instance` kind is what makes **"pages composed from components"** real and is the reason
  edits to a component master cascade to pages.

This grammar IS the pattern an AI learns. Give it 3–4 worked examples and it can author any
component. (DSG's `07d-declarative-renderer.ts` is a working version of ~8 of these kinds — lift it.)

### 3.4 The pipeline (three pure passes, each idempotent, each on its own page)

```
load(designSystemJson)
  -> buildTokens()      // create variable collections + text/effect styles; return name->variable map (REG)
  -> buildComponents()  // render each component's SpecNode into a ComponentSet, BIND every prop to REG
  -> buildPages()       // render each page; "instance" nodes instantiate the masters + apply overrides
  (+ buildChaos())      // optional: plant counted violations for the Auditor
```

- Each pass **reuses or refreshes its own tagged page** (tag a page with `setPluginData`, find &
  clear on re-run) so re-running never duplicates pages. (DSG's `createDsgPage` does this — lift it.)
- `buildComponents` requires `buildTokens` first (dependency-load it if the registry is empty).
- **No "default" anything.** If the JSON has 4 components, you build 4. Period.

### 3.5 Universal by construction

The code never names a color, component, or page. `examples/e-systems.json` is one input;
`examples/material.json` would be another. The UI just loads a JSON (paste / file / a dropdown of
bundled examples) and runs the 3 passes. **That is the whole "universal" story** — there is nothing
to make universal because nothing is specific.

### 3.6 Chaos + Auditor (why the data core makes them tractable)

- **Chaos generator:** after building the system, render a separate page that *deliberately*
  breaks N rules — a raw hex instead of `color/brand`, a detached instance, a non-token padding, a
  wrong text style — each **counted**, with an on-canvas "expected findings" manifest. This is the
  Auditor's graded test.
- **Design System Auditor (DSA):** a second tool (own plugin or a mode) that reads selected Figma
  nodes **+ the same design-system JSON** and, per node, asks: *is this fill a system token? is this
  text a system style? is this an instance of a system component, with valid variant props?* Every
  deviation is a finding; each finding has an auto-fix (rebind to the nearest token, swap a drawn
  box for a component instance, snap a number to the scale). **Because the system is data and
  components are token-bound, "does this conform?" is a pure comparison** — that's what makes the
  Auditor buildable at all. Build the generator first; the JSON it consumes is exactly the spec the
  Auditor audits against.

---

## 4. The hard-won Figma-API knowledge (carry this over VERBATIM — it is the drama-saver)

These are the things AI gets wrong about the Figma plugin API and that DSG already solved. Copy the
patterns; they prevent days of "why does everything overlap / why is it unbound."

### 4.1 Auto-layout golden rules (the #1 source of past chaos)

1. **`node.resize()` resets BOTH sizing modes to `FIXED`.** If a frame must hug an axis, set the
   sizing modes **after** resize, never before. Use this helper:
   ```ts
   function pinWidth(node, w) {
     node.resize(Math.max(1, w), Math.max(1, node.height || 10));     // resize FIRST
     if (node.layoutMode === "VERTICAL") { node.counterAxisSizingMode = "FIXED"; node.primaryAxisSizingMode = "AUTO"; }
     else { node.primaryAxisSizingMode = "FIXED"; node.counterAxisSizingMode = "AUTO"; } // restore hug AFTER
   }
   ```
2. **Append child FIRST, then set FILL / grow.** Figma throws "FILL can only be set on children of
   auto-layout frames" otherwise.
   ```ts
   function add(parent, child, opts) {
     parent.appendChild(child);                                       // append FIRST
     if (opts?.grow != null) child.layoutGrow = opts.grow;
     if (opts?.fillW) child.layoutSizingHorizontal = "FILL";          // size AFTER
     if (opts?.fillH) child.layoutSizingVertical = "FILL";
     return child;
   }
   ```
3. **Auto-layout frame defaults:** create hug + transparent + clipped.
   ```ts
   function af(name, dir /* "HORIZONTAL"|"VERTICAL" */) {
     const f = figma.createFrame(); f.name = name; f.layoutMode = dir;
     f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = true;
     return f;
   }
   ```
4. **Text:** create with `textAutoResize = "WIDTH_AND_HEIGHT"`, set `characters` AFTER loading the
   font, never hard-resize a text node. Load the font before editing characters:
   `await figma.loadFontAsync(textNode.fontName)`.

### 4.2 Variables, styles, binding (the cascade)

- **Create collections + variables, feature-detected** (older Figma lacks the Variables API —
  always guard with `typeof figma.variables !== "undefined"` and fall back to plain styles):
  ```ts
  const coll = figma.variables.createVariableCollection("1. Primitives");
  const modeId = coll.modes[0].modeId;                                 // rename/add modes as needed
  const v = figma.variables.createVariable("color/brand", coll, "COLOR");
  v.setValueForMode(modeId, { r, g, b });                              // primitive value
  v.scopes = ["ALL_FILLS", "STROKE_COLOR"];                            // scope so it shows in the right pickers
  ```
- **Semantic = alias to a primitive variable, per mode:**
  ```ts
  v.setValueForMode(lightModeId, figma.variables.createVariableAlias(primitiveVar));
  ```
- **Bind a paint to a variable** (this is how "the component follows the token"):
  ```ts
  node.fills = [ figma.variables.setBoundVariableForPaint(solidPaint, "color", brandVar) ];
  ```
- **Bind a number** (radius, strokeWeight, padding, gap, width/height) via `node.setBoundVariable(field, numVar)`.
- Keep one in-memory map `REG: name -> { variable, fallback }`; the renderer looks tokens up there.

### 4.3 Idempotent pages

Tag every generated page with `page.setPluginData("dsg", "1")`; on re-run, find pages with that tag
and the same name, clear their children, and reuse — never pile up `Foundations (2)`.

> All of the above already exists, correct and battle-tested, in DSG `src/core/03-layout.ts`
> (`af`/`add`/`pinWidth`/`align`/`makeText`/`setFillToken`/`setStrokeToken`/`bindNum`),
> `06-tokens-build.ts` (`getOrCreateCollection`/`getOrCreateVar`/`setScopes`/`setVarValue`/mode
> setup + aliasing), and `07d-declarative-renderer.ts` (the SpecNode renderer). **Lift these files,
> drop everything else.**

---

## 5. Build & tooling — keep it SIMPLE

- **Bundler:** `esbuild src/main.ts --bundle --outfile=code.js` for the plugin sandbox code, and
  bundle/inline the UI into `ui.html`. One command. No reassembly, no "primitives prelude", no
  golden byte-hashes, no `tsc`-only requirement.
- **Files Figma loads:** `manifest.json` + `code.js` + `ui.html`. That's it.
- **manifest.json:** `{ "name", "id", "api": "1.0.0", "main": "code.js", "ui": "ui.html",
  "editorType": ["figma"], "networkAccess": { "allowedDomains": ["none"] } }`.
- Use TypeScript with `@figma/plugin-typings` for safety, but compile with esbuild (fast) and only
  run `tsc --noEmit` as a lint gate.
- Load the plugin: Figma Desktop → Plugins → Development → Import plugin from manifest.

---

## 6. What to copy from old DSG vs. rewrite

| Copy verbatim (the gold) | Rewrite fresh (the wrong-shaped parts) |
| --- | --- |
| `03-layout.ts` — `af`, `add`, `pinWidth`, `align`, `makeText`, `applyTextStyle`, `setFillToken`, `setStrokeToken`, `bindNum`, `createDsgPage` | The whole "universal default catalog" (61 hard-coded components in `09-pages.ts`) |
| Variable/collection creation + scopes + modes + aliasing from `06-tokens-build.ts` | The reassembly build (`build/manifest.mjs`, `assemble.mjs`, `primitives.prelude.js`, golden hashes) |
| The SpecNode renderer + 8 node kinds from `07d-declarative-renderer.ts` | The pack/overlay model + Configure save/build/pack-mode UI |
| The chaos-rig idea + "expected findings manifest" from `10-chaos.ts` | The imperative component builders (`08-components-catalog.ts`) |
| The Figma-API gotchas in this doc §4 | Identity/golden testing (replace with §7 headless render tests) |

---

## 7. Verification strategy — the ONE thing DSG lacked

**Make the whole pipeline runnable in Node with a stubbed Figma.** Build a small in-memory fake of
the Figma API: `createFrame`/`createText`/`createComponent`/`createComponentSet`/`variables.*`/
`loadFontAsync`, each returning plain objects that record what was set. Then a test:

```
loadJson(examples/e-systems.json)
run buildTokens(); run buildComponents(); run buildPages();
assert:
  - no pass threw
  - every token referenced by any node exists in the created-variable map  (NO unbound refs)
  - every component produced a node with > 0 descendants                   (NO empty components)
  - every page "instance" node resolved to a real master
  - counts: components in == masters out, etc.
```

This catches "empty component", "unbound color", "skipped page", "missing token" **without Figma**.
Run it on every change. A single real Figma eyeball per phase confirms pixels; the harness confirms
*correctness*. **If you build only one thing first, build this harness.** It is the antidote to the
entire DSG failure mode.

---

## 8. Phased plan (prove each step end-to-end before expanding)

> Rule: a phase is "done" only when (a) the headless harness is green and (b) you've eyeballed it
> once in Figma. **Never start the next phase before both.** This is the opposite of how DSG was built.

- **P0 — Skeleton.** esbuild plugin that opens a UI, logs "hello", and the headless harness from §7
  running against a 3-token, 1-component, 1-page toy JSON.
- **P1 — Tokens.** Generate variable collections + styles from `tokens`. Eyeball: collections exist,
  Light/Dark + Standard/Compact modes work.
- **P2 — One component.** Author **Button** as a SpecNode variant set; build it; confirm every
  fill/size/text is **bound** to a variable (change a token → it follows).
- **P3 — Components pass.** Generalize to all components in the JSON.
- **P4 — One page.** A page with `instance` nodes placing Buttons; confirm instances + overrides.
- **P5 — Pages pass.**
- **P6 — Real data.** Convert your E-Systems `01-design-tokens` into the schema's `tokens`; author
  a handful of real components as SpecNodes (Button, Input, Chip, Card, Toast). Prove the loop you
  actually wanted, on real data.
- **P7 — Chaos generator.** Counted violations + manifest.
- **P8 — Auditor (DSA).** Separate tool: audit selection vs. JSON, then fix.

You'll have your "simple thing that works" by **P6** — and a pattern an AI can extend by adding JSON.

---

## 9. The "Notion-like, practical" feel (how to keep it from sprawling again)

- **The JSON is the document.** Editing the design system = editing structured data. Ship a
  `schema.md` + 4 annotated example nodes; that's the entire learning curve.
- **One concept (SpecNode), one renderer, three passes.** If a feature doesn't fit as "more data"
  or "a new node kind", question it.
- **Examples over engines.** To add a component, copy an example node and swap tokens/children — no
  code. An AI does the same. This is the "learn the pattern, make new" you described.
- **Layers stay separate:** core (schema+renderer+passes) ← UI ← chaos ← auditor. Each removable.

---

## 10. Repo pointers (the reference quarry — read, don't extend)

Old DSG, useful files to mine (then delete the repo once the rebuild stands):
- `src/core/03-layout.ts` — Figma auto-layout + binding helpers (**the gold**).
- `src/core/06-tokens-build.ts` / `06b-pack-tokens.ts` — variable/collection/mode/alias creation.
- `src/core/07d-declarative-renderer.ts` — the SpecNode renderer + node kinds.
- `src/core/10-chaos.ts` — chaos-rig pattern + expectation manifest.
- `docs/04-engine-internals.md` — pack ingestion + renderer deep-dive.
- `new_things/token-and-component-json-mapping/` — your curated E-Systems source (tokens are
  directly convertible; components are *descriptions* — re-author them as SpecNodes in the new
  schema, or write a small description→SpecNode converter).

**Final note on DSG itself:** it currently mis-builds when an imported design system is active
(v3.41 made the token pass skip the Foundations page and left component bodies empty). Don't try to
fix it — it's the wrong shape. Start at §8 P0 with the harness, carry §4's knowledge, and you'll
reach the goal in §1 without the drama.

---

## 11. Zipped Workspace Structure (CRITICAL PATH OVERRIDE)

To avoid drama, the reference quarry files from the old DSG repository mentioned in §6 and §10 have been consolidated into a local `./Context/` directory within this ZIP file. Use these exact paths instead of looking for external repos:

- **Core Reference Code:** `./Context/src/code/` (contains `03-layout.ts`, `06-tokens-build.ts`, `07d-declarative-renderer.ts`, and `10-chaos.ts`)[cite: 1].
- **System Design Data:** `./Context/new_things/design-md-e-systems.txt` (this single file represents and consolidates the entire token-and-component-json-mapping)[cite: 1].
- **Architecture Docs:** `./Context/docs/04-engine-internals.md`[cite: 1].

**Your instruction:** Read the files from this local `./Context/` directory to lift the proven Figma-API logic[cite: 1]. Treat `design-md-e-systems.txt` as the core system specification[cite: 1]. Proceed immediately to execute the Phased Plan starting from **P0** as defined in §8[cite: 1].