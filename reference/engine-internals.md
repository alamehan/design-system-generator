# Engine internals

Deep-dives into the three engine subsystems behind DSG beyond the basic token build:
**pack ingestion**, the **declarative component renderer**, and **full round-trip token editing**.
(These were previously the separate "Fase 1 / 2 / 3" design docs, consolidated here verbatim.)

> File map: pack ingestion = `src/core/06b-pack-tokens.ts`; declarative renderer = `src/core/07d-declarative-renderer.ts`; round-trip form editing = `src/ui/app.js` + `src/shared/config.ts`.


---

## DSG Fase 1 — Pack tokens (dsg-pack@1)

**Goal:** let a whole external design system enter DSG as a *sample preset* (a "pack"),
materializing its full token system as Figma variables + styles — while DSG stays
**universal** and its default output stays **byte-identical**.

### What shipped
- **`src/core/06b-pack-tokens.ts`** — additive, pure interpreter for `dsg-pack@1`.
  - `resolvePack()` reads the active pack from clientStorage (`dsg_pack_v1`). If none → returns null and nothing runs (identity lock).
  - `buildPackTokens()` materializes, into DSG's own reused collections:
    - **Primitives** → `1. Primitives` (Base mode)
    - **Themes** → `2. Theme` (Light/Dark…), alias-bound to primitives where possible
    - **Dimensions** → `3. Dimensions` (Standard/Compact…)
    - **Text / Effect / Paint styles** (gradients resolved to concrete stops)
  - Non-destructive: `ensureModesByName` never renames mode 0; reuse overwrites by name (preset behavior).
- **`11-main.ts`** — `runOne("tokens")` calls the pack after `buildTokens`; new message handlers `request-pack-state`, `set-pack`, `set-and-regenerate-pack`, `clear-pack`.
- **UI** — "Sample preset pack" panel: Import pack…, Apply & regenerate, Clear pack, with live status.
- **`config/E-Systems.pack.json`** — the E-Systems sample preset, bundled.

### Verification (in-sandbox)
- `npm run build` → **BUILD_OK**; `npm run split` → reassembly **BYTE_IDENTICAL**; `npm run test` → **IDENTITY_OK** (default behavior + config round-trips unchanged).
- High-fidelity integration harness (`/data/pack/test-pack-integration.mjs`) runs the **real built `code.js`** against a faithful Figma stub with the E-Systems pack loaded:
  - Primitives **418/418**, Theme **143/143** (131 alias bindings, sample resolves ✓), Dimensions **19/19**, Text **12/12**, Effect **18/18** → **610/610 (100%)** variable/style identities.
  - Paint styles **19/27** materialized (15 gradients + 4 solids); 8 remaining are note-only in source (no color data) → genuinely deferred.
  - **0 error logs.**

### Note
The final in-Figma smoke test is yours to run (the sandbox cannot execute the Figma plugin runtime). Everything that can be proven without Figma is green.

---

## Fase 2 - Declarative component renderer

Fase 2 introduces a small, additive engine that builds Figma components from
plain-data **specs** instead of hand-written imperative builder functions.

It lives in `src/core/07d-declarative-renderer.ts` and is registered **alongside**
the imperative catalog (it does NOT replace it), so the two approaches can be
compared side by side on the `DSG - Components` page.

### Why

The imperative catalog (`08-components-catalog.ts`) is powerful but every
component is bespoke code. A declarative spec describes a component as data,
which is easier to validate, diff, generate, and (later) round-trip through the
imported design system. The renderer maps each spec node onto the **same safe
helpers** the imperative builders use, so the 5 Golden Rules are honoured
automatically and no layout chaos can creep in.

### Spec shape

A spec is a tree of `SpecNode`s:

- `kind`: `"stack"` | `"row"` (auto-layout frames), `"box"` (fixed atom),
  `"text"`, `"icon"`.
- Frame fields: `width` (number => `pinWidth`, or `"fill"` / `"hug"`), `align`
  `[primary, counter]`, `pad` `[vTok, hTok]`, `gap` `[tok, fallback]`, `radius`
  `[tok, fallback]`, `fill` `[tok, fallback]`, `stroke` `[tok, weight, fallback]`,
  `effect` (style name), `noFill`, `opacity`.
- `text`: `text`, `textStyle`, `color`. `icon`: `iconSize`, `iconColor`,
  `iconFallback`. `box`: `width`, `height`, plus `radius` / `fill` / `stroke`.
- `fillParent` `{ fillW?, fillH?, grow? }`: how a node fills ITS parent (passed
  straight to `add()`).
- `children`: nested `SpecNode[]`.

Each node maps 1:1 onto helpers: `af`, `pinWidth`, `align`, `pad`, `gap`,
`radius`, `setFillToken`, `setStrokeToken`, `applyEffectStyle`, `add`, `txt`,
`iconGlyph`.

### Entry points

- `renderSpecNode(node)` -> builds a brand-new `SceneNode` (caller appends it).
- `buildSpecInto(componentNode, rootSpec)` -> applies a root spec onto an
  existing component node. This is the `makeSingle` / `makeVariantSet` `build(c)`
  contract, so specs register exactly like imperative builders.

### Proof components (first slice)

Three declarative twins are registered next to their imperative counterparts:

| Spec component   | Archetype   | Mirrors        |
|------------------|-------------|----------------|
| `Button (spec)`  | variant set | `vButton`      |
| `Card (spec)`    | stack       | `singleCard`   |
| `Toast (spec)`   | row         | `vToast`       |
| `Badge (spec)`   | variant set | `vBadge`       |
| `Alert (spec)`   | variant set | `vAlert`       |
| `MenuItem (spec)`| variant set | `vMenuItem`    |
| `ListItem (spec)`| row         | `singleListItem` |
| `Breadcrumb (spec)` | row      | `singleBreadcrumb` |
| `StatCard (spec)` | stack      | `singleStatCard` |

Open `DSG - Components` and compare each `(spec)` family against the original to
confirm visual parity. The specs are TypeScript constants
(`SPEC_BUTTON_DEFS`, `SPEC_CARD`, `SPEC_TOAST`) in `07d-declarative-renderer.ts`.

### Pack-embedded components (v3.22+)

Declarative specs are no longer limited to the built-in TS constants. A pack can
carry extra components in `tokens.components[]` (see `PackComponentDef` in
`06b-pack-tokens.ts`):

- `name`, optional `section` (`Atoms` | `Molecules` | `Organisms`, default
  `Atoms`).
- `kind: "single"` with a `spec` node tree, or `kind: "variantSet"` with
  `variants: [{ props, spec }]`.

On a **Components** build, `09-pages.ts` calls `resolvePack()` and appends each
entry to the catalog via `makeSingle` / `makeVariantSet` + `buildSpecInto`, so
pack components build through the exact same renderer as the built-ins and obey
the 5 Golden Rules. Because they live in the pack, they export / import with it
- component structure is now round-trippable like tokens.

The **Components** tab in **⚙ Configure** is the authoring surface: paste a JSON
array of components (Download template / Copy AI prompt / live validation), then
**Save components** (`set-pack`, save-only since v3.34 — building is on the main
screen). The old per-field visual editor was retired in v3.36.

**Bundled E-Systems components (v3.40+).** The shipped E-Systems pack now ships
**43** such components, generated from the Figma component mapping by
`build/esystems-pack.mjs` (`npm run esystems-pack`): it converts the elabram
`elabram-component-v1` catalog (props + `tokens.base`/overrides per variant) into
`PackComponentDef` SpecNodes, mapping each token path onto the materialized
E-Systems variable name (`brand.brand` → `brand/brand`, `spacing.standard.sm` →
`space/sm`, `text-styles.bold.body-md` → `bold/body-md`, ...) with a resolved
literal fallback. Atoms are faithful; organisms are representative previews. The
token *library* is left untouched (a diff proved the source already reproduces it).

### Visual spec-tree editor (v3.23+)

For `single` pack components, the **Components** tab now renders the spec as an
editable node tree instead of forcing raw JSON. Each node exposes its kind plus
the relevant fields (text/textStyle/color for `text`; iconSize/iconColor for
`icon`; width/height/radius/fill/stroke for `box`; width/align/pad/gap/radius/
fill/stroke for `stack`/`row`). `stack` and `row` nodes get a **+ child...**
picker (stack / row / box / text / icon), and every node has move-up / move-down
/ remove controls. Array fields are entered comma-separated (e.g. a `gap` of
`space/200, 8` or a `stroke` of `color/border/subtle, 1, #e2e8f0`). The tree and
the **Raw JSON (advanced)** body stay two-way in sync, so you can drop to JSON
any time.

### variantSet tree editing (v3.24+)

Variant sets edit visually too. Each entry in a `variantSet` renders its own
block with a **props** editor (add / rename / remove `key=value` pairs) and the
same spec node tree as a single component, powered by the same root-agnostic
tree engine (`treeRender` / `treeWire`) refactored in this slice. **+ Add
variant** / **Remove variant** manage the set, and every variant mirrors into
the shared **Raw JSON (advanced)** body for two-way sync.

### Roadmap

- Visual spec-tree editor: shipped for `single` (v3.23, slice 4a) and
  `variantSet` (v3.24, slice 4b-1) components - add / remove / reorder nodes,
  edit fields per node, and edit per-variant props. Drag-to-reorder landed in
  v3.25 (slice 4b-2, same-parent only); token-aware field autocomplete landed in
  v3.26 (slice 4b-3). Still to come: reparenting across branches.
- Import is now unified through one shared file input (v3.27); the onboarding chooser and the in-editor source bar both route to the Advanced-tab "Import file..." handler.
- Overview tiles are now clickable (v3.28): each tile in the imported-system overview jumps to its matching editable section (tab switch + accordion open + scroll).
- Reparenting landed (v3.29): drag a spec-tree node onto a stack/row header in another branch to nest it inside that container (appended as last child); same-parent reorder unchanged; drops into a node's own subtree are blocked.
- Unified Save & apply footer (v3.30): the footer Save & apply button is now context-aware (delegates to library-apply on Tokens tab, components-rebuild on Components tab, foundations save+apply elsewhere) with a single aggregated unsaved-changes indicator and consistent apply-button styling. UI-only; routes to existing handlers.
- Expanded spec coverage (v3.31): added 6 built-in declarative spec twins - Input (Default/Focus/Error/Disabled), Avatar (sm/md/lg), Tabs, ProgressBar (25/50/75%), Switch (Off/On), Tooltip - all built from the existing 5 node-kinds (stack/row/box/text/icon, no renderer changes) and registered beside the existing 9 spec components.
- New node-kinds (v3.32): added 3 primitive kinds to the SpecNode renderer - `divider` (thin rule; thickness via `height`, spans parent via `fillParent.fillW`/`fillH`), `spacer` (invisible growable filler; pushes siblings via `fillParent.grow`), and `image` (media-placeholder frame: bg fill + centered icon glyph) - implemented as new render branches in `renderSpecNode` (existing kinds untouched). Added a `MediaCard (spec)` demonstrator twin using all three, and exposed the new kinds in the visual spec-tree "+ child" picker plus their own `specFields` editors. Renderer + UI; additive; identity 7/7 unchanged.
- Expand the built-in spec coverage further (more node-kinds / presets) as needed.

---

## Fase 3 — Round-trip penuh: semua token import bisa diedit lewat form

> Status: **DESAIN (disetujui arah + bertahap; start = Effects + Color families + Dimensions; digabung satu track dengan Fase 2).**
> Versi target: v3.14.0+ (bertahap 3.1a → 3.1b → 3.1c), tiap increment di-build & diverifikasi terpisah.

### 1. Masalah (terkonfirmasi di kode)

DSG punya **dua lapisan token yang terpisah**:

| Lapisan | Sumber data | Disimpan di | Dirender form? | Diterapkan saat Run |
|---|---|---|---|---|
| **Core** (`dsg-foundations@2`) | `pack.foundations` (blok kecil) via `adoptPackFoundations()` | `CONFIG_KEY` | ✅ ya (`renderColorForm`/`renderEffectsForm`/dst) | `buildTokens()` + `applyConfig()` |
| **Library pack** (`dsg-pack@1`) | `pack.tokens` (lengkap) | `PACK_KEY` | ❌ tidak | `buildPackTokens()` apa adanya |

- Chip overview = `packSummary(pack.tokens)` → 18 effectStyles, 418 primitives, 19 dimensions, dst.
- Form = `config` core → ~3–10 effect token bawaan (`SHADOWS_DEFAULT`), 7 role × 11 step, radius/spacing seeds.
- Keduanya beda lapisan → **tidak akan pernah cocok** (inilah "18 effect vs 10 input").

### 2. Temuan kunci (de-risk besar)

`buildPackTokens(pack, ...)` mengambil pack dari `loadStoredPack()` (PACK_KEY) **saat Run**. Handler `set-pack` dan `set-and-regenerate-pack` **sudah ada** (menyimpan pack + `adoptPackFoundations` + opsional regen).

→ **Round-trip TIDAK butuh perubahan generation/core.** Cukup:
1. Render `pack.tokens.{effectStyles, primitives(color), dimensions}` sebagai **form editable dinamis** (panjang-variabel).
2. Tulis editan kembali ke objek pack di memori UI.
3. Saat Save & apply → `post("set-and-regenerate-pack", { pack })` (sudah persist + regen). Tanpa pack aktif, tetap pakai jalur core lama (identik byte).

### 3. Schema & kompatibilitas

- Library tetap dimiliki oleh **pack** (`dsg-pack@1`) — itu source-of-truth yang sudah dikonsumsi generator. Tidak perlu menduplikasi ke config.
- `dsg-foundations@3`: hanya menambah field opsional (mis. penanda "library-editing aktif" / preferensi tampilan). **mergeConfig tetap toleran**; config tanpa `@3` load normal; **default (tanpa pack) tetap identik byte**.
- Precedence warna: core roles (quick dials) tetap sebagai override cepat; **color families** mengedit `pack.tokens.primitives` (library). Didokumentasikan: ubah family = ubah ramp library; role tetap quick-edit yang menimpa di atasnya.

### 4. Lingkup Fase 3.1 (Effects + Color families + Dimensions)

Bentuk data (dari `06b-pack-tokens.ts`):
- **effectStyles**: `{ name, kind: 'dropShadow'|'innerShadow'|'layerBlur'|'backgroundBlur', layers?: [{type,x,y,blur,spread,color}], radius? }`.
- **primitives (color)**: `items[] = { name: 'color/<fam>/<step>', type:'color', value, group }` → dikelompokkan per family.
- **dimensions**: `items[key].values[mode] = number`, `modes[]`.

UI per grup (muncul HANYA saat pack aktif; mengganti/menambah panel core di tab Tokens):
- **Effects (3.1b)**: list bernama, tiap style bisa edit layer (type/x/y/blur/spread/color/alpha) atau radius; add/remove style & layer.
- **Color families (3.1c)**: per-family ramp 11 input hex (collapsible); add/remove family.
- **Dimensions (3.1a, pilot)**: tabel key × mode (number); add/remove key. Paling sederhana → dipakai membuktikan mekanisme round-trip end-to-end.

### 5. Urutan build (rekomendasi)

1. **3.1a — Dimensions + mekanisme** (v3.14.0): renderer pack-aware + helper `collectPackEdits()` + tombol Save & apply memanggil `set-and-regenerate-pack`. Bukti: edit dimension → regen → variable berubah.
2. **3.1b — Effects** (v3.15.0): editor layer bertingkat, validasi hex/alpha.
3. **3.1c — Color families** (v3.16.0): editor ramp + relasi ke core roles.

Setelah 3.1 stabil: **3.2** Semantic + Text styles, **3.3** Primitives 418 (search + virtualisasi + override). Paint/gradient menyusul.

### 6. Rencana verifikasi tiap increment

- `TSC=… node build/build.mjs` → `BUILD_OK`.
- `node build/record-goldens.mjs` (default code.ts/code.js TIDAK berubah selama core tak disentuh; hanya ui.html golden bergerak) → re-record.
- `node build/identity.mjs` → `IDENTITY_OK` (round-trip helper PASS).
- Extract `<script>` + `node --check`; mojibake = 0.
- Verifikasi string fitur di ui.html hasil build; zip + download.
- Update CHANGELOG + HOW-TO-USE + FEATURE-LIST di delivery yang sama.

### 7. Risiko & mitigasi

- **UI list besar (418 primitives)** → ditunda ke 3.3 dengan search/virtualisasi.
- **Editor effect-layer bertingkat** kompleks → mulai dari Dimensions (pilot) agar pola round-trip terbukti dulu.
- **Jalur default (tanpa pack) harus tetap identik byte** → semua section dinamis dibungkus guard `if (packActive)`; tanpa pack, form & output lama tak berubah.
- **Divergensi core-role vs library-family** → didokumentasikan + indikator di UI.

### 8. Gabung dengan Fase 2

Fase 2 (declarative component renderer: spec→archetype + escape hatch) dijalankan sebagai **satu track besar** dengan Fase 3: keduanya menuju model token/komponen yang sepenuhnya data-driven & editable. Round-trip token (Fase 3) jadi fondasi data untuk renderer komponen deklaratif (Fase 2).
