# DSG — Design System → Figma

> **Figma plugin** yang memperlakukan **sistem desain sebagai satu dokumen data** dan merendernya ke
> Figma. Universal, deterministik, idempotent. Oleh **[Raihan Allaam (@alamehan)](https://alamehan.github.io/)**.

Merender **satu sistem desain** menjadi Figma dalam tiga pass berurutan:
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
├─ manifest.json · ui.html   · manifest plugin Figma + UI plugin (ui.html: blok antar-marker
│                              DSG:PREVIEW-BUNDLE di-generate `npm run build` — jangan edit manual)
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
├─ examples/                 · toy.json (sistem desain kedua, JSON murni — smoke universalitas) · presets.ts (sample "+ Add")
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
├─ main.ts            · entry plugin: showUI + handle init(+session restore)/saveDraft/resize/Run-stage
├─ pipeline.ts        · orkestrator: runAll + staged runFoundations/runComponents/runPages + runCustom*
├─ rehydrate.ts       · SESSION RESTORE: baca variables/styles live → REG/TYPO; card ber-tag → MASTERS
├─ schema.ts          · tipe + validator + collectTokenRefs + mergeDoc/mergeOverlays + checkDoc
├─ registry.ts        · REG (token→variable) · CFG/TYPO (font) · MASTERS (komponen) · PAGES · SHOWCASES (card)
├─ icons.generated.ts · SVG Tabler asli yang di-embed (dari scripts/gen-icons.mjs)
├─ figma-stub.ts      · fake Figma API in-memory (harness + preview UI; TIDAK PERNAH masuk code.js)
├─ globals.d.ts       · ambient: figma, __html__
├─ ui-preview.ts      · entry bundle preview tab Advanced (global DSGPreview, di-inject ke ui.html)
├─ preview/
│  ├─ stub-extras.ts  · augmentasi stub KHUSUS preview (createNodeFromSvg + rescale)
│  ├─ view.ts         · serializer node stub → ViewNode (auto-layout→flexbox; pure data, testable)
│  └─ model.ts        · dry-run: stub segar + pipeline asli atas base⊕overlay → model preview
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
| `npm run check` | **Gerbang.** typecheck + harness `design/` + `test:staged` + `test:preview` + harness `toy` + build. Jalankan sebelum bilang "selesai". |
| `npm test` | headless harness vs **`design/`** (produk nyata, tanpa Figma) |
| `npm run test:staged` | uji merge overlay (`mergeDoc`/`mergeOverlays`) + check + staged run + validitas tiap preset |
| `npm run test:preview` | uji model preview tab Advanced (flex mapping, paint ter-resolve engine, override/icon/hide/rescale, scope, determinisme) |
| `npm run test:toy` | harness vs `examples/toy.json` (smoke universalitas) |
| `npm test -- path/ke/lain.json` | jalankan harness atas file JSON lain (cara "run one case") |
| `npm run build` | `build:main` (`src/main.ts` → `code.js`) + `build:ui` (bundle preview di-inject ke `ui.html`) |
| `npm run typecheck` | `tsc --noEmit` sebagai lint gate |

> **Windows:** path repo mengandung kurung siku (`[@FINAL PROJECT]`) yang bikin `Set-Location`
> PowerShell gagal — prefix perintah shell dengan `Set-Location -LiteralPath '<abs path>';`.

### Import ke Figma
Figma desktop → **Plugins → Development → Import plugin from manifest…** → pilih `dsg/manifest.json`.
`code.js` sudah ada di repo (langsung bisa di-import); jalankan `npm run build` untuk regen setelah
mengubah `src/` atau `design/`.

### 🖱️ Cara pakai plugin (UI)
Panel plugin = **2 tab** (**Core** · **Advanced**) + tombol **ⓘ** (info). Teks UI **full English**.
- **Tab Core** — sistem base, 4 kartu berurutan yang self-explanatory: **1 Foundations → 2 Components →
  3 Pages** (masing-masing deskripsi singkat + **▸ Run** + badge "✓ generated") dan **⚡ Generate all**
  di kartu paling bawah. **Gating**: Components/Pages ke-lock sampai prasyaratnya di-Run. **Confirmation
  modal** tiap Run menjelaskan **persis** apa yang berubah.
- **Tiap Run = HANYA layer-nya.** Run Components tak mengubah foundations/pages; Run Pages tak mengubah
  foundations/components; Run Foundations tak rebuild komponen (komponen recolor live via variable). Jadi
  ganti brand→green lalu Run Components → **tetap green** (tak balik blue). Cuma **⚡ Generate all** yang
  regen semuanya dari base (reset tweak token ke base; komponen/page custom tetap).
- **Tutup-buka plugin aman (session restore).** Saat plugin dibuka, registry di-rehydrate dari canvas:
  variables/styles live dibaca balik (tweak custom spt brand→green **tetap green** setelah restart, tidak
  di-reset ke base), master komponen ditemukan lagi dari page "DSG · Components" (custom component ikut),
  dan badge ✓ + gating langsung mencerminkan kondisi file. Ada notice "session restored" di tab Core.
- **Tab Advanced — Progressive Disclosure.** Tampilan default SENGAJA minim: satu toolbar (**+ Add ▾** ·
  scope **My changes/Everything** · zoom · **{} JSON** · **📖 Guide** · **⚡ Generate**) + status bar +
  **preview full-width**. Kompleksitas disembunyikan tapi selalu satu klik: editor JSON di balik toggle
  **{} JSON** (state diingat; insert block otomatis membukanya), builder lama dilebur ke dropdown
  **+ Add**, referensi penuh di **📖 Guide**. Pertama kali dibuka, dokumen sudah berisi **contoh kecil
  yang jalan** (HelloBadge + page) — preview langsung tampil.
  - **Editor** (di balik {} JSON) — SATU dokumen JSON gabungan `{ "tokens": {…}, "components": […],
    "pages": […] }`: syntax highlight, nomor baris, no-wrap, auto-indent, auto-close kurung/kutip,
    Tab/Shift-Tab, **Format**, isi tersimpan otomatis (localStorage + clientStorage — bertahan
    tutup-buka plugin). Validasi live: JSON rusak → **baris:kolom** (klik = lompat); valid → count
    tokens/components/pages + hasil Check penuh (error blocking vs warning).
  - **📖 Guide** (di samping judul editor) — modal tutorial lengkap cara menyusun JSON: skema dokumen,
    grammar SpecNode, override instance, golden rules, contoh utuh, plus **inventaris live** base library
    (komponen + props, semantic/primitive colors, text styles, dll). Tombol **⧉ Copy for AI** menyalin
    SELURUH panduan + inventaris lengkap (tiap nilai prop, tiap token, tiap glyph Icon) sebagai teks —
    tempel ke AI mana pun dan AI itu langsung bisa menghasilkan dokumen tokens/components/pages yang valid.
  - **+ Add ▾** (dropdown) — grup: Start here (contoh kecil) · **Presets** (5 kurasi: Theme brand→green ·
    Component Badge · Component Stat card · Page mini dashboard · **Page Full app screen** — layar utuh
    realistis yang disusun murni dari komponen base: breadcrumbs, header + tombol, tabs, search toolbar,
    daftar member ber-StatusChip, toast) · Add tokens · Add a component · Add a page — semua di-MERGE
    aman via engine (selalu JSON valid, masuk section benar apa pun posisi kursor) · Blocks (insert di
    kursor; otomatis membuka editor).
  - **Preview** (kolom kanan) — **default scope `My changes`: cermin dokumenmu**. + Add / ketik →
    langsung terlihat (auto-refresh, atau **↻ Refresh** / Ctrl+Enter). Scope **Everything** = seluruh
    sistem untuk browsing. **Preview mengikuti FILE, bukan cuma base**: warna variable live canvas ikut
    di-merge (habis generate brand→green, preview ikut green — otomatis refresh setelah tiap run).
    **Status bar** di atas kanvas selalu menjelaskan apa yang tampil atau kenapa tidak: dokumen kosong →
    panel empty-state besar dengan tombol (+ Load example / Browse everything / 📖 Guide); JSON rusak →
    "paused di baris:kolom" (render terakhir yang valid tetap ditahan). Pipeline ASLI jalan in-memory;
    canvas TIDAK disentuh. Zoom −/+. Catatan: font pakai fallback browser, geometri & warna = output engine.
  - **⚡ Generate to Figma** — commit ke canvas dengan pipeline & merge yang sama. Scope `My changes` =
    commit persis isi dokumen (token-nya → foundations, komponen-nya, page-nya — urut, semua ADITIF;
    dokumen efektif-kosong ditolak dengan pesan jelas). Scope `Everything` = regenerate penuh base⊕dokumen.
    Gating presisi mengikuti KEBUTUHAN dokumen: komponen/page butuh foundations KECUALI dokumenmu bawa
    tokens sendiri (document-run membangun foundations dulu); base component library hanya diminta bila
    ada `instance` yang merujuk komponen di LUAR dokumen (referensi ke komponen dokumen sendiri selalu
    resolve — komponen dibangun sebelum page).
- **Generate dari Advanced itu ADITIF** — hanya menambah/meng-update item yang kamu tulis, **tanpa
  menimpa** base atau custom lain (tambah Badge, lalu Stat → dua-duanya tetap ada). Re-run = update in
  place (tak dobel). Custom page boleh pakai komponen base **dan** komponen custom di dokumen yang sama.
  Semua tetap terikat foundations.
- **Check** — **error struktural** memblokir Generate; **warning** tidak (jalan terus, degrade):
  token tak dikenal, foundation tanpa scope-prefix / mode tak lengkap / nama tanpa `/`, instance ke
  komponen tak dikenal, **frame kosong `width:"fill"`** (grow-spacer hack — pakai `SPACE_BETWEEN`).

> **Alur bikin komponen custom (dibantu AI):** buka **Advanced → 📖 Guide → ⧉ Copy for AI**, tempel ke
> AI mana pun + sebutkan mau bikin apa → AI hasilkan **JSON** → tempel ke editor (atau mulai dari snippet
> Builder) → **preview langsung kelihatan** → **⚡ Generate to Figma**. Input menerima **JSON** (runtime
> sandbox Figma tak bisa meng-`eval` TS).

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

## 🪜 Status — STABIL, siap rilis

`npm run check` **hijau + deterministik** (`design/` & `toy.json`). Ringkasan harness:
`components=33 · variants=291 · bindings=4485 · paints=15 · pages=1`.

- **Foundations = full mirror `reference`** (355 warna primitif + 144 semantic grouped Light/Dark via
  `scripts/gen-foundations.mjs`); 12 text style; effects + ring; 15 gradient paint-style (`Gradients/*`).
- **Icon ASLI** — glyph Tabler (49) via `figma.createNodeFromSvg`; master **`Icon`** swappable
  per-instance (`iconGlyph` → `swapComponent`), rescale (`iconSize`), recolor per-konteks (`iconColor`).
- **33 komponen**: tier atomic (Icon · Button · IconButton · CustomButton · SplitButton · Breadcrumbs ·
  Chip · StatusChip · Toast · FormInput chain · TextArea · RichTextEditor · FormControl chain · RangeSlider ·
  ContextMenu chain · Tabs) + **tier layout** (Avatar · InfoBlock · Pagination · TableColumn · TableRow ·
  PanelSection · Panel · Modal · AppBar · Sidebar · Stepper · FilterField · CandidateCard) — di-ground ke
  paket referensi E-Systems (spec JSON + 12 screenshot benchmark; sudah di-arsip di luar repo). Showcase
  per komponen **notion-like**.
- **Full page sample #1: "Candidate Pipeline"** (`design/pages/candidate-pipeline.ts`) — faithful ke
  benchmark _Sample Pages Index-1_; **kontrak kanvas 1366px × ≥768px** (ditegakkan test); **100% komposisi
  master** (74 instance, nol frame look-alike).
- **UI 2 tab** — **Core** (Foundations→Components→Pages + Generate all, session-restore) & **Advanced**
  (editor JSON + live preview + `+ Add` + **📖 Guide 2-tab**: Authoring + Page formulas + ⧉ Copy for AI).

> **Tracker status HIDUP → [`docs/08-coverage-map.md`](docs/08-coverage-map.md)** — "udah sampai mana,
> next apa, kenapa begini". **Lanjutkan project dari sana.**

### 🔜 Melanjutkan project ini (untuk dev/AI berikutnya)
1. Baca **[`docs/08-coverage-map.md`](docs/08-coverage-map.md)** (status + keputusan + putaran terakhir) lalu **`CLAUDE.md`** (kontrak "cara membangun").
2. Verifikasi state: `npm run check` harus hijau; cocokkan `STATE.md` ROOT.
3. **Next work** = sisa sample full pages benchmark (Index 2–4, Form Wizard, 2 Full-Screen Modal, Side-Panel Detail) — pola di **📖 Guide → Page formulas**. Nambah komponen/page → **[`design/templates/`](design/templates/README.md)**.
4. Deferred yang tercatat (docs/08): DataTable master terkomposisi, ScrollBar, HeaderDocViewer/VideoPlayer/TextEditor zones, InteractiveFlow, NotificationCard.

> 💡 **Contoh full page yang sudah jadi bisa dipelajari langsung di plugin:** Advanced → **+ Add → Page ·
> Candidate Pipeline (full benchmark)**, atau baca sumbernya di `design/pages/candidate-pipeline.ts`. Pola
> meracik page lain ada di **📖 Guide → 🧩 Page formulas** (+ **⧉ Copy for AI** untuk dipelajari AI lain).

---

<div align="center">

**DSG — Design System → Figma**
Dibuat oleh **Raihan Allaam** · [@alamehan](https://alamehan.github.io/) · <https://alamehan.github.io/>

</div>
