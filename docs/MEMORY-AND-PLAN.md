# DSG — Memory & Plan (Design System → Figma)

> ⚠️ **ARSIP SEJARAH (narasi & learnings).** Untuk **status terkini & rencana next**, baca
> **`docs/08-coverage-map.md`** (tracker hidup). File ini disimpan sebagai catatan perjalanan.

> **Memory & plan proyek — hidup DI DALAM repo.** Kalau sesi/konteks AI ke-reset, mulai dari
> `../README.md` (pintu utama) → **`08-coverage-map.md`** (tracker hidup) + file ini. **Repo `dsg/` ini sendiri =
> satu-satunya sumber kebenaran. Tidak ada zip, tidak ada Notion.**

## 🎯 Mission
Figma plugin: **design system = satu dokumen JSON** → render ke Figma dalam 3 pass: **tokens →
variables/styles**, **components** (tiap fill/stroke/size/text **bound** ke variable), **pages**
(disusun dari instance komponen). **Universal** — JSON apa pun jalan. Endgame: **Auditor (DSA)** +
**chaos generator**.

**Prinsip inti:** Design system = pure data. Plugin = interpreter tipis, deterministik, declarative.
**TIDAK ADA design system spesifik di dalam kode.**

**Produk nyata:** **`design/`** — sistem desain E-Systems ditulis **modular TS** (data murni), disatukan
`design/index.ts` jadi satu schema `{ meta, tokens, components, pages }` (10 komponen, 2 page). Grounded
ke `reference/e-systems-tokens.json` (ekspor token mentah, provenance). `examples/toy.json` = sistem
desain kedua dalam **JSON murni** (Button Filled/Outlined/Tonal + StatusChip) — smoke universalitas.
Panduan nambah komponen/page: **`design/README.md`**.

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
├─ design/                   ← SISTEM DESAIN (DATA modular TS) — produk nyata. Panduan: design/README.md
│  ├─ index.ts (master compose) · meta.ts
│  ├─ foundations/ (primitives · semantic · dimensions · typography · effects · index)
│  ├─ components/ (1 file/komponen + index = registry)
│  └─ pages/ (1 file/page + index)
├─ src/                      ← MESIN (interpreter universal)
│  ├─ main.ts · pipeline.ts · schema.ts · registry.ts · figma-stub.ts · globals.d.ts
│  ├─ render/ (color.ts · layout.ts · specnode.ts)
│  └─ passes/ (tokens.ts · components.ts · pages.ts)
├─ test/ (harness.ts · assert-*.ts)
├─ examples/ (toy.json — JSON murni, smoke universalitas)
├─ docs/ (00-overview … 06-roadmap)
└─ reference/ (e-systems-tokens.json — ekspor token mentah, provenance, read-only)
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
| P6 | Real data E-Systems + 10 komponen real (+ sweep P6.1: style folders + text-wrap) — kini di `design/` | ✅ Done (manual lolos 28 Jun) |
| **Full-sys** | Implementasi SELURUH Elabram DS (74 komp) — lihat `docs/07-full-system-map.md`. Step 0 (peta) ✅ · **Fase F** (foundations: 93 warna / 56 semantic / 10 dim / 12 text / 7 effect) ✅ · **Fase C1-a** (Button 14v, IconButton 10v, CustomButton, SplitButton+Breadcrumb **komposit nested-instance**; assertion `assert-composites`) ✅ harness hijau | 🟡 F+C1-a hijau — ⏳ eyeball; **next C1-b** |
| REORG | Modularisasi sistem desain → `design/` (per-komponen/page/foundation, master `index.ts`) + cleanup repo — perilaku identik (deep-equal), `npm run check` hijau | ✅ Done |
| UI | UI 3-tab + ⚡Generate all + ⓘ info-modal; tiap tab: **Run base** + **Advanced accordion** (preset scoped, input, Check, **Run-with-custom**); gating + confirm modal (jelasin scope) + `checkDoc` (English, cek foundation). **2 fix anomali:** (a) custom run **ADITIF** (reuse-by-name, tambah hanya item-nya); (b) **tiap run = 1 layer** (`runComponents`/`runPages` tak rerun `buildTokens` → foundations custom tak ke-reset). Uji `test/staged.ts` (akumulasi + persistence). | ✅ Harness hijau — ⏳ tes manual |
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

- **P6** (saat itu `examples/e-systems.json` + `main.ts`/harness wiring; **kini dimodularisasi ke `design/`** — lihat REORG): design system **nyata** dari
  `reference/e-systems-tokens.json` — 63 colors, 13 numbers, 5 text, 2 effects; **10 komponen**
  (Button, IconButton, Input, Checkbox, Switch, Chip, Avatar, Alert, Card, Toast — 21 varian, **233
  binding**); **2 page** (auto `DSG · Components` + 1 sample `DSG · Sample`, 13 instance). `main.ts` load
  e-systems; `npm run check` verifikasi **e-systems + toy** → universal terbukti. **Milestone "simple
  thing that works" tercapai.**
- **Sweep P6.1** (dari tes manual user): (1) **folder text style konsisten** — nama style jadi
  `group/variant` (satu `/`); `createTextStyle` `loadFontAsync` + map weight benar (700→Bold) → size
  apply (bukan `12/Auto`); guard = naming invariant. (2) **teks tak overflow** — `add()` set
  `textAutoResize=HEIGHT` sebelum FILL (wrap); text panjang/divider pakai `width:"fill"`; guard =
  `assert-text`. Fault-injection lolos (HEIGHT off → 10 error; token tanpa `/` → naming error). code.js
  `F79B413D…`, harness `60ba3c81…`.

**📚 Pembelajaran kunci**
- **Hitungan ≠ kebenaran** — jangan cuma hitung instance "resolved"; walk pohon ter-render & cek varian + override benar.
- **Pass harus EKSPOS output-nya** biar terverifikasi (registry REG/MASTERS/PAGES).
- **Invariant itu global, bukan se-tempat-bug-pertama-muncul** — "no raw paint" wajib mencakup komponen DAN pages.
- **Kadang fix terbaik = 0 baris kode produk** (kalau kode sudah benar, tambah verifikasi, jangan churn).
- **Env Windows:** path `[@FINAL PROJECT]` (kurung siku) bikin PowerShell `Set-Location` gagal → pakai `-LiteralPath`.
- **Idempotency = invariant nyata** (user klik Run berulang) — verifikasi re-run, jangan asumsikan. Pages (tagged reuse) **dan** tokens/styles (reuse by name) sekarang dua-duanya idempotent.
- **`try/catch` bisa nyembunyiin bug Figma asli** — `t.characters=…` di-`try/catch` menelan "font not loaded" → override gagal diam-diam tapi harness hijau. Stub WAJIB menegakkan kontrak Figma (rule #4) biar ketangkap (echo dosa #2: stub tak setia = kode "benar" tapi salah di Figma).

- **Style/variable wajib ber-`/` (group/name)** biar konsisten ke-folder di Figma — nama tanpa `/` nyangkut di root (campur folder + root = berantakan). Di-enforce naming invariant.
- **Text panjang wajib `width:"fill"`** biar wrap; text hug (`WIDTH_AND_HEIGHT`) overflow kontainer fixed-width. `add()` set `HEIGHT` sebelum FILL untuk text.
- **`createTextStyle` wajib `loadFontAsync` + weight→style yang family-nya punya** (Fustat: 700=Bold) — kalau tidak, style diam-diam jadi default `12/Auto`. Sama dgn aturan font text-node.
- **Refactor struktur besar aman = pakai "oracle identitas".** Saat memecah satu JSON monolitik jadi modul TS (`design/`), kebenaran dibuktikan dgn **deep-equal** objek hasil compose `design/` vs JSON lama (script tsx sementara, lalu dihapus). Identik → input ke mesin sama **persis** → harness pasti tetap hijau. Urutan aman: bangun modul → buktikan identik → rewire consumer (`main.ts`/harness) → `npm run check` → baru hapus file lama. Nol perubahan perilaku, nol drama.
- **Staged run = auto-ensure prereq, bukan gating.** `runComponents`/`runPages` diam-diam jalankan `buildTokens` (lalu `buildComponents`) dulu — karena registry REG/MASTERS in-memory di-reset tiap pass, dan tiap pass idempotent (reuse by name). Hasil: klik stage mana pun, urutan bebas, selalu terikat foundations, tak pernah dobel. `runFoundations` sengaja TIDAK build komponen (di-assert `test/staged.ts`).
- **Input box plugin = JSON, bukan TS.** Sandbox runtime Figma (`code.js`) tak bisa `eval`/compile TS dari textarea (CSP). Jadi input = JSON; AI hasilkan JSON saat diminta bikin komponen. Overlay di-`mergeDoc` additif di atas base (`design/`) → komponen/page custom selalu terikat foundations; nama sama = override. `checkDoc` pisahkan error **struktural** (blokir Run) vs **warning** token/instance tak dikenal (Run tetap jalan, degrade). Preset (`examples/presets.ts`) WAJIB lolos `checkDoc` (di-assert) biar sample tak pernah rusak.
- **UI 3-tab + overlay ter-akumulasi (UX decision).** Trigger dipisah per layer (tab Foundations/Components/Pages) biar tak bingung; tiap tab punya input custom sendiri DI BAWAH. Kunci: ketiga textarea di-**assemble jadi SATU overlay** `{tokens,components,pages}` lalu di-merge — supaya page custom bisa rujuk komponen custom **lintas-tab** (kalau overlay dipisah total per layer, referensi lintas-layer putus). Gating (Components perlu Foundations, Pages perlu Components) memastikan custom "masuk dengan benar" + mengajarkan urutan; `⚡ Generate all` = bypass. Confirmation modal cegah salah-klik. Semua ini **UI-only** (`ui.html`) + handler tipis (`main.ts`); **engine tak disentuh** → nol risiko regresi (oracle: `npm run check` tetap hijau).
- **Default simpel, advanced disembunyikan (UX, dari feedback user lihat screenshot).** Preset/input yang menonjol di depan bikin user **mengira wajib** load preset dulu. Fix: tiap tab leads dgn **▸ Run [Layer]** (base, satu klik) saja; preset + input + Check + **Run-with-custom** dipindah ke **accordion "Advanced"** (default tertutup). Bedakan tegas tombol **Run base** vs **Run with custom**. **Preset scoped per layer** (foundations preset hanya di tab Foundations, dst). Pelajaran: tampilkan jalur 80% (klik Run) paling depan; sembunyikan kustomisasi 20% di balik accordion. + tombol **ⓘ** info-modal (author/desc/how-to) — onboarding instan.
- **Validasi per-layer di `checkDoc` (DX).** Foundation: number wajib prefix scope (`stroke/`/`radius/`/`space/`), tiap semantic/dimension wajib punya value tiap mode, nama wajib ber-`/` (else tak ke-folder). Component/page: ref token wajib token yang ADA (else warning "unknown … would fall back to a raw value") + instance wajib komponen yang ada. Semua **warning** (degrade, Run tetap jalan) kecuali struktur (`validate`) = blocking. Pesan English (muncul di UI). Base + semua preset wajib lolos bersih (di-assert `test/staged.ts`).
- **Build itu ADITIF + reuse-by-name, JANGAN clear-rebuild (fix bug user).** Gejala: "Run with custom" malah rebuild base + custom, dan tiap custom run menimpa custom sebelumnya (Badge hilang saat Stat di-run). Akar: `buildComponents` lama `createTaggedPage` (meng-clear page) + `MASTERS.clear()`. Fix: `buildComponents` kini pakai **`getTaggedPage`** (reuse TANPA clear) + reuse-by-name (hapus master sebutan-by-name lalu rebuild, **preserve sisanya**) + re-layout semua master; **tak** `MASTERS.clear()`. Custom run (`runCustomComponents`/`runCustomPages`) build **HANYA item overlay-nya** (bukan base) → "badge aja", akumulasi, idempotent. Pola sama dgn tokens/pages yang memang sudah reuse-by-name. **Prinsip:** plugin = *sync* (tambah/update by name), bukan *wipe+regen* — jangan pernah hancurkan kerja user. Gating Pages butuh **base** Components (MASTERS lengkap); custom run TIDAK unlock layer berikut.
- **Bug kecil tapi nyebelin: mapping field salah.** Preset Foundations tak mengisi textarea karena UI baca `p[tab]` (`p["foundations"]`=undefined) padahal field payload-nya `tokens`. Map tab→field eksplisit (`{foundations:"tokens", components:"components", pages:"pages"}`). Pelajaran: saat nama tab ≠ nama field, JANGAN andalkan kebetulan kesamaan nama.
- **TIAP RUN = PERSIS 1 LAYER. Jangan "auto-ensure" dengan me-rerun pass lain (fix bug user).** Gejala: user set brand→green (Run Foundations custom), lalu Run Components (base) → brand **balik biru**. Akar: base `runComponents`/`runPages` dulu memanggil `buildTokens(base)` lagi (niatnya "ensure prereq") → menimpa variable green → blue. Fix: `runFoundations`=`buildTokens` saja, `runComponents`=`buildComponents` saja, `runPages`=`buildPages` saja — **tak** me-rerun pass lain. Prasyarat dijamin **gating UI + state sesi** (REG/MASTERS persist antar-klik), bukan dgn rebuild. Cuma `runAll` (⚡ Generate all + harness) yang full 3-pass. **Prinsip:** auto-ensure-by-rerun itu jebakan — ia meng-UNDO kerja layer lain. Lebih baik: gating + persistence. Variabel Figma live → ubah foundations otomatis recolor komponen/pages tanpa rebuild.
- **User butuh FEEDBACK eksplisit, bukan cuma jalan diam-diam.** Tiap confirm modal kini nyebut PERSIS apa yang berubah & apa yang AMAN (mis. "Run Components → komponen saja; foundations & pages tak tersentuh; custom-mu aman"); tiap tab punya deskripsi scope. Pelajaran: kalau behavior punya aturan halus (apa yang ke-reset/aman), **katakan ke user di UI** sebelum mereka bingung & komplain.

## 🧭 Cara kerja & batasan (SOP)
1. AI tulis kode + **validasi internal** (harness hijau + fault-injection + deterministik) sampai stabil.
2. AI deliver perubahan **di repo** + instruksi tes manual ringkas.
3. User tes manual di Figma (AI **tak bisa** jalanin runtime plugin Figma). Lolos → fase Done.
4. Tiap akhir fase: update `docs/MEMORY-AND-PLAN.md` (file ini) + `docs/06-roadmap.md`.
- **Minimum effort untuk user, maximum quality untuk hasil.**

## 📌 Next action
**Full-system implementation** (post-P6) — lihat **`docs/07-full-system-map.md`**. Keputusan scope user
(28 Jun): **Foundations + seluruh C1 (16 atomic) dulu** · **+Hover/Disabled** sebagai varian Figma ·
**hand-author SpecNode** (tanpa translator → tak ada renderer kedua).
- **Step 0** (peta full system, `docs/07`): ✅ Done.
- **Fase F** (foundations penuh — primitives **93** warna, semantic **56** role, dimensions **10**,
  typography **12**, effects **7** shadow+ring): ✅ harness hijau + deterministik (`code.js`
  `D1A2212E7FBCA445E06E2BAB11514F57`, harness `AD722DBCF248F63FB897AD6BCB4C0A35`), **aditif** (10 komponen
  lama tetap hijau, nol regresi; 56 alias semantic semua resolve) — ⏳ eyeball opsional (lihat `06-roadmap` §Cara tes manual Fase F).
- **Fase C1-a** (5 komponen tombol/nav): ✅ harness hijau + deterministik (harness `F34F9E09…`, code.js
  `06EBB193…`). Button 14 varian (5 type × 3 state), IconButton 10, CustomButton 2, **SplitButton & Breadcrumb
  = KOMPOSIT** (nested `instance` di dalam body komponen — kapabilitas baru, terbukti + dijaga assertion baru
  `test/assert-composites.ts` #9b, fault-injection lolos). `components=13 | variants=50 | bindings=417`.
- **Next → eyeball F+C1-a di Figma** (`06-roadmap` §Cara tes manual C1-a) → lalu **Fase C1-b**: Chip,
  StatusChip, Toast + **ekstensi gradient** (keputusan: solid representatif ter-bind dulu, gradient asli fase terpisah).
  Rekonsiliasi nanti: Checkbox+Switch→FormControl (C1-c), Avatar→C5, Alert/Card keluar C1. Tiap batch = SOP penuh.

> P3/P4/P5/P6 (+ fix override teks instance + sweep idempotent-token + UI 3-tab) sudah ✅ lolos manual.

## 🎨 Fase GRAD — ✅ inti selesai (29 Jun 2026)
- **Apa:** kapabilitas gradient ditambah sebagai **1 field SpecNode baru** (`gradient: "<NamaPaintStyle>"`) — bukan renderer kedua. Mengikuti satu aturan: kemampuan baru = lebih banyak data + satu kabel tipis.
- **Data:** `design/foundations/paint-styles.ts` = 15 gradient linear utama (model stop murni `{token?,hex?,position}`; `from/to`→2 stop, AI Outlined/Filled→5 stop token, Instagram→5 stop hex hardcoded). Di-export lewat `foundations/index.ts` → `schema.tokens.paintStyles`.
- **Engine:** `color.ts` `linearGradientPaint()`; `layout.ts` `resolveGradientPaint()` (tiap stop: hex dari REG + `boundVariables.color` ke variabel token) + `applyGradientFill()` (sinkron, isi `node.fills`); `specnode.ts` cabang `gradient` di `applyFrame` & `makeBox`; `tokens.ts` bikin paint style Figma `Gradients/<name>` (reuse-by-name → idempotent), simpan `{id,paint}` di `REG.paintStyles`.
- **Bukti:** `test/assert-paints.ts#checkGradients` (jumlah == data, tipe `GRADIENT_LINEAR`, tiap token-stop ter-bind) + no-dup di idempotency sweep `harness.ts`. `figma-stub.ts` dapat `createPaintStyle`/`getLocalPaintStylesAsync`. Halaman demo `design/pages/gradients.ts` (15 swatch). **Harness hijau (`paints=15, pages=2`), deterministik (code.js md5 identik 2x), zip v5; ROOT otoritatif di `STATE.md`.**
- **Ditunda → GRAD-b:** gradient radial (`Soft Linear *`), gradient **stroke** (`Border *`), `Gold`/`Grad Blur`/`Bubble Chat`, `brand-specific` (under-specified). **Redo C1-b:** ganti SOLID stand-in Chip/Toast → gradient asli (langsung, tanpa stand-in lagi).
- **Pelajaran:** anotasi return type eksplisit (`buildTokens`) wajib ikut ditambah saat nambah field report — typecheck nangkep ini lebih dulu. Stop literal (no-token) sengaja TIDAK di-bind (Instagram) → assertion hanya wajib-bind utk stop ber-token.

## Redo C1-b — selesai (29 Jun 2026)
- Fix gradient raw: applyGradientFill() kini async dan me-LINK node ke paint style Gradients/<name> lewat setFillStyleIdAsync (fallback sync fillStyleId, fallback paint inline ber-bind). Stub dapat setFillStyleIdAsync. makeBox jadi async, dispatch await makeBox. Halaman Gradients & Chip/Toast kini tampil sebagai STYLE, bukan raw/detached.
- Chip ditulis ulang = 15 varian (3 style Neutral/Colored/Gradient x 5 type MD-1/MD-2/SM-1/SM-2/CC). Gradient = Grad Amber (paint style asli, teks putih, shadow Base). MD-2 & SM-2 nest Icon instance (glyph check). CC = label + count badge (bg brand/brand).
- Toast ditulis ulang = 10 varian (Filled x {Success,Warning,Error,Info,Brand} + Outlined x {Success,Warning,Error,Info} + Others/Basic). Icon-badge = box 28x28 radius full ber-gradient asli (Filled/Outlined) atau solid brand-soft + border putih (Others). Kolom title+desc (fill) + dismiss icon (x).
- Sample page diupdate ke props baru {style,type}.
- Bukti: npm run check hijau - components=15 | variants=120 | bindings=1071 | pages=2, paints=15. Deterministik (code.js md5 fa81f3cdfb76763fb1fa264b0e724981, identik 2x). ROOT otoritatif di STATE.md. Tinggal eyeball user.

## Fase C1-c (keluarga form-input) — selesai (29 Jun 2026)
- Helper bersama `design/components/_form-input.ts` merealisasikan blueprint FormInputMaster (zona Top=label/Center=shell/Bottom=helper-error) + shell FormInputField. BUKAN komponen ter-register (tanpa entri di components/index.ts); diimpor Input/Textarea/RichTextEditor/FormInputField agar token shell hidup di satu sumber. State shell diringkas ke 4 yang visualnya beda: Inactive/Focus/Error/Disabled (reference "Active" == Inactive). shadow.StateFocus->ring/focus, shadow.StateError->ring/error (effect yang memang ada).
- Input ditulis ulang = 12 varian (props {type,state}): 9 type (Basic/Search/SearchWithIcon/Password/PasswordShow/Number/Special/DatePicker/Dropdown) di Inactive + Basic di Focus/Error/Disabled. Tiap type punya affordance Icon INSTANCE (kiri/kanan) yang di-recolor per state; placeholder width:fill mendorong icon kanan ke ujung.
- Textarea = 4 state; field COL shell (placeholder + spacer 56 utk tinggi multi-line) + helper char-count / error. RichTextEditor = 4 state; toolbar (B/I/U/bullet/number/Link sbg teks ter-bind krn set icon tak punya glyph bold/italic) + area editor (placeholder + spacer 80). FormInputField = 8 varian (Single/Multi × 4 state), node = shell telanjang (pattern).
- index.ts: +FormInputField, Textarea, RichTextEditor (urut setelah Switch; Icon tetap pertama krn di-instance). sample.ts: instance Input lama {type:Default/Error} -> {type:Basic,state:Inactive/Error}.
- GUARD HARNESS BARU (test/assert-composites.ts): instance DI DALAM komponen yang props-nya tak match variant manapun pada master target kini FAIL keras (sebelumnya makeInstance diam-diam fallback ke variant[0] -> render varian salah tanpa error; checkPages hanya menjaga ini utk instance di PAGE). Fault-injection: glyph "searchZZ" -> RED dengan pesan tepat -> restore -> hijau. Ini menemukan + menutup gap pre-existing engine.
- Bukti: npm run check hijau — components=18 | variants=146 | bindings=1513 | pages=2, instances=13. Deterministik (code.js md5 1e8bb11e66ff13200fb5b7a2c69b1428, identik 2x). ROOT otoritatif di STATE.md (di-fingerprint ulang setelah edit docs). Zip v7. Tinggal eyeball user di Figma.
- Ditunda → C1-c lanjutan: FormControlMaster -> FormControl (serap Checkbox+Switch, retire checkbox.ts/switch.ts) + RangeSlider + DropdownMenu + Tabs.

## Fase C1-c lanjutan — FormControl (serap Checkbox+Switch) — selesai (29 Jun 2026)
- Helper `design/components/_form-control.ts` merealisasikan blueprint FormControlMaster (C6-02) sbg builder SpecNode murni (BUKAN komponen ter-register). Ekspor: ControlType (7 tipe seleksi), ControlState (Enabled/Disabled), control(type,state) (dispatch glyph), labelText, row(type,state,text).
- **FormControl** (`form-control.ts`) = 14 varian = 7 tipe × {Enabled,Disabled}: CheckboxUnselected/Selected/Indeterminate + RadioUnselected/Selected + SwitchUnselected/Selected. Glyph: checkbox = frame 18px (fill brand saat on, tick `check`/`minus` raw-icon size 12 putih), radio = lingkaran 18px (inner dot box 8px brand), switch = track pill 36px + knob box 16px putih (align MIN/MAX). Label = text body/md (first text node → bisa di-override instance).
- **Checkbox + Switch lama DISERAP & DIHAPUS** (`checkbox.ts`, `switch.ts` rm). index.ts: -Checkbox -Switch +FormControl (urut setelah Input) → 17 komponen. sample.ts: instance Checkbox{type:On}/Switch{type:On} → FormControl{type:CheckboxSelected/SwitchSelected,state:Enabled}.
- Tipe ke-8 blueprint **GeneralPurpose** (slot menu/tab) sengaja TIDAK jadi varian FormControl — akan dikonsumsi ContextMenuItemMaster (Tabs/DropdownMenu) nanti.
- **Temuan guard (bg≠fg):** track Switch-off awalnya pakai `system/text-mute` (sesuai reference) sbg FILL → harness FAIL "frame background uses foreground token". Reference token itu foreground; engine melarang token fg jadi background. Diganti `system/surface-strong` (sama spt Switch lama). Stroke checkbox/radio yg pakai text-mute tetap valid (itu border, bukan fill). Ini bukti guard lama bekerja.
- Bukti: npm run check hijau — components=17 | variants=156 | bindings=1639 | pages=2, instances=13. Deterministik (code.js md5 5d39dbb5836f4f9f5e86621921909955, identik 2x). Fault-injection glyph `checkZZ` → RED via assert-icons → restore → green. Zip v8. ROOT otoritatif di STATE.md. Tinggal eyeball user.
- Sisa C1-c: RangeSlider (leaf) → ContextMenuItemMaster (blueprint) → DropdownMenu + Tabs.

## KOREKSI C1-c FormControl (29 Jun 2026) — verifikasi vs folder screenshot
Setelah membandingkan `screenshot/Form Control (Master).png` & `Form Control (Used).png`, struktur FormControl batch sebelumnya KELIRU (mengkonflasikan Master & Used). Diperbaiki:
- **FormControlMaster** (BARU, ter-register) = kontrol atomik **16 varian** = 8 tipe × {Enabled,Disabled}. Tipe: Radio{Unselected,Selected}, Checkbox{Unselected,Selected,Indeterminate}, Switch{Unselected,Selected}, **GeneralPurpose** (`＋ Option`, slot add menu/tab). Node = row(control+label "Option"). Di-register (bukan helper) krn sheet "Used" menandai **"1 Nested Instance"** → FormControl nge-nest Master sbg instance. Build order: tepat setelah Input.
- **FormControl** (DIREBUILD) = grup ber-Label **5 varian** sesuai sheet "Used": RadioVertical, CheckboxVertical, RadioHorizontal, CheckboxHorizontal, SwitchDefault. Tiap varian = header (text "Label" width:fill + asterisk merah `*` semantic/error + Icon instance `info-circle` terdorong kanan) di atas kontainer opsi (col utk Vertical / row utk Horizontal). Tiap opsi = `instance` FormControlMaster {type:*Unselected, state:Enabled}. Width: vertical/switch 240, horizontal 420. "Label" = first text node → override-able.
- Helper `_form-control.ts` ditambah tipe `GeneralPurpose` + builder `general()` (raw icon `plus` size 18, ink text-mute/neutral-muted disabled). `control()` dispatch handle GeneralPurpose.
- sample.ts: kontrol TUNGGAL (checkbox/switch di layar Settings) kini = instance **FormControlMaster** (bukan FormControl grup) — lebih tepat utk single toggle.
- **PELAJARAN POLA (Master vs Used):** di DS ini tiap keluarga punya sheet "(Master)" = blueprint atomik & "(Used)" = komponen produk. Cek "N Nested Instances" pada sheet Used: >0 → Master HARUS jadi komponen ter-register yg di-nest; 0 → Master boleh jadi helper (mis. FormInputMaster → helper, Form Input Used General = 0 nested). Selalu lihat screenshot SEBELUM bikin.
- Bukti: npm run check hijau — components=18 | variants=163 | bindings=1687 | pages=2, instances=13. Deterministik code.js md5 53623919153ba7790ecf59675b64416d (2x identik). Fault-injection nested-props `RadioBogus` → RED via guard instance-props "match no variant" → restore → green. Zip v9.
