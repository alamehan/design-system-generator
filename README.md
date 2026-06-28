# DSG — Design System → Figma

Figma plugin yang merender **satu dokumen JSON design system** menjadi Figma: **tokens →
variables/styles**, **components** (tiap fill/stroke/size/text *bound* ke variable), dan
**pages** (disusun dari instance komponen). Universal — JSON apa pun jalan; E-Systems hanya
contoh.

> 🧠 **Konteks & status lengkap:** `DSG — Memory & Plan.md` (memory + tracker) dan `docs/06-roadmap.md`.
> Repo `dsg/` ini sendiri = satu-satunya sumber kebenaran (tidak ada zip / Notion).

---

## 🗺️ Navigasi repo
```
dsg/
├─ README.md                 ← kamu di sini
├─ manifest.json             · manifest plugin Figma
├─ ui.html                   · UI plugin (tombol "Run generator")
├─ package.json              · scripts: test / build / typecheck / check
├─ tsconfig.json
├─ docs/
│  ├─ 00-overview.md         · mission, prinsip, post-mortem DSG lama
│  ├─ 01-architecture.md     · pipeline 3-pass, layout repo, lift-vs-rewrite
│  ├─ 02-schema.md           · spesifikasi JSON design system
│  ├─ 03-specnode.md         · grammar SpecNode (DSL komponen)
│  ├─ 04-figma-api.md        · gotcha Figma API (wajib baca sebelum sentuh layout)
│  ├─ 05-verification.md     · headless harness: cara kerja + cara jalanin
│  └─ 06-roadmap.md          · rencana berfase P0–P8 + tracker status
├─ src/                      ← kode plugin (lihat §Peta kode)
├─ test/                     · harness.ts + assert-*.ts (verifikasi headless)
├─ examples/                 · e-systems.json (real, P6) + toy.json (smoke minimal)
└─ reference/                ← DSG lama: BACA, jangan di-extend (tambang referensi)
```

## 🧩 Peta kode (`src/`)
```
src/
├─ main.ts            · entry plugin: showUI + jalanin pipeline saat tombol Run
├─ pipeline.ts        · orkestrator: validate → buildTokens → buildComponents → buildPages
├─ schema.ts          · tipe + validator + collectTokenRefs (dipakai harness)
├─ registry.ts        · REG (token→variable), CFG/TYPO (font), MASTERS (komponen), PAGES (root page)
├─ figma-stub.ts      · fake Figma API in-memory (HANYA untuk harness, tidak di-bundle)
├─ globals.d.ts       · ambient: figma, __html__
├─ render/
│  ├─ color.ts        · hex → rgb(a), paint SOLID
│  ├─ layout.ts       · toolkit auto-layout aman + token binder (lift dari core lama)
│  └─ specnode.ts     · SATU renderer deklaratif: frame/text/icon/box/divider/spacer/instance
└─ passes/
   ├─ tokens.ts       · pass 1: variables + styles
   ├─ components.ts   · pass 2: komponen + variant set → MASTERS
   └─ pages.ts        · pass 3: pages + resolve instance
```

---

## 🚀 Quick start
```bash
npm install        # sekali saja (butuh internet untuk ambil esbuild/tsx/typescript)
npm run check      # typecheck + headless harness + build code.js  (gate utama)
```
Script lain:
| Perintah | Fungsi |
|---|---|
| `npm test` | headless harness vs `examples/e-systems.json` (produk nyata, tanpa Figma) |
| `npm run test:toy` | harness vs `examples/toy.json` (smoke minimal) |
| `npm run build` | bundle `src/main.ts` → `code.js` (yang di-load Figma) |
| `npm run typecheck` | `tsc --noEmit` sebagai lint gate |
| `npm test -- path/ke/lain.json` | jalankan harness atas file JSON lain |

### Import ke Figma
Figma desktop → **Plugins → Development → Import plugin from manifest…** → pilih
`dsg/manifest.json`. `code.js` hasil build ada di repo, jadi langsung bisa di-import; jalankan
`npm run build` untuk regen setelah mengubah `src/`.

---

## 🪜 Status
**Fase aktif: P6 — real data E-Systems + 10 komponen real, terverifikasi headless.** P3/P4/P5 ✅ lolos tes manual; P6 + sweep P6.1 (fix style folders + text overflow; 10 komponen; 2 page) menunggu tes manual.
- ✅ P0 (skeleton + harness), P1 (tokens), P2 (Button variant set + fix P2.1/P2.2) — **Done** (lolos tes manual).
- ✅ P3 harness hijau & stabil: `buildComponents` kini menangani **N komponen** sekaligus (toy = Button set + Badge single + Card nested), `components=3 | variants=4 | bindings=39`. Tiap komponen + binding-nya diverifikasi.
- 🛠️ **Fix page-level (sekelas P2.2, tapi di page):** banyak master dulu **menumpuk di (0,0)** karena PAGE bukan kontainer auto-layout. Fix: `layoutMastersOnPage()` menata tiap master ke kolom ber-jarak. Harness menegakkannya (`test/assert-component-layout.ts`).
- 🛠️ **Sweep P3.1 (dari tes manual user):** (1) auto-layout pembungkus variant set kini **di-bind ke variable**, bukan raw; (2) **bg page** dulu kebalik (Light gelap/Dark terang) karena pakai token foreground `color/text` → kini pakai token surface; (3) Button **Outline** dulu bawa **raw `#FFFFFF`** (default fill Figma) → kini transparan, default fill di-clear.
- 🛠️ **Sweep P3.2 (dari tes manual user):** (1) **stroke kini 100% token-bound** — `strokeWeight` di-bind ke variable; (2) `examples/toy.json` ditulis ulang **grounded ke `reference/design-data/e-systems-tokens.json`** — **Button** (Filled/Outlined/Tonal) + **StatusChip** (Default/Success/Error). Badge tiruan dibuang.
- 🛠️ **Sweep P3.3 (dari tes manual user):** (1) **border putus-putus variant set dikembalikan tapi terikat variable** — color → `color/component-set-border` (violet asli e-systems, Light↔Dark), weight → `stroke/regular`; tak ada lagi `#9747FF` mentah. (2) **Mode Compact kini nyata berefek** — `space/*` Compact diberi nilai lebih kecil dari Standard (xxs 4→2, sm 8→6, lg 12→8, pakai step skala spacing asli). (3) **Scope variable diperketat per-prefix** — `stroke/*`→STROKE_FLOAT, `radius/*`→CORNER_RADIUS, `space/*`→GAP+WIDTH_HEIGHT. Guard baru: `assert-variant-layout` wajibkan border dashed + color & weight bound; `assert-tokens` wajibkan ≥1 dimension beda antar density + scope number benar. `tokens(colors=43, numbers=7) | components=2 | variants=6 | bindings=59`.
- ✅ **P4 — pages pass jadi first-class & terverifikasi.** `buildPages` kini menyimpan root tiap page yang ter-render ke registry baru **`PAGES`** sehingga harness bisa mengintrospeksi pohon nyata (bukan cuma hitungan). Harness baru `test/assert-pages.ts` (`checkPages`) menegakkan per page: (a) root ada & non-empty; (b) tiap node `instance` yang di-author **berpasangan 1:1** (urutan dokumen) dengan node **INSTANCE** ter-render; (c) tiap instance resolve ke **varian master yang BENAR** (`mainComponent` == varian yang prop-nya match; prop yang tak match varian mana pun di-flag); (d) **override teks benar-benar diterapkan** ke text node instance (bukan sekadar terhitung "resolved"). `checkRawPaints` diperluas: "no raw paint" kini mencakup **pages**, bukan cuma komponen. Renderer **tak butuh perubahan** — logika instance/override sudah benar; yang kurang murni verifikasi (echo dosa #2 DSG lama: kode benar tapi tak terbukti). Fault-injection lolos: (a) abaikan prop + skip override → 7 error (3 wrong-variant + 4 override-not-applied); (b) suntik raw fill di page root → 1 error (raw page paint ketangkap). Restore → hijau. Deterministik: code.js md5 `09DC828A…` (2 build identik), output harness md5 `1f226d08…` (3 run identik). Summary tetap `components=2 | variants=6 | bindings=59 | pages=1, instances=4`.
- ✅ **P5 — `buildPages` multi-page + idempotent.** `examples/toy.json` kini **2 page** (Sample + Showcase nested) → buktikan buildPages menangani N page (`pages=2, instances=8`). Harness cek #12 (tiap page → page Figma bertag sendiri, 1 Components + N) & #13 (re-run `buildPages` **reuse** page, tak dobel). Fault-injection lolos: break loop page → 3 error; matikan reuse → re-run `4→6`. Deterministik (harness md5 `016222fd…`). **✅ Idempotent penuh:** pages + token/styles kini **reuse by name** tiap Run (re-run TIDAK menduplikasi; harness cek #14). Plus **fix override teks instance** (Golden Rule #4 — `makeInstance` `loadFontAsync` sebelum set `characters`); dua-duanya two-sided (stub mereproduksi bug → hijau). code.js `496BC25A…`.
- ✅ **P6 — real data E-Systems ("simple thing that works").** `examples/e-systems.json` (grounded ke `reference/design-data/e-systems-tokens.json`): 63 colors, 13 numbers, 5 text, 2 effects; **10 komponen** (Button, IconButton, Input, Checkbox, Switch, Chip, Avatar, Alert, Card, Toast — 21 varian, 233 binding); **2 page** (auto `DSG · Components` + 1 sample `DSG · Sample`, 13 instance). `main.ts` render e-systems; `npm run check` verifikasi **e-systems + toy** (universal). Deterministik (code.js `F79B413D…`, harness `60ba3c81…`).
- 🛠️ **Sweep P6.1 (dari tes manual user):** (1) **folder text style konsisten** — semua nama style `group/variant` (satu `/`), tak ada lagi style nyangkut di root; `createTextStyle` kini `loadFontAsync` + map weight benar (700→Bold) → size/lineHeight apply (bukan `12/Auto`). (2) **teks tak lagi overflow** — text `width:"fill"` kini `textAutoResize=HEIGHT` (wrap), divider `width:"fill"`. Guard baru: `assert-text` (FILL text wajib HEIGHT) + naming invariant (tiap token wajib ber-`/`). Fault-injection lolos.
- ⏳ Menunggu tes manual **P6** user di Figma (10 komponen + 1 sample page; lihat `docs/06-roadmap.md` §Cara tes manual P6).

Langkah & status lengkap: **`docs/06-roadmap.md`**.
