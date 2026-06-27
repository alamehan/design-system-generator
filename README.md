# DSG — Design System → Figma

Figma plugin yang merender **satu dokumen JSON design system** menjadi Figma: **tokens →
variables/styles**, **components** (tiap fill/stroke/size/text *bound* ke variable), dan
**pages** (disusun dari instance komponen). Universal — JSON apa pun jalan; E-Systems hanya
contoh.

> 🧠 **Memory page (anti sandbox-reset):** konteks lengkap + tracker + ZIP terbaru ada di
> Notion. Kalau sesi/sandbox ke-reset, mulai dari sana.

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
├─ test/                     · harness.ts + assert-tokens.ts (verifikasi headless)
├─ examples/toy.json         · design system minimal untuk P0–P5
└─ reference/                ← DSG lama: BACA, jangan di-extend (tambang referensi)
```

## 🧩 Peta kode (`src/`)
```
src/
├─ main.ts            · entry plugin: showUI + jalanin pipeline saat tombol Run
├─ pipeline.ts        · orkestrator: validate → buildTokens → buildComponents → buildPages
├─ schema.ts          · tipe + validator + collectTokenRefs (dipakai harness)
├─ registry.ts        · REG (token→variable), CFG/TYPO (font), MASTERS (komponen)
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
| `npm test` | jalankan headless harness vs `examples/toy.json` (cepat, tanpa Figma) |
| `npm run build` | bundle `src/main.ts` → `code.js` (yang di-load Figma) |
| `npm run typecheck` | `tsc --noEmit` sebagai lint gate |
| `npm test -- path/ke/lain.json` | jalankan harness atas file JSON lain |

### Import ke Figma
Figma desktop → **Plugins → Development → Import plugin from manifest…** → pilih
`dsg/manifest.json`. ZIP rilis sudah menyertakan `code.js` hasil build, jadi bisa langsung
di-import tanpa `npm install` kalau cuma mau lihat hasilnya.

---

## 🪜 Status
**Fase aktif: P3 — generalisasi `buildComponents` ke SEMUA komponen.**
- ✅ P0 (skeleton + harness), P1 (tokens), P2 (Button variant set + fix P2.1/P2.2) — **Done** (lolos tes manual).
- ✅ P3 harness hijau & stabil: `buildComponents` kini menangani **N komponen** sekaligus (toy = Button set + Badge single + Card nested), `components=3 | variants=4 | bindings=39`. Tiap komponen + binding-nya diverifikasi.
- 🛠️ **Fix page-level (sekelas P2.2, tapi di page):** banyak master dulu **menumpuk di (0,0)** karena PAGE bukan kontainer auto-layout. Fix: `layoutMastersOnPage()` menata tiap master ke kolom ber-jarak. Harness menegakkannya (`test/assert-component-layout.ts`).
- 🛠️ **Sweep P3.1 (dari tes manual user):** (1) auto-layout pembungkus variant set kini **di-bind ke variable**, bukan raw; (2) **bg page** dulu kebalik (Light gelap/Dark terang) karena pakai token foreground `color/text` → kini pakai token surface; (3) Button **Outline** dulu bawa **raw `#FFFFFF`** (default fill Figma) → kini transparan, default fill di-clear.
- 🛠️ **Sweep P3.2 (dari tes manual user):** (1) **stroke kini 100% token-bound** — `strokeWeight` di-bind ke variable; (2) `examples/toy.json` ditulis ulang **grounded ke `reference/design-data/e-systems-tokens.json`** — **Button** (Filled/Outlined/Tonal) + **StatusChip** (Default/Success/Error). Badge tiruan dibuang.
- 🛠️ **Sweep P3.3 (dari tes manual user):** (1) **border putus-putus variant set dikembalikan tapi terikat variable** — color → `color/component-set-border` (violet asli e-systems, Light↔Dark), weight → `stroke/regular`; tak ada lagi `#9747FF` mentah. (2) **Mode Compact kini nyata berefek** — `space/*` Compact diberi nilai lebih kecil dari Standard (xxs 4→2, sm 8→6, lg 12→8, pakai step skala spacing asli). (3) **Scope variable diperketat per-prefix** — `stroke/*`→STROKE_FLOAT, `radius/*`→CORNER_RADIUS, `space/*`→GAP+WIDTH_HEIGHT. Guard baru: `assert-variant-layout` wajibkan border dashed + color & weight bound; `assert-tokens` wajibkan ≥1 dimension beda antar density + scope number benar. `tokens(colors=43, numbers=7) | components=2 | variants=6 | bindings=59`.
- ⏳ Menunggu tes manual P3 user di Figma (eyeball page **DSG · Components** + **DSG · Sample**; lihat `docs/06-roadmap.md`).

Langkah & status lengkap: **`docs/06-roadmap.md`**.
