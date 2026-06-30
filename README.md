# DSG — Design System → Figma

Figma plugin yang merender **satu sistem desain** menjadi Figma dalam tiga pass berurutan:
**tokens → variables/styles**, **components** (tiap fill/stroke/size/text *bound* ke variable), dan
**pages** (disusun dari instance komponen).

**Universal by construction** — kode tidak pernah menyebut nama warna/komponen/page tertentu; ia hanya
me-loop apa pun yang ada di datanya. Sistem desain unggulan (E-Systems) ditulis modular di `design/`;
`examples/toy.json` adalah sistem kedua dalam JSON murni — keduanya jalan di mesin yang sama, itulah
bukti universalitas.

> **Aturan emas:** Sistem desain = **data murni**. Plugin = interpreter tipis, deterministik,
> declarative. **Tidak ada sistem desain di dalam kode.** Nambah kemampuan = "lebih banyak data",
> bukan subsystem baru.

---

## 🗺️ Navigasi repo

```
dsg/
├─ README.md                 ← kamu di sini (pintu masuk & peta)
├─ CLAUDE.md                 · panduan kanonik untuk AI yang bekerja di repo ini
├─ manifest.json · ui.html   · manifest plugin Figma + UI plugin
├─ code.js                   · hasil build esbuild (file yang di-load Figma)
├─ package.json · tsconfig.json
│
├─ design/                   ◀━━ SISTEM DESAIN E-Systems (DATA, modular TS). Mulai di design/README.md
│  ├─ index.ts               · MASTER: compose { meta, tokens, components, pages }
│  ├─ meta.ts                · nama, fonts, theme/density modes
│  ├─ foundations/           · tokens: primitives · semantic · dimensions · typography · effects
│  ├─ components/            · 1 file = 1 komponen (+ index = registry)
│  ├─ pages/                 · 1 file = 1 page (+ index)
│  └─ templates/            ◀━ TEMPLATE siap-copy + HANDOVER (MULAI DI SINI buat nambah komponen/page)
│
├─ src/                      · MESIN (interpreter universal — lihat §Peta kode)
├─ test/                     · harness.ts + assert-*.ts (verifikasi headless)
├─ scripts/                  · gen-foundations.mjs (token dari reference) · gen-icons.mjs (glyph Tabler)
├─ examples/                 · toy.json (sistem desain kedua, JSON murni — smoke universalitas)
├─ screenshot/               · PNG tiap komponen E-Systems asli (acuan visual saat rework)
├─ docs/                     · 00–05 (spec) · 08-coverage-map.md ⭐ (tracker HIDUP) · 06/07/MEMORY-AND-PLAN (arsip)
└─ reference/                · e-systems-tokens.json (ekspor token mentah — provenance, read-only)
```

### 🎨 Di mana sistem desainnya? → **`design/`**
Mau **menambah komponen / page / token**? **Mulai dari [`design/templates/`](design/templates/README.md)** —
ada 4 template siap-copy + **HANDOVER** (status terkini, pola icon-instance, showcase otomatis, sisa kerja).
Panduan authoring detail: [`design/README.md`](design/README.md). Pola: copy template → isi → daftar di
index → `npm run check`. Tidak menyentuh file lain, tidak ada drama.

## 🧩 Peta kode (`src/`) — mesin universal
```
src/
├─ main.ts            · entry plugin: showUI + handle Check/Run-stage + merge overlay input
├─ pipeline.ts        · orkestrator: runAll + staged runFoundations/runComponents/runPages
├─ schema.ts          · tipe + validator + collectTokenRefs
├─ registry.ts        · REG (token→variable) · CFG/TYPO (font) · MASTERS (komponen) · PAGES · SHOWCASES (card)
├─ icons.generated.ts · SVG Tabler asli yang di-embed (dari scripts/gen-icons.mjs)
├─ figma-stub.ts      · fake Figma API in-memory (HANYA untuk harness, tidak di-bundle)
├─ globals.d.ts       · ambient: figma, __html__
├─ render/
│  ├─ color.ts        · hex → rgb(a), paint SOLID
│  ├─ layout.ts       · toolkit auto-layout aman + token binder (Golden Rules Figma)
│  └─ specnode.ts     · SATU renderer deklaratif: frame/text/icon/box/divider/spacer/instance
└─ passes/
   ├─ tokens.ts       · pass 1: variables + styles (idempotent, reuse by name)
   ├─ components.ts   · pass 2: komponen + variant set → MASTERS
   └─ pages.ts        · pass 3: pages + resolve instance
```

---

## 🚀 Quick start
```bash
npm install        # sekali saja (butuh internet untuk ambil esbuild/tsx/typescript)
npm run check      # GATE UTAMA: typecheck + harness(design/) + staged-test + harness(toy) + build
```

| Perintah | Fungsi |
|---|---|
| `npm run check` | **Gerbang.** typecheck + harness `design/` + `test:staged` + harness `toy` + build. Jalankan sebelum bilang "selesai". |
| `npm test` | headless harness vs **`design/`** (produk nyata, tanpa Figma) |
| `npm run test:staged` | uji merge overlay + check + staged run + validitas tiap preset |
| `npm run test:toy` | harness vs `examples/toy.json` (smoke universalitas) |
| `npm test -- path/ke/lain.json` | jalankan harness atas file JSON lain (cara "run one case") |
| `npm run build` | bundle `src/main.ts` → `code.js` (yang di-load Figma) |
| `npm run typecheck` | `tsc --noEmit` sebagai lint gate |

> **Windows:** path repo mengandung kurung siku (`[@FINAL PROJECT]`) yang bikin `Set-Location`
> PowerShell gagal — prefix perintah shell dengan `Set-Location -LiteralPath '<abs path>';`.

### Import ke Figma
Figma desktop → **Plugins → Development → Import plugin from manifest…** → pilih `dsg/manifest.json`.
`code.js` sudah ada di repo (langsung bisa di-import); jalankan `npm run build` untuk regen setelah
mengubah `src/` atau `design/`.

### 🖱️ Cara pakai plugin (UI)
Panel plugin = **3 tab per layer** (Foundations · Components · Pages) + header **⚡ Generate all** & tombol
**ⓘ** (info: author, deskripsi, cara pakai). Teks UI **full English**.
- **Alur default (paling simpel):** buka tab → klik **▸ Run [Layer]**. Itu saja. Foundations dulu, lalu
  Components, lalu Pages — atau **⚡ Generate all** sekali klik. **Gating**: Components/Pages ke-lock
  sampai prasyaratnya di-Run. **Confirmation modal** tiap Run yang menjelaskan **persis** apa yang berubah.
- **Tiap Run = HANYA layer-nya.** Run Components tak mengubah foundations/pages; Run Pages tak mengubah
  foundations/components; Run Foundations tak rebuild komponen (komponen recolor live via variable). Jadi
  ganti brand→green di Foundations lalu Run Components → **tetap green** (tak balik blue). Cuma **⚡ Generate
  all** yang regen semuanya dari base (reset tweak token ke base; komponen/page custom tetap).
- **Advanced (accordion, default tertutup)** di tiap tab — buka untuk kustomisasi: **Preset** (scoped:
  preset foundations hanya di tab Foundations, dst) → **textarea** input → **✓ Check** / **Clear** → info
  validasi → tombol **▸ Run [Layer] with custom** (terpisah dari Run default). Input per layer: Foundations
  = object token, Components = array komponen, Pages = array page.
- **Run with custom itu ADITIF** — hanya menambah/meng-update item yang kamu tulis, **tanpa menimpa** base
  atau custom lain yang sudah ada (tambah Badge, lalu Stat → dua-duanya tetap ada). Re-run = update in
  place (tak dobel). "Run [Layer]" (base/Generate all) me-regenerate base (juga aditif: custom-mu aman).
  Custom page boleh pakai komponen base **dan** komponen custom yang sudah kamu Run (jalankan komponennya
  dulu). Semua tetap terikat foundations.
- **Check (validasi per layer)** — **error struktural** memblokir Run; **warning** tidak (Run tetap jalan,
  degrade): komponen pakai token tak dikenal, foundation tanpa scope-prefix / mode tak lengkap / nama tanpa
  `/`, instance ke komponen tak dikenal.

> **Alur bikin komponen custom:** minta AI pelajari `design/` + [`design/README.md`](design/README.md),
> sebutkan mau bikin apa → AI hasilkan **JSON** → tempel ke tab terkait → **Check** → **Run**. Input
> menerima **JSON** (runtime sandbox Figma tak bisa meng-`eval` TS).

---

## 📚 Dokumentasi
| Doc | Isi |
|---|---|
| [`design/README.md`](design/README.md) | **Panduan authoring** — cara nambah komponen/page/token (proven-works) |
| [`docs/00-overview.md`](docs/00-overview.md) | Mission, prinsip, post-mortem DSG lama |
| [`docs/01-architecture.md`](docs/01-architecture.md) | Pipeline 3-pass, layout repo, dual-runtime |
| [`docs/02-schema.md`](docs/02-schema.md) | Spesifikasi dokumen sistem desain |
| [`docs/03-specnode.md`](docs/03-specnode.md) | Grammar SpecNode (DSL komponen) |
| [`docs/04-figma-api.md`](docs/04-figma-api.md) | Gotcha Figma API (wajib baca sebelum sentuh layout) |
| [`docs/05-verification.md`](docs/05-verification.md) | Headless harness: cara kerja + cara jalanin |
| **[`docs/08-coverage-map.md`](docs/08-coverage-map.md)** | ⭐ **STATUS HIDUP + rencana berfase** — "udah sampai mana / next apa". **MULAI DI SINI untuk status.** |
| [`design/templates/README.md`](design/templates/README.md) | Cara nambah komponen/page (4 template siap-copy) + handover |
| `STATE.md` | Fingerprint deterministik (verifikasi state file antar-sesi) |
| [`docs/06-roadmap.md`](docs/06-roadmap.md) · [`docs/MEMORY-AND-PLAN.md`](docs/MEMORY-AND-PLAN.md) | Arsip sejarah fase P0–P6 (BUKAN status terkini → pakai 08) |
| [`docs/07-full-system-map.md`](docs/07-full-system-map.md) | Peta inventaris 74 komponen + remap token + gap engine |

---

## 🪜 Status
**Implementasi full Elabram DS (post-P6).** `npm run check` hijau + deterministik (`design/` & `toy.json`):
- **Foundations = full mirror** `reference` (355 warna primitif + 144 semantic grouped Light/Dark, di-generate `scripts/gen-foundations.mjs`); 12 text style; effects.
- **Icon ASLI** — glyph Tabler via `figma.createNodeFromSvg`; komponen **`Icon`** (30 glyph) **swappable** per-instance + recolor per-konteks (`instance.iconColor`).
- **Showcase otomatis** — tiap komponen dibungkus card di page `DSG · Components` (judul + deskripsi + when-to-use + count Variants/Properties/Nested + **grid varian berlabel sumbu**); card mengalir **kiri→kanan**.
- **Gradient (Fase GRAD):** paint-styles `Gradients/*` (15 linear) ter-link sbg STYLE; tiap stop bound ke `gradient/gd-*`. Dipakai Chip/Toast.
- **20 komponen ter-build** (semua atomic katalog selesai, screenshot-faithful): Icon · Button · IconButton · CustomButton · SplitButton · Breadcrumb · Chip · StatusChip · Toast · Input · Textarea · RichTextEditor · FormControl(+Master) · FormInput(Field/Master) · RangeSlider · ContextMenu(+ItemMaster) · Tabs. (`components=20, variants=210, bindings=4063, paints=15, pages=2`)
- **Status terkini & next → [`docs/08-coverage-map.md`](docs/08-coverage-map.md)** (tracker hidup). **Next: eyeball Figma → Fase C2 (Basic).** Nambah komponen → `design/templates/`.

> P0–P6 + REORG + UI 3-tab (overlay JSON additif, Check/Run staged, preset) sudah lolos. UI: 3 tab per-layer
> + ⚡ Generate all + ⓘ; tiap Run = 1 layer; Run-with-custom aditif. Diverifikasi `test/staged.ts` + fault-injection.

Status & sejarah lengkap: **[`docs/06-roadmap.md`](docs/06-roadmap.md)** + **[`docs/MEMORY-AND-PLAN.md`](docs/MEMORY-AND-PLAN.md)** + **[`design/templates/README.md`](design/templates/README.md)** (handover).
