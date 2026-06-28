# 04 — Figma API gotchas (CARRY VERBATIM — drama-saver)

Hal-hal yang AI sering salah & sudah dipecahkan DSG. Pattern-nya kini hidup di `src/render/layout.ts`
& `src/passes/tokens.ts` (di-lift dari DSG lama; sumber lama dihapus, ada di `git log`).

## 4.1 Auto-layout 5 Golden Rules (#1 sumber chaos dulu)
**1. `node.resize()` me-reset KEDUA sizing mode ke FIXED.** Set sizing mode SETELAH resize.
```ts
function pinWidth(node, w) {
  node.resize(Math.max(1, w), Math.max(1, node.height || 10));      // resize DULU
  if (node.layoutMode === "VERTICAL") { node.counterAxisSizingMode = "FIXED"; node.primaryAxisSizingMode = "AUTO"; }
  else { node.primaryAxisSizingMode = "FIXED"; node.counterAxisSizingMode = "AUTO"; } // restore hug SETELAH
}
```
**2. Append child DULU, baru set FILL/grow** (kalau tidak: "FILL can only be set on children of auto-layout frames").
```ts
function add(parent, child, opts) {
  parent.appendChild(child);                                        // append DULU
  if (opts?.grow != null) child.layoutGrow = opts.grow;
  if (opts?.fillW) child.layoutSizingHorizontal = "FILL";           // size SETELAH
  if (opts?.fillH) child.layoutSizingVertical = "FILL";
  return child;
}
```
**3. Default auto-layout frame:** hug + transparent + clipped.
```ts
function af(name, dir /* "HORIZONTAL"|"VERTICAL" */) {
  const f = figma.createFrame(); f.name = name; f.layoutMode = dir;
  f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO"; f.fills = []; f.clipsContent = true;
  return f;
}
```
**4. Text:** buat dgn `textAutoResize="WIDTH_AND_HEIGHT"`, set `characters` SETELAH `await figma.loadFontAsync(textNode.fontName)`, jangan hard-resize text node. **Termasuk override teks pada INSTANCE** — `makeInstance` WAJIB `await figma.loadFontAsync(t.fontName)` sebelum set `characters`; kalau tidak, Figma asli menolak diam-diam & instance tetap pakai teks default master (bug ketemu di P5; stub kini menegakkan ini, harness reproduksi & jaga).
**5.** Semua mutasi lewat helper aman → rule 1–4 otomatis dipatuhi (renderer tak boleh sentuh node langsung).

## 4.2 Variables / styles / binding (the cascade)
Feature-detect dulu (`typeof figma.variables !== "undefined"`, fallback ke plain styles).
```ts
const coll = figma.variables.createVariableCollection("1. Primitives");
const modeId = coll.modes[0].modeId;
const v = figma.variables.createVariable("color/brand", coll, "COLOR");
v.setValueForMode(modeId, { r, g, b });
v.scopes = ["ALL_FILLS", "STROKE_COLOR"];
// semantic = alias ke primitive per mode:
v.setValueForMode(lightModeId, figma.variables.createVariableAlias(primitiveVar));
// bind paint (cara "komponen ngikut token"):
node.fills = [ figma.variables.setBoundVariableForPaint(solidPaint, "color", brandVar) ];
// bind number (radius/strokeWeight/padding/gap/w/h):
node.setBoundVariable(field, numVar);
```
Simpan satu map in-memory `REG: name → { variable, fallback }`; renderer lookup ke situ.

## 4.3 Idempotent pages
Tag tiap page: `page.setPluginData("dsg", "1")`. Re-run → cari page bertag + nama sama, clear children,
reuse — jangan numpuk `Foundations (2)`.
