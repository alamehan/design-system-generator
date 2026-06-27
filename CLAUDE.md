# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

DSG is a **Figma plugin** that treats a **design system as one JSON document** and renders it into
Figma in three ordered passes: **tokens → Figma variables/styles**, **components** (each fill/stroke/
size/text *bound* to a variable), and **pages** (composed from component instances). It must be
**universal**: any conforming JSON works — `examples/e-systems.json` (the real product) and `examples/toy.json` (minimal smoke)
is just one input, never hard-coded.

The docs in `docs/` are the canonical spec (written in Indonesian); code and comments are in English.
Read them in order when you need depth: `00-overview` (mission + the 5 sins of the old DSG) →
`01-architecture` → `02-schema` → `03-specnode` → `04-figma-api` (gotchas) → `05-verification` →
`06-roadmap` (phase tracker / current status — the source of truth for "what phase are we in").

## Commands

| Command | What it does |
|---|---|
| `npm install` | Once. Needs internet (esbuild/tsx/typescript). |
| `npm run check` | **The gate.** `typecheck` + headless `test` + `build`. Run before declaring anything done. |
| `npm test` | Headless harness against `examples/e-systems.json` (the real product; no Figma runtime). |
| `npm run test:toy` | Harness against `examples/toy.json` (minimal smoke). |
| `npm test -- path/to/other.json` | Run the full harness against a different schema. This is how you "run one test case". |
| `npm run build` | Bundle `src/main.ts` → `code.js` (the file Figma loads). |
| `npm run typecheck` | `tsc --noEmit` — lint gate only (TS does not emit; esbuild compiles). |
| `npm run watch` | esbuild watch rebuild of `code.js`. |

There is no test framework (no jest/vitest). "Tests" are assertions inside `test/harness.ts` +
`test/assert-*.ts`, all run as one pass over one JSON file. Claude **cannot** run the Figma plugin
runtime — final pixel confirmation is always a manual step the user performs in Figma.

## The one rule (do not violate)

> **Design system = pure data. Plugin = a thin, deterministic, declarative interpreter that renders
> that data into Figma. There is NO specific design system inside the code.**

Consequences that the harness enforces and that you must preserve:
- **No defaults.** Output count == input count. If the JSON has 4 components, build 4 — never inject a
  baked-in catalog or "universal default" (sin #1 of the old DSG).
- Code never names a specific color/component/page. It loops over whatever the JSON contains.
- Every renderable value carries a **literal fallback** alongside its token name, so a missing token
  degrades gracefully instead of crashing.

## Architecture

**Three-pass pipeline**, orchestrated by `src/pipeline.ts` (`runAll`), which is shared by both the
plugin entry (`src/main.ts`) and the headless harness (`test/harness.ts`):

```
validate(schema)
  → buildTokens()      // src/passes/tokens.ts  — create variable collections + text/effect styles; fill REG
  → buildComponents()  // src/passes/components.ts — render each variant SpecNode into a Component(Set); fill MASTERS
  → buildPages()       // src/passes/pages.ts    — render each page; `instance` nodes resolve against MASTERS
```

- `buildComponents` depends on `buildTokens` (REG must be populated first).
- **In-memory registries** (`src/registry.ts`, reset every run) are the glue: `REG` maps token name →
  `{ hex/value, variable }`; `CFG`/`TYPO` hold fonts/typography; `MASTERS` maps component name → built
  master + variants. The renderer looks up `REG` to bind nodes to real variables.

**Token materialization** (`tokens.ts`) → three Figma collections: `1. Primitives` (Base mode, literal
values), `2. Theme` (one mode per `meta.themeModes`; semantic colors are **aliases** to primitives per
mode), `3. Dimensions` (one mode per `meta.densityModes`). `numberScopes()` assigns precise variable
scopes by token prefix (`stroke/*`→STROKE_FLOAT, `radius/*`→CORNER_RADIUS, `space/*`→GAP+WIDTH_HEIGHT).

**SpecNode** (`docs/03-specnode.md`, renderer `src/render/specnode.ts`) is the declarative DSL — the
"pattern" components are authored in. The single renderer handles kinds: `frame` (with `dir:"row"|"col"`),
`text`, `icon`, `box`, `divider`, `spacer`, `instance`. Authoring convention is `frame{dir}` (NOT the
old `stack`/`row` split). There is **exactly one** renderer — never add a second (sin #3). `instance`
is what makes "pages composed from components" real: edit a master → it cascades to pages.

### The dual-runtime constraint (most important non-obvious invariant)

The same `src/` code runs in **two** environments: real Figma (production) and the in-memory
`src/figma-stub.ts` (headless harness). `figma` is a **runtime global** (ambient-declared in
`src/globals.d.ts`), never imported — `installStub()` assigns `globalThis.figma` before `runAll()`.
Therefore all renderer/pass code MUST:
- reference `figma` and `__html__` as globals (no import);
- **feature-detect** every API (`typeof figma.variables !== "undefined"`, `typeof node.setBoundVariableAsync === "function"`) and fall back (e.g. plain styles when Variables are unavailable);
- wrap every Figma mutation in `try { … } catch {}` so it's a safe no-op under the stub.

`src/figma-stub.ts` is **test-only and never bundled** — only `src/main.ts` is bundled into `code.js`.
The stub deliberately models real-Figma invariants that have bitten this project: created frames/
components carry a default white fill, `resize()` resets both sizing modes to FIXED, and
`combineAsVariants` throws unless grouped nodes share the parent's page. **When you hit a real-Figma
bug the harness missed, fix it on both sides**: fix the code AND raise stub fidelity so the harness
reproduces the failure first (see `docs/05-verification.md` §Fidelity stub).

### Figma API gotchas — `docs/04-figma-api.md` is required reading before touching layout

All node mutation goes through the safe helpers in `src/render/layout.ts` (`af`, `add`, `pinWidth`,
`align`, `pad`, `gap`, `radius`, `setFillToken`, `setStrokeToken`, `bindNum`, …). The renderer must
never touch nodes directly. The two rules that cause the most chaos: **(1)** `resize()` resets sizing
modes — set them *after* resizing; **(2)** `appendChild` *before* setting FILL/grow on a child.
`combineAsVariants` (the API) does not auto-arrange variants like the UI command, so `styleVariantSet`
gives the set its own auto-layout; pages aren't auto-layout containers, so `layoutMastersOnPage`
positions masters to avoid (0,0) stacking. Pages are idempotent: tagged via `setPluginData("dsg","1")`
and reused in place on re-run (never piling up `Foundations (2)`).

## Verification discipline

The headless harness is the project's central safety net — its absence was the single biggest failure
of the old DSG (sin #2). A phase / change is **done only when (a) the harness is green AND (b) the user
passes the manual Figma eyeball test.** When adding a new invariant, follow the established practice:
prove it by **fault injection** (deliberately break the code → confirm the harness goes red with the
expected message → restore → green) and confirm **determinism** (identical output / md5 across runs).
Add new structural checks as `test/assert-*.ts` and wire them into `test/harness.ts`.

## `reference/` — read, do not extend

`reference/` is a quarry from the old DSG. **Read it for context, never build on it.** Gold worth
lifting (layout helpers, variable creation, the SpecNode renderer, the chaos rig) has already been
re-authored into `src/`; the rest (61-component default catalog, reassembly build + golden hashes,
pack/overlay model, imperative builders, dual renderers) is exactly what this rebuild exists to avoid.
`reference/design-data/e-systems-tokens.json` is the raw source both `examples/e-systems.json` (the real authored product) and `toy.json` are grounded in and that
real component authoring will draw from.

## Conventions

- TypeScript is intentionally **loose** (`strict: false`; `Schema`/`SpecNode`/`Json` are `any`). Don't
  fight it with heavy typing — the safety comes from the harness, not the type system.
- Style: **tabs**, **double quotes**, **no semicolons** (ASI). Comments are terse and explain **why**
  (especially Figma gotchas), matching the surrounding density.
- Keep the core thin: a new feature should ideally be "more data in the JSON" or "one new SpecNode
  kind" — not a new subsystem.
