# 05 — Verification: headless harness (hal yang dulu absen)

> **Kalau cuma membangun satu hal duluan, bangun ini.** Ini antidot untuk seluruh pola gagal DSG.

## Status: ✅ P0 struktural + P1 token + P2 binding + P2.2/P3 layout & paint + P4 pages + P5 multi-page + P6 real data (harness verifikasi `design/` + `toy.json`)
- Stub: `src/figma-stub.ts` — fake Figma API in-memory. `figma._created` merekam semua collection,
  variable, dan style yang dibuat token pass → bisa diintrospeksi harness.
- Harness: `test/harness.ts` — jalankan pipeline penuh tanpa Figma lalu assert.
- Assertions: token `assert-tokens.ts` · binding `assert-bindings.ts` · variant-set `assert-variant-layout.ts` · layout `assert-component-layout.ts` · paint `assert-paints.ts` · pages `assert-pages.ts` · text `assert-text.ts`.
- **Staged/UI test:** `test/staged.ts` (`npm run test:staged`) — uji fitur UI (tanpa DOM): `mergeDoc` (additif/override/immutability), `checkDoc` (struktural-blocking vs warning, foundation-hygiene scope/mode/slash), staged-run isolation (`runFoundations` tak build komponen, dst), validitas **tiap preset** (`examples/presets.ts`), overlay end-to-end (custom component dipakai custom page lintas-layer), **akumulasi aditif** (`runCustomComponents`/`runCustomPages` menambah tanpa menimpa base/custom lain; re-run idempotent), dan **foundations-persist** (test P — base Run Components/Pages TAK me-reset foundations custom, mis. brand green tetap green).
- Jalankan: `npm test` · `npm run test:staged` · `npm test -- path/ke/file.json`. Gate lengkap: `npm run check`.

## Ide
Fake Figma API merekam apa yang di-set renderer. Pipeline (`buildTokens → buildComponents →
buildPages`) dijalankan di Node terhadap stub itu, lalu harness memeriksa hasilnya. `figma` adalah
global yang dirujuk **saat runtime** di dalam fungsi, jadi cukup `installStub()` sebelum `runAll()`.

## Assertion struktural (`test/harness.ts`)
```
1. tidak ada pass yang throw
2. setiap token yang dirujuk node ADA di REG          (NO unbound refs)
3. setiap komponen menghasilkan node dgn >0 descendant (NO empty components)
4. setiap page "instance" resolve ke master nyata
5. count: components in == masters out
6. variable benar-benar ke-bind (mis. color/brand)
```

## Assertion token P1 (`test/assert-tokens.ts`)
Mengintrospeksi `figma._created`: koleksi 1/2/3 ada · mode Theme==themeModes & Dimensions==densityModes ·
count in==out · semantic = VARIABLE_ALIAS ke primitive per mode + scope ALL_FILLS · dimension = nilai
numerik benar per density + scope WIDTH_HEIGHT/CORNER_RADIUS · minimal satu token beda antar mode.

## Assertion binding P2 (`test/assert-bindings.ts`)
Walk **spec node ↔ rendered master node** (urutan sama) untuk tiap varian komponen, lalu pastikan tiap
prop yang didukung token-dengan-variable **benar-benar jadi bound variable di node**, bukan nilai lepas:
```
fill/stroke  → node.fills[0]/strokes[0].boundVariables.color ada
pad/gap      → node.boundVariables.paddingTop/.../itemSpacing ada
radius       → node.boundVariables.{topLeft..bottomRight}Radius ada
effect       → node.effectStyleId ter-set
text style   → node.textStyleId ter-set ; text color → fills[0].boundVariables.color
variant set  → >1 varian = COMPONENT_SET dgn jumlah child == jumlah varian
tiap varian  → minimal 1 binding terverifikasi (tak ada komponen "semua lepas")
```

## Assertion pages P4 (`test/assert-pages.ts`)
`buildPages` menyimpan root tiap page ke registry `PAGES` → harness walk pohon nyata (bukan cuma hitungan).
Per page: non-empty · tiap node `instance` author berpasangan **1:1 (urutan dokumen)** dgn node INSTANCE
ter-render · tiap instance resolve ke **varian benar** (`mainComponent` == varian prop-match; prop
tak-match di-flag) · **override teks benar-benar diterapkan**. Selain itu `checkRawPaints` kini juga
mengunjungi pages (no raw paint di komponen **dan** page).

## Terbukti bukan asal-hijau
- **Uji negatif schema (P0):** color dangling → ❌, instance → ❌, text style → ❌.
- **Uji negatif level-kode (P1):** alias semantic dimatikan → ❌; nama mode dirusak → ❌.
- **Uji negatif level-kode (P2):** binding fill/stroke dimatikan → ❌ "not bound"; combine variant-set
  dimatikan → ❌ "expected COMPONENT_SET". Tiap kali kode di-restore & hijau lagi.
- **Uji negatif level-kode (P4):** instance abaikan prop + skip override → 7 error (3 wrong-variant + 4
  override-not-applied); raw fill di page root → "raw fill not bound" (paint hygiene mencakup pages).
  Restore → hijau.
- **Uji negatif level-kode (P5):** loop page di-`break` (1 page) → 3 error (page hilang + tagged page
  hilang + count salah); reuse page dimatikan → re-run "duplicated pages 4→6". Restore → hijau.
- **Uji negatif (sweep idempotent-token):** `buildTokens` tanpa reuse-by-name → re-run "duplicated
  collections 3→6, variables 50→100, styles 1→2"; setelah reuse via `getLocal*Async` → hijau.
- **Deterministik:** output identik antar run (md5 sama).

## Pembagian peran
- **Harness (otomatis, internal AI):** membuktikan correctness sebelum deliver. Jalan tiap perubahan.
- **Eyeball Figma (manual, user):** konfirmasi visual akhir tiap fase. AI tidak bisa menjalankan
  runtime plugin Figma, jadi langkah ini selalu manual — tiap fase disertai instruksi tes yang jelas.

## Definition of Done per fase
Sebuah fase "Done" hanya jika **(a) harness hijau** DAN **(b) user lolos tes manual** di Figma.
Baru lanjut fase berikutnya.

## Fidelity stub: aturan page-membership (fix bug combineAsVariants)
Gejala asli di Figma: `Error: in combineAsVariants: Grouped nodes must be in the same page as the parent`.
Root cause: `figma.createComponent()` menaruh node di `figma.currentPage` (halaman user), **bukan** page
“DSG · Components” yang kita buat. `combineAsVariants(comps, page)` mewajibkan node berada di page yang
sama dgn parent → throw. Stub lama tak memodelkan ini, jadi harness lolos padahal Figma gagal.
Fix dua sisi:
1. **Kode** (`passes/components.ts`): `page.appendChild(c)` tiap komponen SEBELUM combine (pindahkan ke page target).
2. **Stub** (`figma-stub.ts`): node baru menempel ke `currentPage`; `combineAsVariants` melempar error yang
   sama persis bila ada node yang page-nya ≠ parent. Plus `runAll` memanggil `loadAllPagesAsync()` (dynamic-page).
Bukti: dgn stub setia + kode belum di-fix → harness ❌ reproduksi error; setelah fix → ✅ PASS, deterministik.

## Fidelity stub: font wajib loaded sebelum tulis `characters` (fix override instance, P5)
Gejala di Figma: instance tetap nampilin teks default master ("Button"/"Status"), override diam-diam gagal.
Root cause: Golden Rule #4 — `makeInstance` tulis `characters` tanpa `loadFontAsync` dulu (`makeStyledText`
sudah benar). Stub lama tak menegakkan → harness lolos padahal Figma gagal. Fix dua sisi: (1) stub menegakkan
"font wajib loaded; text hasil clone/instance wajib reload font setelah instansiasi" → harness reproduksi
8 error "override not applied" (Sample + Showcase); (2) `makeInstance` `await loadFontAsync(t.fontName)`
sebelum set `characters` → hijau. Red sebelum fix, green sesudah, deterministik.
