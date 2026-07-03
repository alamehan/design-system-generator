# E-Systems Design System — Guide for Claude

> On-system UI rules for the E-Systems design system. **Pre-configured for `portal-nuxt` (E-Systems) — §5 is filled.** Compact by design: **merge this into your repo's `CLAUDE.md`, or import it with `@design-system/CLAUDE.md`.** §0–§4 are universal; only **§5 (repo profile)** changes per repo/brand (and §5 wins on conflict).

## 0. Ground first — before ANY UI
Read `design-system/catalog/catalog.md` in full (once per session): every component (props, states, tokens) + the token vocabulary. Open a spec `design-system/catalog/components/<code>-*.json` only for exact detail. **If it isn't in the catalog, it doesn't exist** — never invent a component, prop, token, or icon name. File-based assets ship partially: check the **Files:** line under each `asset-*` entry in the catalog and never reference a variant file that isn't shipped.

## 1. Pick the mode
- **A · New** — greenfield → run §2.
- **B · Retrofit** — works but off-system: restyle to tokens, **minimal diff, keep behavior + DOM ids/classes**, add missing states + dark, verify it still works.
- **C · Adapt** — a catalog component is close: compose via its props/atoms; a **reusable/systemic** variant → STOP & ask (that's a design-system change).
- **D · Custom** — nothing fits: build from tokens only (all states + dark); if reusable → ask + suggest a catalog entry.
- **E · Theme a library** (Kendo, TinyMCE…): feed tokens via `var(--color-…)`; never hardcode or hand-roll a parallel version.

## 2. Workflow + escalation ladder
Ground → restate & pick mode → resolve each UI part top-down: **(1)** existing repo/library (reuse & theme) → **(2)** catalog component (open spec, map tokens→classes) → **(3)** compose from atoms → **(4)** new component = **STOP & ask**. Apply tokens with all states + dark. Report which components you used (by code) + your assumptions.

## 3. Rules (non-negotiable)
- Reuse before you build; ground before you code.
- Use **only** existing components / tokens / classes / icons. **No hardcoded hex/rgb/px** or arbitrary classes (`p-[13px]`).
- **Never rebuild or restyle** the shell, sidebar, navbar, or existing modules — render inside them.
- **Never** swap an existing library for a custom build, or add a new library/dependency — ask first.
- A missing token/value, or a new reusable component → **hard stop, ask.**
- Use semantic tokens everywhere so dark mode works wherever it's enabled (§5 states whether this repo wires a dark toggle — never add one yourself); keep focus rings + a11y.
- State assumptions; if unsure, ask before scaffolding.

## 4. Tokens → classes
`a.b.c` → `a-b-c`: `brand.brand`→`bg-brand-brand`, `system.text-body`→`text-system-text-body`, `standard.md`→`p-md`, `corner-radius.md`→`rounded-md`, `State-Focus`→`shadow-State-Focus`, `body-md`→`text-body-md`. Composite text styles → `.ts-bold-body-md`. Prefer semantic roles (`system.*`, `brand.*`) so dark flips automatically. When unsure, the catalog's Token vocabulary lists the exact class for every in-use token — copy from there. **⚠️ This repo prefixes every Tailwind utility with `tw-`** (see §5); `.ts-*` and `var(--color-…)` are never prefixed.

**Text sizing — the component SPEC is the source of truth; never eyeball px.** All 12 `.ts-*` classes come from foundations. Two rules, in priority order:
1. **Component text:** use EXACTLY the `text-styles.*` token written in that component's spec JSON (`src/components/<code>-*.json`) — open it before styling. Non-obvious examples straight from the specs: table column headers = `ts-bold-body-md` (14, `text-head`, on a `surface-strong` header row — NOT label-sm uppercase), table row cells = `ts-regular-body-md` (14, padding `md`/`xl`), StatusChip has exactly ONE size (`ts-bold-body-md`), breadcrumb items = `ts-bold-body-md` pills, panel & modal titles = `ts-bold-title-md` (18).
2. **Free-form page text** (only where no component spec applies): page title (one per page) = `ts-bold-title-lg` (22, also OK for hero/KPI numbers) · section / banner titles = `ts-bold-title-md` (18) · card / widget headers = `ts-bold-body-lg` (16) · everything else defaults to `ts-regular-body-md` / `ts-bold-body-md` (14) — the baseline for body text, buttons, rows, and labels. `body-sm` (12) and `label-sm` (11) are for fine print and captions ONLY — never for primary content.

Chips/status chips sitting in the same row share one size — the default (MD, 14). The Vue kit already encodes every spec token, and the conformance checker (`node design-system/scripts/conformance.js`) verifies every kit component against its spec JSON — keep it green after any kit edit.

---

## 5. Repo profile — `portal-nuxt` (E-Systems) · edit only this for another repo
- **Stack:** Nuxt 2 + Vue 2.6 **Options API** (no `<script setup>`/Composition/Nuxt 3). `components:true` auto-registers `components/`; state = Vuex `store/`; routes = `pages/`; helpers `this.$helper`/`$config`/`$swal`.
- **Wired here:** Tailwind preset in `tailwind.config.js`; `design-system/dist/variables.css` in `nuxt.config` `css`; Vue kit via `plugins/design-system.js`; grounding at `design-system/catalog/`.
- **⚠️ Prefix `tw-`:** every Tailwind utility is `tw-…` (`tw-bg-brand-brand`, `tw-p-md`, `tw-shadow-State-Focus`); variants keep it (`hover:tw-…`, `dark:tw-…`). Never prefixed: `.ts-*`, `var(--…)`.
- **Shell (reuse, don't rebuild):** layout `layouts/dashboard.vue` · sidebar `components/AppMenu.vue` · toolbar `AppToolbar.vue` · header `AppHeader.vue`. A new feature = a `pages/` page + `components/<domain>/`. **Every page must declare `layout: 'dashboard'` in its `export default {}`** (Nuxt 2 layout system) — that is what renders it inside the shell; never rebuild the sidebar/topbar inside a page.
- **Libraries (reuse & theme, don't replace):** tables→Kendo Vue Grid · dates→Kendo DateInputs · dropdowns→Kendo / vue-multiselect · dialogs→Kendo / bootstrap-vue · rich text→TinyMCE / Quill · calendar→FullCalendar · alerts→SweetAlert2 · charts→vue-chartjs. New library = ask.
- **Icons & assets:** Tabler as a class `tw-i-tabler-<name>` (real names only, catalog asset-06/07) — not a component. **Write the full class as a literal string** — Tailwind cannot detect class names built by runtime concatenation (`'tw-i-tabler-' + name` renders an empty box). Icons driven by data must store the complete class (e.g. `icon: "tw-i-tabler-briefcase"`) or be safelisted. Avatars / illustrations / logos are files at `design-system/assets/<category>/<name>` (use the exact catalog variant name — shipped variants only; see the catalog's **Files:** lines).
- **Colors:** prefer DS semantic tokens (`tw-text-system-text-body`, `tw-bg-brand-brand`) over legacy flat names (`textBody`…) so dark flips.
- **Dark mode:** `darkMode:"class"` enabled; app is light-only for now — build with semantic tokens (wiring a toggle = ask).
- **Vue kit** (`design-system/adapters/vue`, registered globally): `EButton EIconButton EStatusChip EChip EInput ETextarea ESwitch ECheckbox ERadio ETabs EBreadcrumb EToast EAvatar EPagination EModal` — CSS-var based, icons via slots. Prefer the kit for atoms; compose for larger UI.
- **Do not hand-edit `design-system/`** (vendored, replaced on update). Need a missing token/component → ask.
