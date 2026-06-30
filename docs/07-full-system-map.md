# 07 — Peta Implementasi Full Design System (Elabram DS)

> ⚠️ **ARSIP / RENCANA AWAL.** Untuk **status terkini & inventaris**, baca **`docs/08-coverage-map.md`**
> (tracker hidup). File ini = peta rencana awal, disimpan sebagai catatan arah.

> **Tujuan dokumen:** satu sumber kebenaran untuk membawa **seluruh** Elabram Design System
> (`reference/e-systems-tokens.json`) ke dalam plugin — bukan lagi sample 10 komponen. Berisi:
> inventaris penuh, gap format, tabel **remap token**, cakupan tiap fase, dan gap engine + cara
> menanganinya. Dibaca sebelum mulai Fase F / C1. Aturan tetap: fase "Done" hanya jika **harness
> hijau** DAN **user lolos tes manual** (lihat `06-roadmap.md`).

## 0. Keputusan scope (dari user, 28 Jun 2026)
1. **Foundations + seluruh C1 (16 atomic) DULU**, lalu evaluasi sebelum C2+. (Bukan langsung 64.)
2. **Varian = sertakan Hover & Disabled** sebagai varian Figma nyata (fidelity tinggi).
3. **Metode = hand-author SpecNode** batch-by-batch (tanpa translator otomatis → hindari renderer kedua).

## 1. Sumber & format
`reference/e-systems-tokens.json` (264 KB) **BUKAN satu objek JSON** — ia **stream multi-dokumen**
yang digabung: 6 token-set foundation, lalu **74 dokumen komponen** (`_schema:"elabram-component-v1"`),
lalu 4 sample page, lalu satu **manifest katalog** (`elabram-component-catalog-v1`) di ekor.

**Gap format inti:** `elabram-component-v1` = *deklaratif token + anatomy* —
`{ props, tokens:{ base, overrides:[{when,tokens}] }, anatomy, usage, a11y, guidelines }`. Ia menyatakan
**token mana untuk kombinasi prop mana**, **bukan** pohon SpecNode (tak ada layout/geometri). Karena itu
tiap komponen harus **diterjemahkan tangan** jadi modul `design/components/<name>.ts` (pohon
frame/text/icon/box), persis seperti 10 komponen sekarang. Reference dipakai sebagai **spesifikasi
token + struktur**, bukan input yang bisa di-load.

## 2. Inventaris 74 komponen (8 kategori) + status implementasi
Status: ✅ in-scope sekarang (Fase C1) · 🔜 fase berikutnya · 🟡 perlu ekstensi engine · ⛔ excluded.

| Kat | Jml | Komponen | Status |
|---|---|---|---|
| **C1 Atomic** | 16 | Button, IconButton, SplitButton, CustomButton, Chip, StatusChip, Toast, Input, Textarea, RichTextEditor, FormInputField, FormControl, RangeSlider, Breadcrumb, DropdownMenu, Tabs | ✅ **fokus sekarang** (Chip/Toast = 🟡 gradient) |
| **C2 Basic** | 12 | AppBar, Sidebar, Pagination, ScrollBar, Panel, PanelSection, Modal, ModalContent, DataTable, TableColumn, TableRow, ~~SlotPlaceholder~~ | 🔜 (SlotPlaceholder ⛔ internal) |
| **C3 Advanced** | 16 | InfoBlock, ContentBlock, QuickSuggest, FilterField, FileUpload, CandidateInfoBlock, FilterPanel, CandidateCard, ResumeCard, ConsentToast, NotificationCard, NotificationList, DocumentGallery, EmbedViewer, WhatsAppChat, InteractiveFlow | 🔜 (komposit berat) |
| **C4 Panel Content** | 12 | FilterBlockPanel, ActionPanel, CandidateDetailsPanel, ResumeTemplatePanel, ResumeBuilderPanel, ConsentRequestPanel, SmartContentPanel, ConsentInfoPanel, ReferencePanel, FileInfoPanel, WorkflowPanel, NotificationPanel | 🔜 (domain HR, komposit berat) |
| **C5 Foundation** | 9 | Avatar, OptionMenu, CharacterExpression, AnimatedIllustration, ComplexIllustration, Icon (Tabler), Icon (Tabler Ext.), Icon (Custom), Logo | 🟡 aset — ikon/ilustrasi/logo tak bisa di-synthesize SpecNode (placeholder/excluded) |
| **C6 Blueprint** | 3 | FormInputMaster, FormControlMaster, ContextMenuItemMaster | ⛔ `implementable:false` |
| **C7 Prototype** | 6 | ProtoTitle, ProtoInfo, ProtoCompleted, ProtoButton, ProtoArrow, ProtoHighlight | ⛔ `implementable:false` |
| **C8 Sample Pages** | 4 | Candidate Pipeline, Candidate List, Wizard Offer Setup, Wizard Salary & Income | 🔜 (target page akhir) |

**Implementable = 64** (74 − C6 3 − C7 6 − SlotPlaceholder 1). Realistis-faithful ~55 (C5 aset di luar render murni).

## 3. Konvensi REMAP token (reference → plugin)
Plugin pakai konvensi `group/name` (slash) supaya ke-folder di Figma; reference pakai path titik
ber-grup. Pemetaan baku (dipakai konsisten di semua Fase):

| Jenis | Reference | Plugin | Catatan |
|---|---|---|---|
| Primitive warna | `color-original.blue.500` | `blue/500` | grup palet + shade |
| Primitive putih/hitam | `color-others.neutral.pure-white` / `pure-black` | `base/white` / `base/black` | |
| Semantic warna (semua grup) | `system.text-head`, `brand.brand`, `semantic.success`, `component.button-hover` | `color/text-head`, `color/brand`, `color/success`, `color/button-hover` | **semua di-flatten ke `color/*`**; value = nama primitive per mode (alias) |
| Radius | `corner-radius.md` | `radius/md` | scope `CORNER_RADIUS` |
| Stroke weight | `stroke.thin` | `stroke/thin` | scope `STROKE_FLOAT` |
| Spacing (per density) | `spacing.standard.sm` | `space/sm` | scope `GAP`+`WIDTH_HEIGHT`; value per density mode |
| Text style | `text-styles.bold.body-md` / `regular.body-md` | `body/md-bold` / `body/md` | suffix `-bold` utk weight 700 |
| Effect/shadow | `shadow.Base`, `shadow.Smooth` | `shadow/base`, `shadow/smooth` | array `{type,x,y,blur,spread,color8hex}` |
| Focus/error ring | `shadow.State-Focus/Error/Success` | `ring/focus`, `ring/error`, `ring/success` | DROP_SHADOW x=y=blur=0, **spread=3**, warna ring |

> **Tak dipetakan (engine belum dukung):** `letter-spacing.*` (typography tak mengonsumsi letterSpacing),
> `paint-style.Gradients/*` (gradient bukan token type — lihat §7), `blur.*`, illustration/socials/skin-tone.

## 4. Fase F — Foundations penuh (render-relevant untuk C1)
**Prinsip:** bawa token yang **dirujuk komponen C1** + jaga invariant (`/` di tiap nama, semantic value
per mode, number ber-prefix scope, ≥1 dimension beda antar-density). **Aditif** — token yang dipakai 10
komponen sekarang tetap ada, jadi harness tetap hijau saat foundations diperluas. Yang dibawa:

- **primitives.color** (palet shade yang dipakai): `base/white`,`base/black`; `gray/50..950`;
  `blue/50..950`, `green/…`, `amber/…`, `red/…`, `sky/…`, `violet/…`, **`teal/…`,`lime/…`,`indigo/…`,`yellow/…`**
  (4 terakhir baru — untuk StatusChip semantic). ± 70 warna.
- **primitives.number**: `stroke/none|thin|regular`; `radius/none|md|lg|full`.
- **semantic (`color/*`, Light+Dark)** — grup system/neutral/brand/semantic/component yang dipakai C1:
  text-head/body/mute, surface-soft/medium/strong, border-soft/medium/strong, pure-white/black, muted,
  brand + brand-strong + brand-surface-soft/strong, accent(±), button-hover/tonal/tonal-hover,
  success/warning/error/info (+ -strong + -surface-soft), **sem-teal/lime/indigo/yellow (+ -strong + -surface-soft)**,
  component-set-border (chrome). ± 50 role.
- **dimensions (`space/*`, Standard+Compact)**: `none,3xs,xxs,xs,sm,md,lg,xl,xxl,3xl` (Compact = diferensiasi kita).
- **typography (12)**: `label/sm`,`label/sm-bold`,`body/sm`,`body/sm-bold`,`body/md`,`body/md-bold`,
  `body/lg`,`body/lg-bold`,`title/md`,`title/md-bold`,`title/lg`,`title/lg-bold` (Fustat; 400 vs 700).
- **effects**: `shadow/sm`,`shadow/base`,`shadow/md`,`shadow/smooth`; `ring/focus`,`ring/error`,`ring/success`.

Gate Fase F: `npm run check` hijau + determinism. (10 komponen lama tetap render — foundations superset.)

## 5. Fase C1 — 16 atomic, 4 batch (urut dependensi)
Tiap batch = SOP penuh (author → check hijau + fault-injection + determinism → user eyeball → lanjut).
**Boolean prop** (hasIcon/checked/error) di-encode jadi enum `["false","true"]` (bukan ubah engine).
**Komposit** nge-`instance` atom yang dibangun lebih dulu (urutan registry harus hormati dependensi).

- **C1-a Buttons (5):** Button → IconButton → CustomButton → SplitButton *(instance Button+IconButton)* → Breadcrumb *(instance CustomButton)*. Verifikasi: nested-instance dalam komponen.
- **C1-b Chip/Status/Toast (3):** Chip 🟡, StatusChip (11 type, butuh sem-* palette), Toast 🟡. **Ekstensi gradient mendarat di sini.**
- **C1-c Form fields (6):** FormInputField (shell) → Input, Textarea, RichTextEditor, FormControl, RangeSlider.
- **C1-d Menus/Tabs (2):** DropdownMenu, Tabs.

### Detail varian (refleksi keputusan +Hover/Disabled)
| Komponen | Sumbu varian | ≈Varian | Token kunci |
|---|---|---|---|
| Button | type[Filled/Outlined/Tonal/Elevated/Ghost] × state[Default/Hover/Disabled] | ~13 | brand, button-hover, button-tonal, muted, text-mute, shadow/base (Elevated) |
| IconButton | sama tanpa label | ~11 | idem |
| SplitButton | type[3] × state[3] | ~9 | komposit Button+IconButton, gap `space/3xs` |
| CustomButton | state[Default/Hover] (×hasIcon) | ~2–4 | surface-strong, muted, text-body/head |
| Chip | style[Neutral/Colored/**Gradient**] × type[MD-1/MD-2/SM-1/SM-2/CC] | ~10 | radius/full; Gradient→🟡 |
| StatusChip | type[11: Default/Brand/Success/Warning/Error/Info/Sem-Teal/Sem-Lime/Sem-Indigo/Sem-Yellow/Black] | 11 | semua surface-soft+base+strong |
| Toast | style[Filled/Outlined/Others] × type[Success/Warning/Error/Info/Wait/Brand/Basic] | ~10 | shadow/smooth; icon-gradient→🟡 |
| Input | type[9] × state[Inactive/Active*] + isError/isDisabled/isFocused | ~12 | border-soft, ring/focus, ring/error |
| Textarea | state[Inactive/Active/Focus/Error/Disabled] | 5 | basis FormInputField |
| RichTextEditor | state[5] + toolbar | 5 | toolbar (ikon placeholder) |
| FormInputField | type[Single/Multi] × state[5] | ~7 | **shell** dipakai Input/Textarea/RTE |
| FormControl | type[Checkbox/Radio×V/H, Switch] × checked × state | ~10 | **gantikan** Checkbox+Switch sample |
| RangeSlider | state[Enabled/Disabled] | 2 | track + thumb (box) |
| Breadcrumb | type[Basic/Brand] | 2 | komposit CustomButton + separator |
| DropdownMenu | type[5] | 5 | menu items, shadow/smooth |
| Tabs | type[6: Basic/Underline × Text/Icon/IconText] | 6 | container vs underline |

Total ≈ **120–150 varian** untuk 16 komponen (konsekuensi +Hover/Disabled).

### Rekonsiliasi sample sekarang (jangan hapus diam-diam)
- **Checkbox + Switch** (sekarang) → lebur ke **FormControl** (nama katalog asli).
- **Avatar** → milik **C5** (kembali di fase aset, bukan C1).
- **Alert, Card** → **tak ada di katalog C1** (Card asli = C3 CandidateCard/ResumeCard; Alert ≈ Toast).
  Keluar dari set saat C1 final. Ganti bertahap agar harness tetap hijau tiap langkah.

## 6. Gap engine + penanganan
| Gap | Dipicu oleh | Penanganan |
|---|---|---|
| **Gradient fill** (multi-stop, tak bisa bind ke 1 variable) | Chip "Gradient", Toast icon-gradient | **Fase C1-b:** sementara render solid representatif **ter-bind** (mis. `color/warning`↔Grad Amber) + tandai "gradient asli = fase terpisah". Jaga invariant "everything bound". Gradient sejati = kapabilitas/kind baru + assertion, belakangan. |
| **Boolean prop** | hasIconLeft, checked, isError, … | Encode enum `["false","true"]` di authoring. Nol perubahan engine. |
| **Ikon/ilustrasi/logo asli** | IconButton, chevron, toolbar, C5 | Tetap placeholder kotak (real glyph = fase nanti). Untuk C1 cukup. |
| **Override multi-text** pada instance | komposit dgn banyak slot teks | `makeInstance` baru override text node pertama → relevan di page (C8), bukan C1. Catat untuk nanti. |
| **letterSpacing** | text-styles reference | Tak dikonsumsi engine; abaikan (fidelity minor). Bisa ditambah 1 baris di `passes/tokens.ts` bila perlu. |

Setiap ekstensi engine = **satu kind/kapabilitas baru + satu assertion** (fault-injection), sesuai
"the one rule": engine tetap universal, tak ada renderer kedua.

## 7. Compact mode (catatan klarifikasi)
Token-set `spacing` di reference: **Standard == Compact (identik)** — catatan resmi sumber: *"Compact
mode sudah tersedia sebagai slot untuk diferensiasi per komponen di masa mendatang."* Diferensiasi
Compact di `design/dimensions.ts` (xxs 4→2, sm 8→6, dst) adalah **keputusan desain kita** agar invariant
"≥1 dimension beda antar-density" lolos — bukan dari sumber. Dipertahankan saat ekspansi.

## 8. Aturan eksekusi (SOP — sama dgn fase sebelumnya)
1. Author batch → **validasi internal**: `npm run check` hijau + **fault-injection** (rusak → merah pesan tepat → restore → hijau) + **determinism** (md5 `code.js` & output harness identik antar-run).
2. Deliver + instruksi tes manual ringkas. User eyeball di Figma (AI tak bisa jalanin runtime).
3. Lolos → batch Done. Update `06-roadmap.md` + `MEMORY-AND-PLAN.md` + dokumen ini.
4. Engine berubah → tambah/extend `assert-*.ts` + buktikan fault-injection.

> **Urutan besar:** Step 0 (dokumen ini) → **Fase F** (foundations) → **C1-a/b/c/d** → evaluasi → C2+.
