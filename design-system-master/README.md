# E-Systems Design System — Master

> Your complete/master copy. **You don't send this folder to devs** — you click one button that
> packages a clean `design-system-dev.zip` (that's what devs get). This README is the single guide
> for understanding, maintaining, and shipping the system.

A **framework-agnostic, AI-grounded** design system — *not* a component library. It is:
**design tokens** + **component specs** → compiled to **importable outputs** + **one AI-grounding file**,
delivered in **one click**. It keeps newly built UI visually on-system; it is not for rebuilding
existing app modules or swapping a repo's stack.

---

## Map — what every file is
```
design-system-master/           ← this master folder (don't send it; send the zip)
│
│   ✏️  EDIT — the only things you touch by hand
├── src/
│   ├── foundations.json        design tokens: colors · spacing · type · radius · shadow · stroke
│   ├── components/              68 component & page specs  ·  <code>-<name>.json
│   ├── assets/                  exported asset files (avatars · option-menus · characters · icons-custom)  ·  see its README
│   ├── adapters/vue/            optional Vue 2 component kit (CSS-var based)  ·  see its README
│   ├── CLAUDE.md                AI rules — compact; universal §0–§4 + §5 profile; shipped into the package (a repo imports it via @design-system/CLAUDE.md)
│   ├── docs/README.html         interactive onboarding guide (ID/EN) — shipped into the package
│   └── scripts/                 the engine: build.js · install.js · release.js · ship-ui.ps1  (rarely touched)
│
│   ⚙️  GENERATED — produced by the build; NEVER hand-edit (overwritten every build)
├── dist/                        tailwind.preset.js + variables.css   ← what a repo imports
├── catalog/                     catalog.md + index.json              ← what the AI reads to stay on-system
│
│   📦  SHIP
├── Ship to Devs.bat             ⭐ double-click → builds, validates, packages
├── release/                     output: design-system-dev.zip — the clean package you send to developers (generated)
└── README.md                    ← you are here (author guide; not shipped — devs get a generated one)
```

**The one rule:** edit only ✏️ files, then run the button (or `node src/scripts/release.js`). It
regenerates ⚙️ and packages 📦. The build **validates every token reference and every asset name** and
fails on error — so ⚙️ never drifts and hand-edits to it are pointless.

---

## Ship in one click
Double-click **`Ship to Devs.bat`** → **Build & Package** → send the resulting **`release/design-system-dev.zip`**.
Terminal equivalent: `node src/scripts/release.js` (or `node src/scripts/build.js` to regenerate
`dist/` + `catalog/` without zipping). Devs already imported `dist/` once, so on an update they simply
**replace their `design-system/` folder** — new tokens/components/assets are picked up with no rewiring.

## Maintain & extend
Prerequisite: Node.js. Run commands from this folder.

- **Change/add a token** → edit `src/foundations.json`. Primitives live in `color-original|extend|others`;
  semantic roles in `semantic.light` **and** `semantic.dark` (add to both so dark mode keeps working),
  referencing a primitive as `{group.token}`. Other groups: `spacing.standard.*`, `corner-radius.*`,
  `font-size`/`line-height`/`letter-spacing`/`text-styles`, `shadow`, `blur`, `stroke.*`. A token `a.b.c`
  becomes class `a-b-c` automatically.
- **Add a component** → `src/components/<category>-<NN>-<name>.json` (`atom|layout|composite|panel|asset`,
  next free zero-padded `NN`). Reference **only tokens that exist** (dotted refs, e.g. `"system.text-body"`).
  Catalog + index pick it up on the next build; the validator confirms every ref resolves.
- **Add a page** → same, named `page-<NN>-<name>.json` with `"category": "page"`.
- **Add an asset** → drop the file into `src/assets/<category>/`, named exactly like its catalog variant
  (e.g. `avatars/ava-man-1.svg`). See `src/assets/README.md`. Ship copies it to `design-system/assets/…`.
- **Edit the Vue kit** → `src/adapters/vue/` (see its README). Style **only** with CSS variables
  (`var(--color-*)`, `var(--space-*)`, `var(--radius-*)`, `var(--shadow-*)`, `var(--stroke-*)`) + `.ts-*`
  classes — no Tailwind, no prefix, icons via slots — then register it in `index.js`.

**Guardrails:** never hand-edit `dist/*` or `catalog/*`; never reference a token `foundations.json` lacks
(build fails on purpose); keep numbering sequential.

## Adopt in a new repo — and rebrand for your brand
This is a reusable pattern, not just E-Systems. There is **no "universal vs repo" toggle** — one universal
core + one filled repo profile per repo:
1. **Rebrand (optional):** edit `src/foundations.json` to your brand's colors/type/spacing → re-ship.
   Tailwind classes, CSS variables, **and the Vue kit** all follow automatically; specs & catalog stay identical.
2. **Wire it:** put `design-system/` at your repo root; register the Tailwind preset (or just load
   `dist/variables.css` for non-Tailwind stacks); optionally register the Vue kit. Reference the rules from your `CLAUDE.md` with one line: `@design-system/CLAUDE.md` (don't paste the doc in).
3. **Adjust the profile (only if not E-Systems):** `CLAUDE.md` §5 ships **pre-filled for `portal-nuxt`
   E-Systems** — use it as-is there. For another repo, edit §5 (framework, prefix, shell paths, libraries,
   icons); **§0–§4 stay universal**.

## How the AI stays on-system
Before building any UI, the AI **reads `catalog/catalog.md` in full** — one small file listing every
component (props, states, tokens) and the whole token vocabulary — then opens a single spec only for exact
detail. The rules are in `CLAUDE.md`. Decision flow:
```mermaid
flowchart TD
    A["Feature request"] --> Z["Read catalog.md (ground first)"]
    Z --> B["Break into UI parts"]
    B --> C{"Part of shell / sidebar / navbar?"}
    C -- Yes --> C1["Reuse existing shell — do NOT rebuild"]
    C -- No --> D{"Already in the repo? (existing component or library, e.g. Kendo)"}
    D -- Yes --> D1["Reuse it, theme with foundations tokens"]
    D -- No --> E{"Exists in the catalog?"}
    E -- Yes --> E1["Open its spec, map token to class"]
    E -- No --> F{"Composable from existing atoms?"}
    F -- Yes --> F1["Compose from existing components"]
    F -- No --> G1["STOP: tell user a NEW component is needed; on approval build from foundations only"]
    C1 --> H{"Need a new value or dependency?"}
    D1 --> H
    E1 --> H
    F1 --> H
    G1 --> H
    H -- Yes --> H1["STOP: ask user — this is a design-system / stack change"]
    H -- No --> I["Self-check: no hardcode, all states, dark mode"]
    H1 --> I
    I --> J["Report: components used, anything new, assumptions"]
```

## What developers receive
The zip contains only what a dev repo needs (no author files); paths are auto-adjusted
(`src/components` → `catalog/components`):
```
design-system/  README.md (clean setup) · CLAUDE.md · dist/ · assets/ · adapters/vue/ · catalog/ (+ 76 specs)
```

## Reference
**Token → class:** `a.b.c` → `a-b-c` (e.g. `brand.brand`→`bg-brand-brand`, `system.text-body`→`text-system-text-body`,
`standard.md`→`p-md`, `corner-radius.md`→`rounded-md`, `State-Focus`→`shadow-State-Focus`, `body-md`→`text-body-md`);
composite text styles → `.ts-bold-body-md`. Full list in `catalog/catalog.md`.
*A consuming repo may add a Tailwind prefix (E-Systems uses `tw-`, so `tw-bg-brand-brand`) — that's a per-repo setting in its own `CLAUDE.md` §5, not here. Same rule applies to the Tabler icon classes below (e.g. `tw-i-tabler-<name>`).*

**Categories:** `atom-` 16 · `layout-` 11 · `composite-` 16 · `panel-` 12 · `asset-` 9 · `page-` 4  (64 components + 4 pages).

**Assets:** `asset-*` specs are a catalog of variant names; the files live in `src/assets/` (shipped to
`design-system/assets/`). Exceptions: Tabler icons (`asset-06/07`) render from `@iconify-json/tabler` as
`i-tabler-<name>` and need no files (per-repo prefix rule above applies here too).

## Changelog
**v1.0 (baseline):** foundations tokens + 68 specs → generated `dist/` + `catalog/`; one-click ship; universal `CLAUDE.md`.
**v1.1:**
- **Tidied:** build tooling → `src/scripts/`, source assets → `src/assets/`; root kept minimal.
- **Assets delivered:** real files (option-menus 24 · characters 40 · icons-custom 35 · avatar placeholder); `release.js` ships `assets/`; `build.js` audits asset names (unknown ⇒ build fails).
- **Tokens:** `variables.css` now also emits `--space-* / --radius-* / --shadow-* / --stroke-*` (powers the Tailwind-free Vue kit).
- **Rules & docs:** added **Modes** (new · retrofit · adapt · custom · theme), a **§5 Repo Profile** (pre-filled for E-Systems), and an adopt/rebrand guide.
- **Vue kit:** `src/adapters/vue/` — 15 CSS-var components + plugin, shipped in the zip.
- **No loss:** token values and all 68 specs unchanged.

**v1.2:**
- **Grounding fix:** `catalog.md` now prints the EXACT utility/class for every token (`spacing.standard.md` → `p-md`, `text-styles.bold.body-md` → `.ts-bold-body-md`) — the old mechanical `a-b-c` rule produced wrong classes for spacing & text styles.
- **Asset truth:** every `asset-*` catalog entry now carries a **Files:** coverage line (shipped vs catalog-only), so AI can never reference a non-existent asset file; `CLAUDE.md` §0/§5 enforce it.
- **Token hygiene:** renamed `others.white-40%/25%` → `white-40/25` (`%` is invalid in CSS custom-property names & Tailwind classes); the build now validates all token names and fails on illegal characters.
- **Typography:** `.ts-*` classes now emit the full fallback font stack; the dev README documents loading Fustat/DM Mono.
- **Icons:** dev README documents the Iconify/Tabler plugin setup for fresh repos; removed 3 icons from `asset-07` that duplicated `asset-06` (adjustments, maximize, minimize) → 100 extended icons.
- **A11y:** all interactive Vue-kit components now show a `--shadow-State-Focus` focus ring on keyboard focus.
- **Meta:** `index.json` version/name/date now set by the build; dark-mode rule §3 no longer contradicts §5.

**v1.3 (current):**
- **One-click developer setup:** the dev package now ships `install.js` + `Setup.bat` (Windows) + `Setup.command` (macOS). Devs extract the folder and double-click — the installer wires the Tailwind preset, `variables.css`, the Vue-kit plugin, Fustat/DM Mono fonts, the Iconify/Tabler packages, and root `CLAUDE.md` automatically.
- **Safety-first installer:** plan-first + confirm, never overwrites/deletes (conflicts → printed manual steps), backs up every touched file to `.ds-backup/` with `--undo` rollback, fully idempotent; extra modes: `--doctor`, `--dry-run`, `--yes`, `--skip-npm`.
- **Zip fidelity:** `release.js`'s built-in zipper now writes Unix permissions so `Setup.command` is executable after unzip on macOS.

_Every ship is verified green: `0 unresolved token refs`, `0 unknown asset names`, `0 invalid token names`._
