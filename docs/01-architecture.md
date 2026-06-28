# 01 — Architecture

## Pipeline: 3 pass pure & idempotent
Tiap pass berjalan di **page Figma bertag sendiri** (tag via `setPluginData`; saat re-run, cari page
bertag + nama sama, clear children, reuse — tak pernah numpuk `Foundations (2)`).

```
load(designSystemJson)
  → buildTokens()      // buat variable collections + text/effect styles; return map name→variable (REG)
  → buildComponents()  // render SpecNode tiap komponen jadi ComponentSet, BIND tiap prop ke REG
  → buildPages()       // render tiap page; node "instance" meng-instantiate master + apply override
  (+ buildChaos())     // opsional: nanam pelanggaran terhitung untuk Auditor
```

Aturan:
- `buildComponents` butuh `buildTokens` lebih dulu (dependency-load kalau REG kosong).
- **ADITIF + reuse-by-name** (tokens, **components**, & pages): re-run mengganti item sebutan-by-name di
  tempat, **tanpa menghapus** yang lain. `buildComponents` pakai `getTaggedPage` (reuse tanpa clear) →
  base + custom akur, "run custom" cuma menambah item-nya. (`createTaggedPage` yang meng-clear cuma dipakai
  `buildPages` untuk rebuild satu page.)
- **Run = SATU layer saja (UI), bukan auto-ensure-rerun.** Di UI tiap tombol menjalankan persis 1 pass:
  `runFoundations`=`buildTokens`, `runComponents`=`buildComponents`, `runPages`=`buildPages` — **tak**
  me-rerun pass lain (kalau tidak, Run Components akan `buildTokens` lagi & me-reset foundations custom →
  bug). Prasyarat dijaga **gating** UI + state sesi (REG/MASTERS). Cuma `runAll` (⚡ Generate all + harness)
  yang full 3-pass. Lihat base `run*` vs aditif `runCustom*` di `pipeline.ts`.
- **Tidak ada "default" apa pun.** Kalau JSON punya 4 komponen, build 4. Titik.
- Universal by construction: kode tak pernah menyebut nama warna/komponen/page. **`design/`** (E-Systems,
  ditulis modular TS) satu input; `examples/toy.json` (JSON murni) input lain; `material.json` bisa input
  lain. UI cuma load dokumen lalu run 3 pass. Format dokumen tak penting — mesin makan dua-duanya.

## Layer (tiap layer bisa dilepas)
```
core (schema + 1 renderer + 3 passes)  ←  UI  ←  chaos  ←  auditor
```

## Layout repo (aktual)
```
dsg/
  manifest.json · ui.html · code.js   # yang di-load Figma
  design/                     # SISTEM DESAIN E-Systems (DATA murni, modular TS) — lihat design/README.md
    index.ts                  #   MASTER: compose { meta, tokens, components, pages }
    meta.ts                   #   nama, fonts, theme/density modes
    foundations/              #   primitives · semantic · dimensions · typography · effects (+ index)
    components/               #   1 file = 1 komponen (+ index = registry)
    pages/                    #   1 file = 1 page (+ index)
  src/                        # MESIN (interpreter universal)
    main.ts                   #   entry plugin (esbuild bundle → code.js); import dokumen dari ../design
    pipeline.ts               #   orkestrator 3-pass
    schema.ts                 #   tipe Schema + SpecNode + validator + collectTokenRefs
    registry.ts               #   REG/CFG/TYPO/MASTERS/PAGES
    figma-stub.ts             #   fake Figma API untuk harness (Node) — tidak di-bundle
    render/ (color · layout · specnode)
    passes/ (tokens · components · pages)
  test/
    harness.ts                # jalankan 3 pass vs fake Figma + assert-*.ts (lihat 05-verification)
  examples/ toy.json          # sistem desain kedua (JSON murni) — smoke universalitas
  docs/                       # 00-overview … 06-roadmap
  reference/ e-systems-tokens.json   # ekspor token mentah (provenance, read-only)
```
> **Catatan:** P7 (chaos generator) & P8 (auditor) belum diimplementasi; `buildChaos()` di diagram pass
> di atas adalah visi fase berikutnya, belum ada di `src/`.

## Build & tooling (keep SIMPLE)
- `esbuild src/main.ts --bundle --outfile=code.js`; UI di-inline ke `ui.html`. **Satu command.**
- File yang di-load Figma cuma: `manifest.json` + `code.js` + `ui.html`.
- TypeScript + `@figma/plugin-typings` untuk safety; compile dgn esbuild; `tsc --noEmit` cuma lint gate.
- **NO** reassembly, **NO** primitives prelude, **NO** golden byte-hash, **NO** tsc-only.

## Lift vs Rewrite (riwayat — sumber dulu folder `reference/core/`, kini dihapus)
Bagian "gold" dari DSG lama **sudah** ditulis ulang ke `src/`; file sumbernya dihapus dari `reference/`
(tetap ada di `git log`). Tabel ini riwayat keputusan apa yang di-lift vs dihindari:

| Sudah di-LIFT ke `src/` (gold) | Dihindari (jangan dibangun lagi) |
|---|---|
| `03-layout.ts` — af, add, pinWidth, align, setFillToken, setStrokeToken, bindNum → `src/render/layout.ts` | "universal default catalog" (61 komponen hard-coded) |
| `06`/`06b-tokens-build.ts` — collection/variable/mode/alias/scopes → `src/passes/tokens.ts` | reassembly build + golden hashes + primitives prelude |
| `07d-declarative-renderer.ts` — SpecNode renderer → `src/render/specnode.ts` | pack/overlay model + Configure save/build UI |
| Gotcha Figma API → `docs/04-figma-api.md` | dual renderers · imperative builders · identity/golden testing (ganti headless render test) |
