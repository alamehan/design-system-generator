# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
It is the canonical "how to build & extend this plugin" guide — start here, then dive into `docs/`.

## What this is

DSG is a **Figma plugin** that treats a **design system as one declarative document** and renders it
into Figma in three ordered passes: **tokens → Figma variables/styles**, **components** (each fill/
stroke/size/text *bound* to a variable), and **pages** (composed from component instances). It is
**universal**: any conforming document works — nothing about a specific design system lives in the code.

**Current status (full E-Systems system — post-P6):** the engine is proven and `design/` now authors the
**full** system. The real product is the **`design/`** folder — the E-Systems design system as a **modular TS
document** (pure data, no logic): `design/index.ts` composes `{ meta, tokens, components, pages }` from
per-foundation / per-component / per-page files. It yields **33 components** — the atomic tier (Icon,
Button, IconButton, CustomButton, SplitButton, Chip, StatusChip, Toast, the FormInput chain, TextArea,
RichTextEditor, the FormControl chain, RangeSlider, Breadcrumbs, the ContextMenu chain, Tabs) plus the
**Fase C2 layout tier** for full pages (Avatar, InfoBlock, Pagination, TableColumn, TableRow,
PanelSection, Panel, Modal, AppBar, Sidebar, Stepper, FilterField, CandidateCard) — many **composed
from one another via instances** — plus Figma pages (the first full-page sample is
`design/pages/candidate-pipeline.ts`, faithful to benchmark _Index-1_, 1366×768, 100% instance-composed).
The C2+ tiers were grounded on the **`design-system-master/`** reference package (per-component JSON specs +
foundations.json + 12 full-page benchmark screenshots) — that folder was TEMPORARY and has since been
removed; its specs are already re-authored into `design/`, so nothing consumes it now. `examples/toy.json` is a minimal second schema in **pure JSON**, kept to
prove universality (the harness runs both — TS-authored AND raw JSON). Authoring guide: **`design/README.md`**.
**Live status / inventory / handoff: `docs/08-coverage-map.md`** (THE current tracker; `docs/06-roadmap.md` +
`docs/MEMORY-AND-PLAN.md` are earlier history).

`docs/` is the deeper spec (Indonesian); code + comments are English. Order: `00-overview` (mission +
the 5 sins of the old DSG) → `01-architecture` → `02-schema` → `03-specnode` → `04-figma-api` (gotchas)
→ `05-verification` → `06-roadmap`.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Once. Needs internet (esbuild/tsx/typescript). `node_modules` is not committed. |
| `npm run check` | **The gate.** typecheck + harness vs `design/` + `test:staged` + `test:preview` + harness vs toy + build. Run before declaring done. |
| `npm test` | Headless harness vs **`design/`** (the real product, composed by `design/index.ts`; no Figma). |
| `npm run test:staged` | Tests the UI feature: overlay `mergeDoc`/`mergeOverlays`, `checkDoc`, staged-run isolation, every preset's validity, overlay end-to-end (`test/staged.ts`). |
| `npm run test:preview` | Tests the Advanced tab's preview model (`src/preview/*`): flex mapping, engine-resolved paints, overrides/icons/hide/rescale, scope filtering, determinism (`test/preview.ts`). |
| `npm run test:toy` | Harness vs `examples/toy.json` (minimal pure-JSON universality smoke). |
| `npm test -- path/to/x.json` | Harness vs any schema — how you "run one case". |
| `npm run build` | `build:main` (bundle `src/main.ts` → `code.js`) + `build:ui` (bundle `src/ui-preview.ts` and inject it into `ui.html` between the `DSG:PREVIEW-BUNDLE` markers — in place, idempotent). |
| `npm run typecheck` | `tsc --noEmit` (lint gate only; esbuild does the real compile). |

No test framework — "tests" are assertions in `test/harness.ts` + `test/assert-*.ts`, run as one pass
over one JSON file against the in-memory Figma stub. **Claude cannot run the Figma runtime** — final
pixel confirmation is always a manual step the user performs in Figma.

> Windows note: the repo path contains brackets (`[@FINAL PROJECT]`) which break PowerShell's
> `Set-Location`; prefix shell commands with `Set-Location -LiteralPath '<abs path>';`.

## The one rule (never violate)

> **Design system = pure data. Plugin = a thin, deterministic, declarative interpreter that renders
> that data into Figma. There is NO specific design system inside the code.**

- **No defaults.** Output count == input count. If the JSON has 4 components, build 4 — never inject a
  baked-in catalog (sin #1 of the old DSG). Code never names a specific color/component/page; it loops
  over whatever the JSON contains.
- Every renderable value carries a **literal fallback** beside its token name, so a missing token
  degrades instead of crashing.
- A new capability should be **"more data in the JSON"** or **"one new SpecNode kind"** — not a new
  subsystem, and never a second renderer (sin #3).

## Architecture

**Three-pass pipeline** — `src/pipeline.ts` (`runAll`), shared by the plugin entry (`src/main.ts`) and
the headless harness (`test/harness.ts`):

```
validate(schema)
  → buildTokens()      // src/passes/tokens.ts      — variable collections + text/effect styles; fills REG
  → buildComponents()  // src/passes/components.ts   — each variant SpecNode → Component(Set); fills MASTERS
  → buildPages()       // src/passes/pages.ts        — each page; `instance` nodes resolve against MASTERS; fills PAGES
```

- `buildComponents` depends on `buildTokens` (REG must be populated first).
- **In-memory registries** (`src/registry.ts`, reset each run) are the glue: `REG` (token name →
  `{ hex/value, variable }`), `CFG`/`TYPO` (fonts/type), `MASTERS` (component name → master + variants),
  `PAGES` (page name → rendered root). Assertions introspect these.
- **Tokens** → three collections: `1. Primitives` (Base mode, literals), `2. Theme` (one mode per
  `meta.themeModes`; semantic colors are **aliases** to primitives per mode), `3. Dimensions` (one mode
  per `meta.densityModes`). All are **idempotent**: re-run reuses collections/variables/styles by name
  (via `getLocal*Async`) — never duplicates. `numberScopes()` scopes by prefix (`stroke/*`→STROKE_FLOAT,
  `radius/*`→CORNER_RADIUS, `space/*`→GAP+WIDTH_HEIGHT).
- **Components & pages are ADDITIVE + reuse-by-name too** (not just tokens). `buildComponents` builds
  only the components it's handed, replaces a same-name master in place, and **leaves every other master
  on the page** — so base + customs coexist, a custom run adds just its component, and re-running never
  wipes or duplicates. It uses `getTaggedPage` (reuse without clearing); `createTaggedPage` (clears, used
  by `buildPages`) is for a fresh per-page rebuild. `buildPages` reuses each page by tag+name. (NB:
  `buildComponents` no longer clears `MASTERS` — callers reset registries in tests; in a session, masters
  accumulate so pages can instance base + custom alike.)
- All node mutation goes through the safe helpers in `src/render/layout.ts` (`af`, `add`, `pinWidth`,
  `align`, `pad`, `gap`, `radius`, `setFillToken`, `setStrokeToken`, `bindNum`, …). **The renderer never
  touches nodes directly** — the helpers encode the Figma gotchas.

### Staged runs, the Advanced tab & the overlay input (the UI)

The plugin UI (`ui.html`) has **two tabs** — **`Core`** (the base system: three ordered action cards
`1 Foundations · 2 Components · 3 Pages`, each with a short description + **▸ Run** + gating hint +
status + a "✓ generated" badge, and **⚡ Generate all** as the fourth card at the bottom) and
**`Advanced`** — PROGRESSIVE DISCLOSURE: the default surface is just one toolbar (**+ Add ▾** dropdown ·
scope segmented · zoom · **{} JSON** toggle · **📖 Guide** · **⚡ Generate**) + the plain-language status
bar + a **full-width preview**. The complexity is one click away, never in your face: the JSON editor
hides behind **{} JSON** (state persisted; block-inserts auto-open it), the old builder rail is folded
into the **+ Add** dropdown (groups: Start here / Presets / tokens / component / page / blocks), and the
full reference lives in **📖 Guide**. (Window auto-resizes to 1120×760 via a `resize` message →
`figma.ui.resize`; back to 420×640 on Core.)

- **Editor**: ONE combined JSON document `{ tokens?, components?, pages? }` (hand-rolled: line numbers,
  no-wrap, syntax highlight, auto-indent, auto-close pairs, Tab/Shift-Tab, Format/Ctrl+S; persisted to
  localStorage **and** mirrored to `figma.clientStorage` via `saveDraft` — the draft comes back in the
  `init` message). Live validation: broken JSON → line:col (click to jump); valid → token/component/page
  counts + full `checkDoc` (blocking vs warnings), computed locally by the preview bundle. A **📖 Guide**
  button opens the authoring-reference modal (schema, SpecNode grammar, instance overrides, golden rules,
  full example, LIVE base-library inventory built from the `init` base doc) with **⧉ Copy for AI** — a
  plain-text export of the whole contract + complete inventory (every component's prop values, every
  token name, every Icon glyph) meant to be pasted into any AI so it can author valid documents.
- **Preview** (never touches the canvas): `scripts/build-ui.mjs` bundles **`src/ui-preview.ts`**
  (pipeline + passes + render + schema + **figma-stub**) and injects it into `ui.html` between the
  `DSG:PREVIEW-BUNDLE` markers. In the iframe, the REAL pipeline runs `mergeDoc(base ⊕ overlay)` against
  a fresh stub (`src/preview/model.ts`; base doc arrives from `main.ts` in `init` — one source), and the
  resulting node tree is serialized by `src/preview/view.ts` into pure **ViewNode** data (auto-layout →
  flexbox 1:1; INSIDE strokes → inset box-shadow; effects → box-shadow; gradients → linear-gradient) →
  DOM. **Zero renderer re-implementation** — binding/instances/overrides/recolor/hide/iconSize all happen
  in `src/render/*`. `src/preview/stub-extras.ts` adds `createNodeFromSvg` + `rescale` onto the preview's
  stub INSTANCE only (the shared harness stub is untouched; glyphs are recovered from the `icon:<glyph>`
  node name since `deepClone` copies only scalars; `rescale` bakes the scale into the tree so it survives
  instancing). **The preview follows the FILE, not just the base**: `main.ts` ships `canvasTokens`
  (`rehydrate.liveTokensOverlay` — the live foundations read back as a schema-shaped tokens overlay,
  aliases as primitive NAMES) in `init` AND after every run; the model merges base ⊕ canvas ⊕ doc, so a
  generated brand→green previews green immediately (this was a real bug: preview stayed base-blue).
  Scope control (labels: **My changes · Everything**; values `document`/`all`): **document (default)
  mirrors the user's JSON across all three layers at once** — its tokens (engine-resolved, filtered by
  name), its components, its pages; exactly what ⚡ Generate commits ("I typed it, I see it").
  **all** = the whole merged system. Re-renders live on edit (debounced) + **↻ Refresh** (Ctrl+Enter) vs
  the separate **⚡ Generate to Figma**. A permanent plain-language **status bar** (`#pvStatus`) always
  says WHAT is shown or WHY not (empty doc → a rich empty-state panel with action buttons; invalid JSON →
  "paused at line:col", last good render kept) — the tiny hint line was the #1 "why is it empty?" source.
  First run seeds the editor with a tiny WORKING example doc (`EXAMPLE_DOC`) instead of an empty skeleton.
- **+ Add dropdown** (was the builder rail): two deliberate interactions — ready-made pieces (presets /
  tokens / components / pages) MERGE via `mergeOverlays` in `src/schema.ts` (mergeDoc semantics on two
  PARTIAL docs; always valid JSON, lands in the right section regardless of cursor — the foolproof path),
  while SpecNode BLOCKS (frame/text/icon/…) INSERT at the cursor (indent- and comma-aware, auto-Format,
  auto-opens the editor — the power-user path for editing inside a component's `children`).

The UI posts `{ type:"run", stage, kind, overlay }` (`kind` = `base` | `custom`) to `src/main.ts`.
Advanced Generate sends `stage:"document"` → `runCustomDocument` in `src/pipeline.ts` (commit exactly
the layers the doc contains, in pipeline order, each via the additive `runCustom*`; `overlayLayers`
decides what "contains" means — **the editor skeleton `tokens:{}` counts as ABSENT**, else an empty doc
would silently rebuild all base foundations; main.ts refuses an effectively-empty document run; the
reply carries `layers` so the UI unlocks gates truthfully — a doc with REAL tokens marks foundations
generated) or `stage:"all"` (scope All → `runAll(mergeDoc(base, overlay))`, the deliberate full
regenerate). UX baked in: **gating** (Core: Components locked until a base Foundations run; Pages until
a base Components run. Advanced Generate is gated by what the DOCUMENT needs, precisely: components/
pages need foundations UNLESS the doc carries its own tokens — a document run rebuilds foundations
first; the base component library is required ONLY when an instance references a component not defined
in the doc itself — self-references always resolve since the doc's components build before its pages),
a **confirmation modal** before every run (Esc closes modals), and **English** throughout. Wiring:
`src/main.ts` (handler: `init`/`saveDraft`/`resize`/`run`) + these helpers:

- **Base runs** (`src/pipeline.ts`): `runFoundations` = `buildTokens` only · `runComponents` =
  `buildComponents` only · `runPages` = `buildPages` only. **Each touches EXACTLY its own layer and does
  NOT re-run earlier passes** — so running Components never re-runs `buildTokens` (which would revert the
  user's custom foundations back to base; that was the bug). Prereqs are **not** re-run; they persist
  across clicks in a session (REG from the last Foundations run, MASTERS from a Components run) and the UI
  **gates** layers so inputs exist. `runAll` (⚡ Generate all + the harness) still does the FULL pipeline
  from one doc (so Generate all is the deliberate "regenerate everything from base"). All additive +
  idempotent (reuse-by-name) — never wipes customs.
- **Custom runs** (`src/pipeline.ts`): `runCustomFoundations` (apply the token overlay over base —
  idempotent reuse, recolors live), `runCustomComponents` (build ONLY `overlay.components` against the
  CURRENT foundations in REG), `runCustomPages` (build ONLY `overlay.pages` against the CURRENT components
  in MASTERS), and `runCustomDocument` (= the Advanced Generate: `overlayLayers(overlay)` → run the
  present layers in order). Same single-layer rule — Components/Pages custom runs do **not** touch tokens.
  Additive reuse-by-name (base + other customs preserved). This is what makes "add just my Badge" and
  "tweak brand→green without other runs reverting it" both work (the bugs this design fixed).
- **Overlay merge** (`src/schema.ts` `mergeDoc`): used by Check and to complete foundations — objects
  (meta/tokens) deep-merge (overlay wins); arrays (components/pages) merge **by name** (same name overrides,
  new appends). Empty overlay → base unchanged. **`mergeOverlays(a, b)`** applies the same semantics to two
  PARTIAL docs (result stays partial) — the Advanced Builder uses it to merge presets into the editor doc.
- **Check** (`src/schema.ts` `checkDoc`): validates the effective (merged) doc. Returns **blocking**
  structural errors (from `validate`, refuse Run) separately from **warnings** (Run proceeds, degrading):
  unbound token refs (a component using an undefined variable/style → would fall back to a raw value),
  unknown instance components, and **foundation hygiene** — a number token without a scope prefix
  (`stroke/`/`radius/`/`space/`), a semantic/dimension token missing a value for some mode, or a name
  without a `/` group. All messages are English (they surface in the UI).
- **Presets** (`examples/presets.ts`): a CURATED set of five sample overlays (one per idea — theme
  retheme, Badge, Stat card, mini dashboard page, and **"Page · Full app screen"**: a realistic full
  screen composed ONLY from base components), shipped to the UI by `main.ts` (as `doc` objects in `init`)
  and listed in the Advanced **+ Add** menu. Input is **JSON** (the Figma sandbox can't `eval` TS).
  `test/staged.ts` asserts every preset passes `checkDoc` so a broken sample can never ship. (The `scope`
  field remains as metadata.)
- **Session restore** (`src/rehydrate.ts`): the registries are per-session memory but the canvas
  outlives them. On `ready`, `main.ts` rehydrates EMPTY registries from the LIVE document —
  `rehydrateFoundations` reads the three collections by name (first-mode values; theme aliases resolved
  through primitives; TYPO recovered from live text styles — reverse of `weightToStyle`; "Gradients/*"
  paint styles) so **custom foundations keep their live values across a restart** (brand→green is read
  back, not reset to base); `rehydrateComponents` restores MASTERS from the tagged "DSG · Components"
  page's cards (`CARD_TAG` plugin-data; variant props parsed back from the `k=v, k=v` names our own
  `propsToName` wrote). `init` then carries `existing` layer flags so the UI's gates and ✓ badges start
  truthful. Rehydration NEVER clobbers a non-empty registry (running session wins). The same module's
  **`liveTokensOverlay`** feeds the Advanced preview's `canvasTokens` (see the Preview bullet above);
  `buildTokens` accepts a literal `"#hex"` as a semantic mode value so that read-back is lossless.

> When you change anything here (merge semantics, a stage, a preset, the check), add/extend an assertion
> in `test/staged.ts` and prove it by fault-injection — same discipline as the main harness. Preview
> changes (`src/preview/*`, `src/ui-preview.ts`) get the same treatment in `test/preview.ts`.

### The dual-runtime constraint (most important non-obvious invariant)

The same `src/` runs in **two** environments: real Figma and the in-memory `src/figma-stub.ts` (harness).
`figma`/`__html__` are **runtime globals** (ambient in `src/globals.d.ts`), never imported —
`installStub()` assigns `globalThis.figma` before `runAll()`. Therefore all renderer/pass code MUST:
reference `figma` as a global; **feature-detect** every API (`typeof figma.variables !== "undefined"`);
and wrap every mutation in `try { … } catch {}` so it's a safe no-op under the stub.

`figma-stub.ts` is **never bundled into `code.js`** (the plugin sandbox — only `src/main.ts` is). It IS
bundled into `ui.html`'s preview bundle (`src/ui-preview.ts`), which runs in the UI **iframe** — a third
environment where the same rule holds: the preview installs a fresh stub as `globalThis.figma` before
running the pipeline. The stub deliberately models real-Figma invariants that have bitten us. **When a
real-Figma bug slips past a green harness, fix it on BOTH sides**: raise stub fidelity so the harness
reproduces it (red), then fix the code (green). Examples already modelled: page-membership for
`combineAsVariants`; default white fills; `resize()` resetting sizing modes; **font must be loaded before
writing `characters`** (incl. instance overrides); `getLocal*Async` for idempotent token reuse; FILL/text
wrapping; clones preserving `visible` (hide overrides survive instancing). Preview-only APIs
(`createNodeFromSvg`, `rescale`) live in `src/preview/stub-extras.ts` and are added onto the preview's
stub instance — never onto the shared stub the harness uses.

## SpecNode authoring reference

A component variant (or page) body is a tree of SpecNodes (`docs/03-specnode.md`; renderer
`src/render/specnode.ts`). One renderer, these kinds:

```
frame    { dir:"row"|"col", width?, align?, pad?, gap?, radius?, fill?, stroke?, effect?, minHeight?, children:[…] }
text     { value, style, color, width? }
icon     { size, color, glyph }                 // a REAL Tabler glyph (createNodeFromSvg); lives INSIDE the Icon master
box      { w, h, radius?, fill?, stroke? }      // fixed-size atom (knobs, checkboxes, swatches)
divider  { fill, width? }                       // 1px line; use width:"fill" to span the container
spacer   { size }
instance { component, props?, overrides?, iconColor?, iconSize?, recolor?, hide? }  // place a master; components compose via instances
```

**Field conventions** (every token value carries a literal fallback):
- `width`: `"hug"` (default) · `"fill"` (fill parent's main axis) · `<number>` (fixed px)
- `height`: `"fill"` — the vertical twin (stretch to a row's height / grow in a column); e.g. the
  full-height Sidebar rail on a 1366×768 page canvas
- `align`: `[primary, counter]` — each `"MIN"|"CENTER"|"MAX"|"SPACE_BETWEEN"`
- `pad`: `[vToken, hToken]` · `gap`: `[token, pxFallback]` · `radius`: `[token, pxFallback]`
- `fill`: `[colorToken, hexFallback]`
- `stroke`: `[colorToken, weightToken, hexFallback, weightFallback]` (weight is bound too)
- `effect`: `styleName` · `text.style`: a typography token name · `text.color`/`icon.color`: color token
- `frame.minHeight`: `<number>` — a height FLOOR on a hug frame (grows with content; replaces spacer hacks)
- `instance.overrides`: `{ text }` replaces the instance's first text node
- **Instance composition overrides** (one master serves many uses — see `makeInstance`):
  - `iconGlyph`: glyph name — swap the FIRST icon glyph in the instance (the component's CONTENT icon;
    trailing affordance glyphs — a Chip's chevron/x, SplitButton's dropdown chevron — stay). Real Figma:
    via `swapComponent` on the nested Icon INSTANCE (structural insert/remove inside instances THROWS —
    a v1 replace-node attempt silently failed and LEAKED orphan glyphs onto the current page); stub/
    preview: glyph-node rename (preview renders by name). Runs before `iconColor`. `assert-icons`
    validates the name.
  - `iconColor`: color token — recolor every icon GLYPH in the instance (recursive, but ONLY subtrees
    named `icon`/`icon:<glyph>` — never the instance's own filled root; recoloring wider was the real
    Tabs bug where the active Elevated tab's white pill turned ink-colored)
  - `iconSize`: `<number>` — rescale the instance (Icon master renders @20px → any size)
  - `recolor`: `{ fill?:[tok,hex], stroke?:[tok,wTok,hex,wFallback], text?:[tok,hex] }` — re-bind the instance root's fill/stroke/first-text to new tokens (e.g. StatusChip = a recolored Chip)
  - `hide`: `(number|string)[]` — hide children: a NUMBER = direct child by index; a STRING = every descendant whose name OR type matches (e.g. `"Icon"`, `"TEXT"`)
  - A component variant whose body is an instance MUST wrap it in a frame (a bare-instance root never renders — `buildSpecInto` builds *children* into the ComponentNode)

**Text that should wrap** (long body/description) MUST set `width:"fill"`. A hug text uses
`textAutoResize=WIDTH_AND_HEIGHT` and runs off a fixed-width parent; `width:"fill"` makes `add()` switch
it to `HEIGHT` (wrap). Same for dividers spanning a card: `width:"fill"`.

**Never use an empty `width:"fill"` frame as a "grow" spacer** (push-things-apart hack): in real Figma a
childless auto-layout frame cannot hug — it keeps its ~100px default and silently blows up the row height
(the ContextMenuUsed label/extended-row bug). Use `align: ["SPACE_BETWEEN", …]` on the parent instead;
`checkDoc` warns on the pattern.

## Invariants the harness enforces (the rules)

Each is a real bug we already paid for. Keep them true; they're checked by `test/assert-*.ts`.

1. **No unbound refs** — every token a node references exists in REG.
2. **No empty components / unresolved instances** — every component yields a non-empty master; every
   page `instance` resolves to the correct master **variant** (props-matched) with its **override applied**.
3. **Everything token-bound** — fills, strokes, stroke **weight**, padding, gap, radius, text style, text
   color all bind to variables, never raw values (`assert-bindings`, `assert-paints`).
4. **No raw paint anywhere** — components AND pages; every SOLID fill/stroke is variable-bound.
5. **Background ≠ foreground token** — frame fills must not use `color/text|border|on*` (`checkFillRoles`).
6. **Variant sets are real sets** — multi-variant → COMPONENT_SET with its own auto-layout + a dashed
   border whose color+weight are **bound** (`color/component-set-border`, `stroke/regular`); no overlap.
7. **Masters & pages don't stack at (0,0)** — laid out; pages each get their own tagged Figma page.
8. **Idempotent + additive** — re-running reuses pages (tag+name), token collections/variables/styles
   (by name), AND component masters (by name, replaced in place); no duplicates, and nothing the user
   added is wiped (`test/staged.ts` proves custom components accumulate).
9. **Modes are meaningful** — ≥1 semantic token differs across theme modes; ≥1 dimension differs across
   density modes (Compact must actually differ from Standard).
10. **Precise variable scopes** — number scopes match prefix (stroke/radius/space).
11. **Consistent grouping** — every token name contains `/` (`group/name`) so Figma nests it in a folder;
    no stray root-level variable/style (`assert-tokens`).
12. **Text wraps, never overflows** — any FILL text uses `textAutoResize=HEIGHT` (`assert-text`).
13. **Font loaded before `characters`** — `makeStyledText`, `makeInstance` overrides, and `createTextStyle`
    all `loadFontAsync` first (Golden Rule #4; see `docs/04-figma-api.md`).

## How to add or edit a component

> Full proven-works recipe + copy-paste template: **`design/README.md`**. Summary:

1. Create `design/components/<name>.ts` (`export default { name, section, props, variants }` — copy a
   similar file as template). Reference only tokens that exist in `design/foundations`; give each value
   a literal fallback. Group every new token name as `group/name`. **No other file is touched** except:
2. Register it in `design/components/index.ts` (one import + one array entry). To place it on a page,
   add an `instance` node in the relevant `design/pages/<name>.ts`.
3. `npm run check` — the generic assertions verify it automatically (binding, no-overflow, naming, …).
   You usually do **not** write new assertions for a new component; P6 is "more data".
4. If you change the **engine** (a helper or a new kind), add/extend an `assert-*.ts`, prove it by
   fault-injection (break → red with the expected message → restore → green), and confirm determinism.
5. Hand the user concise Figma manual-test steps (you can't run Figma). A change is "done" only when
   the harness is green AND the user passes the eyeball test.

## `reference/` — read, do not extend

Holds exactly one file: `reference/e-systems-tokens.json` — the **raw Figma export** the `design/`
foundations are grounded in (token names + values). It is **not** consumed by the build and **not**
imported anywhere; pure provenance. When adding tokens to `design/foundations`, cite real names/values
from here. (The folder previously also held old-DSG source code as a "quarry"; its gold is already
re-authored into `src/`, so those files were deleted — recoverable via `git log` if ever needed.)

## Conventions & file map

- TypeScript is intentionally **loose** (`strict:false`; `Schema`/`SpecNode`/`Json` are `any`) — safety
  comes from the harness, not types. Style: **tabs**, **double quotes**, **no semicolons** (ASI);
  comments explain **why** (especially Figma gotchas).
- `design/` (the real product, pure-data TS): `index.ts` (master compose) · `meta.ts` ·
  `foundations/{primitives,semantic,dimensions,typography,effects}.ts` + `index.ts` ·
  `components/<name>.ts` + `index.ts` (registry) · `pages/<name>.ts` + `index.ts` · `README.md` (authoring).
- `src/` (the engine): `main.ts` (entry: UI message handler — init [+ session restore]/saveDraft/resize/
  Run-stage + overlay merge) · `pipeline.ts` (base `runAll`/`runFoundations`/`runComponents`/`runPages` + additive `runCustomFoundations`/`runCustomComponents`/`runCustomPages`/`runCustomDocument` + `overlayLayers`) ·
  `rehydrate.ts` (session restore: live variables/styles → REG/TYPO, tagged cards → MASTERS) · `schema.ts`
  (validate + collectTokenRefs + `mergeDoc` + `mergeOverlays` + `checkDoc`) · `registry.ts` (REG/CFG/TYPO/MASTERS/PAGES) ·
  `figma-stub.ts` (harness + UI-preview only; never in code.js) · `render/{color,layout,specnode}.ts` ·
  `passes/{tokens,components,pages}.ts` · `preview/{stub-extras,view,model}.ts` (Advanced-tab preview:
  augmented stub → ViewNode serializer → model) · `ui-preview.ts` (iframe bundle entry, global `DSGPreview`).
- `ui.html`: hand-edited EXCEPT the block between the `DSG:PREVIEW-BUNDLE` markers, which
  `scripts/build-ui.mjs` (re)generates on `npm run build`.
- `test/`: `harness.ts` + `assert-{tokens,bindings,variant-layout,component-layout,paints,pages,text}.ts`
  + `staged.ts` (overlay merge / check / staged-run / preset-validity) + `preview.ts` (Advanced preview model).
- `examples/`: `toy.json` (pure-JSON universality smoke) · `presets.ts` (UI sample overlays). `docs/`:
  `00`–`06` + `MEMORY-AND-PLAN.md`. `reference/`: `e-systems-tokens.json` (provenance, read-only).
