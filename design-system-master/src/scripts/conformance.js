#!/usr/bin/env node
/**
 * Spec -> Vue-kit conformance checker.
 * For every component spec that has a shipped Vue adapter, this script extracts the
 * design tokens referenced by the spec JSON and asserts the adapter file actually
 * uses the mapped CSS variable / text-style class. Run: node src/scripts/conformance.js
 * Exit code 0 = conformant. Any miss prints SPEC/file/token and exits 1.
 *
 * Intentional skips (documented):
 * - keys "icon-gradient" + "backdrop": Figma gradient paints / raw rgba values are
 *   approximated in CSS (strong colors, pure-black scrim at 0.5 opacity).
 * - Chip type "CC" (counter chip) and Toast style "Others" / types "Wait"/"Basic":
 *   not part of the curated kit.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SPECS_DIR = [path.join(ROOT, "components"), path.join(ROOT, "catalog", "components")].find(fs.existsSync);
if (!SPECS_DIR) { console.error("conformance: no spec directory found next to scripts/"); process.exit(1); }
const KIT_DIR = path.join(ROOT, "adapters", "vue");

// spec filename prefix -> adapter files implementing it
const MAP = {
  "atom-01": ["EButton.vue"],
  "atom-02": ["EIconButton.vue"],
  "atom-05": ["EChip.vue"],
  "atom-06": ["EStatusChip.vue"],
  "atom-07": ["EToast.vue"],
  "atom-08": ["EInput.vue"],
  "atom-09": ["ETextarea.vue"],
  "atom-12": ["ECheckbox.vue", "ERadio.vue", "ESwitch.vue"],
  "atom-14": ["EBreadcrumb.vue"],
  "atom-16": ["ETabs.vue"],
  "layout-03": ["EPagination.vue"],
  "layout-05": ["EPanel.vue"],
  "layout-07": ["EModal.vue"],
  "asset-01": ["EAvatar.vue"],
  "composite-06": ["EInfoBlock.vue"],
  "atom-03": ["ESplitButton.vue"],
  "atom-04": ["ECustomButton.vue"],
  "atom-15": ["EDropdownMenu.vue"],
  "composite-04": ["EFilterField.vue"],
  "composite-07": ["EFilterPanel.vue"],
  "composite-08": ["ECandidateCard.vue"],
  "layout-06": ["EPanelSection.vue"],
  "layout-09": ["EDataTable.vue"],
  "layout-10": ["ETableColumn.vue"],
  "layout-11": ["ETableRow.vue"],
};

const SKIP_KEYS = new Set(["icon-gradient", "backdrop"]);

function skipOverride(when) {
  if (!when || typeof when !== "object") return false;
  const t = when.type;
  const s = when.style;
  if (t === "CC") return true;
  if (s === "Others") return true;
  if (t === "Wait" || t === "Basic") return true;
  return false;
}

// Map a spec token string to the substring the adapter must contain.
function expectation(v) {
  if (typeof v !== "string") return null;
  if (v.startsWith("text-styles.")) return "ts-" + v.split(".").slice(1).join("-");
  if (v.startsWith("spacing.")) return "--space-" + v.split(".").pop();
  if (v.startsWith("corner-radius.")) return "--radius-" + v.split(".").pop();
  if (v.startsWith("stroke.")) {
    const s = v.split(".").pop();
    return s === "none" ? null : "--stroke-" + s;
  }
  if (v.startsWith("shadow.")) return "--shadow-" + v.split(".").pop();
  const grad = v.toLowerCase().match(/grad ([a-z]+)( strong| soft)?/);
  if (grad) return "--color-gradients-gd-" + grad[1] + (grad[2] ? "-" + grad[2].trim() : "");
  const parts = v.split(".");
  const groups = ["system", "brand", "neutral", "semantic", "component"];
  if (parts.length === 2 && groups.indexOf(parts[0]) !== -1) {
    return "--color-" + parts[0] + "-" + parts[1];
  }
  return null; // raw values (numbers, rgba, ids) are not checkable tokens
}

function collect(node, out) {
  if (node == null) return;
  if (Array.isArray(node)) {
    node.forEach((n) => collect(n, out));
    return;
  }
  if (typeof node === "object") {
    if (node.when && node.tokens && skipOverride(node.when)) return;
    Object.keys(node).forEach((k) => {
      if (k === "when") return;
      if (SKIP_KEYS.has(k)) return;
      const v = node[k];
      if (typeof v === "string") {
        const e = expectation(v);
        if (e) out.add(e);
      } else {
        collect(v, out);
      }
    });
  }
}

const specFiles = fs.readdirSync(SPECS_DIR);
let failures = 0;
let checked = 0;

Object.keys(MAP).forEach((prefix) => {
  const specFile = specFiles.find((f) => f.startsWith(prefix) && f.endsWith(".json"));
  if (!specFile) {
    console.error("MISSING SPEC for prefix " + prefix);
    failures++;
    return;
  }
  const spec = JSON.parse(fs.readFileSync(path.join(SPECS_DIR, specFile), "utf8"));
  const expected = new Set();
  collect(spec.tokens, expected);
  const content = MAP[prefix]
    .map((f) => fs.readFileSync(path.join(KIT_DIR, f), "utf8"))
    .join("\n");
  const misses = [...expected].filter((e) => content.indexOf(e) === -1);
  checked += expected.size;
  if (misses.length) {
    failures += misses.length;
    console.error("FAIL " + specFile + " -> " + MAP[prefix].join(","));
    misses.forEach((m) => console.error("   missing: " + m));
  } else {
    console.log("PASS " + specFile + " -> " + MAP[prefix].join(",") + " (" + expected.size + " tokens)");
  }
});

console.log(checked + " token expectations checked across " + Object.keys(MAP).length + " specs");
if (failures) {
  console.error(failures + " CONFORMANCE FAILURE(S)");
  process.exit(1);
}
console.log("KIT IS SPEC-CONFORMANT");
