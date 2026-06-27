# reference/ — DSG lama (reference quarry)

> **BACA, JANGAN di-extend.** Ini tambang referensi dari plugin DSG lama. Tujuannya: meng-**LIFT**
> beberapa potongan emas (helper layout, pembuatan variable, SpecNode renderer, chaos-rig) ke repo
> baru — lalu tinggalkan sisanya. Jangan membangun di atas kode lama ini.

## Isi
```
reference/
├─ FRESH-START-HANDOFF.md     · handoff asli, narasi sumber-kebenaran (mission, post-mortem, rencana)
├─ engine-internals.md        · deep-dive: pack ingestion + declarative renderer + round-trip token
├─ core/                      · 5 file source "gold"
│  ├─ 03-layout.ts            ← LIFT: af, add, pinWidth, align, setFillToken, setStrokeToken, bindNum, createDsgPage, makeText
│  ├─ 06-tokens-build.ts      ← LIFT: collection/variable/mode/alias/scopes
│  ├─ 06b-pack-tokens.ts      ← LIFT: pola materialisasi token (primitives→theme alias→dimensions→styles)
│  ├─ 07d-declarative-renderer.ts ← LIFT: SpecNode renderer + ~8 node kinds
│  └─ 10-chaos.ts             ← LIFT: chaos-rig + "expected findings" manifest
└─ design-data/
   └─ e-systems-tokens.json   · token E-Systems mentah (~4.5k baris). Dikonversi ke schema di P6.
```

## Apa yang di-LIFT vs dibuang
Lihat tabel lengkap di `../docs/01-architecture.md`. Singkatnya: **lift** helper Figma yang sudah
teruji (03/06/06b/07d/10); **buang** universal-default catalog, reassembly build, golden hashes,
pack/overlay model, dan imperative builders.

## Catatan
- `design-data/e-systems-tokens.json` adalah token mentah hasil ekspor; komponennya berupa *deskripsi*
  (bukan SpecNode) — akan di-re-author sebagai SpecNode saat P6.
- File di sini **tidak** ikut di-bundle ke plugin; murni rujukan saat menulis `src/`.
