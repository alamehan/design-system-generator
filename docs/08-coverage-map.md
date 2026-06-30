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
