# DSG — Memory & Plan (Design System → Figma)

<aside>
📌

**Memory page persisten.** Kalau sandbox AI ke-reset / ganti sesi, mulai dari sini. Berisi seluruh konteks proyek + tracker + lampiran **ZIP repo bersih** (`dsg-repo.zip`). Cukup mention page ini untuk lanjut tanpa kehilangan konteks. Struktur & isi mengikuti repo `dsg/` (README jadi peta).

</aside>

[[dsg-repo.zip](http://dsg-repo.zip) — repo bersih + kode P0–P3 + sweep P3.1/P3.2 + **P3.3** (border variant set dikembalikan tapi color+weight terikat variable `color/component-set-border`+`stroke/regular`, Compact kini nyata berefek, scope variable diperketat) + harness (src/, test/, code.js siap-import; **struktur ZIP ber-folder `dsg/`**)](dsg-repo.zip)

[dsg-repo.zip](http://dsg-repo.zip) — repo bersih + kode P0–P3 + sweep P3.1/P3.2 + **P3.3** (border variant set dikembalikan tapi color+weight terikat variable `color/component-set-border`+`stroke/regular`, Compact kini nyata berefek, scope variable diperketat) + harness (src/, test/, code.js siap-import; **struktur ZIP ber-folder `dsg/`**)

## 🗺️ Struktur repo (rapi, well-organized)

```
dsg/
├─ README.md                 ← peta repo (mulai dari sini)
├─ docs/
│  ├─ 00-overview.md         · mission, prinsip inti, post-mortem DSG lama
│  ├─ 01-architecture.md     · pipeline 3-pass, layout repo target, lift-vs-rewrite
│  ├─ 02-schema.md           · spesifikasi JSON design system
│  ├─ 03-specnode.md         · grammar SpecNode (DSL komponen)
│  ├─ 04-figma-api.md        · gotcha Figma API (carry verbatim)
│  ├─ 05-verification.md     · strategi headless harness
│  └─ 06-roadmap.md          · rencana berfase P0–P8 + tracker
├─ examples/toy.json         · input minimal untuk P0
└─ reference/                ← DSG lama (BACA, jangan di-extend): handoff, core/, design-data/
```

> P0–P2 sudah menambah: `manifest.json`, `ui.html`, `package.json`, `tsconfig.json`, `src/` (renderer + 3 pass + figma-stub), `test/harness.ts` + `test/assert-tokens.ts` + `test/assert-bindings.ts`, dan `code.js` hasil build (siap import ke Figma).
> 

## 🎯 Mission

Figma plugin baru dari nol: **design system = satu dokumen JSON** → render ke Figma dalam 3 pass: **tokens → variables/styles**, **components** (tiap fill/stroke/size/text **bound** ke variable), **pages** (disusun dari instance komponen). **Universal** — JSON apa pun jalan; E-Systems cuma contoh. Endgame: **Auditor (DSA)** + **chaos generator**.

<aside>
⚖️

**Prinsip inti:** Design system = pure data. Plugin = interpreter tipis, deterministik, declarative. **TIDAK ADA design system spesifik di dalam kode.**

</aside>

## ☠️ Post-mortem DSG lama (jangan diulang)

1. Baked-in "universal default" + overlay → default ikut ter-generate.
2. **Tidak ada headless verification** → perubahan dikirim buta. **Biang kerok terbesar.**
3. Dua renderer → dobel bug. Rebuild: satu renderer.
4. Build over-engineered (reassembly + golden hash). Rebuild: esbuild satu command.
5. Source format ≠ render format → komponen ditulis langsung sebagai SpecNode.

## 🏗️ Arsitektur

Pipeline idempotent: `buildTokens()` → `buildComponents()` (butuh tokens) → `buildPages()` (+ `buildChaos()` opsional). Tiap pass di page bertag sendiri. Layer terpisah: core ← UI ← chaos ← auditor.

### Schema (sketch)

```json
{
  "meta": { "name": "E-Systems", "fonts": { "sans": "Fustat", "mono": "DM Mono" },
             "themeModes": ["Light","Dark"], "densityModes": ["Standard","Compact"] },
  "tokens": {
    "primitives": { "color": { "blue/500": "#3B82F6" }, "number": { "space/4": 16 } },
    "semantic":   { "color/brand": { "Light": "blue/500", "Dark": "blue/300" } },
    "dimensions": { "space/md": { "Standard": 16, "Compact": 12 } },
    "typography": { "body/md": { "family": "sans", "weight": 400, "size": 14, "line": 20 } },
    "effects":    { "shadow/sm": [{ "type":"DROP_SHADOW","x":0,"y":1,"blur":2,"color":"#0000000d" }] }
  },
  "components": [ { "name":"Button", "props": {}, "variants": [] } ],
  "pages": [ { "name":"Dashboard", "node": {} } ]
}
```

### SpecNode grammar

```jsx
node =
  | { kind:"frame", dir:"row"|"col", width?, align?, pad?, gap?, radius?, fill?, stroke?, effect?, grow?, children:[node] }
  | { kind:"text", value, style, color } | { kind:"icon", size, color, glyph? }
  | { kind:"box", w, h, radius?, fill?, stroke? } | { kind:"divider" } | { kind:"spacer" }
  | { kind:"instance", component, props?, overrides? }
```

## ✅ Verifikasi (yang dulu absen)

Fake Figma API di Node → run 3 pass → assert: tak ada pass throw · semua token ref ada (no unbound) · tiap komponen >0 descendant (no empty) · tiap instance resolve ke master · count in==out. **Kalau cuma bangun satu hal duluan, bangun harness ini.**

> ✅ **P0**: harness struktural (`test/harness.ts` + `src/figma-stub.ts`) hijau & stabil, deterministik, 3 uji negatif gagal dengan benar.
> 

> ✅ **P1**: assertion token (`test/assert-tokens.ts`) introspeksi `figma._created` — cek 3 koleksi, mode Light/Dark + Standard/Compact, semantic = alias ke primitive per-mode, nilai per-density, scopes. Uji negatif level-kode (alias dimatikan; nama mode dirusak) gagal dengan benar.
> 

> ✅ **P2**: assertion binding (`test/assert-bindings.ts`) walk spec ↔ rendered master — fill/stroke/pad/gap/radius/effect/text-style semua jadi bound variable, variant set = COMPONENT_SET dgn jumlah child benar. Toy: `variants=2 | bindings=19`. Uji negatif level-kode (binding fill dimatikan; combine variant-set dimatikan) gagal dengan benar.
> 

> 🛠️ **Fix P2.1 (dari run manual user):** error runtime Figma `combineAsVariants: Grouped nodes must be in the same page as the parent`. Root cause: `figma.createComponent()` menaruh komponen di `currentPage`, bukan page `DSG · Components`; `combineAsVariants(comps, page)` wajib node se-page dgn parent. Fix: pindahkan tiap komponen ke page target SEBELUM combine (`passes/components.ts`) + stub kini setia menegakkan invariant same-page (node baru menempel ke `currentPage`, `combineAsVariants` throw bila beda page) + `runAll` panggil `loadAllPagesAsync()`. Harness kini mereproduksi error itu sebelum fix → ✅ setelah fix. Jalankan: `npm test`.
> 

> 🛠️ **Fix P2.2 (dari tes manual user):** varian Button **menumpuk** (stack di (0,0)) karena `combineAsVariants` API tak menata otomatis & set-nya `layoutMode=NONE`. Fix: `styleVariantSet()` di `render/layout.ts` memberi component set **auto-layout** (gap 16 + padding 24) → varian berjajar tak tumpang-tindih, plus **stroke `#9747FF` + `dashPattern [8,4]`** = border garis putus-putus khas component set. Harness baru `test/assert-variant-layout.ts` menegakkannya; fault-injection: matikan fix → 5 temuan, restore → hijau. Deterministik (md5 3×).
> 

> ✅ **P2 LOLOS tes manual user** (27 Jun 2026): varian berjajar rapi + border garis putus-putus.
> 

> 🛠️ **Sweep P3.1 (dari tes manual P3 user, 3 cacat visual):** (1) **auto-layout pembungkus variant set** dulu raw (gap 16/padding 24/radius 8) → kini **bound ke variable** (`space/4`, `space/6`, `radius/lg`); border ungu putus-putus sengaja tetap literal (chrome bawaan Figma, bukan token DS). (2) **bg page kebalik** (Light gelap/Dark terang) karena pakai token foreground `color/text` → kini `color/bg` (Light=`gray/100`, Dark=`gray/900`). (3) **Outline button** bawa **raw `#FFFFFF`** (default fill Figma) → kini **transparan**, `applyFrame` clear default fill. Harness baru `test/assert-paints.ts` (`checkRawPaints` + `checkFillRoles`) & `assert-variant-layout` diperketat (spacing set wajib bound). Fault-injection ke-3 fix gagal dengan benar, restore → hijau, deterministik (md5 3×). Toy: `colors=13 | numbers=7 | components=3 | variants=4 | bindings=39`.
> 

> ✅ **P3**: `buildComponents` kini loop **semua komponen** — multi-variant (→ COMPONENT_SET) & single-variant (→ COMPONENT polos). Toy = **Button** (set) + **Badge** (single) + **Card** (nested col + divider + 2 text style). **Fix page-level (sekelas P2.2):** PAGE bukan kontainer auto-layout → master dulu menumpuk di (0,0); `layoutMastersOnPage()` menata tiap master ke kolom ber-jarak. Harness baru `test/assert-component-layout.ts` (jumlah master == komponen, no overlap); fault-injection: matikan → `Button & Badge/Card overlap at (0,0)`, restore → hijau. Deterministik (md5 3×). Toy: `components=3 | variants=4 | bindings=39 | instances=4`.
> 

> 🛠️ **Sweep P3.2 (dari tes manual P3.1 user, 2 kelas masalah):** (1) **stroke belum 100% token-bound** — `setStrokeToken` dulu ikat *warna* tapi `strokeWeight` **mentah**, dan variant set melukis stroke `#9747FF` **mentah**. Fix: format spec stroke jadi `["colorToken","weightToken","fallbackColor",fallbackWeight]`, weight kini `bindNum(…,"strokeWeight","stroke/thin")` = terikat variable; stroke manual di set **dihapus** (border ungu putus-putus = chrome bawaan Figma untuk COMPONENT_SET, digambar otomatis — melukisnya sendiri = paint mentah). Guard: `assert-bindings` cek strokeWeight bound, `assert-variant-layout` **larang** stroke manual, `checkRawPaints` **tanpa pengecualian**. (2) **komponen tak grounded + Badge mirip Button** — `examples/toy.json` dulu di-karang manual. Kini ditulis ulang **bersumber dari `reference/design-data/e-systems-tokens.json`**: token & nilai asli (Fustat/DM Mono, `color/*` semantic Light↔Dark, `space/*`, `stroke/*`, `radius/*`) + komponen asli **Button** (Filled/Outlined/Tonal) + **StatusChip** (Default/Success/Error, pill `radius/full`). Badge tiruan dibuang. Fault-injection (weight di-raw → 4 error; set lukis `#9747FF` → 2 jenis error) gagal dengan benar, restore → hijau, deterministik (md5 3×). Toy: `colors=40 | numbers=7 | text=1 | effects=1 | components=2 [Button, StatusChip] | variants=6 | bindings=59`.
> 🛠️ **Sweep P3.3 (dari tes manual P3.2 user, 3 hal):** (1) **border putus-putus variant set dikembalikan tapi terikat variable** — color → token baru `color/component-set-border` (violet `#8B5CF6`↔`#C4B5FD`, nilai asli e-systems, beda Light/Dark), weight → `stroke/regular`; keputusan P3.2 (biarkan native) malah bikin border seakan hilang & tak terikat. `assert-variant-layout` kini **mewajibkan** border ada + dashed + color & weight bound. (2) **Compact kini nyata berefek** — dulu `space/*` Compact = Standard persis (source memang sediakan Compact sbg slot diferensiasi). Kini `space/xxs` 4→2, `space/sm` 8→6, `space/lg` 12→8 (step skala asli). Invariant baru: ≥1 dimension wajib beda antar density (else "Compact is pointless"). (3) **Scope variable diperketat per-prefix** (`numberScopes()`): `stroke/*`→STROKE_FLOAT, `radius/*`→CORNER_RADIUS, `space/*`→GAP+WIDTH_HEIGHT; `assert-tokens` cek scope number. Fault-injection (border dihapus → 8 error; Compact=Standard → "Compact is pointless"; stroke scope di-CORNER_RADIUS → missing STROKE_FLOAT) gagal dengan benar, restore → hijau, deterministik (md5 `abbaf06…` 3 proses terpisah). Toy: `colors=43 | numbers=7 | text=1 | effects=1 | components=2 [Button, StatusChip] | variants=6 | bindings=59`.
> 

## 🪜 Tracker fase

| Fase | Deliverable | Status |
| --- | --- | --- |
| DOC | Repo konteks rapi + README + memory page | ✅ Done |
| P0 | esbuild skeleton + headless harness vs toy JSON | ✅ Done |
| P1 | buildTokens: collections + styles (Light/Dark + Standard/Compact, semantic=alias) | ✅ Done |
| P2 | Button = variant set (Filled + Outline), semua fill/stroke/size/text bound | ✅ Done |
| P3 | buildComponents: semua komponen | 🟡 Harness hijau + sweep P3.1/P3.2/P3.3 (stroke weight+color bound, border variant set terikat variable, Compact nyata berefek, scope diperketat, toy grounded ke sumber asli: Button + StatusChip) — menunggu tes manual |
| P4 | 1 page dgn node instance + overrides | ⬜ Todo |
| P5 | buildPages: semua page | ⬜ Todo |
| P6 | Real data E-Systems + ~5 komponen real (target "simple thing that works") | ⬜ Todo |
| P7 | Chaos generator + manifest | ⬜ Todo |
| P8 | Auditor (DSA): audit selection vs JSON, lalu fix | ⬜ Todo |

> Aturan: fase "Done" hanya jika (a) harness hijau DAN (b) user lolos tes manual di Figma.
> 

## 🧭 Cara kerja & batasan

- Tiap fase: AI tulis kode + validasi internal berulang sampai stabil → deliver file siap-import + instruksi tes manual ringkas → user tes → lolos baru lanjut.
- **Minimum effort untuk user, maximum quality untuk hasil.**
- AI **tidak bisa** menjalankan runtime plugin Figma → eyeball pixel final = manual user.
- Sandbox bisa reset → ZIP repo + page ini selalu di-refresh tiap akhir fase.

## 📌 Next action

**Tes manual P3 (sweep P3.1+P3.2+P3.3) di Figma** (lihat `docs/06-roadmap.md` §Tes manual P3.3): import `dsg/manifest.json` → Run → cek — (1) **stroke weight & color terikat variable**: pilih **Button/Outlined** atau **StatusChip** mana pun → panel **Stroke**: weight = **ikon variable** (`stroke/thin`), bukan angka `1`; warna stroke juga ikon variable; (2) **border variant set terikat**: border ungu putus-putus **ADA** di master set; klik border → Stroke color & weight = **ikon variable** (`color/component-set-border` + `stroke/regular`), bukan `#9747FF`/angka polos; lalu **Compact** (koleksi 3. Dimensions, mode Standard→Compact) bikin padding/gap **mengecil** terlihat; (3) **Button ≠ StatusChip**: Button sudut `radius/md`, StatusChip **pill** `radius/full` selalu ber-border; (4) nama token cocok dgn **e-systems-tokens.json** (Fustat, `color/brand`, `color/success`, `color/error`, `space/sm`, `stroke/thin`); (5) page **DSG · Sample**: Button Filled “Get started” + Outlined “Learn more” + StatusChip Success “Active” + Error “Failed”, ganti Light/Dark → warna ikut. Lolos → tandai **P3 Done** → lanjut **P4** (1 page dgn node instance + overrides).

<details><summary>Instruksi lama (P3)</summary>

</details>

</details>

**Tes manual P3 di Figma** (lihat `docs/06-roadmap.md` §Cara tes manual P3): import `dsg/manifest.json` → Run generator → buka page **DSG · Components**. Pastikan ada **3 master berjajar ke bawah tanpa menumpuk**: `Button` (variant set ungu putus-putus: Filled+Outline), `Badge` (pill biru kecil “New”), `Card` (kartu 240px: judul + garis pemisah + body text). Semua prop ber-token tetap **terikat variable**. Cek juga page **DSG · Sample**: instance Button/Badge/Card ke-resolve. Bonus: ganti mode Light/Dark + Standard/Compact. Lolos → lanjut **P4** (1 page dgn node instance + overrides).

</details>