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
- **Tidak ada "default" apa pun.** Kalau JSON punya 4 komponen, build 4. Titik.
- Universal by construction: kode tak pernah menyebut nama warna/komponen/page. `examples/toy.json`
  satu input; `e-systems.json` input lain; `material.json` input lain. UI cuma load JSON lalu run 3 pass.

## Layer (tiap layer bisa dilepas)
```
core (schema + 1 renderer + 3 passes)  ←  UI  ←  chaos  ←  auditor
```

## Layout repo target (dibangun bertahap mulai P0)
```
dsg/
  manifest.json               # { name, id, api:"1.0.0", main:"code.js", ui:"ui.html",
                              #   editorType:["figma"], networkAccess:{ allowedDomains:["none"] } }
  ui.html                     # UI minimal (load JSON / pilih contoh / run 3 pass)
  src/
    main.ts                   # entry plugin (esbuild bundle → code.js)
    schema.ts                 # tipe Schema + SpecNode + validator
    figma-stub.ts             # fake Figma API untuk harness (Node)
    render/
      layout.ts               # af/add/pinWidth/align/setFillToken/setStrokeToken/bindNum  (LIFT 03-layout)
      specnode.ts             # renderSpecNode / buildSpecInto                              (LIFT 07d)
    passes/
      tokens.ts               # buildTokens()       (LIFT 06 / 06b)
      components.ts           # buildComponents()
      pages.ts                # buildPages()
      chaos.ts                # buildChaos()        (LIFT 10-chaos)
  test/
    harness.mjs               # jalankan 3 pass vs fake Figma + assert (lihat 05-verification)
  examples/
    toy.json                  # ada sekarang
    e-systems.json            # dihasilkan dari reference/design-data/ di P6
  docs/ , reference/          # konteks (sudah ada)
```

## Build & tooling (keep SIMPLE)
- `esbuild src/main.ts --bundle --outfile=code.js`; UI di-inline ke `ui.html`. **Satu command.**
- File yang di-load Figma cuma: `manifest.json` + `code.js` + `ui.html`.
- TypeScript + `@figma/plugin-typings` untuk safety; compile dgn esbuild; `tsc --noEmit` cuma lint gate.
- **NO** reassembly, **NO** primitives prelude, **NO** golden byte-hash, **NO** tsc-only.

## Lift vs Rewrite (sumber: folder `reference/`)
| LIFT verbatim (gold) | Rewrite / buang |
|---|---|
| `reference/core/03-layout.ts` — af, add, pinWidth, align, setFillToken, setStrokeToken, bindNum, createDsgPage, makeText | "universal default catalog" (61 komponen hard-coded) |
| `reference/core/06-tokens-build.ts` (+ `06b`) — collection/variable/mode/alias/scopes | reassembly build + golden hashes + primitives prelude |
| `reference/core/07d-declarative-renderer.ts` — SpecNode renderer + ~8 node kinds | pack/overlay model + Configure save/build UI |
| `reference/core/10-chaos.ts` — chaos-rig + "expected findings" manifest | imperative component builders |
| Gotcha Figma API (`docs/04-figma-api.md`) | identity/golden testing → ganti headless render test |
