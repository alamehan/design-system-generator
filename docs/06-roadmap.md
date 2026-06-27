# 06 — Roadmap + Tracker

> Aturan: fase "Done" hanya jika (a) **headless harness hijau** DAN (b) **user lolos tes manual** di
> Figma. Jangan mulai fase berikutnya sebelum dua-duanya. Update tabel ini tiap ada progress.

## Status sekarang
- **Tahap aktif:** **P2** — komponen Button sebagai variant set, semua prop ter-bind.
- **Internal:** 2705 harness hijau & stabil (deterministik 300d7; bug runtime `combineAsVariants` same-page sudah ditangkap harness & diperbaiki).
- **Next action:** **tes manual P2 oleh user** (lihat §Cara tes manual P2). Lolos → lanjut P3.

## Tracker fase
| Fase | Deliverable | Harness | Tes manual user | Status |
|---|---|---|---|---|
| **DOC** | Repo konteks rapi + README navigasi + memory page | n/a | n/a | ✅ Done |
| **P0** | esbuild skeleton (UI "hello") + headless harness vs toy JSON | ✅ | ✅ | ✅ Done |
| **P1** | `buildTokens`: variable collections + styles (Light/Dark + Standard/Compact), semantic = alias ke primitive | ✅ | ✅ | ✅ Done |
| **P2** | Komponen **Button** = SpecNode **variant set** (Filled + Outline); semua fill/stroke/size/text **BOUND** ke variable | ✅ | ⬜ | 🟡 Harness hijau — menunggu tes manual |
| **P3** | `buildComponents`: generalize ke semua komponen di JSON | ✅¹ | ⬜ | ⬜ Todo |
| **P4** | 1 page dgn node `instance` menempatkan Button; instance + overrides jalan | ✅¹ | ⬜ | ⬜ Todo |
| **P5** | `buildPages`: semua page | ✅¹ | ⬜ | ⬜ Todo |
| **P6** | **Real data**: konversi E-Systems → schema; author ~5 komponen real (Button, Input, Chip, Card, Toast) | ⬜ | ⬜ | ⬜ Todo |
| **P7** | Chaos generator: pelanggaran terhitung + manifest "expected findings" | ⬜ | ⬜ | ⬜ Todo |
| **P8** | Auditor (DSA): audit selection vs JSON, lalu fix | ⬜ | ⬜ | ⬜ Todo |

> ¹ Sudah jalan di slice tipis (toy), tapi **fidelity + eyeball Figma** untuk fase itu dikonfirmasi saat fasenya tiba.
> Target "simple thing that works" tercapai di **P6**.

## Cara tes manual P2 (user) — fokus: KOMPONEN + BINDING
Dua lapis. Lapis A wajib (mata di Figma), Lapis B opsional (developer).

**Lapis A — eyeball komponen Button di Figma:**
1. Unzip repo → Figma desktop → **Plugins → Development → Import plugin from manifest…** → `dsg/manifest.json`.
2. Jalankan plugin → klik **Run generator**.
3. Buka page **DSG · Components**. **Lolos jika:**
   - Ada **satu variant set bernama `Button`** dengan **2 varian**: `type=Filled` dan `type=Outline`
     (terlihat sebagai satu kontainer ungu berisi dua komponen).
   - **Filled**: background biru (brand), teks putih, sudut membulat, ada shadow tipis.
   - **Outline**: tanpa fill, ada **border biru**, teks biru.
4. **Bukti BINDING (paling penting):** pilih varian Filled → panel kanan:
   - **Fill** menunjukkan ikon variable (terikat ke `color/brand`), bukan hex lepas.
   - **Corner radius**, **padding**, dan **gap** menampilkan ikon variable (terikat ke `radius/md`, `space/md`, `space/2`).
   - Teks memakai **text style** `label/md`, dan warna teks terikat `color/onBrand`.
   Pada Outline, **Stroke** terikat ke `color/brand`.
5. **Bonus:** ganti mode **Light→Dark** / **Standard→Compact** → warna & ukuran kedua varian ikut berubah (binding hidup).

**Lapis B — verifikasi developer (opsional):**
```bash
cd dsg && npm install && npm run check
```
Lolos jika typecheck OK & harness `✅ PASS` (lihat baris `variants=2 | bindings=19`).

> Kalau ada prop yang tampil sebagai nilai lepas (bukan variable), atau Outline/Filled tidak muncul sebagai variant set, catat detailnya — itu yang aku perbaiki sebelum P3.

## Fix P2.2 — varian menumpuk + auto-layout + border putus-putus (dari tes manual user)
**Gejala:** di page DSG · Components, kedua varian Button **menumpuk** jadi satu kotak biru besar; set tak ber-auto-layout; tak ada border putus-putus layaknya component set.

**Root cause:** `figma.combineAsVariants(comps, page)` lewat **API** tidak menata varian otomatis (beda dgn perintah "Combine as variants" di UI). Tiap komponen tetap di posisi default `(0,0)` dan COMPONENT_SET-nya `layoutMode = "NONE"` → varian saling tindih (Filled biru menutupi Outline).

**Fix (`src/render/layout.ts` → `styleVariantSet`, dipanggil di `passes/components.ts` setelah combine):** component set kini diberi **auto-layout VERTICAL** (`itemSpacing` 16, padding 24) sehingga Figma menata varian berjajar tanpa tumpang-tindih, plus **stroke ungu `#9747FF` dengan `dashPattern [8,4]`** → border garis putus-putus khas component set.

**Harness (`test/assert-variant-layout.ts`):** menegakkan tiap variant set wajib punya auto-layout + itemSpacing>0 + padding + stroke dashed. Fault-injection: matikan fix → 5 temuan (`variant set has no auto-layout` dst), restore → hijau. Deterministik (md5 identik 3×).

### Cara tes ulang manual P2 (setelah fix P2.2)
1. Unduh `dsg-repo.zip` terbaru dari memory page → extract (timpa lama).
2. Figma desktop → **Plugins → Development → Import plugin from manifest…** → `dsg/manifest.json` → **Run generator**.
3. Buka page **DSG · Components**. **Lolos jika:**
   - Varian **tidak lagi menumpuk** — `type=Filled` dan `type=Outline` tampil **berjajar ke bawah** dengan jarak antar varian.
   - Set `Button` dibungkus **border ungu garis putus-putus** (component-set look) dengan padding di sekelilingnya.
   - Binding tetap utuh (Fill/Stroke/radius/padding/gap = ikon variable, teks `label/md`).

## P3 — generalisasi buildComponents ke SEMUA komponen
**Tujuan:** `buildComponents` tak lagi spesifik Button — ia loop tiap komponen di JSON, baik **multi-variant** (→ COMPONENT_SET) maupun **single-variant** (→ COMPONENT polos), dengan binding lengkap & tanpa overlap di page.

**Yang ditambah:**
- Toy sekarang punya 3 komponen pembuktian: **Button** (set Filled/Outline), **Badge** (single-variant, atom kecil), **Card** (single-variant, **nested** col + **divider** + 2 text style `label/md` & `body/sm`).
- **Fix page-level (sekelas P2.2):** sebuah PAGE bukan kontainer auto-layout, jadi tiap master yang ditempel ke page tetap di `(0,0)` → **menumpuk**. `layoutMastersOnPage()` (`src/render/layout.ts`) menata tiap master ke kolom vertikal ber-jarak (spacing by height).

**Harness:** `test/assert-component-layout.ts` menegakkan (a) jumlah master == jumlah komponen, (b) tiap komponen punya master, (c) tak ada dua master di posisi sama (no overlap). `assert-bindings` + `assert-variant-layout` otomatis ikut mengecek semua komponen. Fault-injection: matikan `layoutMastersOnPage` → `Button & Badge overlap at (0,0)` dst; restore → hijau. Deterministik (md5 3×). Summary: `components=3 | variants=4 | bindings=39`.

### Cara tes manual P3
1. Unduh `dsg-repo.zip` terbaru dari memory page → extract (timpa lama).
2. Figma desktop → **Plugins → Development → Import plugin from manifest…** → `dsg/manifest.json` → **Run generator**.
3. Buka page **DSG · Components**. **Lolos jika:**
   - Ada **3 master berjajar ke bawah tanpa menumpuk**: `Button` (variant set ungu putus-putus berisi Filled+Outline), `Badge` (pill biru kecil bertulis “New”), `Card` (kartu 240px: judul + garis pemisah + body text).
   - Semua prop ber-token tetap **terikat variable** (Fill/Stroke/radius/padding/gap = ikon variable; teks pakai text style).
4. Buka page **DSG · Sample**: ada instance Button (Filled/Outline), Badge (“Beta”), dan Card — semua ke-resolve dari master.
5. **Bonus:** ganti mode Light/Dark + Standard/Compact → warna & ukuran ketiga komponen ikut berubah.

> Kalau ada komponen yang hilang, menumpuk, atau prop tampil sebagai nilai lepas, catat detailnya — itu yang kuperbaiki sebelum P4.

### P3.1 — full sweep dari temuan tes manual
Tes manual P3 menemukan 3 cacat visual yang harness lama **tidak** tangkap. Tiap cacat diperbaiki **dan** dijadikan invariant harness baru:

1. **Auto-layout pembungkus variant set tidak terikat variable** (screenshot 1: Gap 16 / Padding 24 tampil sebagai angka mentah). `styleVariantSet()` dulu set `itemSpacing/padding/cornerRadius` mentah. **Fix:** bind ke variable — gap→`space/4`, padding→`space/6` (4 sisi), radius→`radius/lg` (token primitive baru). Border ungu putus-putus **sengaja tetap literal** (itu chrome bawaan Figma untuk component-set, bukan token design-system) dan dikecualikan dari cek no-raw-paint.
2. **Background page kebalik** (screenshot 2&3: Light malah gelap, Dark malah terang). Bukan salah urutan mode — Card (pakai `color/surface`) sudah benar. Akarnya: frame page pakai token **foreground** `color/text` sebagai background. **Fix:** tambah semantic `color/bg` (Light=`gray/100`, Dark=`gray/900` baru) dan page pakai `color/bg`.
3. **Outline button bawa raw `#FFFFFF` (di-hide)** (screenshot 4). Itu **default fill putih bawaan Figma** yang tak pernah dibersihkan saat frame tak punya token fill. **Keputusan:** outline button konvensinya **transparan** → fill-nya dihapus, dan `applyFrame` kini meng-clear default fill bila tak ada token (jadi tak ada paint mentah nyangkut).

**Harness baru (`test/assert-paints.ts`):**
- `checkRawPaints` — tiap paint SOLID di subtree komponen wajib terikat variable; satu-satunya pengecualian = stroke milik COMPONENT_SET (chrome). Fault-injection: matikan clear default-fill → `Button (COMPONENT type=Outline): raw fill #FFFFFF not bound`.
- `checkFillRoles` — background frame dilarang pakai token foreground (`color/text|border|on*`). Fault-injection: set bg page ke `color/text` → ketangkap.
- `assert-variant-layout` diperketat: `itemSpacing/padding/cornerRadius` set wajib **bound** (fault-injection raw → 3 error).

Semua hijau + deterministik (md5 3×). Summary: `tokens(colors=13, numbers=7) | components=3 | variants=4 | bindings=39`.

### Tes manual P3.1 (selain langkah P3 di atas)
- **Screenshot 1 →** klik master **Button** (set ungu). Panel kanan: **Gap, Padding, Corner radius** harus tampil **ikon variable** (terikat), bukan angka polos.
- **Screenshot 2&3 →** page **DSG · Sample**: di mode **Light** background **terang**, di mode **Dark** background **gelap** (Card tetap kontras di atasnya).
- **Screenshot 4 →** pilih variant **Outline**: **tidak ada Fill sama sekali** (transparan), hanya Stroke (terikat `color/brand`).

### P3.2 — stroke binding penuh + grounding ke sumber asli
Tes manual P3.1 menemukan 2 kelas masalah baru. Keduanya diperbaiki **dan** dijadikan invariant harness:

1. **Stroke belum sepenuhnya token-bound.** `setStrokeToken()` dulu mengikat *warna* stroke ke variable tapi `strokeWeight` di-set **mentah** (angka). Selain itu variant-set wrapper masih melukis stroke `#9747FF` **mentah** sendiri.
   - **Fix weight:** format spec stroke diubah jadi `["colorToken", "weightToken", "fallbackColor", fallbackWeight]` (mis. `["color/brand","stroke/thin","#3B82F6",1]`). `setStrokeToken` kini meng-`bindNum(node,"strokeWeight",weightToken,...)` → weight terikat variable (`stroke/thin`), bukan angka lepas. `collectTokenRefs` & `assert-bindings` ikut cek weight.
   - **Fix `#9747FF`:** stroke manual di variant set **dihapus total**. Border ungu putus-putus itu **chrome bawaan Figma** yang digambar otomatis untuk setiap COMPONENT_SET — melukisnya sendiri justru menghasilkan paint mentah. Jadi kita biarkan Figma menggambarnya. `assert-variant-layout` kini **melarang** stroke manual di set, dan `checkRawPaints` **tidak lagi** punya pengecualian (semua stroke wajib bound).
2. **Komponen tidak grounded ke sumber asli + Badge mirip Button.** `examples/toy.json` dulu di-karang manual (token & komponen fiktif). Sekarang ditulis ulang **bersumber dari `reference/design-data/e-systems-tokens.json`**: nama & nilai token asli (Fustat/DM Mono, blue/gray/green/red, `space/*`, `stroke/*`, `radius/*`, semantic `color/*` Light↔Dark) dan komponen asli — **Button** (Filled/Outlined/Tonal) + **StatusChip** (Default/Success/Error, pill `radius/full`, warna semantic success/error). Badge tiruan dibuang.

Semua hijau + deterministik (md5 3×). Summary: `tokens(colors=40, numbers=7, text=1, effects=1) | components=2 [Button, StatusChip] | variants=6 | bindings=59`.
Fault-injection lolos: (a) weight di-raw → 4 error `strokeWeight not bound`; (b) set lukis `#9747FF` → `must not paint its own stroke` + `raw stroke #9747FF not bound`.

### Tes manual P3.2 (komponen baru — gantikan langkah Badge/Card di P3)
- **Stroke weight →** pilih variant **Button/Outlined** atau **StatusChip** mana pun. Panel kanan → **Stroke**: weight harus **ikon variable** (`stroke/thin`), bukan angka `1` polos. Warna stroke juga ikon variable.
- **Tidak ada warna mentah →** pilih master set (Button & StatusChip). Tidak boleh ada Fill/Stroke `#9747FF` atau hex lepas; border ungu putus-putus di sekeliling set adalah indikator component-set bawaan Figma (wajar, bukan stroke kita).
- **Beda jelas Button vs StatusChip →** Button = sudut `radius/md` (6); StatusChip = **pill** penuh (`radius/full`) dengan border tipis di semua varian.
- **Grounded ke sumber →** nama variable cocok dengan `e-systems-tokens.json`: font **Fustat**, token `color/brand`, `color/success`, `color/error`, `space/sm`, `stroke/thin`, dst.
- **Page DSG · Sample →** ada instance Button (Filled “Get started”, Outlined “Learn more”) + StatusChip (Success “Active”, Error “Failed”); ganti mode Light/Dark → warna ikut.

### P3.3 — border dashed terikat variable + Compact nyata + scope variable
Tes manual P3.2 menemukan 3 hal; semua diperbaiki **dan** dijadikan invariant harness:

1. **Stroke weight masih raw + border component-set hilang/raw `#9747FF`.** Keputusan P3.2 (biarkan Figma gambar border natif) ternyata membuat border seakan hilang dan tidak terikat. Sekarang variant set **kembali melukis border putus-putus sendiri**, tapi **color + weight 100% terikat variable**: color → token baru `color/component-set-border` (violet `#8B5CF6`↔`#C4B5FD`, nilai asli e-systems, beda Light/Dark), weight → `stroke/regular`. `assert-variant-layout` kini **mewajibkan** border ada, `dashPattern` non-kosong, color bound, weight bound (kebalikan aturan P3.2).
2. **Mode Compact tak berefek.** Dulu `space/*` Compact = Standard persis. Source `e-systems-tokens.json` memang menyiapkan Compact sebagai slot diferensiasi ("Compact mode sudah tersedia sebagai slot untuk diferensiasi per komponen di masa mendatang"). Sekarang Compact diberi nilai lebih kecil pakai step skala spacing asli: `space/xxs` 4→2, `space/sm` 8→6, `space/lg` 12→8. Invariant baru di `assert-tokens`: minimal satu dimension wajib beda antar density mode (kalau tidak → "Compact is pointless").
3. **Scope variable.** Number scope diperketat per-prefix lewat `numberScopes()`: `stroke/*`→`STROKE_FLOAT`, `radius/*`→`CORNER_RADIUS`, `space/*`→`GAP`+`WIDTH_HEIGHT`. `assert-tokens` cek scope number benar (mis. stroke weight tak boleh kena CORNER_RADIUS/GAP).

Semua hijau + deterministik (md5 `abbaf06ddf77962e05eaf4dc4a93e1f3`, 3 proses terpisah). Summary: `tokens(colors=43, numbers=7, text=1, effects=1) | collections=3 | components=2 [Button, StatusChip] | variants=6 | bindings=59 | pages=1, instances=4`.
Fault-injection lolos: (a) border dihapus → 8 error (missing/dashed/color/weight ×2 komponen); (b) Compact=Standard → `no dimension token differs across density modes (Compact is pointless)`; (c) stroke weight scope di-CORNER_RADIUS → `missing STROKE_FLOAT scope` + `over-broad scope`.

### Tes manual P3.3 (gantikan langkah border/compact di P3.2)
- **Border variant set terikat →** pilih master **Button**/**StatusChip**: border ungu putus-putus **ADA**. Klik border set → panel **Stroke**: color & weight = **ikon variable** (bukan `#9747FF` / angka polos).
- **Compact nyata →** koleksi **3. Dimensions**, ganti mode **Standard → Compact**: padding & gap komponen **mengecil** terlihat (mis. Button jadi lebih rapat).
- **Scope benar →** saat bind sebuah number: di slot **Stroke weight** hanya muncul `stroke/*`; di **Corner radius** hanya `radius/*`; di **Gap/Size** muncul `space/*`.
- **Selebihnya** sama dengan tes P3.2 (Button vs StatusChip beda, Light/Dark, instance di page Sample).

## Arsip tes manual yang sudah lolos
- **P0** — import → Run → notif + ringkasan + page Components/Sample. ✅ 27 Jun 2026.
- **P1** — Local variables: 3 koleksi, mode Light/Dark + Standard/Compact, semantic = alias. ✅ 27 Jun 2026.
- **P2** — Button variant set rapi (auto-layout, border putus-putus), semua prop bound. ✅ 27 Jun 2026.

## Cara kerja tiap fase (alur deliver)
1. AI tulis kode + harness untuk fase itu, **validasi internal berulang** sampai harness hijau & stabil.
2. AI deliver: file siap-import + **instruksi tes manual yang ringkas & jelas**.
3. User tes manual di Figma (minimum effort).
4. Lolos → tandai Done, lanjut fase berikutnya. Gagal → AI perbaiki, ulangi.
5. ZIP repo + memory page Notion di-refresh tiap akhir fase (anti sandbox-reset).

## Prinsip eksekusi
- **Minimum effort untuk user, maximum quality untuk hasil.** Praktis, efisien, efektif.
- Satu core tipis; tiap fitur baru idealnya = "lebih banyak data" atau "satu node kind baru".
