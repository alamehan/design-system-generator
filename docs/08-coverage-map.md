# 08 — Coverage Map + Rencana Penuntasan Bertahap

> ⭐ **INI SATU-SATUNYA TRACKER STATUS YANG HIDUP.** Mau tahu "udah sampai mana / next apa?" → **baca file ini saja.**
> Doc lain: `00–05` = spec/arsitektur (jarang berubah) · `06-roadmap` & `MEMORY-AND-PLAN` = **arsip sejarah P0–P6**
> (jangan dipakai untuk status terkini) · `07-full-system-map` = peta inventaris + remap token (referensi).
> Cara nambah komponen → `design/templates/`. Verifikasi state file → `STATE.md` (fingerprint).

> **Tujuan file ini:** mengubah "chaos" jadi peta yang bisa dilacak. Reference `reference/e-systems-tokens.json`
> (74 entri komponen + 4 sample page) = acuan mentah. Folder `design/` = hasil olahan (data murni).
> File ini melacak **apa yang sudah diproses, apa yang belum, dan urutan mengerjakannya** (leaf → atas,
> hormati dependency `subcomponents`). Aturan Done tetap: **harness hijau + fault-injection + determinism + eyeball user**.
>
> Update file ini tiap ada progress. Sumber kebenaran status = `design/components/index.ts` (yang benar-benar
> ter-registrasi), bukan ingatan.

## 🔧 FIX PREVIEW height:"fill" COLLAPSE (4 Jul, putaran 15) ✅
- **Bug (berantakan.png): di PREVIEW page cuma render sampai context bar, sisanya blank — tapi Generate
  ke Figma BENAR.** Jadi murni bug previewer (`src/preview/view.ts`), bukan engine. Akar: `height:"fill"`
  di kolom dipetakan ke `flex:1 1 0 + min-height:0`; di parent kolom HUG-height (page tak punya tinggi
  definit), flexbox meng-collapse anak ke 0 → content area 0px, keklip `overflow:hidden`, hanya band
  pertama tampak. **Fix: `flex:1 0 auto`** (basis = konten; grow hanya jika parent punya ruang) — persis
  makna Figma "fill = minimal seukuran konten, membesar bila ada ruang". WIDTH:fill tetap `1 1 0`
  (root row punya lebar definit 1366). Test preview A3 (kolom height:fill ≠ collapse); fault-injected.
- **Catatan untuk previewer ke depan:** hindari `min-height:0`+`flex:...0` untuk fill vertikal di chain
  yang parent-nya bisa hug — pakai basis auto. (Ini limitasi flexbox, bukan Figma.)

## ✅ STATUS RINGKAS (per 3-4 Jul 2026) — STABIL, SIAP RILIS
> **33 komponen · 291 varian · 4485 binding · 1 full page ("Candidate Pipeline") · 5 preset.** `npm run
> check` hijau + deterministik. STATE ROOT terakhir di `STATE.md`. UI 2-tab (Core + Advanced) dgn live
> preview & Guide 2-tab. User sudah eyeball & lolos s/d putaran 12 (anomali icon layout-grid difix di 13).
>
> **NEXT (belum dikerjakan):** sisa 11 sample full page benchmark (Index 2–4, Form Wizard, 2 Full-Screen
> Modal, Side-Panel Detail) — pakai formula di **📖 Guide → Page formulas** / bagian "PAGE FORMULAS"
> Copy-for-AI. **Contoh nyata yang sudah jadi = page "Candidate Pipeline"** (juga preset "+ Add" & dirujuk
> di tab Page formulas — pelajari itu). Deferred (sadar): DataTable master terkomposisi · ScrollBar ·
> HeaderDocViewer/VideoPlayer/TextEditor zones · InteractiveFlow (26 overlay) · NotificationCard dkk.
> Cara nambah → `design/templates/`.
>
> **Catatan folder:** `design-system-master/` (paket referensi benchmark) bersifat TEMPORARY & sudah
> DIHAPUS user — spesifikasinya sudah di-author ulang ke `design/`, jadi tak ada yang meng-konsumsinya.
>
> **Putaran (terbaru → lama):** 13 fix anomali icon (iconBtn wajib iconColor pasca-swapComponent) · 12
> audit vs benchmark asli + Guide 2-tab · 11 iconGlyph via swapComponent + fix kebocoran glyph · 10 page
> 100% instance + sidebar dark-mode-stable · 9 kontrak kanvas 1366×≥768 + height:fill · 8 full page #1 ·
> 7 audit-fix (ContextMenu/TableRow/showcase notion-like) · 6 tier layout C2 (+10 komponen) · 1–5 UI
> Advanced/preview/rehydrate. Detail tiap putaran di bawah.

## 🆕 UI ITERASI 2 + FIX TEMUAN USER (3 Jul 2026) ✅ harness DONE, eyeball Figma PENDING

**UX rework (dari feedback user):**
- **Tab layer dilebur → tab `Core`**: 4 kartu berurutan (1 Foundations · 2 Components · 3 Pages ·
  ⚡ Generate all di bawah), tiap kartu deskripsi singkat + ▸ Run + badge "✓ generated". UI = 2 tab saja
  (Core · Advanced). Gating & confirmation modal tetap.
- **Preview default = scope `Document`** (bukan All): cermin dokumen user lintas 3 layer sekaligus —
  token-nya (nilai hasil resolve engine, difilter by name), komponen-nya, page-nya. "Aku ketik komponen →
  langsung kelihatan." Scope `All` tetap ada untuk browsing seluruh sistem. Segmented tinggal 2 pilihan
  (Document · All — per-layer scope dihapus dari UI; `tokens|components|pages` masih ada di model untuk test).
- **⚡ Generate mengikuti scope**: `Document` → stage baru **`"document"`** di `main.ts` (commit persis
  layer yang ADA di dokumen, urut foundations→components→pages via `runCustom*` aditif; reply membawa
  `layers` supaya UI unlock gate dengan jujur — dokumen ber-token = foundations generated). `All` →
  `runAll(mergeDoc(base, overlay))`. Gating Generate dinamis mengikuti isi dokumen.
- **📖 Guide modal** di Advanced (tombol di samping judul editor): tutorial lengkap authoring JSON
  (dokumen/merge, tokens, components, SpecNode grammar, override instance, golden rules, contoh utuh,
  **inventaris LIVE** dari base doc). Tombol **⧉ Copy for AI** menyalin seluruh kontrak + inventaris
  KOMPLET (semua nilai props tiap komponen, semua token, semua glyph Icon) sebagai teks → tempel ke AI
  mana pun → AI bisa langsung menghasilkan dokumen valid. (Build dari `BASE_DOC` yang dikirim `init` —
  selalu sinkron dengan design/ terbaru, bukan hardcode.)

**Fix temuan user (semua direproduksi red → fix → green):**
- **temuan_2 (Tabs Basic* button pertama gelap):** `recolorIcon` (`src/render/specnode.ts`) dulunya
  merecolor SEMUA fill/stroke di instance — pada instance komposit (Tabs menaruh instance Button/IconButton
  Elevated) fill putih root ikut ketimpa ink. Kini hanya subtree bernama `icon`/`icon:<glyph>` yang
  direcolor (`recolorGlyph`). Test H di `test/preview.ts` (red dulu: "must stay WHITE, got rgba(75,85,99)").
- **temuan_1 (Dropdown List G label ketinggian; Menu Extended juga):** biang = frame kosong `width:"fill"`
  ("grow spacer") di `labelRow`/`extRow` `context-menu.ts` — frame tanpa anak TIDAK bisa hug di Figma asli
  (nyangkut ~100px). Diganti `align ["SPACE_BETWEEN","CENTER"]`. **Engine guard baru:** `checkDoc` warning
  "grow-spacer hack" untuk pola ini (test R di staged.ts; base harus bersih — test E menjaga).
- **Jarak antar-variant ContextMenuUsed kejauhan:** showcase vertical-list (`src/render/showcase.ts`)
  dulunya pakai cell seragam setinggi varian TERTINGGI (~600px utk Dropdown G) → gap raksasa. Kini baris
  ditumpuk KUMULATIF pada tinggi masing-masing varian + gap 20. `assert-variant-layout` di-upgrade dari
  cek titik-identik → **cek overlap bounding-box** (fault-injected: yCur+=1 → red overlap).
- Stub fidelity: (dari sesi sebelumnya) `visible` masuk SCALAR_KEYS deepClone.

**AUDIT vs BENCHMARK ASLI + GUIDE 2-TAB (3 Jul, putaran 12) ✅ harness DONE, eyeball PENDING:**
- **Baca pixel `Sample Pages Index - 1.png` (yang dikloning) — sebelumnya cuma diinfer.** Temuan user
  ("icon ada itemnya, birunya aneh") = **status pill di tabel benchmark itu TEKS BERSIH berwarna**, tanpa
  bolt kiri / info kanan. Punyaku menampilkan ⚡bolt + teks + (i) — bolt di pill biru (Submit to KAM/
  Interview) itu yang aneh. **Fix: `statusCell` → StatusChip `hide:["Icon"]`** → pill teks bersih persis
  benchmark. (Matching % pill sudah hide Icon dari sebelumnya — sudah benar.)
- **Guide modal → 2 TAB:** Tab 1 = **📘 Authoring** (referensi lama). Tab 2 = **🧩 Page formulas** —
  resep meracik full page benchmark: kontrak kanvas 1366×≥768 · app shell (Sidebar height:fill + AppBar
  + content surface-soft) · band putih SPACE_BETWEEN · **tabel column-major** (stack kolom lebar-tetap,
  header+cell width:fill, jumlah lebar = inner width) · aturan **instance-first** (jangan gambar ulang
  look-alike) · 4 blueprint (Index/Wizard/Modal/Side-Panel). **⧉ Copy for AI** kini mengekspor KEDUA tab
  + inventaris → AI bisa belajar pattern & menghasilkan page lain. Switch tab via `.gtab`/`.gpane`.
- `npm run check` HIJAU (instances=74). STATE ROOT `956746465258112b`.
- **Eyeball:** status pill kini teks bersih berwarna (tak ada bolt/info); Guide → 2 tab berfungsi, Copy
  for AI berisi formula; 1:1 vs benchmark.

**ICON-SWAP BENAR (swapComponent) + KEBOCORAN GLYPH (3 Jul, putaran 11) ✅ harness DONE, eyeball PENDING:**
- **Bug user (hasil_4): tumpukan glyph orphan di halaman aktif.** Akar: `iconGlyph` v1 me-REPLACE node
  glyph di DALAM instance (insert/remove) — di Figma asli itu **THROW** (node dalam instance tak boleh
  di-restrukturisasi), jadi swap gagal diam-diam DAN glyph pengganti yang terlanjur dibuat bocor jadi
  orphan di currentPage. **Fix (jawaban pertanyaan user "swap variant icon kan?"): `swapComponent`** pada
  nested Icon INSTANCE — override first-class yang DIizinkan Figma (persis "tuker variant icon"). Di
  stub/preview (clone tanpa swapComponent) → fallback RENAME node glyph (preview render by-name, visual
  sama; nol node dibuat → nol kebocoran). `insertChild` di stub dibuang dari jalur ini.
- **Swap hanya glyph PERTAMA** (ikon konten): glyph anatomi di ekor (chevron/x Chip, chevron SplitButton)
  TIDAK ikut berubah — dulu semua glyph ke-swap. Test preview D2 (IconButton→settings) + D3 (Chip SM-2:
  first→folder, trailing tetap chevron-right); fault-injected 2× (swap dimatikan → "got icon:plus";
  swap-semua → "trailing got icon:folder").
- **Page**: Urgent/Hard chip kini `iconGlyph` alert-triangle/bolt (bukan default). Semua icon di page &
  komponen kini glyph yang RELEVAN, bukan plus/bolt seragam.

**PAGE = 100% KOMPOSISI INSTANCE + SIDEBAR DARK-MODE (3 Jul, putaran 10) ✅ harness DONE, eyeball PENDING:**
- **Kritik user (hasil_1/2, valid & keras): page menggambar ulang affordance yang MASTERNYA SUDAH ADA**
  (icon button, action dropdown, chips digambar sebagai frame lokal). Diperbaiki total — sekarang SEMUA
  dari instance: context chips = **Chip(Neutral MD-2)** (override text + `hide:[2]` buang glyph kanan) ·
  Urgent/Hard = **Chip(Neutral SM-2)** (recolor fill putih + iconColor error) · Action & Bulk Action =
  **SplitButton(Outlined)** override text · SEMUA tombol ikon = **IconButton(Outlined/Tonal)** ·
  close merah = IconButton Tonal recolor error-surface + iconColor error · pill matching % =
  **StatusChip** override "95%" + `hide:["Icon"]` (pill teks berwarna) · status = StatusChip. Satu-satunya
  frame page di tabel = CHROME sel 48px di sekitar chip yang bervariasi per baris (pola reference).
- **Enabler engine: override instance BARU `iconGlyph`** (`src/render/specnode.ts` `swapIconGlyphs`) —
  swap SEMUA glyph icon di instance, in-place & same-size (kembaran data dari workflow Figma "swap
  nested Icon"; IconButton mendeklarasikan Icon sebagai properti swappable). Jalan SEBELUM `iconColor`.
  Stub +`insertChild(index)` (API Figma asli — fidelity). `assert-icons` diperluas: validasi
  `props.glyph` instance Icon DAN `iconGlyph` (no-halu). Test preview D2 (swap → `icon:settings`);
  fault-injected (swap dimatikan → merah "got icon:plus"). Terdokumentasi CLAUDE/design-README/Guide.
- **Sidebar dark mode rusak** (shell jadi putih, ikon hilang): akar = `neutral/pure-black`/`pure-white`
  itu token FLIP antar mode. Fix: shell → `component/embed-darken` (true-gray/950 KEDUA mode), ikon →
  `component/embed-text` (putih KEDUA mode); sidebar-background/-active memang sudah mode-stable.
  RULE BARU: permukaan yang harus tetap gelap di dark mode WAJIB pakai token mode-stable.
- **"Masih kosong / row cuma 3"**: tabel kini **7 baris kandidat** (sesuai "1 of 7" benchmark) dengan
  variasi status (Applied/Submit to KAM/Interview/Offer Sent/Hired/Rejected/On Hold) & matching 3 tone;
  konten kini mengisi kanvas 768. `instances=74`, semua resolve. `npm run check` HIJAU penuh.
- **Eyeball:** light & dark — sidebar tetap gelap di dark mode; toolbar = IconButton beneran (glyph
  beda-beda via swap); Action/Bulk Action = SplitButton; chips konteks & Urgent/Hard = Chip; tabel 7
  baris penuh; bandingkan 1:1 dgn benchmark.

**PRESISI FULL PAGE + KONTRAK KANVAS (3 Jul, putaran 9) ✅ harness DONE, eyeball PENDING:**
- **Kontrak kanvas (aturan user, permanen): page = LEBAR PERSIS 1366px, TINGGI MINIMAL 768px** (boleh
  tumbuh ikut konten). Ditegakkan di test (`test/preview.ts` A2: width 1366px + minHeight 768px +
  sidebar stretch — fault-injected → merah).
- **Engine +1 fitur mungil: `height:"fill"`** (`src/render/specnode.ts`) — kembaran vertikal
  `width:"fill"`; `add()` memang sudah punya `fillH`, kini di-wire dari data. Dipakai: Sidebar rail
  full-height, content area mengisi sisa tinggi. Terdokumentasi di CLAUDE/design-README/Guide modal.
- **"DSG · Sample" & "DSG · Gradients" DIHAPUS** (permintaan user; file di-git-history). `pages=1`;
  assertion staged K/O/S dipindah ke "DSG · Candidate Pipeline".
- **Candidate Pipeline dipresisikan** (fix hasil render pertama): (a) tabel jadi **column-major** — 7
  kolom fixed-width NYATA (56 checkbox · 96 photo · 240 name · 240 position · 180 matching · 240
  status · 226 action = 1278 = lebar konten persis), sel di-stretch `width:"fill"` ke lebar kolomnya →
  checkbox/foto tak lagi 160px, chip "Submit to KAM" tak overflow; (b) **TableColumn kini ber-floor
  76px SERAGAM** di semua 11 tipe supaya kolom header sejajar; (c) sidebar nempel kiri (gap 0) dan
  full-height; (d) AppBar & band membentang penuh; (e) area konten surface-soft mengisi hingga dasar.
  `instances=44` semua resolve. `npm run check` HIJAU penuh.
- **Eyeball:** "DSG · Candidate Pipeline" @1366px — bandingkan 1:1 dgn benchmark; cek lebar kolom
  tabel proporsional, tak ada overflow, sidebar full-height, tinggi kanvas ≥768.

**FULL PAGE PERTAMA — "Candidate Pipeline" (3 Jul, putaran 8) ✅ harness DONE, eyeball PENDING:**
- **`design/pages/candidate-pipeline.ts`** — sample full page pertama (Fase C8 dimulai), faithful ke
  benchmark **"Sample Pages Index - 1.png"**: rail **Sidebar** + **AppBar**, lalu 4 band konten di
  surface-soft: (1) **context bar** — chips Job ID/Needed/Lack + pill Urgent (dot merah)/Hard (bolt) +
  Action ⌄ + icon chip + tombol close merah; (2) **pipeline** — judul job (Project Manager · PT. Huawei
  Device) + instance **Stepper(Stages)**; (3) **toolbar** — Bulk Action ⌄ + toggle
  FormControlMaster(Switch) "Recommended" + **Pagination(Compact)** + 4 icon chip outlined; (4) **data
  table** — header 7 kolom via **TableColumn** (OnlyCheckbox/OnlyTitle/FullSearch×2/FullSelect×2) dgn
  judul di-override, + 3 baris kandidat via **TableRow** (OnlyCheckbox/OnlyPhoto/TextLink/TextOnly/
  ActionDropdown). Dua sel yang BERVARIASI per baris (pill matching % semantic success/warning/error +
  StatusChip Default/Info/Success ber-override label) = komposisi level page dgn chrome sel TableRow —
  by design, persis cara reference memvariasikan sel. Total **53 instance**, semua resolve + override
  terverifikasi (`pages=3, instances=53`; harness hijau penuh).
- **Eyeball checklist:** page "DSG · Candidate Pipeline" — bandingkan side-by-side dgn screenshot
  benchmark: proporsi band, tabel 7×(1+3), pill matching 3 warna, status chip 3 tone, toolbar lengkap;
  sidebar rapat kiri; AppBar membentang.

**FULL AUDIT FIX PRA-FULL-PAGES (3 Jul, putaran 7) ✅ harness DONE, eyeball PENDING:**
- **Temuan user (result_1/2) — semua fix:**
  · **ContextMenuUsed kebanyakan item** (25 row!) → jumlah realistis: General 2×3, Checkbox search+3,
    Dropdown search+4, Grouped search+2×(label+2), Extended 4 row.
  · **TableRow overflow + terlalu tinggi** → cell dikompak (minHeight 56→48, pad y sm→xs) dan
    **ChipMulti overflow** fix: Chip di-`hide:["Icon"]` (chip teks kompak, muat di kolom 160px).
    Perlakuan sama di InfoBlock(BodyMDRichMulti).
- **Showcase dirombak NOTION-LIKE** (`src/render/showcase.ts`): banner ungu + 3 pill DIHAPUS → judul
  bold polos + SATU baris meta muted `"N Variants · N Properties · N Nested Instances"` (frasa persis
  dipertahankan — `assert-showcase` grep verbatim, fault-injected: "Vars/Props" → merah), deskripsi
  1 baris, "When to use —" jadi callout tipis di surface-soft, divider, grid varian tetap.
- **Audit kelengkapan vs 12 benchmark → 3 komponen pelengkap (30 → 33; variants 291; bindings 4485):**
  · **Stepper** (Navigation; catalog TIDAK punya stepper atom — DSG-authored, grounded ke benchmark):
    Horizontal (journey dots 1→4 + connector), Vertical (wizard: segmented progress + 5 step row),
    Stages (pipeline: sel count+label aktif brand-surface + pemisah chevron — pengganti banner chevron).
  · **FilterField** (composite-04, 5 tipe persis spec): header = instance InfoBlock(TitleMD) override +
    count-pill; body General/Date/Phone/MaxMin = instance FormInputUsed (Basic/Date Picker/Number),
    Slider = instance RangeSlider — komposisi persis anatomy spec.
  · **CandidateCard** (composite-08, Default+Example): Avatar LG + nama-link 2 baris + pill match/in/
    headline + rows kontak + InfoBlock(Experience)×2 + See More + result tags; border-strong +
    shadow/smooth per spec.
- **Verdict kesiapan full pages:** dengan 33 komponen ini seluruh 12 benchmark bisa dirakit sebagai
  komposisi page (journey-cell Index-2, option-card wizard, resume preview = komposisi frame+InfoBlock
  di level page — by design, seperti reference). Deferred tetap: DataTable master, ScrollBar,
  HeaderDocViewer/VideoPlayer/TextEditor zones, InteractiveFlow (26 overlay), NotificationCard dkk.
- `npm run check` hijau. **Eyeball checklist:** ContextMenuUsed ringkas; TableRow 48px tanpa overflow;
  showcase card baru (judul + meta text + callout); Stepper 3 bentuk; FilterField 5 tipe (slider &
  min-max); CandidateCard 2 varian mirip benchmark Index-3.

**FASE C2 — LAYOUT TIER UNTUK FULL PAGES (3 Jul, putaran 6) ✅ harness DONE, eyeball PENDING:**
- **Grounding baru:** user melampirkan **`design-system-master/`** (paket referensi lengkap: catalog +
  spec JSON per komponen `src/components/*.json` + foundations.json + **12 screenshot benchmark full
  pages** di `screenshot_benchmark/`). Analisis: benchmark = Index pages (AppBar + Sidebar + pipeline +
  toolbar + DataTable + Pagination), Form Wizard, Full-Screen Modal (Builder/Bulk), Side-Panel Detail.
- **Kesimpulan analisis: FOUNDATIONS SUDAH CUKUP** (mirror penuh — `component/sidebar-background`,
  `component/sidebar-active`, `component/flag-id-*`, shadow/ring lengkap; FormInputUsed sudah punya type
  Dropdown/Search/Date Picker). Gap murni di KOMPONEN layout/asset. Tambahan kecil: 3 glyph Tabler baru
  (`arrows-sort`, `chevrons-left`, `chevrons-right`) via gen-icons (33 total), masuk GLYPHS Icon (49).
- **10 komponen baru (20 → 30; variants 223 → 281; bindings 4150), semua grounded ke spec catalog:**
  · **Avatar** (asset-01) — 5 size token (XS24…XL128), placeholder persona (glyph user) — ilustrasi asli
    = aset gambar, di-swap per instance di Figma. Trik lingkaran: width + `minHeight` + CENTER.
  · **InfoBlock** (composite-01) — 10 type persis spec (TitleMD…Experience), unit label/value panel.
  · **Pagination** (layout-03) — Default (strip footer table: count + pager + items-per-page) & Compact
    (pill toolbar); tombol aktif brand+putih; pakai glyph chevrons-left/right utk first/last.
  · **TableColumn** (layout-10) — 11 type persis spec (OnlyTitle…FullDatePicker, ReplaceMe) — header cell
    160px surface-strong; filter mini-input/select/date inline; checkbox = FormControlMaster hide TEXT.
  · **TableRow** (layout-11) — 17 type persis spec (TextOnly…ReplaceMe): link brand, multi-line, indicator,
    currency, ChipStatus/ChipMulti (instance StatusChip/Chip), ActionIcons/Dropdown, checkbox/radio picker
    (FormControlMaster), OnlyPhoto (Avatar), EmptyValue.
  · **PanelSection** (layout-06) — 4 zone: HeaderTitle/HeaderOption/SubHeader(Tabs instance)/FooterDefault
    (Button instances, hide Icon). (HeaderDocViewer/BarVideoPlayer/TextEditor → deferred, milik embed viewer.)
  · **Panel** (layout-05) — SingleCard/MultiCard: shell border-strong, body surface-strong berisi card putih
    ber-InfoBlock, header+footer = instance PanelSection.
  · **Modal** (layout-07) — DefaultSystem (body surface + card putih) / DefaultBrowser (body putih), shell
    shadow/md + zone PanelSection. (Full-screen & side-panel benchmark = komposisi PAGE dari zone ini.)
  · **AppBar** (layout-01) — wordmark teks "Elabram" + accent mark orange (logo asli = aset gambar), chip
    flag (component/flag-id-red) + chip bell + Avatar MD + nama/role + chevron; bottom rule divider.
  · **Sidebar** (layout-02) — rail ikon di shell pure-black, grup ber-bg component/sidebar-background,
    item aktif component/sidebar-active, glyph putih. (State Hover/expanded → deferred.)
- **Deferred (dicatat sadar):** DataTable master terkomposisi (layout-09 — page akan mengkomposisi
  TableColumn+TableRow+Pagination langsung), Stepper/pipeline chevron & interactive-flow (composite-16),
  ScrollBar (layout-04), CandidateCard (composite-08), FilterField/FilterPanel — target ronde full-pages.
- Registry order: layout tier SETELAH atomic (Avatar/InfoBlock sebelum cell & shell; PanelSection sebelum
  Panel/Modal; AppBar setelah Avatar). `npm run check` HIJAU (harness+staged+preview+toy+build).
- **Eyeball checklist:** page "DSG · Components" — 10 card baru; Avatar 5 lingkaran presisi; AppBar rule
  bawah + cluster kanan; Sidebar navy + item aktif; Pagination 2 bentuk; TableColumn filter mini rapi;
  TableRow 17 cell (chip/aksi/picker/foto); PanelSection 4 zone; Panel body abu + card putih; Modal shadow.

**PROGRESSIVE DISCLOSURE + PRESET CURATION (3 Jul, putaran 5) ✅ — "Advanced masih super ramai":**
- **Prinsip Progressive Disclosure diterapkan penuh.** Default surface Advanced kini MINIM: satu toolbar
  (**+ Add ▾** · scope My changes/Everything · zoom · **{} JSON** · **📖 Guide** · **⚡ Generate**) +
  status bar + **preview full-width**. Kompleksitas satu-klik-jauh: (a) **editor JSON tersembunyi** di
  balik toggle `{} JSON` (state persist di localStorage; error JSON / insert block otomatis membukanya;
  pesan status menunjuk "Open {} JSON"); (b) **builder rail dihapus** → dropdown **+ Add** (popover,
  klik = langsung merge + preview; blocks = insert + auto-buka editor; klik-luar/Esc menutup);
  (c) referensi penuh tetap di 📖 Guide. Baris deskripsi ①②③ dihapus (tak perlu lagi — UI-nya sendiri
  yang bercerita). `↻ Refresh`/Format/Clear pindah ke pane editor (hanya relevan di sana).
- **Presets dikurasi ulang** (`examples/presets.ts`): 5 preset, satu per ide, label seragam
  "Kategori · Nama" — Theme · Brand→green / Component · Badge / Component · Stat card / Page · Mini
  dashboard / **Page · Full app screen (BARU)** — layar utuh realistis 960px yang disusun MURNI dari
  komponen base: Breadcrumbs → header (judul+subtitle vs Export/Invite) → Tabs → toolbar (FormInputUsed
  search + Filters + IconButton) → kartu daftar member (avatar box + nama/email + StatusChip
  Success/Warning/Default + IconButton, dipisah divider) → Toast success. Semua props dicek ke definisi
  komponen; `test/staged.ts` I memvalidasi kelima preset lolos `checkDoc` (hijau, "5 presets").
- `npm run check` hijau. **Eyeball pending:** buka Advanced → hanya toolbar+status+preview (bersih);
  + Add ▾ → menu rapi ber-grup, klik "Page · Full app screen" → layar utuh muncul di preview; {} JSON
  → editor muncul/persist setelah tutup-buka; insert block dari menu → editor otomatis terbuka; Esc/
  klik-luar menutup menu.

**UX REWORK ADVANCED + PREVIEW-IKUT-CANVAS (3 Jul, putaran 4) ✅ — dari feedback user pasca-eyeball:**
- **Fix kecil:** kartu ⚡ Generate all di Core dikasih `margin-bottom: 20px` (nempel ke tepi bawah).
- **BUG NYATA — preview tidak ikut canvas:** habis generate brand→green, preview Advanced tetap biru
  (preview selalu merender base murni ⊕ dokumen). Fix: **`liveTokensOverlay`** di `src/rehydrate.ts` —
  foundations LIVE dibaca balik sebagai overlay tokens ber-bentuk schema (primitives literal; semantic
  per mode dengan alias → NAMA primitive; dimensions per mode; typography/effects dari style live yang
  ber-"/"; paint-styles sengaja tidak [binding stop tak murah dibaca balik — base menang]). `main.ts`
  mengirimnya sebagai `canvasTokens` di `init` DAN setelah TIAP run sukses → UI re-preview otomatis
  (generate green → preview langsung green). Model preview merge **base ⊕ canvas ⊕ dokumen**; `checkDoc`
  di editor juga pakai (token dari sesi lama tak lagi salah-warning). Enabler: `buildTokens` kini
  menerima literal `"#hex"` sebagai nilai mode semantic (read-back lossless). Test: preview I (Button →
  green via liveTokens), staged U (fidelity reconstruct + merge tetap valid); fault-injection 2×
  (alias→hex → merah "PRIMITIVE NAMES"; merge diabaikan → merah "Button → green").
- **UX rework Advanced (keluhan "bikin pusing / preview kadang kosong"):**
  · **Status bar permanen** di atas kanvas preview — bahasa manusia: "Previewing your changes (2
    components · 1 page) — updates live…" / "⏸ paused — JSON error di baris:kolom (render terakhir
    ditahan)" / blocked. Hint kecil lama = sumber utama kebingungan, dihapus.
  · **Empty-state besar** saat dokumen kosong: ikon + penjelasan + 3 tombol aksi (+ Load a tiny example /
    Browse everything / 📖 Guide). Kosong tak pernah lagi terlihat seperti bug.
  · **Editor first-run berisi contoh hidup** (`EXAMPLE_DOC`: HelloBadge + page Hello, self-contained) —
    bukan skeleton kosong; kunjungan pertama langsung ada preview.
  · **Builder disederhanakan**: "+ Add" = merge aman (preset/token/komponen/page — selalu JSON valid,
    masuk section benar apa pun posisi kursor; ini menutup akar "insert di posisi salah → JSON rusak →
    preview mati"); "Insert" tinggal untuk BLOCK SpecNode (isi children komponen). Help box di atas list.
  · **Label scope diganti**: `My changes · Everything` (internal tetap document/all) + tooltip jelas;
    "+ Add" langsung memicu preview (feedback instan).
  · Header Advanced = kalimat alur ①②③; tombol "▸ Run preview" → "↻ Refresh".
- `npm run check` hijau; STATE ROOT `66a33031fcf3e0a1`. **Eyeball pending** (lihat checklist di bawah,
  tambah: generate brand→green → preview ikut green tanpa aksi manual; dokumen kosong → empty-state
  dengan 3 tombol; JSON dirusak → status "paused" + render terakhir tetap; first-run → contoh HelloBadge).

**SESSION RESTORE / rehydration (3 Jul, putaran 3) ✅ — batasan per-sesi ditutup:**
- **Masalah:** REG/MASTERS = memori per-sesi; tutup-buka plugin → gate reset, run berikutnya bind kosong
  (fallback raw) & instance "missing:". Mitigasi lama cuma gating "run ulang dari awal".
- **Solusi:** `src/rehydrate.ts` — `rehydrateFoundations` (baca 3 collection by name, nilai FIRST mode;
  alias theme di-resolve via primitives → **tweak custom brand→green SURVIVE restart** karena yang dibaca
  nilai LIVE, bukan re-run base; TYPO di-recover dari text style live [reverse `weightToStyle`]; paint
  styles "Gradients/*") + `rehydrateComponents` (card ber-tag `dsgComp` di page "DSG · Components" →
  MASTERS; props varian di-parse balik dari nama `k=v, k=v` buatan `propsToName` sendiri — komponen
  CUSTOM sesi lama ikut pulih) + `detectExistingPages`. `main.ts` on `ready`: rehydrate HANYA registry
  kosong (sesi berjalan tak pernah ditimpa), kirim flag `existing` di `init` → UI set badge ✓ + gating
  jujur + notice "session restored" di Core. Helper lokal `local*` di pass tokens di-export (dipakai
  bersama); `CARD_TAG` di-export dari pass components.
- **Verifikasi:** staged **T** — build penuh + custom brand→green → simulasi restart (registry reset,
  stub tetap) → rehydrate → assert: brand tetap green + variable ter-link; TYPO body/md-bold=700;
  SEMUA master base + custom (Badge/DocBadge) pulih; Button 15 varian + props ter-parse; custom
  component baru di sesi restore **BIND ke variable live** (bukan fallback raw); page baru resolve
  master hasil rehydrate + master baru. Fault-injection 2×: parsing props dilumpuhkan → merah "variant
  props parsed back"; alias theme tak di-resolve → merah "got #000000". `npm run check` hijau penuh.
- **Catatan disiplin:** upaya edit via PowerShell regex me-mangle encoding em-dash (PS 5.1 salah-baca
  UTF-8 tanpa BOM) → file di-restore dari git & diulang via Edit tool. Pelajaran: JANGAN edit file source
  dengan PowerShell `-replace`; selalu pakai Edit tool.

**Audit sweep lanjutan (3 Jul, putaran 2) — gap yang ditemukan & ditutup:**
- **Skeleton doc `tokens:{}` dianggap "punya tokens"** (`!!{}` = true) → Generate Document dokumen kosong
  diam-diam me-rebuild SELURUH base foundations, dan preview merender section Tokens kosong tanpa note.
  Fix: `overlayLayers` baru di `src/pipeline.ts` (hanya group ber-isi yang dihitung) + `runCustomDocument`
  (orkestrasi document-run pindah dari main.ts ke pipeline → TESTABLE); main.ts MENOLAK document-run yang
  efektif kosong (pesan jelas); preview model & tombol Generate pakai aturan sama. Test staged S +
  preview skeleton assertions; fault-injected (skeleton dihitung ber-token → red 2 assertion).
- **Gating Advanced salah dua arah**: (a) terlalu kaku — doc ber-tokens di-lock butuh base Foundations
  padahal document-run membangun foundations (base⊕doc) sendiri lebih dulu; (b) terlalu longgar — doc
  yang meng-instance komponen BASE (Icon/Button) tidak digate → instance "missing:" degrade diam-diam.
  Fix `genLockedBy` di ui.html: foundations diminta hanya bila doc TANPA tokens; base library diminta
  hanya bila ada instance ke komponen di luar dokumen (`docInstanceNeedsBase` walk); tooltip menjelaskan
  ALASAN lock-nya.
- Komentar header main.ts stale ("layer-tabbed 3 tab") disinkronkan; Esc kini menutup semua modal.

**Eyeball checklist (user, di Figma):** Core tab 4 kartu + badge; Advanced: preview Document auto-refresh
saat insert snippet; skeleton/dokumen kosong → note di preview + Generate ditolak dengan pesan; Guide
modal + Copy for AI (tempel ke AI, cek hasil); Generate Document doc ber-token TANPA run Core dulu →
jalan (foundations dibangun dalam run yang sama) & unlock Components; doc ber-instance Icon tanpa base
library → tombol Generate disabled dengan tooltip alasan; ContextMenuUsed — label Dropdown G ~28px &
Extended row rapat, jarak antar-variant rapat; Tabs Basic* — pill pertama PUTIH tanpa reset instance;
Esc menutup modal. **Session restore:** Generate all → ubah brand→green via Advanced → TUTUP plugin →
buka lagi → Core: notice "session restored" + ketiga badge ✓, tanpa run apa pun langsung Generate
dokumen ber-instance Button → jalan & warnanya masih green; Run Components setelah restart → komponen
tetap bind ke foundations green (tidak balik blue).

---

## 🆕 UI ITERASI 1: TAB "ADVANCED" — editor + live preview + builder (2 Jul 2026) ✅ (di-supersede sebagian oleh iterasi 2 di atas)

**Apa yang berubah:** 3 accordion "Advanced" per-tab DIHAPUS; diganti **satu tab `Advanced`** (sejajar Foundations/Components/Pages) berisi **Builder | Editor | Preview** dalam satu layar. Window plugin auto-resize 1120×760 saat tab Advanced aktif (pesan `resize` → `figma.ui.resize`).

- **Editor** — SATU dokumen JSON gabungan `{ tokens?, components?, pages? }` (bukan 3 textarea lagi). Hand-rolled (textarea + layer highlight): nomor baris, no-wrap, auto-indent (Enter), auto-close `{[("`, Tab/Shift-Tab indent/outdent, tombol **Format** (juga Ctrl+S), persist ke **localStorage + `figma.clientStorage`** (mirror, karena localStorage bisa diblokir di iframe; draft dikirim balik saat `init`). Validasi live: JSON rusak → **nomor baris:kolom** (klik = lompat); valid → count tokens/components/pages + `checkDoc` penuh (blocking vs warning).
- **Preview (tanpa sentuh canvas)** — `scripts/build-ui.mjs` mem-bundle **`src/ui-preview.ts`** (= `pipeline` + `passes` + `render` + **`figma-stub`** + `schema`) dan meng-inject-nya ke `ui.html` di antara marker `DSG:PREVIEW-BUNDLE` (in-place, idempotent). Di iframe, pipeline ASLI jalan atas `mergeDoc(base ⊕ overlay)` terhadap stub segar (base doc dikirim `main.ts` via `init` — satu sumber). Hasil node-tree diserialisasi `src/preview/view.ts` → **ViewNode** (pure data; auto-layout→flexbox 1:1, stroke INSIDE→inset box-shadow, effect style→box-shadow, gradient→linear-gradient) lalu jadi DOM. **Nol re-implementasi renderer** — semantik (token binding, resolve instance, overrides, recolor, hide, iconSize) 100% dari engine. `src/preview/stub-extras.ts` menambah `createNodeFromSvg` + `rescale` HANYA pada stub instance preview (harness TIDAK berubah; glyph di-recover dari nama node `icon:<glyph>` karena deepClone hanya menyalin scalar; `rescale` mem-bake skala ke tree supaya selamat dari deepClone). Fidelity note: font browser ≠ Fustat Figma (geometri hug bisa beda tipis) — disclaimered di hint preview.
- **Scope segmented (All · Tokens · Components · Pages)** — preview menampilkan PERSIS apa yang akan di-commit: scope layer = hanya item milik overlay (mirror `runCustom*`); All = seluruh merged doc (mirror Generate all). **▸ Run preview** (juga Ctrl+Enter) vs **⚡ Generate to Figma** (terpisah; confirm modal; gating lama tetap: Components butuh base Foundations, dst). `main.ts` dapat cabang baru `stage:"all", kind:"custom"` → `runAll(mergeDoc(base, overlay))`.
- **Builder** — snippet siap-tempel: mode **Insert** (block/komponen/page → multi-line di kursor, indent ikut baris, koma otomatis sebelum/sesudah bila perlu, lalu auto-Format bila hasil valid + kursor kembali ke snippet) dan mode **Merge** (preset `examples/presets.ts` + token snippet → `mergeOverlays` baru di `src/schema.ts`, semantik sama dgn `mergeDoc` tapi overlay⊕overlay). Semua snippet pakai token yang BENAR-BENAR ada di `design/foundations`.
- **Verifikasi** — **`test/preview.ts` baru** (`npm run test:preview`, masuk rantai `check`): flex mapping, fill brand ter-resolve engine, override text instance, 2 glyph SVG + recolor putih, `iconSize` rescale 10px, `hide:["Icon"]` (svg=0), scope filtering, blocking doc, **determinisme** (2 run byte-identik). `test/staged.ts` +bagian **Q** (`mergeOverlays`). Fault-injection 3×: flexDirection dibalik → merah "flex row"; rescale di-no-op → merah "10px, got 20px"; mergeOverlays dibalik → merah "b's token must win". Stub fidelity naik: `deepClone` kini menyalin `visible` (instance Figma asli mempertahankan child hidden) — harness tetap hijau.
- **Catatan build:** `npm run build` = `build:main` (code.js) + `build:ui` (inject bundle ~57KB minified ke ui.html). `ui.html` tetap file yang di-edit tangan KECUALI blok marker. `figma-stub` kini ikut di-bundle ke **ui.html** (iframe preview) — TETAP tidak pernah masuk `code.js` (sandbox utama).
- **Eyeball user (belum):** buka plugin → tab Advanced → cek resize window, editor (highlight/undo/paste besar), Insert/Merge snippet, preview All vs per-scope, zoom, Generate per-scope & All, persist draft setelah tutup-buka plugin.

---

## 🔧 REVISI AKTIF (dari manual-test user, 30 Jun) — work-order
> Eksekusi BATCH per BATCH, tiap batch `npm run check` hijau + determinism + eyeball. Centang saat selesai.

**Keputusan judgment (sudah diputuskan):**
- **Masters KEEP** (FormInputMaster, FormInputField, FormControlMaster, ContextMenuItemMaster) — balok atomik yang di-*instance* oleh versi "Used". Rantai benar: **FormInputUsed → FormInputField → FormInputMaster**; **FormControlUsed → FormControlMaster**; **ContextMenuUsed/Tabs → ContextMenuItemMaster**.
- **Auto-layout varian set:** pakai **Figma GRID** (`layoutMode="GRID"`+`gridColumnCount`, feature-detect + fallback ke grid sekarang → takkan rusak). Label disejajarkan dgn baca posisi varian pasca-layout.
- **Icon:** SEMUA `kind:"icon"` raw → **instance Icon** (define glyph di komponen Icon dulu). Ini pola permanen.
- **Komponen menyusun komponen lain (instance), bukan bikin manual:** StatusChip→Chip(MD-1, ganti warna); ContextMenuUsed→ContextMenuItemMaster + Input(search); Tabs→IconButton/Button(icon hide)/ContextMenuItemMaster.
- **Spacer hack → DILARANG:** pakai min-height + hug (TextArea, RichTextEditor, ContextMenuUsed label/extended).

**Batch A — Icon foundation + konversi icon raw** ✅ (harness hijau `variants=223, bindings=3748`, det `EA86A58D`)
- [x] **Engine `iconSize`:** `makeInstance` rescale instance Icon (master @20px) → ukuran sembarang (16/18/12…); feature-detect `inst.rescale` + try/catch (stub no-op). Satu master Icon melayani semua ukuran. (`src/render/specnode.ts`)
- [x] **SplitButton** (plus, chevron-down @18) · **Breadcrumb** (5 seg + 4 sep @16) · **Toast** (dismiss x @16) → instance Icon.
- [x] **SISA raw `kind:"icon"` SEMUA dikonversi:** `_form-control.ts` (check/minus @12, plus @18), `_form-input.ts` (circle-x, x → propagasi ke TextArea/FormInputField), `form-input-master.ts` (chip x), `input.ts` (`ico` helper + chip x, incl `eye-off`), `rich-text-editor.ts` (header info-circle + 15-glyph toolbar via `iconBtn`), `context-menu-item-master.ts` (plus), `context-menu.ts` (`ic` helper), `tabs.ts` (`ic` helper). **Verifikasi:** grep `kind:"icon"` di `design/components` = HANYA `icon.ts` (master) tersisa.
- [x] **GLYPHS Icon 30→46:** +16 glyph editor/password (eye-off, arrow-back-up/forward-up, bold, italic, underline, align-left/center/right/justified, indent-increase/decrease, list, list-numbers, link, unlink) — semua ada di `src/icons.extra.ts` (embedded), `assert-icons` hijau memvalidasi. Nesting sampai **2-level** (FormControlUsed→FormControlMaster→Icon) resolve sempurna.

**Batch B — komponen jadi komposit (pakai instance)** ✅ (3/3, harness hijau `variants=223, bindings=3383`, det `BB309B80`)
- [x] **StatusChip = 11× instance Chip(MD-1) recolor.** Engine baru: override **`recolor`** di `makeInstance` (re-bind fill/stroke/first-text instance root ke token baru via setFillToken/setStrokeToken) — satu master melayani banyak preset warna. Instance dibungkus frame hug transparan (variant root tak boleh bare-instance: `buildSpecInto` render *children* ke ComponentNode). `assert-bindings` kini sadar instance+recolor (instance = token-backed via master). **Fault-injection ✓** (`checkRawPaints` masuk instance, tangkap raw fill bila recolor tak-bound).
- [x] **ContextMenuUsed = compose komponen.** option "+ Option" row→**ContextMenuItemMaster** instance (Basic Default/Hover-selected, `width:"fill"` → 148 master regang ke card 248) · plain row→ItemMaster + `hide:["Icon"]` · checkbox row→**FormControlMaster(Checkbox*, Enabled)** instance (selected +recolor bg) · search→**FormInputUsed("Search with Icon")** instance · label header tetap inline (Icon instance). `width:"fill"` pada instance lewat mekanisme child-sizing yang sudah ada (tak perlu fitur engine baru). _Sisa eyeball: spacer antar-grup (`gap 4/6`) & width-fill instance hanya kecek di Figma (stub no-op)._
- [x] **Tabs = compose komponen.** Engine baru: override **`hide`** di `makeInstance` (entry NUMBER = sembunyikan direct-child by index; STRING = sembunyikan descendant by name/type rekursif, mis. `"Icon"`/`"TEXT"`; child invisible dikeluarkan dari auto-layout tapi tetap ADA → count nested utuh). Mapping: Basic Icon Only→IconButton(Elevated/Ghost, ink recolor) · Basic Text Only→Button(hide `["Icon"]` + label "Option") · Basic Icon&Text→Button(hide `[2]` icon kanan) · Underline *→ContextMenuItemMaster(Underline Filled/Default, hide TEXT/Icon per type) · Replace Me=slot Icon. `hide` = fitur VISUAL (stub no-op → eyeball); harness konfirmasi nol regresi + count utuh.

**Batch C — bug spesifik** ✅ (5/5, harness hijau `variants=207, bindings=4025`, det `1AA22E5D`)
- [x] **Chip:** MD-2 & SM-2 radius `md` (per-size); type **CC dihapus** → 12 var (3×4). Icon sudah instance Icon.
- [x] **FormControlMaster:** Radio & Checkbox glyph `width:18`→`"hug"` (`_form-control.ts`) → W ikut hug seperti H. (FormControlUsed ikut ter-fix otomatis.)
- [x] **RangeSlider:** filler-frame kosong (render ~100px) dibuang → `SPACE_BETWEEN` (teks hug). (`range-slider.ts`)
- [x] **ContextMenuItemMaster:** underline kini di SEMUA state Underline (Default=baseline gray, Filled/Hover=brand, Disabled=muted; warna configurable). _(icon `plus` masih raw → Batch A.)_
- [x] **Toast:** style **Others** = card tanpa border + badge brand-surface-soft + ring putih + shadow Base (per reference). _(dismiss "x" raw → Batch A.)_

**Batch D — Showcase redesign** ✅ (chrome; det `BB309B80`) — `src/render/showcase.ts` distandarisasi jadi 3 zona jelas: **(1) header band** (accent-surface-soft) = title KIRI + 3 pill count KANAN (`SPACE_BETWEEN`, balance) · **(2) desc block** (description + "When to use", grup rapat) · **(3) divider** → **(4) variant grid** (label kuning tetap, sudah anti-overlap). Card dikasih border `system/border-soft` + radius/lg + gap konsisten. Pill: putih + ring accent + `label/sm-bold` (frasa WAJIB tetap `"X Variants/Properties/Nested Instances"` — dicek `assert-showcase`). _Eyeball: balance header di grid sempit, warna label kuning, spacing grid._

**Batch E — Final sweep** ✅ (det `BB309B80`, STATE ROOT `d35d8276`) — komentar header STALE disinkronkan di 7 file (input/textarea/form-input-field/form-input-master/rich-text-editor/context-menu-item-master/_form-control: "raw icon"/"flattened"/"0 nested" → "Icon INSTANCE" + count benar mis RTE 16, ItemMaster 1). **CLAUDE.md** disync (status 10→20 komponen + pointer `docs/08`; SpecNode ref: `icon` real-glyph, `instance` overrides baru, `frame.minHeight`; field-conventions tambah iconColor/iconSize/recolor/hide/minHeight + aturan wrap-instance). **design/README.md** (tutorial dev/AI) disync (pakai instance Icon bukan raw; override komposisi; minHeight). Sisa "placeholder square" di src/test = AKURAT (deskripsi fallback stub, bukan stale). Struktur folder/docs sengaja TIDAK dirombak (sudah koheren: `docs/08`=tracker hidup, CLAUDE.md=guide, design/README.md=authoring) — hindari chaos sesuai arahan.

---

## 🤝 HANDOFF — RECAP untuk AI berikutnya (per 30 Jun, sesi revisi besar)

**State saat ini:** `npm run check` HIJAU semua · deterministik · STATE.md ROOT terakhir `d56a7f61` (re-fingerprint lagi setelah Batch D). Counts: **20 components, variants=223, det harness `BB309B80`**. Build `code.js` OK.

**SELESAI sesi ini (urut):** Batch 0 (rename+urutan) · **Batch C** (5 bug: Chip radius/CC, FormControlMaster W-hug, RangeSlider filler, ItemMaster underline semua-state, Toast Others) · **Batch A** (SEMUA icon raw → instance Icon; GLYPHS 30→46; fitur `iconSize`) · **Batch B** (StatusChip→Chip recolor · Tabs→IconButton/Button/ItemMaster · ContextMenuUsed→ItemMaster/FormControlMaster/FormInputUsed; fitur `recolor`+`hide`) · spacer-hack TextArea/RTE → `minHeight` · **Batch D** (showcase redesign).

**Fitur engine BARU di `makeInstance`/`applyFrame` (`src/render/specnode.ts`) — semua feature-detect + try/catch, stub-safe:**
- `instance.iconColor` (token) — recolor SEMUA icon di instance (rekursif).
- `instance.iconSize` (number) — `inst.rescale(size/20)`; master Icon @20px → ukuran apa pun.
- `instance.recolor` `{fill?,stroke?,text?}` — re-bind fill/stroke/first-text instance root ke token baru (setFillToken/setStrokeToken). `assert-bindings` hitung instance sbg token-backed.
- `instance.hide` `(number|string)[]` — number=hide direct-child by index; string=hide descendant by name/type rekursif (mis `"Icon"`,`"TEXT"`). Visual (stub no-op).
- `frame.minHeight` (number) — lantai tinggi pada frame hug (set TERAKHIR di applyFrame). Visual.
- (lebih awal) `gradient`, `width:"fill"` pada child sembarang (termasuk instance) via mekanisme `opts.fillW`.

**ATURAN PENTING (jangan langgar):**
1. Variant root komponen TAK BOLEH bare-instance — bungkus frame (buildSpecInto render *children* ke ComponentNode).
2. Fitur visual (`hide`/`minHeight`/rescale) = stub no-op → WAJIB eyeball user di Figma; harness hanya jamin nol regresi struktural.
3. Tiap perubahan engine/assertion: fault-injection (break→merah→restore→hijau). Contoh sesi ini: `recolor` dibuktikan via `checkRawPaints` menangkap raw fill.
4. `assert-showcase` butuh teks pill PERSIS `"X Variants"`/`"X Properties"`/`"X Nested Instances"` + title.
5. Windows: prefix `Set-Location -LiteralPath`; harness output di-hash = metrik summary (invariant thd node visual/spacer).

**SISA KERJA — semua Batch (0/A/B/C/D/E) SELESAI. Yang tersisa = EYEBALL user di Figma:**
- **Eyeball Batch B/D** (komposisi + showcase = visual, AI tak bisa lihat). Checklist: StatusChip 11 warna · Tabs basic/underline + icon-hide · ContextMenu rows isi-lebar + search field + checkbox · showcase balance/label kuning · TextArea/RTE min-height grows.
- Kalau eyeball nemu yang off → fix per-komponen, harness hijau + (kalau ubah engine/assertion) fault-injection, lalu re-fingerprint.
- Tak ada lagi stale comment yang diketahui; struktur docs koheren (`docs/08`=tracker hidup, CLAUDE.md=guide, design/README.md=authoring; 06/07/MEMORY=history).

**✅ Batch 0 — SELESAI (30 Jun):** urutan registry diperbaiki + rename (Input→FormInputUsed, FormControl→FormControlUsed, ContextMenu→ContextMenuUsed, Breadcrumb→Breadcrumbs, Textarea→TextArea). Harness hijau.

---

## Ringkasan posisi (per 30 Jun 2026)
> **CLEANUP + AUDIT (30 Jun):** `npm run check` HIJAU + deterministik — **`components=20 | variants=210 | bindings=4063 | paints=15 | pages=2`** (harness `7FB471FD…`, code.js `D2BDDFC6…`). File orphan **`alert.ts`/`avatar.ts`/`card.ts`/`checkbox.ts`/`switch.ts` benar-benar DIHAPUS** (sebelumnya cuma di-unregister). **Tabs ✅ done** (ter-register). 20 = 16 produk + Icon + 3 blueprint. **Sisa atomic: 0** → semua tinggal **eyeball user di Figma**, lalu masuk **Fase C2 (Basic)**.

> **FULL SWEEP AUDIT vs `screenshot/` (29 Jun, → v10):** tiap komponen ter-bangun dicek ulang ke screenshot; angka pill (V/P/N), nama prop, jumlah nested instance, & konten dikoreksi agar PERSIS. **Avatar, Alert, Card DIHAPUS** (tak ada screenshot = bias iterasi lama). **FormInputMaster** didaftar (sheet "Form Input (Master)" memang ada). Katalog kanonik kini **16 komponen / 180 varian** — semua pill cocok screenshot. Harness hijau (`components=16 | variants=180 | bindings=2410`).
- **Sudah jadi (kanonik, screenshot-faithful):** Icon(46 glyph) · Button(15/7/2) · IconButton(15/3/1) · CustomButton(2/6/2) · SplitButton(9/2/0) · Breadcrumb(2/1/0) · FormInputMaster(2/21/5) · Input(23/2/0) · FormControlMaster(16/8/5) · FormControl(5/6/1) · FormInputField(10/2/0) · Textarea(5/1/0) · RichTextEditor(5/4/0 · real icon toolbar) · Chip(15/6/2) · StatusChip(11/1/0) · Toast(15/9/1) · RangeSlider(2/4/0) · ContextMenuItemMaster(16/2/0) · ContextMenu(5/6/0) · Tabs(7/1/0).
- **Dihapus (non-kanonik):** ~~`avatar.ts`~~ · ~~`alert.ts`~~ · ~~`card.ts`~~ — TIDAK ada di `screenshot/`. ~~`checkbox.ts` + `switch.ts`~~ → ✅ sudah di-MERGE jadi `FormControl`/`FormControlMaster`.
- **Catatan gap:** sheet **Toast** pill = **17**, tapi hanya **15** sel terbaca (3 style × 5 type) → dibangun 15, 2 sisa di-flag untuk konfirmasi user.
- **Atomic SELESAI semua** (Tabs ✅ tutup C1-c). RangeSlider ✅, ContextMenuItemMaster ✅, ContextMenu ✅, Tabs ✅. → tinggal eyeball, lalu Fase C2.

## Gap gradient (klarifikasi penting)
Gradient di reference ada **2 lapis**:
1. **Variabel stop** (`gradients` group, 30 token `gd-*-start/end`) — ✅ SUDAH di `design/foundations/semantic.ts`.
2. **Paint-styles** — ✅ **15 gradient linear utama SUDAH** jadi data (`design/foundations/paint-styles.ts`: `Grad Amber`, `Grad Brand/Green/Red/Mute Soft/Strong`, `Grad Indigo`, `Grad Sky`, `Grad Elabram Accent`, `Grad Elabram AI Outlined/Filled` multi-stop, `Grad Instagram` hardcoded) **dan** engine kini punya field `gradient` (Figma `GRADIENT_LINEAR`, tiap stop ter-bind ke variabel `gradient/gd-*`). ❌ **Ditunda ke GRAD-b:** radial `Soft Linear *`, gradient border `Border *`, `Gold`/`Grad Blur`/`Bubble Chat`, `brand-specific` Red Indonesia (under-specified / butuh kapabilitas gradient radial + gradient-stroke).

Chip `Gradient` & icon-badge Toast **kini pakai gradient ASLI** (paint style `Gradients/*` ter-link via `setFillStyleIdAsync`, bukan paint inline raw) — selesai di **redo C1-b** (29 Jun).

---

## Rencana bertahap (urut eksekusi)

Setiap fase = batch kecil, tiap batch lewat SOP penuh. Jangan lompat fase sebelum eyeball lolos.

### Fase GRAD — tutup gap gradient (kapabilitas engine baru) — ✅ INTI SELESAI (29 Jun, harness hijau `paints=15`)
> Prinsip dijaga: kemampuan baru = **1 SpecNode kind / 1 layer data baru**, BUKAN renderer kedua.
>
> **Hasil 29 Jun:** ✅ langkah 1–3 + demo. `paint-styles.ts` (15 linear) · engine field `gradient` (GRADIENT_LINEAR; tiap token-stop ter-bind ke `gradient/gd-*`, +stop literal utk Instagram) di `color.ts`/`layout.ts`/`specnode.ts` · paint style Figma `Gradients/<name>` (reuse-by-name, idempotent) di `tokens.ts` · halaman demo **`Gradients`** (15 swatch ber-label) · assertion `checkGradients` + cek no-dup di harness · `checkDoc` warning gradient tak dikenal. Harness hijau (`paints=15, pages=2`), deterministik, zip **v5** (ROOT terbaru tercatat di `STATE.md`). **Ditunda ke GRAD-b:** radial `Soft Linear *`, gradient border `Border *`, `Gold`/`Grad Blur`/`Bubble Chat`, `brand-specific`. **Langkah 4 (redo C1-b) ✅ SELESAI 29 Jun:** `applyGradientFill` kini me-LINK node ke paint style `Gradients/<name>` (via `setFillStyleIdAsync`, fallback sync `fillStyleId`, fallback paint inline) — halaman `Gradients` & Chip/Toast tidak lagi raw. Chip ditulis ulang 15 varian (3 style × 5 type; MD-2/SM-2 nest Icon instance; CC count badge), Toast 10 varian (icon-badge = box gradient asli). Harness hijau (`variants=120`). ⏳ Tinggal eyeball user di Figma.
1. **Data:** tambah foundation `design/foundations/paint-styles.ts` yang mirror blok `paint-styles` reference (linear, radial, multi-stop, gradient border, hardcoded).
2. **Engine:** tambah kemampuan `fill` gradient — mis. `fill: { gradient: "Grad Amber" }` → buat Figma `GRADIENT_LINEAR`/`GRADIENT_RADIAL` dengan tiap stop **ter-bind** ke variabel `gradient/gd-*`. Tambah juga gradient **stroke** untuk `Border *`. Semua via `src/render/layout.ts` (feature-detect + try/catch, dual-runtime).
3. **Assertion:** (a) tiap stop gradient wajib bound (bukan raw); (b) jumlah paint-style ter-render == data. Fault-injection + determinism.
4. **Pakai beneran:** ✅ ganti stand-in di Chip `Gradient` & icon-badge Toast → gradient asli (link ke paint style). StatusChip tak terpengaruh.
5. **Eyeball:** ⏳ gradient muncul sebagai STYLE (bukan raw/detached) di Figma (Light/Dark).

### Fase C1-c — selesaikan ATOMIC sisa (urut dependency)
Blueprint dulu (internal, jadi pondasi), baru komponen publik:
1. ✅ **SELESAI (29 Jun)** — `FormInputMaster` (blueprint 3-zone) direalisasi sbg helper `design/components/_form-input.ts` → `FormInputField` (8 varian) + **Input** ditulis ulang (12 varian) + **Textarea** (4) + **RichTextEditor** (4). Plus guard harness baru: instance internal-komponen dgn props tak-match-variant kini FAIL (anti silent fallback ke variant[0]). Harness hijau `components=18 | variants=146`. ⏳ eyeball user.
2. ✅ **SELESAI (29 Jun, DIKOREKSI vs screenshot):** dua komponen terpisah sesuai sheet reference — **`FormControlMaster`** = kontrol atomik **16 var** (8 tipe × Enabled/Disabled: Radio/Checkbox/Switch + **GeneralPurpose** `＋`) ter-register sbg komponen (krn sheet "Used" menandai "1 Nested Instance") — DAN **`FormControl`** = grup ber-Label **5 var** (Radio/Checkbox **Vertical**+**Horizontal** + **Switch Default**; header Label✱ + ⓘ; tiap opsi = instance FormControlMaster). **Checkbox + Switch lama diserap & dihapus.** Helper `_form-control.ts` = sumber glyph. Harness hijau `components=18 | variants=163`. ⏳ eyeball user.
3. **RangeSlider** (leaf).
4. `ContextMenuItemMaster` (blueprint, bungkus FormControlMaster) → **DropdownMenu** + **Tabs**.

### Fase RECON — rapikan non-kanonik — ✅ SELESAI (29 Jun, lewat full-sweep audit → v10)
- ✅ **Avatar, Alert, Card DIHAPUS** (tak ada di `screenshot/`). `design/pages/sample.ts` & preset `dashboard` (`examples/presets.ts`) ditulis ulang agar tak lagi nge-instance komponen yang dihapus (pakai Toast/Chip/FormControlMaster/Input). Harness + staged/preset tetap hijau.

### Fase C2 — BASIC (11) — urut leaf→atas
`ScrollBar`, `TableColumn`, `InfoBlock` (leaf) → `Pagination` → `TableRow` → `DataTable` → `PanelSection` → `Panel` → `ModalContent` → `Modal` → `AppBar` → `Sidebar`.
> Kemampuan engine yang mungkin perlu ditambah di sini (tambah satu per satu saat dibutuhkan, dengan assertion): posisi **absolute/overlay** (Modal/Panel), **scroll/overflow**, dan layout fill lebar penuh.

### Fase C3 — ADVANCED (16) — urut leaf→atas
`ContentBlock`, `QuickSuggest`, `FileUpload`, `ResumeCard`, `DocumentGallery`, `EmbedViewer`, `WhatsAppChat`, `NotificationCard`, `ConsentToast` → `FilterField` → `CandidateInfoBlock` → `NotificationList` → `FilterPanel` → `CandidateCard` → `InteractiveFlow` (paling kompleks, butuh Modal).
> `Grad Elabram AI` (multi-stop) kemungkinan dipakai di InteractiveFlow/AI — sudah ditopang Fase GRAD.

### Fase C4 — PANEL-CONTENT (12)
Semua slot di dalam `Panel` body. Build setelah Basic+Advanced siap: `FilterBlockPanel`, `ActionPanel`, `CandidateDetailsPanel`, `ResumeTemplatePanel`, `ResumeBuilderPanel`, `ConsentRequestPanel`, `SmartContentPanel`, `ConsentInfoPanel`, `ReferencePanel`, `FileInfoPanel`, `WorkflowPanel`, `NotificationPanel`.

### Fase C5 — ASSET/FOUNDATION (9)
Butuh pipeline aset (SVG/illustration). Sebagian besar = data + generator.
- Ikon: `Icon (Tabler)` 272 + `Tabler Extended` 105 + `Custom` 94 — perluas `scripts/gen-icons.mjs`.
- Illustration: `Avatar` (rekonsiliasi 41 varian), `OptionMenu` 24, `CharacterExpression` 40, `AnimatedIllustration` 14 (GIF → statis di Figma), `ComplexIllustration` 2, `Logo` 10.
> Engine mungkin perlu **image/asset fill** — tambah sebagai 1 kind baru saat masuk fase ini.

### Fase C8 — SAMPLE PAGES (4) — bukti integrasi
`Sample Pages 1 Candidate Pipeline`, `2 Candidate List`, `3 Wizard Offer Setup`, `4 Wizard Salary & Income`. Menyusun hampir semua komponen → ini ujian akhir bahwa sistem benar-benar utuh.

### Fase P7 — Chaos Generator (endgame 1)
Generator dokumen DS acak untuk stress-test universalitas engine (bukan DS spesifik).

### Fase P8 — Auditor / DSA (endgame 2)
Audit selection Figma vs dokumen JSON → laporkan deviasi → perbaiki. Visi akhir produk.

---

## Inventaris penuh (74 entri) + status
Legenda status: ✅ done · 🟡 parsial/perlu rework · ⬜ belum · ⛔ sengaja tidak diimplementasi

### Atomic (16 produk + 3 blueprint)
| id | nama | subkomponen | status |
|---|---|---|---|
| button | Button | (Icon) | ✅ |
| icon-button | IconButton | (Icon) | ✅ |
| split-button | SplitButton | button, icon-button | ✅ |
| custom-button | CustomButton | — | ✅ |
| breadcrumb | Breadcrumb | custom-button | ✅ |
| chip | Chip | Icon | ✅ (15 var: 3 style × 5 type, Gradient = paint style asli) |
| status-chip | StatusChip | chip | ✅ |
| toast | Toast | Icon | ✅ (10 var: Filled×5/Outlined×4/Others×1, icon-badge gradient asli) |
| input | Input | form-input-field | ✅ (C1-c · 12 varian, 9 type × shell states) |
| textarea | Textarea | form-input-field | ✅ (C1-c · 4 state) |
| rich-text-editor | RichTextEditor | form-input-field | ✅ (C1-c · 5 state · REAL icon toolbar: undo/redo · B/I/U · align L/C/R/justify · indent ± · list/list-numbers · link/unlink — 15 Tabler glyph, semua bound) |
| form-input-field | FormInputField | (form-input-master) | ✅ (C1-c · 8 = Single/Multi × 4 state) |
| form-control | FormControl | form-control-master | ✅ (C1-c · **5 var** grup ber-Label = Radio/Checkbox Vertical+Horizontal + Switch Default; nest FormControlMaster; serap Checkbox+Switch) |
| range-slider | RangeSlider | — | ✅ (v12 · 2 var State Enabled/Disabled / 4 prop / 0 nested; dual-thumb box mentah, rail neutral/muted, fill+thumb brand/brand, disabled border-strong) |
| context-menu | ContextMenu | (raw rows) | ✅ (v14 · 5 var: Menu General/Checkbox/Dropdown List/Dropdown List G/Menu Extended / 6 prop / 0 nested; search field, checkbox box, folder Label group, trailing eye+chevron — semua token-bound) |
| dropdown-menu | DropdownMenu | (subsumed by ContextMenu) | ✅ (v14 · = ContextMenu "Dropdown List" + "Dropdown List G" variants) |
| tabs | Tabs | context-menu-item-master | ✅ (7 var Tab Switch) |
| form-input-master | FormInputMaster | (blueprint) | ✅ (C1-c · direalisasi sbg helper `_form-input.ts`, bukan komponen) |
| form-control-master | FormControlMaster | (blueprint→komponen) | ✅ (C1-c · **16 var** = 8 tipe × Enabled/Disabled, termasuk GeneralPurpose `＋`; ter-register krn di-nest FormControl/menu/tabs; glyph dari helper `_form-control.ts`) |
| context-menu-item-master | ContextMenuItemMaster | (atomic row, raw icon+text) | ✅ (v13 · 16 var = Type Regular/Bold × State Basic/Underline×Default/Filled/Hover/Disabled / 2 prop / 0 nested) |

### Basic (11)
| id | subkomponen | status |
|---|---|---|
| app-bar | icon-button, avatar | ⬜ |
| sidebar | icon-button | ⬜ |
| pagination | button, icon-button, input | ⬜ |
| scroll-bar | — | ⬜ |
| panel | panel-section, pagination | ⬜ |
| panel-section | button, icon-button, split-button, tabs, input | ⬜ |
| modal | modal-content, button | ⬜ |
| modal-content | toast, input, form-control, data-table | ⬜ |
| data-table | table-column, table-row, scroll-bar, pagination, slot-placeholder | ⬜ |
| table-column | (pattern) | ⬜ |
| table-row | status-chip, chip, icon-button, button, form-control | ⬜ |
| slot-placeholder | (internal, non-produksi) | ⛔ |

### Advanced (16)
| id | subkomponen | status |
|---|---|---|
| info-block | (pattern) | ⬜ |
| content-block | chip, form-control | ⬜ |
| quick-suggest | chip | ⬜ |
| filter-field | info-block, input, form-control, range-slider, quick-suggest | ⬜ |
| file-upload | icon-button | ⬜ |
| candidate-info-block | chip, info-block, icon-button | ⬜ |
| filter-panel | filter-field, content-block, input, button | ⬜ |
| candidate-card | avatar, status-chip, info-block, icon-button, button | ⬜ |
| resume-card | icon-button | ⬜ |
| consent-toast | toast, button | ⬜ |
| notification-card | info-block | ⬜ |
| notification-list | notification-card, info-block | ⬜ |
| document-gallery | — | ⬜ |
| embed-viewer | — | ⬜ |
| whatsapp-chat | — | ⬜ |
| interactive-flow | modal, button, input, form-control, toast | ⬜ |

### Panel-content (12) — semua ⬜
filter-block-panel, action-panel, candidate-details-panel, resume-template-panel, resume-builder-panel, consent-request-panel, smart-content-panel, consent-info-panel, reference-panel, file-info-panel, workflow-panel, notification-panel.

### Asset/Foundation (9)
| id | status |
|---|---|
| icon-tabler (272) | 🟡 (46 glyph: 30 auto via `gen-icons.mjs` + 16 custom `src/icons.extra.ts` — arrow-back/forward-up, bold, italic, underline, align-left/center/right/justified, indent-increase/decrease, list, list-numbers, link, unlink, eye-off) |
| icon-tabler-extended (105) | ⬜ |
| icon-custom (94) | ⬜ |
| avatar (41) | 🟡 (perlu rekonsiliasi) |
| option-menu (24) | ⬜ |
| character-expression (40) | ⬜ |
| animated-illustration (14) | ⬜ |
| complex-illustration (2) | ⬜ |
| logo (10) | ⬜ |

### Prototype (6) — ⛔ sengaja TIDAK diimplementasi
proto-title, proto-info, proto-competed, proto-button, proto-arrow, proto-highlight.

### Non-kanonik di `design/` (tak ada di reference) — perlu beres
| file | tindakan |
|---|---|
| alert.ts | ✅ DIHAPUS 30 Jun (bukan komponen katalog, tak ada screenshot) |
| card.ts | ✅ DIHAPUS 30 Jun (bukan komponen katalog, tak ada screenshot) |
| avatar.ts | ✅ DIHAPUS 30 Jun (rekonsiliasi Avatar → Fase C5 aset) |
| checkbox.ts | ✅ MERGED → FormControl (file dihapus) |
| switch.ts | ✅ MERGED → FormControl (file dihapus) |

### Sample pages (4) — semua ⬜
candidate-pipeline, candidate-list, wizard-offer-setup, wizard-salary-income.

---

## Kemampuan engine yang masih harus ditambah (satu per satu, saat dibutuhkan)
1. **Gradient fill + gradient stroke** (Fase GRAD) — paling dekat.
2. **Posisi absolute / overlay** untuk Modal, Panel, DropdownMenu, InteractiveFlow.
3. **Scroll/overflow** untuk DataTable, Sidebar, list panjang.
4. **Image/asset fill** untuk Avatar, illustration, logo (Fase C5).
Semua ditambah sebagai SpecNode/field baru + assertion + fault-injection, tanpa bikin renderer kedua.
