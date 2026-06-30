# 06 — Roadmap + Tracker

> ⚠️ **ARSIP SEJARAH (P0–P6 + awal full-system).** Untuk **status terkini & rencana next**, baca
> **`docs/08-coverage-map.md`** (tracker hidup). File ini disimpan sebagai catatan perjalanan.

> Aturan: fase "Done" hanya jika (a) **headless harness hijau** DAN (b) **user lolos tes manual** di
> Figma. Jangan mulai fase berikutnya sebelum dua-duanya. Update tabel ini tiap ada progress.

## Status sekarang
- **Tahap aktif:** **Full-system implementation** (post-P6 — `docs/07-full-system-map.md`): Step 0 ✅ + **Fase F** (foundations penuh) ✅ + **Fase C1-a** (5 komponen tombol/nav, +komposit nested-instance) ✅ headless — menunggu eyeball. (P6 ✅ lolos.)
- **Internal:** P0–P6 + REORG + UI hijau & stabil — **`design/`** (real, modular TS) **dan** `examples/toy.json` (JSON murni) PASS (universal), **plus `test:staged`** (merge/check/staged/preset/overlay/combined/foundation-hygiene/additive-accumulation/**foundations-persist**). Deterministik: `code.js` md5 `119A541EA145BBCDF29C78671DE6377E`; 2 run harness → summary identik. Summary `design/`: `tokens(colors=63, numbers=13, text=5, effects=2) | components=10 | variants=21 | bindings=233 | pages=1, instances=13`.
- **P3, P4, P5 (+ fix override teks instance + sweep idempotent-token): ✅ LOLOS tes manual user.**
- **REORG (post-P6):** sistem desain dipecah dari satu JSON monolitik (`examples/e-systems.json`) ke **`design/` modular** (per-komponen/page/foundation, disatukan `design/index.ts`); `main.ts` & harness kini baca `design/`. Terbukti **identik** dgn output lama (deep-equal) lalu `npm run check` hijau. Repo dirapikan: `reference/` ramping ke ekspor token mentah saja, README jadi pintu navigasi, panduan authoring di `design/README.md`. **Perilaku engine tak berubah.**
- **UI (3-tab + Advanced accordion, full English):** UI dipisah jadi **3 tab** (Foundations/Components/Pages) + header **⚡ Generate all** (1 baris) & **ⓘ** info-modal (author @alamehan / link / deskripsi / cara pakai). Tiap tab leads dengan **▸ Run [Layer]** (base) lalu accordion **Advanced** (default tertutup): **preset scoped** + textarea + **Check/Clear** + info validasi + tombol **Run [Layer] with custom** (terpisah dari Run default). **Gating** (Components perlu base Foundations, Pages perlu base Components; custom run TIDAK unlock layer berikut; Generate all bypass) + **confirmation modal** tiap Run. **Check** (`checkDoc`, English): error struktural (blokir) vs warning — token tak dikenal, foundation tanpa scope-prefix / mode tak lengkap / nama tanpa `/`, instance ke komponen tak dikenal.
- **UI fix #1 (anomali behavior):** (a) preset **Foundations** tak mengisi textarea — mapping tab→field salah (`foundations`→field `tokens`); fixed. (b) **custom run aditif sungguhan** — `buildComponents` jadi **aditif + reuse-by-name** (`getTaggedPage` tanpa clear; ganti master sebutan in-place; preserve sisanya); `runCustomComponents/Pages` build HANYA item custom-nya. Badge+Stat akumulasi, re-run idempotent. Fault-injection (MASTERS.clear → 3 fail).
- **UI fix #2 (anomali behavior — run nge-reset layer lain):** dulu base `runComponents`/`runPages` **auto-ensure** dgn me-rerun `buildTokens(base)` → me-RESET foundations custom (mis. brand green → balik blue saat Run Components). Sekarang **tiap run = PERSIS 1 layer**: `runFoundations`=tokens, `runComponents`=components, `runPages`=pages — **tak** me-rerun pass lain. Prasyarat dijaga gating + state sesi (REG/MASTERS); cuma `runAll` (Generate all) yang full 3-pass. **Feedback UI**: tiap tab dijelasin scope-nya, confirm modal nyebut PERSIS apa yang berubah & apa yang aman. Verifikasi `test/staged.ts` test **P** (foundations persist setelah Run Components/Pages) + fault-injection (kembalikan `buildTokens` → 2 fail "brand must stay green, got #3B82F6"). Engine: `pipeline.run*` single-layer; `ui.html` feedback.
- **Next action (v10, 29 Jun):** ✅ **FULL SWEEP AUDIT vs `screenshot/` SELESAI** — katalog dikoreksi ke **16 komponen / 180 varian** screenshot-faithful (Avatar/Alert/Card dihapus; FormInputMaster didaftar; Input→23 var; Chip/Toast/Breadcrumb/SplitButton/StatusChip + keluarga form-input dikoreksi pill/prop/nested/konten). Harness hijau (`bindings=2410`). ⏳ Tinggal eyeball user. **RangeSlider ✅ v12** (2/4/0). **ContextMenuItemMaster ✅ v13** (16/2/0). **ContextMenu (Used) ✅ v14** (5/6/0, DropdownMenu subsumed). **Tabs (Tab Switch 7) ✅ v15 → C1-c SELESAI.** **v16 (30 Jun):** glyph set 30→46 (custom `src/icons.extra.ts`, merge via `src/icons.ts`) → RichTextEditor toolbar kini ikon Tabler ASLI (undo/redo·B/I/U·align·indent·list·link/unlink — bukan text-mock lagi) + Password Hide pakai `eye-off`. Harness hijau `glyphs=46`. Detail di `docs/08-coverage-map.md`.

## Tracker fase
| Fase | Deliverable | Harness | Tes manual user | Status |
|---|---|---|---|---|
| **DOC** | Repo konteks rapi + README navigasi + memory page | n/a | n/a | ✅ Done |
| **REORG** | Modularisasi sistem desain → `design/` (per-komponen/page/foundation) + cleanup repo (reference ramping, README navigasi, panduan authoring) — perilaku identik | ✅ | n/a | ✅ Done |
| **UI** | UI 3-tab + ⚡Generate all + ⓘ info-modal; tiap tab: Run base + **Advanced accordion** (preset scoped, input, Check, Run-with-custom); merge additif lintas-tab terikat foundations; gating + confirmation modal; cek foundation (scope/mode/slash); full English (`test/staged.ts`) | ✅ | ⬜ | 🟡 Harness hijau — menunggu tes manual |
| **P0** | esbuild skeleton (UI "hello") + headless harness vs toy JSON | ✅ | ✅ | ✅ Done |
| **P1** | `buildTokens`: variable collections + styles (Light/Dark + Standard/Compact), semantic = alias ke primitive | ✅ | ✅ | ✅ Done |
| **P2** | Komponen **Button** = SpecNode **variant set** (Filled + Outline); semua fill/stroke/size/text **BOUND** ke variable | ✅ | ✅ | ✅ Done |
| **P3** | `buildComponents`: generalize ke semua komponen di JSON (+ sweep P3.1–P3.3) | ✅ | ✅ | ✅ Done |
| **P4** | 1 page dgn node `instance` (penempatan + override) — **terverifikasi** (`assert-pages`) | ✅ | ✅ | ✅ Done |
| **P5** | `buildPages`: semua page (multi-page) + idempotent (re-run reuse) | ✅ | ✅ | ✅ Done |
| **P6** | **Real data E-Systems** + 10 komponen real (+ sweep P6.1: style folders + text-wrap) — kini di `design/` (dulu `examples/e-systems.json`) | ✅ | ✅ | ✅ Done (manual lolos 28 Jun) |
| **P7** | Chaos generator: pelanggaran terhitung + manifest "expected findings" | ⬜ | ⬜ | ⬜ Todo |
| **P8** | Auditor (DSA): audit selection vs JSON, lalu fix | ⬜ | ⬜ | ⬜ Todo |

> ¹ Sudah jalan di slice tipis (toy), tapi **fidelity + eyeball Figma** untuk fase itu dikonfirmasi saat fasenya tiba.
> Target "simple thing that works" tercapai di **P6**.

## Full-system implementation (post-P6) — lihat `docs/07-full-system-map.md`
Inisiatif membawa **SELURUH** Elabram DS ke plugin. **Scope diperluas 29 Jun** (user review C1-a → ditolak):
(1) **Foundations FULL MIRROR** reference (bukan subset); (2) **icon ASLI** (Tabler via `createNodeFromSvg`,
bukan kotak); (3) komponen **persis `screenshot/`** (count varian/props/nested spesifik); (4) tiap komponen
dibungkus **showcase frame** (judul + 3 pill count + grid varian berlabel sumbu kuning). Tetap +Hover/Disabled,
hand-author, **semua nilai bound ke variable/style (NEVER raw)**.

| Fase | Deliverable | Harness | Eyeball | Status |
|---|---|---|---|---|
| Step 0 | `docs/07-full-system-map.md` (peta 74 + remap + gap) | n/a | n/a | ✅ Done |
| ~~F~~ | ~~Foundations render-relevant subset~~ → **digantikan Fase G** | — | — | ⛔ Superseded |
| **G** | **Foundations FULL MIRROR** (generate dari reference): **355** primitive (22 ramp + extend + company/illustration) + **144** semantic GROUPED (system/brand/semantic/component/neutral/gradient/illustration/social/other, Light/Dark) + 12 text + 7 effect. Migrasi semua consumer `color/*`→grouped. | ✅ | ⬜ | 🟡 Harness hijau — menunggu eyeball |
| **I** | **Engine icon ASLI**: `icon` kind (field `glyph`) render glyph Tabler via `figma.createNodeFromSvg` (warna stroke bound per konteks via `bindStrokeColorOnly`); stub→placeholder (feature-detect); `src/icons.generated.ts` (30 glyph, di-commit, dari `scripts/gen-icons.mjs`) + `assert-icons` (validasi nama glyph headless) + fault-injection. | ✅ | ⬜ | 🟡 Harness hijau — eyeball nanti |
| **S** | **Showcase = bungkus component-nya sendiri** (BUKAN page terpisah ������� revisi user, page redundant dibuang). `src/render/showcase.ts` `buildShowcaseCard` dipanggil di `buildComponents`: set asli DIPINDAH ke dalam card = banner judul + 3 pill (V/P/N; N = `countInstances` struktural). Chrome plugin (bind token DS bila ada → themeable). `assert-showcase` (count) + fault-injection; idempoten via pluginData tag. | ✅ | ⬜ | 🟡 Harness hijau |
| **Icon comp** | **Icon jadi COMPONENT swappable** (revisi user): `design/components/icon.ts` (variant set 30 glyph), didaftar PERTAMA. Button/IconButton/Breadcrumb `instance` Icon + field baru `instance.iconColor` → `makeInstance.recolorIcon` override warna per-instance (putih di Filled). Swap glyph/warna tanpa ubah master. Verified: Button[Filled]=2 instance Icon, fill recolor+bound. | ✅ | ⬜ | 🟡 Harness hijau |
| Handover | **`design/templates/`** dibuat: 4 template siap-copy (variants/single/composite/page) + `README.md` HANDOVER (status, pola, sisa kerja) → dev/AI berikutnya lanjut seamless. Pointer di `design/README.md`. | n/a | n/a | ✅ Done |
| Showcase v4 | **Label overlap FIXED**: lebar sel grid = max(varian, label) → label tak numpuk (regenerate tiap Run, bukan geser manual). Figma GRID API dievaluasi tapi ditolak: untuk label sejajar perlu kolom lebar-tetap (GRID auto-size kolom → malah misalign) + signature `setGridChildPosition` tak bisa diverifikasi headless (gagal-diam = risiko). | ✅ | ⬜ | 🟡 Harness hijau |
| Showcase v3 | **Redesign + label sumbu** (feedback user): varian disusun **grid 2D MANUAL** (prop[0]→kolom, prop[1]→baris) di dalam set, lalu **yellow axis labels** (`Type:`/`State:`) ditaruh mengelilingi grid dalam block dashed (set tetap 1, tak redundant). 1-axis>8 (Icon) → wrap grid tanpa label (compact). Antar-card **kiri→kanan**. Tiap card: **description + when-to-use**. `styleVariantSet` → set manual; `assert-variant-layout` → cek grid tak menumpuk. Verified: Button 5×3 + 8 label; Icon 6×5. | ✅ | ⬜ | 🟡 Harness hijau |
| C1-rework | Rework tiap atomic sesuai screenshot + glyph asli (instance Icon) + desc/usage. **DONE: Button 15, IconButton 15, CustomButton (folder+chevron), SplitButton 9 (inline+divider), Breadcrumb (segmen+icon), Icon (30 glyph).** **DONE jg: Chip 15, StatusChip 11, Toast 10, Input 12, Textarea 4, RichTextEditor 4, FormInputField 8, FormControlMaster 16 + FormControl 5 grup (serap Checkbox+Switch).** DONE jg: RangeSlider 2 (v12), ContextMenuItemMaster 16 (v13), ContextMenu Used 5 (v14), **Tabs 7 (v15)**. **v16: glyph 30→46 → RichTextEditor toolbar ikon asli + Password Hide eye-off.** (Avatar/Alert/Card sudah direkonsiliasi/dihapus.) | 🟡 | ⬜ | ⬜ **In progress** |

**Fase G — validasi:** `npm run check` hijau (`tokens(colors=487, numbers=19, text=12, effects=7)`); determinism harness `B782D0FA479B476844F51CEA61BD8037`, code.js `C49DBF3391C24E366A2FAAD8CF2F8968`; toy tetap hijau (universalitas utuh). Generator: `scripts/gen-foundations.mjs` (re-runnable); migrasi nama: `scripts/rename-tokens.mjs` (one-off). Engine hardcode → `component/set-border` (layout.ts + toy.json), `checkFillRoles` regex + harness #5 di-update.

### Cara tes manual Fase G (cepat — opsional, atau tunggu showcase)
Build → import → **▸ Run Foundations** (atau **⚡ Generate all**). **Lolos jika Local variables MIRROR aslinya:**
- `1. Primitives` → **semua palet** (slate/gray/zinc/neutral/stone/red/orange/amber/yellow/lime/green/emerald/teal/cyan/sky/blue/indigo/violet/purple/fuchsia/pink/rose + extend + company + illustration + base) ter-folder.
- `2. Theme` → folder **system/ brand/ semantic/ component/ neutral/ gradient/ illustration/ social/ other/** (mode Light/Dark).
- `3. Dimensions` 10 `space/*`. **Local styles** 12 text + 7 effect.
- Komponen lama tetap render (warnanya tetap benar walau nama token berubah).

> Catatan: komponen masih versi LAMA (belum sesuai screenshot) — itu di-rework di Fase I/S/C1-rework. Eyeball Fase G fokus ke **Local Variables** saja.

### Fase C1-a — 5 komponen tombol/navigasi (harness hijau)
**Ditambah/upgrade:** **Button** (5 type × 3 state = **14 varian**), **IconButton** (10 varian),
**CustomButton** (2), **SplitButton** (5, **KOMPOSIT**), **Breadcrumb** (2, **KOMPOSIT**). Komposit dibangun
via **nested `instance`** — body komponen meng-`instance` Button/IconButton/CustomButton yang dibangun lebih
dulu (urutan registry hormati dependensi). **Kapabilitas baru, terbukti bekerja.** Button/IconButton
di-upgrade in-place: instance lama di page tetap resolve (`propsMatch` subset → `{type:Filled}` ⇒ Filled/Default).
Disabled pakai `color/muted` (bukan token text-role) demi invariant **bg ≠ foreground**.

**Assertion baru `test/assert-composites.ts` (cek #9b):** komponen yang nge-nest `instance` wajib RESOLVE
(bukan frame `missing:`) + jumlah instance ter-render == ter-deklarasi (gagal-diam tak ketangkap paint/layout
assertion). Fault-injection: arahkan instance SplitButton ke komponen palsu → **10 error** (`missing:BogusBtn`
+ `declared 2 rendered 1` ×5 varian) → restore → hijau.

**Validasi:** `npm run check` hijau — `components=13 | variants=50 | bindings=417`. Determinism harness
`F34F9E09E61590019D8FF7E75964C03A`, code.js `06EBB193E8DB928697485D66920AC271`. Komposit terverifikasi via
skrip introspeksi sekali-pakai (SplitButton 2 instance/varian, Breadcrumb 3, override `Action`/`Home`/`Library`/`Current`
masuk). Toy tetap hijau (universalitas utuh).

### Cara tes manual C1-a (sekalian eyeball Fase F)
Build (`npm run build`) → import → **⚡ Generate all** (atau Run Foundations → Run Components). Buka **DSG · Components**. **Lolos jika:**
- **Button** = variant set (border ungu putus-putus) berisi **14 varian** (Filled/Outlined/Tonal/Elevated/Ghost × Default/Hover/Disabled): Filled biru, Hover biru lebih gelap, Disabled abu+teks abu; Outlined border biru; Tonal biru-muda; Elevated putih+shadow; Ghost transparan.
- **IconButton** = 10 varian (kotak ikon placeholder), pola warna sama.
- **CustomButton** = 2 varian (Default abu-surface, Hover abu lebih gelap), teks netral.
- **SplitButton** = 5 varian; tiap varian = tombol **"Action"** + tombol ikon berdempet 2px — **dua INSTANCE nyata** (wajik ungu di layer panel).
- **Breadcrumb** = 2 varian; deretan **Home › Library › Current** (segmen = INSTANCE CustomButton; Brand: segmen terakhir tombol **Tonal**).
- **Binding hidup:** Light↔Dark + Standard↔Compact → semua ikut berubah. **Idempotent:** Run lagi → tak dobel.
- 8 komponen lama (Input, Checkbox, Switch, Chip, Avatar, Alert, Card, Toast) tetap normal; **DSG · Sample** tetap utuh (Button "Save changes"/"Cancel"; IconButton header kini varian Filled).

> Catat kalau ada varian numpuk, komposit jadi kotak kosong/"missing", teks "Action/Home" tak muncul, varian salah, atau warna mentah.

## Cara tes manual P2 (user) — fokus: KOMPONEN + BINDING
Dua lapis. Lapis A wajib (mata di Figma), Lapis B opsional (developer).

**Lapis A — eyeball komponen Button di Figma:**
1. Figma desktop → **Plugins → Development → Import plugin from manifest…** → `dsg/manifest.json`.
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
1. Build `code.js`: `npm install` lalu `npm run build`.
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
1. Build `code.js`: `npm install` lalu `npm run build`.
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
2. **Komponen tidak grounded ke sumber asli + Badge mirip Button.** `examples/toy.json` dulu di-karang manual (token & komponen fiktif). Sekarang ditulis ulang **bersumber dari `reference/e-systems-tokens.json`**: nama & nilai token asli (Fustat/DM Mono, blue/gray/green/red, `space/*`, `stroke/*`, `radius/*`, semantic `color/*` Light↔Dark) dan komponen asli — **Button** (Filled/Outlined/Tonal) + **StatusChip** (Default/Success/Error, pill `radius/full`, warna semantic success/error). Badge tiruan dibuang.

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

## P4 — pages dari node `instance` (penempatan + override), terverifikasi headless
**Tujuan:** pass `buildPages` jadi first-class & terbukti — tiap node `instance` di page menempatkan **master yang benar (varian yang prop-nya match)** dan **override-nya benar-benar diterapkan**, bukan sekadar "terhitung resolved". Sebelumnya harness cuma menghitung `instancesResolved`/`unresolved`; tak ada yang membuktikan instance memilih varian yang benar atau override-nya nyata — celah persis "pages composed from components" yang dijual proyek ini.

**Yang ditambah:**
- **`PAGES` registry** (`src/registry.ts`) — `buildPages` kini menyimpan root tiap page ter-render (mirip `MASTERS`) supaya harness bisa mengintrospeksi pohon nyata, bukan cuma hitungan. (Dulu root dibuang → tak terverifikasi.)
- **`test/assert-pages.ts` (`checkPages`)** menegakkan per page: (a) root ada & non-empty; (b) jumlah node `instance` author == jumlah node **INSTANCE** ter-render, dipasangkan **1:1 urutan dokumen** (instance = leaf, tak menelusur ke dalamnya); (c) tiap instance resolve ke **varian yang benar** (`mainComponent` identik dgn varian yang prop-nya match; prop yang tak cocok varian mana pun di-flag — footgun authoring); (d) **override teks benar-benar diterapkan** ke text node instance.
- **`checkRawPaints` diperluas ke pages** (`test/assert-paints.ts`): invariant "no raw paint anywhere" dulu cuma mengunjungi `MASTERS` (karena bug raw-paint P3.1 pertama muncul di komponen) → kini juga mengunjungi `PAGES`. Pelajaran: kalau nulis "no X **anywhere**", assertion-nya harus benar-benar mencakup semuanya.
- **Renderer (`specnode.ts`) tak diubah** — logika `makeInstance` (resolve varian via `propsMatch`, set `mainComponent`, terapkan `overrides.text`) sudah benar. P4 murni verifikasi + plumbing. (Echo dosa #2 DSG lama: kode benar tapi tak terbukti → P4 menutupnya untuk pages.)

**Harness:** wired sebagai cek #11 di `test/harness.ts`. Fault-injection lolos: (a) `makeInstance` diubah abaikan prop (selalu varian 0) + skip override → **7 error** (3 `resolved to the wrong variant` + 4 `text override not applied`); (b) suntik raw fill `#FF0000` di page root → **1 error** `raw fill #FF0000 not bound` (membuktikan kunjungan paint ke pages — sebelum P4 ini lolos diam-diam). Restore → hijau. Deterministik (md5 di §Status). Summary: `components=2 [Button, StatusChip] | variants=6 | bindings=59 | pages=1, instances=4`.

### Cara tes manual P4 (sekalian eyeball P3 di page Components)
1. Build `code.js`: `npm install` lalu `npm run build`.
2. Figma desktop → **Plugins → Development → Import plugin from manifest…** → `dsg/manifest.json` → **Run generator**.
3. Buka page **DSG · Sample**. **Lolos jika:**
   - Ada **4 instance** tersusun ke bawah: **Button Filled** “Get started”, **Button Outlined** “Learn more”, **StatusChip Success** “Active”, **StatusChip Error** “Failed”.
   - Tiap instance adalah **INSTANCE asli** (ikon wajik/diamond ungu di layer panel), bukan frame biasa — artinya benar-benar nempel ke master di page Components.
   - **Override teks** kelihatan: teksnya “Get started/Learn more/Active/Failed”, bukan teks default “Button/Status”.
   - **Varian benar:** Filled = isi biru solid + teks putih; Outlined = fill putih (Light)/gelap (Dark) + border & teks biru; Success = pill hijau; Error = pill merah.
4. **Cascade hidup:** buka **DSG · Components**, ubah master (mis. ganti mode Light↔Dark / Standard↔Compact) ��� instance di **DSG · Sample** ikut berubah (karena instance, bukan salinan mati).
5. **(P3 sekalian)** di **DSG · Components** pastikan **Button** (set Filled/Outlined/Tonal, border ungu putus-putus terikat variable) & **StatusChip** (Default/Success/Error, pill) tampil berjajar tanpa menumpuk; semua prop ber-token = ikon variable.

> Kalau ada instance yang jadi frame kosong/“missing”, teks override tak muncul, atau varian salah (mis. minta Outlined dapat Filled), catat detailnya — itu yang kuperbaiki sebelum P5.

## P5 — `buildPages` multi-page (semua page) + idempotent
**Tujuan:** `buildPages` terbukti menangani **N page** (bukan cuma 1), tiap page jadi page Figma sendiri tanpa tabrakan, dan **re-run tak menduplikasi page** (user klik Run berulang).

**Yang ditambah:**
- `examples/toy.json` kini punya **2 page**: **Sample** (col 4 instance) + **Showcase** (nested: header text + 2 row berisi Button Filled/Tonal & StatusChip Success/Default) — membuktikan multi-page + instance nested + varian Tonal/Default ikut ke-cover. Total `pages=2, instances=8`.
- Harness cek **#12**: tiap schema page → page Figma bertag sendiri (`DSG · <name>`), jumlah = 1 (Components) + N. Cek **#13**: re-run `buildPages` **reuse** page by tag+name (jumlah page tak bertambah). `assert-pages` (P4) otomatis ikut memverifikasi page ke-2.

**Harness:** fault-injection lolos: (a) loop page di-`break` (cuma page pertama) → 3 error (`Showcase produced no rendered root` + tagged page hilang + count salah); (b) `createTaggedPage` reuse dimatikan → re-run `4 -> 6` (page terduplikasi). Restore → hijau. Deterministik: `code.js` md5 `0B93ACBA…`, output harness md5 `016222fd…`.

> **✅ Sweep idempotent-tokens (DONE, sebelum P6):** dulu pages idempotent tapi token/styles belum — `buildTokens` bikin koleksi baru tiap Run → `1. Primitives` dst dobel saat re-run. Fix: `buildTokens` kini **reuse by name** (cari local collection/variable/style via `getLocal*Async` dulu, create cuma kalau belum ada; modes direkonsiliasi by name). Two-sided: stub diberi `getLocal*Async` + `variableCollectionId` → harness cek **#14** reproduksi bug (collections 3→6, variables 50→100, styles 1→2) lalu hijau setelah fix. Deterministik (code.js `496BC25A…`).

> **🐛 Fix (ketemu di tes manual P5): override teks instance.** Instance tetap nampilin teks default master ("Button"/"Status"), override gagal diam-diam di Figma asli — Golden Rule #4: `makeInstance` set `characters` tanpa `loadFontAsync`. Two-sided fix: stub kini menegakkan rule #4 (harness reproduksi 8 error, Sample+Showcase) + `makeInstance` kini `loadFontAsync(t.fontName)` sebelum set. Hijau. (Bug sejak P4; baru ketahuan P5.)

### Cara tes manual P5
1. Build `code.js`: `npm install` lalu `npm run build`.
2. Figma desktop → **Plugins → Development → Import plugin from manifest…** → `dsg/manifest.json` → **Run generator**.
3. **Lolos jika** ada **2 page** hasil generate: **DSG · Sample** (4 instance: Button Filled/Outlined + StatusChip Success/Error) **dan** **DSG · Showcase** (judul "Showcase" + baris Button "Save"/"Cancel" + baris StatusChip "Done"/"Idle"). Kedua page muncul di daftar pages, masing-masing berisi konten benar (bukan kosong / bukan ketuker).
4. **Idempotent (page + token):** klik **Run generator lagi** → (a) **jumlah page TIDAK bertambah** (tak ada "DSG · Sample (2)"); (b) buka **Local variables** → tetap **3 koleksi** (1. Primitives / 2. Theme / 3. Dimensions), tak ada "1. Primitives 2" atau variable/style dobel.
5. Instance tetap nyata (wajik ungu), override teks tampil, varian benar; ganti mode Light/Dark + Standard/Compact → ikut berubah.

> Kalau ada page hilang, ketuker, kosong, atau **dobel saat re-run**, catat — kuperbaiki sebelum P6.

## P6 — real data E-Systems + 10 komponen real ("simple thing that works") + sweep P6.1
**Tujuan:** buktikan engine universal dgn design system **nyata** — token & komponen E-Systems asli di-author sbg SpecNode, di-render lengkap. Milestone "simple thing that works".

**Yang ditambah:**
- **Sistem desain E-Systems** (saat P6 di `examples/e-systems.json`; kini dimodularisasi ke **`design/`**, grounded ke `reference/e-systems-tokens.json`): Fustat/DM Mono, palet Tailwind (gray/blue/green/amber/red/sky/violet + `base/white`), semantic Light↔Dark (text/surface/border/brand/success/warning/error/info), spacing 3xs..xxl (Compact lebih rapat), stroke/radius, 5 text style, 2 shadow. **63 colors, 13 numbers, 5 text, 2 effects.**
- **10 komponen real (SpecNode):** Button (Filled/Outlined/Tonal), IconButton, Input (Default/Error), Checkbox (Off/On), Switch (Off/On), Chip (Brand/Success/Warning), Avatar, Alert (Info/Success/Error), Card, Toast (Info/Success/Error). **21 varian, 233 binding.**
- **2 Figma page:** auto **`DSG · Components`** (showcase) + 1 sample **`DSG · Sample`** (layar Settings yang menyusun ke-10 komponen via instance — 13 instance, semua override + varian).
- **Plugin** (`main.ts`) render `design/`; harness default = `design/`; `npm run check` verifikasi **`design/` DAN toy** → universality terbukti.

**Sweep P6.1 (dari tes manual user — 2 cacat visual):**
1. **Folder text style kacau** (sebagian di root, sebagian di folder; bold styles tampil `12/Auto`). Fix: semua nama style jadi `group/variant` (satu `/`) → grouping konsisten; `createTextStyle` kini `loadFontAsync` + map weight benar (700→Bold) → size/lineHeight apply. Guard: naming invariant di `assert-tokens` (tiap token wajib ber-`/`, no root-level).
2. **Teks Card overflow** (keluar dari card). Akar: text hug (`textAutoResize=WIDTH_AND_HEIGHT`) + `add()` tak bisa FILL text yang width-nya auto. Fix: `add()` set `textAutoResize=HEIGHT` sebelum FILL (wrap); text panjang + divider pakai `width:"fill"`. Guard: `assert-text` (FILL text wajib HEIGHT).

Fault-injection lolos: HEIGHT dimatikan → 10 error overflow; token tanpa `/` → naming error. Restore → hijau. Deterministik (code.js `F79B413D…`, harness `60ba3c81…`). Semua assertion P1–P5 + idempotency tetap jalan atas data nyata.

### Cara tes manual P6
1. Build `code.js`: `npm install` lalu `npm run build`.
2. Figma → **Plugins → Development → Import plugin from manifest…** → `dsg/manifest.json` → **Run generator**.
3. **DSG · Components** — **10 master berjajar tanpa numpuk:** Button, IconButton, Input, Checkbox, Switch, Chip (pill), Avatar (bulat), Alert (banner, teks wrap), Card (teks wrap, shadow), Toast. Tiap set multi-varian ber-border ungu putus-putus (terikat variable).
4. **Styles rapi (fix P6.1):** panel **Local styles** → text styles semua **di dalam folder** (title/body/label), tak ada yang nyangkut di luar; ukuran tiap style benar (bukan `12/Auto`). **Variables** semua ter-folder (color/space/stroke/radius).
5. **Tak ada overflow (fix P6.1):** teks panjang (Card body, Alert body) **wrap** di dalam kontainer, tidak keluar.
6. **DSG · Sample** — layar "Settings": header (judul + IconButton), Avatar + nama, Chips, Card, 2 Input, Checkbox, Switch, Alert, 2 Button, Toast — semua INSTANCE, teks = override.
7. **Binding hidup:** ganti **Light↔Dark** & **Standard↔Compact** → warna & jarak berubah. **Idempotent:** Run lagi → page & koleksi TIDAK dobel.

> Kalau ada komponen hilang/menumpuk, style nyangkut di root, teks overflow, prop nilai lepas, override tak muncul, atau mode tak berefek — catat + screenshot.

### Cara tes manual — UI (3-tab + Advanced)
Setelah `npm run build` + import manifest, buka plugin:
1. **Default simpel + gating + confirm:** awalnya tab **Components/Pages** ter-lock (hint "Run Foundations/Components first"). Tab **Foundations** → klik **▸ Run Foundations** → **confirmation modal** → Confirm. Cek **Local variables**: 3 koleksi, **belum** ada komponen/page. Components kebuka → **▸ Run Components** (page **DSG · Components** terisi) → Pages kebuka → **▸ Run Pages** (**DSG · Sample** terisi). Dot tiap tab hijau. (Tak perlu sentuh preset/advanced sama sekali.)
2. **⚡ Generate all** (1 baris di header) → confirm → semua ke-generate sekali jalan; klik lagi → **tidak** dobel.
3. **ⓘ Info modal:** klik **ⓘ** → muncul modal berisi deskripsi plugin, manfaat, cara pakai, author **@alamehan** + link **alamehan.github.io** → Close.
4. **Advanced (custom) — komponen baru + AKUMULASI:** tab **Components** → buka **Advanced** → **Preset** "Badge (notification pill)" (textarea terisi) → **✓ Check** → **VALID ✓** → **▸ Run Components with custom** → **Badge** muncul di samping 10 base. **Lalu** Preset "Stat (metric card)" → Run with custom → **Stat muncul DAN Badge tetap ada** (akumulasi; tak ada yang ke-wipe). Re-run preset yang sama → tak dobel (update in place). (Ini bug yang diperbaiki.)
5. **Advanced — page baru pakai komponen base:** tab **Pages** → Advanced → Preset "Dashboard (uses existing components)" → Check → **Run Pages with custom** → page **DSG · Dashboard** (Chip+Button+Card+Alert base); **DSG · Sample tetap ada**.
6. **Override tema + PERSISTENCE (bug yang diperbaiki):** Generate all dulu (brand biru). Tab **Foundations** → Advanced → Preset "Theme: brand → green" → Check → **Run Foundations with custom** → variable brand jadi **hijau** (komponen yang sudah ada langsung ikut hijau, live). **Lalu klik ▸ Run Components (base)** → **harus TETAP hijau** (TIDAK balik ke biru). Begitu juga Run Pages. (Inti fix: Run Components/Pages tak me-reset foundations.) Hanya **⚡ Generate all** yang balikin ke base biru.
7. **Confirm modal informatif:** tiap modal Run menjelaskan PERSIS apa yang berubah & apa yang aman (mis. "Run Components → bangun komponen saja; foundations & pages tak tersentuh").
8. **Check menangkap error:** tab Components Advanced → ubah `fill` jadi `["color/ngaco","#000"]` → **Check** → **warning** "unknown color token". Hapus `variants` sebuah komponen → **Check** → **error struktural** (Run ditolak). Foundations: tambah number tanpa prefix (mis. `"elevation/1"`) → **warning** scope-prefix.

> Kalau gating salah, modal tak muncul, preset tak scoped per tab, Run base vs custom ketuker, atau input custom tak ter-merge ke foundations — catat + screenshot.

## Arsip tes manual yang sudah lolos
- **P0** — import → Run → notif + ringkasan + page Components/Sample. ✅ 27 Jun 2026.
- **P1** — Local variables: 3 koleksi, mode Light/Dark + Standard/Compact, semantic = alias. ✅ 27 Jun 2026.
- **P2** — Button variant set rapi (auto-layout, border putus-putus), semua prop bound. ✅ 27 Jun 2026.
- **P3** — semua komponen ter-build (Button set + StatusChip), border variant-set terikat, Compact nyata, scope benar. ✅ 27 Jun 2026.
- **P4** — page DSG · Sample: 4 instance resolve ke varian benar + override teks diterapkan; cascade hidup. ✅ 27 Jun 2026.
- **P5** — multi-page (Sample + Showcase) + fix override teks instance (font load) + idempotent token/page (re-run tak dobel). ✅ 28 Jun 2026.

## Cara kerja tiap fase (alur deliver)
1. AI tulis kode + harness untuk fase itu, **validasi internal berulang** sampai harness hijau & stabil.
2. AI deliver: file siap-import + **instruksi tes manual yang ringkas & jelas**.
3. User tes manual di Figma (minimum effort).
4. Lolos → tandai Done, lanjut fase berikutnya. Gagal → AI perbaiki, ulangi.
5. `docs/MEMORY-AND-PLAN.md` + `docs/06-roadmap.md` di-update tiap akhir fase.

## Prinsip eksekusi
- **Minimum effort untuk user, maximum quality untuk hasil.** Praktis, efisien, efektif.
- Satu core tipis; tiap fitur baru idealnya = "lebih banyak data" atau "satu node kind baru".
