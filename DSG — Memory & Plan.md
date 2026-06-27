# DSG — Memory & Plan (Design System → Figma)

> **Memory & plan proyek — hidup DI DALAM repo.** Kalau sesi/konteks AI ke-reset, mulai dari sini +
> `README.md` (peta repo) + `docs/06-roadmap.md` (tracker). **Repo `dsg/` ini sendiri = satu-satunya
> sumber kebenaran. Tidak ada zip, tidak ada Notion.**

## 🎯 Mission
Figma plugin: **design system = satu dokumen JSON** → render ke Figma dalam 3 pass: **tokens →
variables/styles**, **components** (tiap fill/stroke/size/text **bound** ke variable), **pages**
(disusun dari instance komponen). **Universal** — JSON apa pun jalan. Endgame: **Auditor (DSA)** +
**chaos generator**.

**Prinsip inti:** Design system = pure data. Plugin = interpreter tipis, deterministik, declarative.
**TIDAK ADA design system spesifik di dalam kode.**

**Acuan design system:** `reference/design-data/e-systems-tokens.json` (sumber token & komponen
E-Systems). **`examples/e-systems.json`** (produk nyata P6: 5 komponen) + `examples/toy.json` di-ground ke sana (nama & nilai token asli: Fustat/DM Mono, palet
blue/gray/green/red/violet, `space/*`, `stroke/*`, `radius/*`, semantic `color/*` Light↔Dark) +
komponen asli **Button** (Filled/Outlined/Tonal) & **StatusChip** (Default/Success/Error).

## ☠️ Post-mortem DSG lama (jangan diulang)
1. Baked-in "universal default" + overlay → default ikut ter-generate.
2. **Tidak ada headless verification** → perubahan dikirim buta. **Biang kerok terbesar.**
3. Dua renderer → dobel bug. Rebuild: satu renderer.
4. Build over-engineered (reassembly + golden hash). Rebuild: esbuild satu command.
5. Source format ≠ render format → komponen ditulis langsung sebagai SpecNode.

## 🏗️ Arsitektur (ringkas — detail di `docs/`)
Pipeline idempotent (`src/pipeline.ts`): `buildTokens()` → `buildComponents()` (butuh tokens) →
`buildPages()`. Tiap pass di page Figma bertag sendiri (reuse by name, tak numpuk). Registry in-memory
(`src/registry.ts`): `REG` (token→variable), `CFG/TYPO` (font), `MASTERS` (komponen), `PAGES` (root
page). `figma` = global runtime — asli di Figma, fake `src/figma-stub.ts` saat harness. Semua mutasi
node lewat helper aman di `src/render/layout.ts` (5 Golden Rules auto-layout otomatis dipatuhi).

```
dsg/
├─ README.md · CLAUDE.md · manifest.json · ui.html · package.json · tsconfig.json
├─ code.js                   · hasil build esbuild (yang di-load Figma)
├─ src/
│  ├─ main.ts · pipeline.ts · schema.ts · registry.ts · figma-stub.ts · globals.d.ts
│  ├─ render/ (color.ts · layout.ts · specnode.ts)
│  └─ passes/ (tokens.ts · components.ts · pages.ts)
├─ test/ (harness.ts · assert-*.ts)
├─ examples/ (e-systems.json · toy.json)
├─ docs/ (00-overview … 06-roadmap)
└─ reference/  ← DSG lama + design-data/e-systems-tokens.json (BACA, jangan di-extend)
```

### SpecNode grammar (DSL komponen — detail `docs/03-specnode.md`)
```
node =
  | { kind:"frame", dir:"row"|"col", width?, align?, pad?, gap?, radius?, fill?, stroke?, effect?, grow?, children:[node] }
  | { kind:"text", value, style, color } | { kind:"icon", size, color } | { kind:"box", w, h, radius?, fill?, stroke? }
  | { kind:"divider" } | { kind:"spacer" } | { kind:"instance", component, props?, overrides? }
```
Konvensi nilai (semua bawa fallback literal): `fill:[token,hex]` · `stroke:[colorTok,weightTok,hex,wt]`
· `pad:[vTok,hTok]` · `gap:[tok,px]` · `radius:[tok,px]`. Schema penuh: `docs/02-schema.md`.

## ✅ Verifikasi (SOP inti)
Harness headless (`test/harness.ts` + `src/figma-stub.ts`): run 3 pass tanpa Figma lalu assert.
Aturan baku: fase **"Done" hanya jika (a) harness hijau DAN (b) user lolos tes manual di Figma.**
Tiap invariant baru dibuktikan **fault-injection** (rusak kode → harness merah dgn pesan tepat →
restore → hijau) + **deterministik** (md5 `code.js` & output harness identik antar run). Assertions:
token `assert-tokens` · binding `assert-bindings` · variant-set `assert-variant-layout` · layout
`assert-component-layout` · paint `assert-paints` · pages `assert-pages`.

## 🧊 Compact mode + variable scope (keputusan)
Source `e-systems-tokens.json` menyiapkan Compact sebagai **slot** tapi **tak memberi nilai beda** dari
Standard — ini ditentukan sendiri secara cerdas: Compact lebih kecil pakai step skala spacing asli
(`space/xxs` 4→2, `space/sm` 8→6, `space/lg` 12→8). Invariant `assert-tokens`: **minimal 1 dimension
wajib beda antar density** (else "Compact is pointless"). Variable **scope** sudah diatur per-prefix
(`numberScopes()`): `stroke/*`→STROKE_FLOAT · `radius/*`→CORNER_RADIUS · `space/*`→GAP+WIDTH_HEIGHT.

## 🪜 Tracker fase
| Fase | Deliverable | Status |
| --- | --- | --- |
| P0 | esbuild skeleton + headless harness | ✅ Done (manual lolos 27 Jun) |
| P1 | buildTokens: 3 koleksi + styles (Light/Dark + Standard/Compact, semantic=alias) | ✅ Done (manual lolos 27 Jun) |
| P2 | Button variant set, semua fill/stroke/size/text bound | ✅ Done (manual lolos 27 Jun) |
| P3 | buildComponents generalize ke SEMUA komponen (+ sweep P3.1–P3.3) | ✅ Done (manual lolos 27 Jun) |
| P4 | pages dari node `instance` (penempatan + override) — terverifikasi (`assert-pages`) | ✅ Done (manual lolos 27 Jun) |
| P5 | buildPages multi-page + idempotent + fix override teks instance | ✅ Done (manual lolos 28 Jun) |
| P6 | Real data E-Systems + 5 komponen real (Button/Input/Chip/Card/Toast) — `examples/e-systems.json` | ✅ Implement & harness hijau — ⏳ tes manual |
| P7 | Chaos generator + manifest | ⬜ Todo |
| P8 | Auditor (DSA): audit selection vs JSON, lalu fix | ⬜ Todo |

### Riwayat implementasi (ringkas — sudah ada di repo)
- **P3** (`src/passes/components.ts`): loop **semua** komponen — multi-variant→COMPONENT_SET,
  single→COMPONENT; `layoutMastersOnPage()` cegah master numpuk di (0,0). Sweep: **P3.1** spacing
  variant-set bound + bg page pakai surface token + clear default fill (anti raw `#FFFFFF`); **P3.2**
  `strokeWeight` bound (`["colorTok","weightTok",hex,wt]`) + toy di-ground ke e-systems; **P3.3** border
  variant-set bound (`color/component-set-border` + `stroke/regular`) + Compact nyata + scope per-prefix.
- **P4** (`src/registry.ts` `PAGES` + `src/passes/pages.ts` + `test/assert-pages.ts`): `buildPages`
  simpan root page → harness walk pohon **nyata**. `assert-pages` buktikan tiap `instance`→INSTANCE,
  resolve **varian benar** (`mainComponent` == varian prop-match; prop tak-match di-flag), **override
  teks diterapkan**. `checkRawPaints` diperluas mencakup **pages**. Renderer **tak diubah** (sudah
  benar). Fault-injection: abaikan prop + skip override → 7 error; raw fill di page root → 1 error;
  restore → hijau. Deterministik.

- **P5** (`examples/toy.json` +page Showcase; `test/harness.ts` cek #12/#13): toy jadi **2 page**
  (Sample + Showcase nested) → multi-page terbukti (`pages=2, instances=8`). #12: tiap page → page Figma
  bertag sendiri (1 Components + N); #13: re-run `buildPages` **reuse** page (tak dobel). Fault-injection:
  break loop page → 3 error; matikan reuse → re-run 4→6. Deterministik (`code.js 0B93ACBA…`, harness
  `016222fd…`). **Idempotent (sweep DONE):** token/styles kini reuse by name → re-run tak dobel (lihat bullet Sweep di bawah).

- **Fix — instance text override (font load), ketemu di tes manual P5:** instance Button/StatusChip
  masih nampilin teks default ("Button"/"Status"); override ("Save", dst) **diam-diam gagal** di Figma
  asli. Akar: Golden Rule #4 — `makeInstance` set `characters` **tanpa** `loadFontAsync` dulu (master via
  `makeStyledText` sudah benar). Harness lama lolos krn stub tak menegakkan rule #4. **Two-sided fix:**
  (1) `src/figma-stub.ts` kini menegakkan "font wajib loaded sebelum tulis `characters`; text hasil clone
  (instance) wajib reload font setelah instansiasi" → harness **mereproduksi** bug (8 error "override not
  applied", Sample **dan** Showcase); (2) `makeInstance` kini `await figma.loadFontAsync(t.fontName)`
  sebelum set `characters` → hijau. Bug ini sebenarnya **sejak P4** (semua override), baru ketahuan P5.
  `code.js A71087D0…`, harness `016222fd…`.

- **Sweep — idempotent tokens (sebelum P6):** `buildTokens` dulu bikin koleksi/variable/style baru tiap
  Run → re-run di file yang sama menduplikasi (`1. Primitives (2)` dst). Fix: **reuse by name** — cari
  local via `getLocal*Async` dulu (collections/variables/text/effect), create cuma kalau belum ada; modes
  direkonsiliasi by name (rename default + add yg kurang). Two-sided: stub diberi `getLocal*Async` +
  `variableCollectionId` → harness cek **#14** reproduksi bug (collections 3→6, variables 50→100, styles
  1→2) → hijau setelah fix. Deterministik (code.js `496BC25A…`).

- **P6** (`examples/e-systems.json` + `main.ts`/harness wiring): design system **nyata** dari
  `reference/design-data/e-systems-tokens.json` — 62 colors, 11 numbers, 5 text, 2 effects; **5 komponen**
  Button/Input/Chip/Card/Toast (12 varian, **141 binding**); 2 page Form+Feed (10 instance). `main.ts` load
  e-systems; `npm run check` verifikasi **e-systems + toy** → universal terbukti (2 DS beda, dua-duanya
  hijau). P6 = "lebih banyak data", tak ada invariant baru. Deterministik (code.js `C8F428BF…`, harness
  `06b59fa0…`). **Milestone "simple thing that works" tercapai.**

**📚 Pembelajaran kunci**
- **Hitungan ≠ kebenaran** — jangan cuma hitung instance "resolved"; walk pohon ter-render & cek varian + override benar.
- **Pass harus EKSPOS output-nya** biar terverifikasi (registry REG/MASTERS/PAGES).
- **Invariant itu global, bukan se-tempat-bug-pertama-muncul** — "no raw paint" wajib mencakup komponen DAN pages.
- **Kadang fix terbaik = 0 baris kode produk** (kalau kode sudah benar, tambah verifikasi, jangan churn).
- **Env Windows:** path `[@FINAL PROJECT]` (kurung siku) bikin PowerShell `Set-Location` gagal → pakai `-LiteralPath`.
- **Idempotency = invariant nyata** (user klik Run berulang) — verifikasi re-run, jangan asumsikan. Pages (tagged reuse) **dan** tokens/styles (reuse by name) sekarang dua-duanya idempotent.
- **`try/catch` bisa nyembunyiin bug Figma asli** — `t.characters=…` di-`try/catch` menelan "font not loaded" → override gagal diam-diam tapi harness hijau. Stub WAJIB menegakkan kontrak Figma (rule #4) biar ketangkap (echo dosa #2: stub tak setia = kode "benar" tapi salah di Figma).

## 🧭 Cara kerja & batasan (SOP)
1. AI tulis kode + **validasi internal** (harness hijau + fault-injection + deterministik) sampai stabil.
2. AI deliver perubahan **di repo** + instruksi tes manual ringkas.
3. User tes manual di Figma (AI **tak bisa** jalanin runtime plugin Figma). Lolos → fase Done.
4. Tiap akhir fase: update `DSG — Memory & Plan.md` + `docs/06-roadmap.md`.
- **Minimum effort untuk user, maximum quality untuk hasil.**

## 📌 Next action
**Tes manual P6 di Figma** (detail: `docs/06-roadmap.md` §Cara tes manual P6). Build: `npm install` lalu
`npm run build` → import `dsg/manifest.json` → **Run generator**.
- **DSG · Components:** 5 master berjajar — Button, Input, Chip (pill), Card (shadow), Toast (icon+shadow); tiap set border ungu putus-putus terikat variable.
- **DSG · Form:** "Create account" + 2 Input (label "Full name"/"Email" + field) + Button "Sign up" (Filled) + "Cancel" (Outlined) — semua INSTANCE, teks = override.
- **DSG · Feed:** "Activity" + Card "Weekly report" + baris 3 Chip ("New"/"Done"/"Pending") + Toast "Saved successfully" (Success) + "Upload failed" (Error).
- **Binding hidup:** Light↔Dark + Standard↔Compact → warna & jarak berubah. **Idempotent:** Run lagi → page & koleksi tak dobel.
- Lolos → milestone **"simple thing that works"** ✅ → lanjut **P7** (chaos generator).

> P3/P4/P5 (+ fix override teks instance + sweep idempotent-token) sudah ✅ lolos manual.
