# 02 — Schema (the product surface: satu JSON)

Semua mereferensi token **by name** (`color/brand`, `space/md`, `body/md`, `shadow/sm`). Tiap value
renderable membawa **literal fallback** → token hilang degrade dengan anggun.

```jsonc
{
  "meta": {
    "name": "E-Systems",
    "fonts": { "sans": "Fustat", "mono": "DM Mono" },
    "themeModes": ["Light", "Dark"],          // mode warna semantic
    "densityModes": ["Standard", "Compact"]   // mode dimensi
  },
  "tokens": {
    "primitives": {                            // nilai mentah, tanpa mode
      "color":  { "blue/500": "#3B82F6", "gray/800": "#1F2937" },
      "number": { "space/4": 16, "radius/md": 6 }
    },
    "semantic": {                              // alias → primitive, per theme mode
      "color/brand": { "Light": "blue/500", "Dark": "blue/300" },
      "color/text":  { "Light": "gray/800", "Dark": "gray/100" }
    },
    "dimensions": {                            // per density mode
      "space/md": { "Standard": 16, "Compact": 12 }
    },
    "typography": {
      "body/md": { "family": "sans", "weight": 400, "size": 14, "line": 20 }
    },
    "effects": {
      "shadow/sm": [{ "type": "DROP_SHADOW", "x": 0, "y": 1, "blur": 2, "color": "#0000000d" }]
    }
  },
  "components": [
    { "name": "Button", "section": "Atoms",
      "props": { "type": ["Filled", "Outlined"], "size": ["md", "sm"] },
      "variants": [
        { "props": { "type": "Filled", "size": "md" }, "node": { /* SpecNode */ } }
      ] }
  ],
  "pages": [
    { "name": "Dashboard", "node": { /* SpecNode tree berisi node "instance" */ } }
  ]
}
```

## Aturan field
- `meta.themeModes` → mode di collection `2. Theme`. `meta.densityModes` → mode di `3. Dimensions`.
- `tokens.primitives` → collection `1. Primitives` (Base mode), nilai literal.
- `tokens.semantic` → alias ke primitive **per theme mode** (bukan literal kalau bisa di-alias).
- `tokens.dimensions` → number **per density mode**.
- `tokens.typography` → Text styles; `tokens.effects` → Effect styles; warna solid/gradient → Paint styles.
- `components[]`: tiap komponen punya `props` (enum nilai) + `variants` (kombinasi props → SpecNode root).
- `pages[]`: tiap page punya `node` (SpecNode tree); node `instance` di dalamnya = penempatan master + override.
- **Tanpa "default".** Jumlah output = jumlah yang ada di JSON.

## Penamaan collection Figma (ikut konvensi DSG)
`1. Primitives` (Base) · `2. Theme` (Light/Dark…) · `3. Dimensions` (Standard/Compact…) + Text/Effect/Paint styles.
Non-destruktif: jangan rename mode 0; reuse overwrite by name.

> Contoh konkret minimal: `examples/toy.json`. Contoh lengkap modular: `design/` (E-Systems).
> Materialisasi token → Figma diimplementasi di `src/passes/tokens.ts` (primitives → theme alias →
> dimensions → text/effect/paint).
