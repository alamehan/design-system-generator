# `design/` — Sistem Desain (PURE DATA, modular)

Folder ini **adalah** sistem desain E-Systems. Isinya **data murni** — tidak ada logika render di sini.
Mesin di `../src/` membaca objek ini dan merender-nya ke Figma; mesin **tidak pernah** menyebut nama
warna/komponen/page tertentu. Tukar folder ini dengan JSON apa pun yang sesuai schema (lihat
`../examples/toy.json`) dan mesin yang sama tetap jalan.

> **Aturan emas repo:** Sistem desain = data. Plugin = interpreter tipis & deterministik. **Tidak ada
> sistem desain di dalam kode.** Nambah kemampuan = "lebih banyak data di sini", bukan subsystem baru.

> 🧩 **Mau nambah komponen/page?** Mulai dari **`design/templates/`** — ada template siap-copy
> (`component-variants` / `component-single` / `component-composite` / `page`) + **panduan + HANDOVER**
> lengkap di `design/templates/README.md` (status terkini, pola icon-instance, showcase otomatis, sisa kerja).

---

## Peta folder

```
design/
├─ index.ts            ← MASTER: compose { meta, tokens, components, pages }. Inilah yang dibaca mesin.
├─ meta.ts             ← nama, fonts, themeModes, densityModes
├─ foundations/        ← TOKENS (variables + styles)
│  ├─ index.ts         ← compose 5 grup token jadi `schema.tokens`
│  ├─ primitives.ts    ← "1. Primitives"  (warna & angka literal, Base mode)
│  ├─ semantic.ts      ← "2. Theme"       (warna peran, 1 mode per themeMode, alias ke primitives)
│  ├─ dimensions.ts    ← "3. Dimensions"  (spacing, 1 mode per densityMode)
│  ├─ typography.ts    ← text styles
│  └─ effects.ts       ← effect styles (shadow)
├─ components/         ← 1 file = 1 komponen
│  ├─ index.ts         ← REGISTRY: daftar semua komponen (urutan = urutan build/layout)
│  └─ <nama>.ts        ← button.ts, input.ts, ...  (export default { name, section, props, variants })
└─ pages/              ← 1 file = 1 page
   ├─ index.ts         ← daftar semua page
   └─ <nama>.ts        ← sample.ts  (export default { name, node })
```

**Konvensi koneksi:** setiap file `export default` *satu* hal-nya; setiap `index.ts` meng-`import` lalu
`export default` hasil komposisinya. Menambah komponen/page = **tambah 1 file + 1 baris import & 1 entri
array di index**. File lain tidak tersentuh. Itulah desain modularnya.

---

## Grammar SpecNode (yang boleh kamu pakai)

Body sebuah variant komponen (atau page) adalah pohon **SpecNode**. Satu renderer, kind berikut
(spec kanonik: `../docs/03-specnode.md`):

| kind | bentuk |
|---|---|
| `frame` | `{ kind:"frame", dir:"row"\|"col", width?, align?, pad?, gap?, radius?, fill?, stroke?, effect?, minHeight?, children:[…] }` |
| `text` | `{ kind:"text", value, style, color, width? }` |
| `icon` | `{ kind:"icon", size, color, glyph }` — glyph Tabler ASLI (vector); **dipakai DI DALAM master Icon**. Di komponen lain JANGAN raw — pasang instance Icon (lihat di bawah). |
| `box` | `{ kind:"box", w, h, radius?, fill?, stroke? }` — atom ukuran tetap (knob, checkbox, swatch) |
| `divider` | `{ kind:"divider", fill, width? }` — garis 1px; `width:"fill"` agar membentang |
| `spacer` | `{ kind:"spacer", size }` (hindari untuk "tinggi" — pakai `frame.minHeight`) |
| `instance` | `{ kind:"instance", component, props?, overrides?, iconColor?, iconSize?, recolor?, hide? }` — pasang master; komponen **menyusun komponen lain** lewat ini |

**Konvensi field (SETIAP nilai token wajib bawa fallback literal):**
- `width`: `"hug"` (default) · `"fill"` (isi sumbu utama parent) · `<number>` (px tetap)
- `height`: `"fill"` — kembaran vertikalnya (meregang setinggi row / tumbuh mengisi sisa kolom); contoh: rail Sidebar full-height di kanvas page 1366×768
- `align`: `[primary, counter]` — tiap `"MIN"|"CENTER"|"MAX"|"SPACE_BETWEEN"`
- `pad`: `[vToken, hToken]` · `gap`: `[token, pxFallback]` · `radius`: `[token, pxFallback]`
- `fill`: `[colorToken, hexFallback]`
- `stroke`: `[colorToken, weightToken, hexFallback, weightFallback]` (weight ikut di-bind ke variable)
- `effect`: `styleName` · `text.style`: nama token tipografi · `text.color`/`icon.color`: token warna
- `minHeight`: `<number>` — lantai tinggi pada frame hug (tumbuh ikut isi; ganti hack spacer)
- `instance.props`: pilih varian (dicocokkan dengan `variants[].props`)
- `instance.overrides`: `{ text }` ganti text node pertama pada instance
- **Override komposisi instance** (1 master melayani banyak pemakaian): `iconGlyph` (**swap glyph icon PERTAMA** di instance — ikon KONTEN komponen; glyph anatomi di ekor [chevron/x Chip, chevron SplitButton] TIDAK ikut. Di Figma asli via `swapComponent` pada nested Icon instance — insert/remove node di dalam instance itu THROW, jangan pernah; jalan sebelum iconColor) · `iconColor` (recolor **hanya glyph icon** — subtree bernama `icon:*`; TIDAK menyentuh fill root instance, jadi aman dipakai pada instance komposit spt Button/IconButton) · `iconSize` (rescale; master Icon @20px → ukuran apa pun) · `recolor` `{fill?,stroke?,text?}` (re-bind fill/stroke/teks root instance ke token lain) · `hide` `(number|string)[]` (sembunyikan child: angka=index, string=nama/type rekursif mis `"Icon"`/`"TEXT"`)
- **Pakai icon = pasang instance Icon**, bukan node `icon` raw: `{ kind:"instance", component:"Icon", props:{ glyph:"plus" }, iconColor:"...", iconSize:18 }`. Glyph harus ada di `design/components/icon.ts` (GLYPHS). Varian komponen yang isinya instance → BUNGKUS frame (root bare-instance tak ke-render).
- **DILARANG: frame kosong `width:"fill"` sebagai "grow spacer"** (dorong item ke kanan). Di Figma asli frame auto-layout tanpa anak TIDAK bisa hug — tingginya nyangkut di default ~100px dan merusak tinggi baris (bug label ContextMenuUsed). Pakai `align: ["SPACE_BETWEEN", …]` di parent; `checkDoc` memberi warning kalau pola ini muncul.

---

## Resep: TAMBAH KOMPONEN (proven-works, anti-drama)

1. **Buat file** `design/components/<nama>.ts`. Cara teraman: **copy** file komponen yang paling mirip
   sebagai template (mis. `chip.ts` untuk pill multi-varian, `card.ts` untuk container 1 varian).
2. **Daftarkan** di `design/components/index.ts`: tambah `import X from "./<nama>"` + masukkan `X` ke
   array. **Tidak ada file lain yang perlu diubah.**
3. **Pakai token yang ADA** di `design/foundations`. Butuh warna/spacing/text baru? Tambah dulu di file
   foundations terkait (lihat resep token di bawah) — jangan mengarang nama token di komponen.
4. **Tiap nilai token bawa fallback literal** (`fill:["color/brand","#3B82F6"]`). Token hilang →
   degradasi, bukan crash.
5. Jalankan **`npm run check`** (dari root repo). Assertion generik memverifikasi komponen barumu
   **otomatis** (binding, no-overflow, penamaan, dst.) — kamu **tidak** perlu menulis assertion baru.
6. Selesai secara teknis kalau harness hijau; "benar-benar selesai" setelah user mengecek di Figma.

### Template copy-paste
```ts
// COMPONENT · <Nama> (<Section>) — <deskripsi singkat>
export default {
	name: "<Nama>",                       // unik; ini yang dirujuk instance di page
	section: "<Section>",                 // grouping (mis. "Actions", "Forms", "Feedback")
	props: { type: ["A", "B"] },          // {} kalau single-variant
	variants: [
		{
			props: { type: "A" },             // {} kalau single-variant
			node: {
				kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
				pad: ["space/sm", "space/lg"], gap: ["space/sm", 8], radius: ["radius/md", 6],
				fill: ["color/brand", "#3B82F6"],
				children: [
					{ kind: "text", value: "Label", style: "body/md-bold", color: "color/pure-white" },
				],
			},
		},
		// ...varian lain
	],
}
```
- **1 varian** → mesin buat 1 `Component`. **≥2 varian** → mesin gabung jadi `COMPONENT_SET`
  (variant set) lengkap dengan auto-layout + border putus-putus — otomatis, tak perlu kamu atur.
- Nama varian dibentuk dari `props` (`type=Filled`), jadi tiap varian harus `props` yang berbeda.

---

## Resep: TAMBAH PAGE
1. Buat `design/pages/<nama>.ts` → `export default { name, node }` (node = pohon `frame`).
2. Daftarkan di `design/pages/index.ts` (import + entri array).
3. Susun isi page dengan node `instance` yang `component`-nya cocok dengan `name` di `components/`.
   Pilih varian via `props`, ganti teks via `overrides:{text}`.
4. `npm run check`. Tiap page jadi Figma page tersendiri "DSG · <name>".

---

## Resep: TAMBAH / UBAH TOKEN
- **Warna mentah** → `foundations/primitives.ts` (`color`). Beri nama `group/name`.
- **Warna peran** (mis. `color/brand`) → `foundations/semantic.ts`: beri nilai untuk **SETIAP** themeMode,
  masing-masing menunjuk primitive yang ada. (Min. 1 peran wajib beda antar-mode.)
- **Spacing** → `foundations/dimensions.ts`: beri nilai untuk **SETIAP** densityMode. (Compact wajib
  beda dari Standard di ≥1 token.)
- **Text style** → `foundations/typography.ts`. **Shadow** → `foundations/effects.ts`.
- **Angka** (`stroke/*`, `radius/*`) → `foundations/primitives.ts` (`number`). Prefix menentukan
  *scope* variable di Figma (`stroke/`→STROKE, `radius/`→CORNER_RADIUS, `space/`→GAP+SIZE).

---

## Invariant yang dijaga harness (tulis komponen agar lolos ini)
1. **Tidak ada ref token nggantung** — tiap token yang dirujuk harus ada di foundations.
2. **Semua ter-bind ke variable** — fill, stroke, **weight stroke**, pad, gap, radius, text style &
   color → variable, bukan nilai mentah.
3. **Tidak ada paint mentah** di komponen maupun page (semua SOLID fill/stroke ter-bind).
4. **Background ≠ foreground** — `frame.fill` tak boleh pakai token peran teks/border/on*.
5. **Text yang panjang wajib `width:"fill"`** supaya **wrap**, tidak overflow. (Body Alert/Card, dll.)
6. **Tiap nama token mengandung `/`** (`group/name`) agar Figma menyusunnya dalam folder.
7. **Idempotent** — klik Run berulang tidak menggandakan apa pun (sudah dijamin mesin).

## Pitfall umum (penyebab "drama") → solusi
- Teks kepanjangan keluar dari kartu → tambah `width:"fill"` pada text itu (dan parent col-nya).
- "unbound color token: X" → token `X` belum ada di foundations; tambahkan dulu.
- Border background salah warna → jangan pakai `color/text-*`/`color/border-*` sebagai `fill` frame.
- Lupa fallback → selalu pasangkan `[token, fallback]`; harness & runtime mengandalkannya.
- Komponen baru tak muncul → belum didaftarkan di `components/index.ts` (output == panjang array).

---

## Dua jalur: file permanen vs input-box plugin (overlay)
Grammar SpecNode + aturan token di atas **identik** untuk dua jalur:
- **Permanen (commit)** → tambah file di `design/` (resep di atas). Ikut di `design/index.ts`, ter-build,
  ter-test. Ini yang dipakai untuk komponen tetap.
- **Ad-hoc / preview (input box plugin)** → di UI, tiap tab punya tombol **Run [Layer]** (base) + accordion
  **Advanced** (default tertutup). Di Advanced: **Preset** (scoped: foundations/components/pages), textarea
  **JSON** sesuai layer (Foundations = object token `{ "semantic": {…} }`; Components = array `[ {…} ]`;
  Pages = array `[ {…} ]`), **Check** → **Run [Layer] with custom**. Ketiga textarea di-assemble jadi satu
  overlay `{ tokens?, components?, pages? }` lalu **merge** additif di atas base `design/` (nama sama =
  override) → otomatis terikat foundations; page custom boleh pakai komponen base **dan** custom (lintas-tab).
  Gating bertahap + confirm modal. Input = **JSON** (sandbox Figma tak bisa eval TS); contoh: dropdown
  **Preset** (`examples/presets.ts`). **"Run with custom" itu ADITIF** — hanya menambah/meng-update item
  yang ditulis, **tak menimpa** base atau custom lain (tambah Badge lalu Stat → dua-duanya ada; re-run =
  update in place). Custom page pakai komponen base + komponen custom yang sudah di-Run (jalankan komponennya
  dulu — gating Pages butuh base Components). **Check** mem-flag: token tak dikenal (komponen pakai
  variable/style yang belum ada), foundation tanpa scope-prefix / mode tak lengkap / nama tanpa `/`,
  instance ke komponen tak dikenal. **Saat AI bikin komponen untuk ditempel ke sini → hasilkan JSON** sesuai
  grammar & aturan token di dokumen ini supaya Check langsung hijau.

---

**Verifikasi (selalu dari root repo, satu gerbang):** `npm run check`
(typecheck + harness vs `design/` + `test:staged` + harness vs `examples/toy.json` + build). Hijau dulu,
baru serahkan langkah tes manual Figma ke user.
