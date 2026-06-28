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
│  └─ pages/                 · 1 file = 1 page (+ index)
│
├─ src/                      · MESIN (interpreter universal — lihat §Peta kode)
├─ test/                     · harness.ts + assert-*.ts (verifikasi headless)
├─ examples/                 · toy.json (sistem desain kedua, JSON murni — smoke universalitas)
├─ docs/                     · 00-overview … 06-roadmap (spec) + MEMORY-AND-PLAN.md (memory/tracker proyek)
└─ reference/                · e-systems-tokens.json (ekspor token mentah — provenance, read-only)
```

### 🎨 Di mana sistem desainnya? → **`design/`**
Mau **menambah komponen / page / token**? Buka **[`design/README.md`](design/README.md)** — panduan
authoring "proven-works": tambah **1 file** + 1 baris di index, jalankan `npm run check`, selesai.
Tidak menyentuh file lain, tidak ada drama.

## 🧩 Peta kode (`src/`) — mesin universal
```
src/
├─ main.ts            · entry plugin: showUI + handle Check/Run-stage + merge overlay input
├─ pipeline.ts        · orkestrator: runAll + staged runFoundations/runComponents/runPages
├─ schema.ts          · tipe + validator + collectTokenRefs
├─ registry.ts        · REG (token→variable) · CFG/TYPO (font) · MASTERS (komponen) · PAGES (root page)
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
| [`docs/06-roadmap.md`](docs/06-roadmap.md) | Rencana berfase + tracker status |

---

## 🪜 Status
**P6 — "simple thing that works": mesin terbukti end-to-end.** Sistem desain nyata (E-Systems) =
**10 komponen** (Button, IconButton, Input, Checkbox, Switch, Chip, Avatar, Alert, Card, Toast — 21
varian, 233 binding), **2 Figma page** (auto `DSG · Components` + 1 sample). Harness hijau untuk
**`design/` dan `toy.json`** (universal). P0–P5 lolos tes manual; P6 menunggu konfirmasi visual user.

> **Restructure:** sistem desain dipecah dari satu JSON monolitik menjadi `design/` modular
> (per-komponen / per-page / per-foundation, disatukan `design/index.ts`) — terbukti **identik** dengan
> output lama lalu `npm run check` hijau. `reference/` dirampingkan ke ekspor token mentah saja.
>
> **UI bertahap + input (terbaru):** trigger dipisah jadi stage (Foundations / Components / Pages / All,
> auto-prereq + idempotent) + **input overlay JSON** (merge additif di atas foundations) dengan tombol
> **Check** (validasi → error/warning) & **Run**, plus **preset** sample. Diverifikasi `test/staged.ts`
> (merge, check, staged isolation, validitas tiap preset, overlay end-to-end) + 2 fault-injection.

Status & sejarah lengkap: **[`docs/06-roadmap.md`](docs/06-roadmap.md)** + **[`docs/MEMORY-AND-PLAN.md`](docs/MEMORY-AND-PLAN.md)**.
