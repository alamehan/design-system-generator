# 03 — SpecNode grammar (DSL komponen = "the pattern")

Satu komponen/page body = pohon SpecNode. Kind-list **minimal & total**. Inilah pattern yang dipelajari
AI: kasih 3–4 contoh, dia bisa author komponen apa pun.

```
node =
  | { kind:"frame", dir:"row"|"col", width?, align?, pad?, gap?, radius?, fill?, stroke?, effect?, grow?, children:[node] }
  | { kind:"text",  value, style, color }                 // style/color = nama token
  | { kind:"icon",  size, color, glyph? }
  | { kind:"box",   w, h, radius?, fill?, stroke? }        // atom ukuran tetap
  | { kind:"divider" } | { kind:"spacer" }
  | { kind:"instance", component, props?, overrides? }     // PLACE komponen jadi (untuk pages)
```

## Konvensi field
- `width: "hug" | "fill" | <number>`
- `pad: [vToken, hToken]`
- `gap: [token, pxFallback]`
- `radius: [token, pxFallback]`
- `fill: [token, hexFallback]`
- `stroke: [token, weight, hexFallback]`
- `effect: styleName`
- node `instance` = yang bikin "pages composed from components" nyata; edit master → cascade ke page.

## Pemetaan ke helper (otomatis patuh 5 Golden Rules)
Tiap node map 1:1 ke helper aman: `af, pinWidth, align, pad, gap, radius, setFillToken, setStrokeToken,
applyEffectStyle, add, txt, iconGlyph`. Entry points renderer:
- `renderSpecNode(node)` → bangun SceneNode baru (caller append).
- `buildSpecInto(componentNode, rootSpec)` → apply root spec ke component node yang ada (kontrak `build(c)`).

## Catatan implementasi (dari `reference/core/07d-declarative-renderer.ts`)
Di DSG, SpecNode aktual pakai kind: `stack | row | box | text | icon | divider | spacer | image`,
shared frame fields `width/align/pad/gap/radius/fill/stroke/effect/noFill/opacity`, dan placement
`fillParent { fillW?, fillH?, grow? }`.

> **Keputusan untuk rebuild:** satukan `frame{dir:"row"|"col"}` (doc) dengan `stack/row` (kode 07d) —
> pilih SATU konvensi & konsisten. **Tambah kind `instance`** (belum ada di 07d) untuk pages pass.
> Lihat node `instance` bekerja di `examples/toy.json`.
