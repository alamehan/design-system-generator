#!/usr/bin/env node
/**
 * E-Systems Design System — one-command installer.
 * Wires the design system into a Nuxt 2 + Tailwind repo with ZERO guessing.
 *
 * Safety model (read this, it is the whole point):
 *   1. Shows its full plan FIRST, applies only after you confirm (or --yes).
 *   2. NEVER overwrites or deletes existing content. Anything ambiguous or
 *      conflicting becomes a clearly printed MANUAL step — the file is left untouched.
 *   3. Backs up every file it modifies to .ds-backup/<timestamp>/ before touching it.
 *   4. Fully idempotent — safe to run any number of times.
 *   5. Prints a full repo analysis (what it detected, which path it takes) and
 *      saves analysis + plan + result to .ds-backup/<timestamp>/report.txt.
 *
 * Usage:
 *   node design-system/scripts/install.js            interactive (plan -> confirm -> apply)
 *   node design-system/scripts/install.js --yes      apply without prompting
 *   node design-system/scripts/install.js --dry-run  show the plan only, change nothing
 *   node design-system/scripts/install.js --doctor   health check (read-only)
 *   node design-system/scripts/install.js --undo     restore the most recent backup
 *   node design-system/scripts/install.js --ui       browser setup UI (what Setup.bat / Setup.command launch)
 *   node design-system/scripts/install.js --skip-npm do not run the package manager
 *
 * Or double-click:  Setup.bat (Windows)  /  Setup.command (macOS)
 */
"use strict";
var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var DS = path.resolve(__dirname, ".."); // <repo>/design-system  (install.js lives in design-system/scripts/)
var REPO = path.resolve(DS, "..");
var args = process.argv.slice(2);
function flag(f) { return args.indexOf(f) !== -1; }
var YES = flag("--yes") || flag("-y");
var DRY = flag("--dry-run");
var SKIP_NPM = flag("--skip-npm");
var MODE = flag("--doctor") ? "doctor" : flag("--undo") ? "undo" : (flag("--help") || flag("-h")) ? "help" : "install";
var UI = flag("--ui");
var NO_OPEN = flag("--no-open");
var PORT = (function () { var i = args.indexOf("--port"); return i !== -1 ? (parseInt(args[i + 1], 10) || 0) : 0; })();

var TTY = !!process.stdout.isTTY;
function paint(code, s) { return TTY ? "\u001b[" + code + "m" + s + "\u001b[0m" : s; }
function G(s) { return paint("32", s); }
function R(s) { return paint("31", s); }
function Y(s) { return paint("33", s); }
function B(s) { return paint("1", s); }
function D(s) { return paint("2", s); }
function CY(s) { return paint("36", s); }

function read(p) { try { return fs.readFileSync(p, "utf8"); } catch (e) { return null; } }
function exists(p) { return fs.existsSync(p); }
function rel(p) { return path.relative(REPO, p).split(path.sep).join("/") || "."; }

var VERSION = "unknown";
try { VERSION = JSON.parse(read(path.join(DS, "catalog", "index.json"))).version; } catch (e) {}

var NUXT = path.join(REPO, "nuxt.config.js");
var TW = path.join(REPO, "tailwind.config.js");
var PKGJSON = path.join(REPO, "package.json");
var PLUGIN = path.join(REPO, "plugins", "design-system.js");
var CLAUDE = path.join(REPO, "CLAUDE.md");
var BACKUP_ROOT = path.join(REPO, ".ds-backup");

var FONT_HREF = "https://fonts.googleapis.com/css2?family=Fustat:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap";
var PRESET_LINE = "require('./design-system/dist/tailwind.preset.js')";
var ICONIFY_LINE = "require('@iconify/tailwind').addDynamicIconSelectors()";
var CSS_ENTRY = "~/design-system/dist/variables.css";
var PLUGIN_ENTRY = "~/plugins/design-system.js";
var DEPS = ["@iconify/tailwind", "@iconify-json/tabler"];
var EXAMPLE_SRC = path.join(DS, "scripts", "example-page.vue");
var EXAMPLE_DEST = path.join(REPO, "pages", "design-system-example.vue");
var NPM_LOG = "";

var PLUGIN_CONTENT = [
  "// Registers the E-Systems design-system Vue kit globally (<EButton>, <EStatusChip>, \u2026).",
  "// The kit is vendored under design-system/ \u2014 do not hand-edit it (see CLAUDE.md).",
  "// Component styling comes from design-system/dist/variables.css (loaded in nuxt.config `css`).",
  'import Vue from "vue";',
  'import DesignSystem from "~/design-system/adapters/vue";',
  "",
  "Vue.use(DesignSystem);",
  ""
].join("\n");

// Root CLAUDE.md is HYBRID on purpose: a human/AI-readable pointer that any tool
// understands, plus an @import line that Claude Code resolves automatically.
// The real rulebook stays inside design-system/ so every package update ships
// fresh rules with zero merging.
var ROOT_CLAUDE_CONTENT = [
  "# AI rules for this repo",
  "",
  "This repo uses the **E-Systems Design System**, vendored in `design-system/` (never hand-edit that folder).",
  "Binding rules for ANY AI coding tool working in this repo:",
  "",
  "- Read `design-system/catalog/catalog.md` in full before building or changing UI.",
  "- Use ONLY the tokens, utility classes and components listed there.",
  "- Never hardcode colors, spacing, radii, shadows or font values.",
  "- The complete rulebook is design-system/CLAUDE.md \u2014 follow it. The line below auto-imports it in Claude Code:",
  "",
  "@design-system/CLAUDE.md",
  ""
].join("\n");

// ---------- backup + write (never destructive) ----------
var backupDir = null;
var manifest = { time: null, modified: [], created: [] };
function ensureBackupDir() {
  if (!backupDir) {
    var ts = new Date().toISOString().replace(/[:.]/g, "-");
    backupDir = path.join(BACKUP_ROOT, ts);
    fs.mkdirSync(backupDir, { recursive: true });
    manifest.time = ts;
  }
  return backupDir;
}
function write(p, content) {
  if (content === null || content === undefined) return false;
  var r = rel(p);
  if (exists(p)) {
    // back up only the FIRST time we touch a file, so the backup is the pristine original
    if (manifest.modified.indexOf(r) === -1) {
      var dir = ensureBackupDir();
      var target = path.join(dir, r);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(p, target);
      manifest.modified.push(r);
    }
  } else {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    if (manifest.created.indexOf(r) === -1) manifest.created.push(r);
  }
  fs.writeFileSync(p, content);
  return true;
}
function saveManifest() {
  if (!manifest.modified.length && !manifest.created.length) return;
  ensureBackupDir();
  fs.writeFileSync(path.join(backupDir, "manifest.json"), JSON.stringify(manifest, null, 2));
}

// ---------- quiet package manager runner ----------
function runPm(cmd) {
  var r = cp.spawnSync(cmd, { cwd: REPO, shell: true, encoding: "utf8" });
  NPM_LOG += "\n$ " + cmd + "\n" + (r.stdout || "") + (r.stderr || "");
  return { ok: r.status === 0, out: (r.stdout || "") + (r.stderr || "") };
}
function openBrowser(url) {
  try {
    if (process.platform === "win32") cp.exec('start "" "' + url + '"', { windowsHide: true });
    else if (process.platform === "darwin") cp.exec('open "' + url + '"');
    else cp.exec('xdg-open "' + url + '"');
  } catch (e) {}
}

// ---------- conservative string patching ----------
function insertAfter(content, re, insertion) {
  var m = content.match(re);
  if (!m) return null;
  var idx = m.index + m[0].length;
  return content.slice(0, idx) + insertion + content.slice(idx);
}
var ROOT_OBJ_RE = /(module\.exports\s*=\s*\{|export default\s*\{)/;
function detectPrefix(twSrc) { if (!twSrc) return ""; var m = twSrc.match(/prefix\s*:\s*['"]([^'"]+)['"]/); return m ? m[1] : ""; }
function renderTemplate(src, prefix) { return src.split("__TWPFX__").join(prefix); }
// The sample page declares `layout: "dashboard"` (marked // __DSLAYOUT__) so it renders
// inside the repo's existing shell. If this repo has no layouts/dashboard.vue, the line
// is removed so the page falls back to Nuxt's default layout and still works out of the box.
function renderExample(src, prefix) {
  var out = renderTemplate(src, prefix);
  if (fs.existsSync(path.join(REPO, "layouts", "dashboard.vue"))) {
    out = out.split(" // __DSLAYOUT__").join("");
  } else {
    out = out.split("\n").filter(function (l) { return l.indexOf("__DSLAYOUT__") === -1; }).join("\n");
  }
  return out;
}

// ---------- the plan ----------
// step: { id, title, file, status: 'ok'|'do'|'manual'|'fatal', note, manual: [lines], apply() }
function makePlan() {
  var steps = [];
  var twSrc = read(TW);
  var nuxtSrc = read(NUXT);
  var prefix = detectPrefix(twSrc);

  // 0) package integrity
  var intact = exists(path.join(DS, "dist", "tailwind.preset.js")) &&
    exists(path.join(DS, "dist", "variables.css")) &&
    exists(path.join(DS, "catalog", "catalog.md")) &&
    exists(path.join(DS, "adapters", "vue", "index.js"));
  steps.push({ id: "integrity", title: "design-system/ package integrity", file: rel(DS),
    status: intact ? "ok" : "fatal",
    note: intact ? "v" + VERSION + " \u2014 dist/, catalog/, adapters/ all present" : "dist/, catalog/ or adapters/ missing \u2014 re-extract design-system-dev.zip" });

  // repo sanity (warn-level, not fatal)
  var looksLikeRepo = exists(PKGJSON) || exists(NUXT);
  steps.push({ id: "location", title: "design-system/ sits at a repo root", file: rel(REPO),
    status: looksLikeRepo ? "ok" : "manual",
    note: looksLikeRepo ? "package.json / nuxt.config.js found next to design-system/" : "no package.json or nuxt.config.js found in " + REPO,
    manual: looksLikeRepo ? null : [
      "Move the design-system/ folder so it sits at your repo root:",
      "  <your-repo>/design-system/",
      "then run this installer again."
    ] });

  // 1) Tailwind preset
  if (twSrc === null) {
    steps.push({ id: "preset", title: "Tailwind preset", file: "tailwind.config.js", status: "manual",
      note: "tailwind.config.js not found \u2014 file untouched",
      manual: [
        "No tailwind.config.js at the repo root, so Tailwind itself does not look set up.",
        "After Tailwind is set up, add inside its config object:",
        "  presets: [" + PRESET_LINE + "],"
      ] });
  } else if (twSrc.indexOf("design-system/dist/tailwind.preset") !== -1) {
    steps.push({ id: "preset", title: "Tailwind preset", file: "tailwind.config.js", status: "ok", note: "already wired" });
  } else if (/export default\s*\{/.test(twSrc) && !/module\.exports\s*=\s*\{/.test(twSrc)) {
    steps.push({ id: "preset", title: "Tailwind preset", file: "tailwind.config.js", status: "manual",
      note: "ESM-style config detected \u2014 file untouched",
      manual: ["Add inside your Tailwind config object (adapt require to your module style):", "  presets: [" + PRESET_LINE + "],"] });
  } else if (/presets\s*:\s*\[/.test(twSrc) || ROOT_OBJ_RE.test(twSrc)) {
    steps.push({ id: "preset", title: "Tailwind preset", file: "tailwind.config.js", status: "do",
      note: /presets\s*:\s*\[/.test(twSrc) ? "append to existing presets[]" : "add presets key",
      apply: function () {
        var src = read(TW), out;
        if (src.indexOf("design-system/dist/tailwind.preset") !== -1) return true;
        if (/presets\s*:\s*\[/.test(src)) out = insertAfter(src, /presets\s*:\s*\[/, "\n    " + PRESET_LINE + ",");
        else out = insertAfter(src, ROOT_OBJ_RE, "\n  presets: [" + PRESET_LINE + "],");
        return write(TW, out);
      } });
  } else {
    steps.push({ id: "preset", title: "Tailwind preset", file: "tailwind.config.js", status: "manual",
      note: "unrecognized config shape \u2014 file untouched",
      manual: ["Add inside your Tailwind config object:", "  presets: [" + PRESET_LINE + "],"] });
  }

  // 2) Iconify / Tabler plugin in tailwind config
  if (twSrc === null) {
    steps.push({ id: "iconify", title: "Tabler icon classes (Iconify plugin)", file: "tailwind.config.js", status: "manual",
      note: "tailwind.config.js not found \u2014 file untouched",
      manual: ["After Tailwind is set up, add inside its config object:", "  plugins: [" + ICONIFY_LINE + "],"] });
  } else if (twSrc.indexOf("@iconify/tailwind") !== -1) {
    steps.push({ id: "iconify", title: "Tabler icon classes (Iconify plugin)", file: "tailwind.config.js", status: "ok", note: "already wired" });
  } else if (/export default\s*\{/.test(twSrc) && !/module\.exports\s*=\s*\{/.test(twSrc)) {
    steps.push({ id: "iconify", title: "Tabler icon classes (Iconify plugin)", file: "tailwind.config.js", status: "manual",
      note: "ESM-style config detected \u2014 file untouched",
      manual: ["Add inside your Tailwind config object:", "  plugins: [" + ICONIFY_LINE + "],"] });
  } else if (/plugins\s*:\s*\[/.test(twSrc) || ROOT_OBJ_RE.test(twSrc)) {
    steps.push({ id: "iconify", title: "Tabler icon classes (Iconify plugin)", file: "tailwind.config.js", status: "do",
      note: /plugins\s*:\s*\[/.test(twSrc) ? "append to existing plugins[]" : "add plugins key",
      apply: function () {
        var src = read(TW), out;
        if (src.indexOf("@iconify/tailwind") !== -1) return true;
        if (/plugins\s*:\s*\[/.test(src)) out = insertAfter(src, /plugins\s*:\s*\[/, "\n    " + ICONIFY_LINE + ",");
        else out = insertAfter(src, ROOT_OBJ_RE, "\n  plugins: [" + ICONIFY_LINE + "],");
        return write(TW, out);
      } });
  } else {
    steps.push({ id: "iconify", title: "Tabler icon classes (Iconify plugin)", file: "tailwind.config.js", status: "manual",
      note: "unrecognized config shape \u2014 file untouched",
      manual: ["Add inside your Tailwind config object:", "  plugins: [" + ICONIFY_LINE + "],"] });
  }

  // 3) variables.css in nuxt.config css[]
  function nuxtStep(id, title, already, arrayKeyRe, arrayInsertion, newKeyInsertion, manualLines) {
    if (nuxtSrc === null) {
      steps.push({ id: id, title: title, file: "nuxt.config.js", status: "manual",
        note: "nuxt.config.js not found \u2014 file untouched", manual: manualLines });
      return;
    }
    if (already(nuxtSrc)) {
      steps.push({ id: id, title: title, file: "nuxt.config.js", status: "ok", note: "already wired" });
      return;
    }
    if (arrayKeyRe.test(nuxtSrc) || (newKeyInsertion && ROOT_OBJ_RE.test(nuxtSrc))) {
      steps.push({ id: id, title: title, file: "nuxt.config.js", status: "do",
        note: arrayKeyRe.test(nuxtSrc) ? "append to existing array" : "add key to nuxt.config",
        apply: function () {
          var src = read(NUXT), out;
          if (already(src)) return true;
          if (arrayKeyRe.test(src)) out = insertAfter(src, arrayKeyRe, arrayInsertion);
          else out = insertAfter(src, ROOT_OBJ_RE, newKeyInsertion);
          return write(NUXT, out);
        } });
      return;
    }
    steps.push({ id: id, title: title, file: "nuxt.config.js", status: "manual",
      note: "unrecognized config shape \u2014 file untouched", manual: manualLines });
  }

  nuxtStep("css", "Global CSS variables (dist/variables.css)",
    function (s) { return s.indexOf("design-system/dist/variables.css") !== -1; },
    /css\s*:\s*\[/,
    "\n    '" + CSS_ENTRY + "',",
    "\n  css: ['" + CSS_ENTRY + "'],",
    ["Add to the css array of nuxt.config.js:", "  css: ['" + CSS_ENTRY + "'],"]);

  // 4) plugin file
  var pluginSrc = read(PLUGIN);
  if (pluginSrc === null) {
    steps.push({ id: "pluginfile", title: "Vue kit plugin file", file: "plugins/design-system.js", status: "do",
      note: "create new file (registers <EButton>, <EInput>, \u2026)",
      apply: function () { return write(PLUGIN, PLUGIN_CONTENT); } });
  } else if (pluginSrc.indexOf("design-system/adapters/vue") !== -1) {
    steps.push({ id: "pluginfile", title: "Vue kit plugin file", file: "plugins/design-system.js", status: "ok", note: "already present" });
  } else {
    steps.push({ id: "pluginfile", title: "Vue kit plugin file", file: "plugins/design-system.js", status: "manual",
      note: "a DIFFERENT plugins/design-system.js already exists \u2014 file untouched",
      manual: [
        "plugins/design-system.js exists but does not import the design-system kit.",
        "Rename your file or create plugins/design-system-kit.js with:",
        '  import Vue from "vue";',
        '  import DesignSystem from "~/design-system/adapters/vue";',
        "  Vue.use(DesignSystem);",
        "then register it in nuxt.config plugins[]."
      ] });
  }

  // 5) plugin registration in nuxt.config
  nuxtStep("pluginreg", "Vue kit plugin registration",
    function (s) { return s.indexOf("plugins/design-system") !== -1; },
    /plugins\s*:\s*\[/,
    "\n    '" + PLUGIN_ENTRY + "',",
    "\n  plugins: ['" + PLUGIN_ENTRY + "'],",
    ["Add to the plugins array of nuxt.config.js:", "  plugins: ['" + PLUGIN_ENTRY + "'],"]);

  // 6) fonts (Fustat + DM Mono)
  if (nuxtSrc === null) {
    steps.push({ id: "fonts", title: "Fonts (Fustat + DM Mono)", file: "nuxt.config.js", status: "manual",
      note: "nuxt.config.js not found \u2014 file untouched",
      manual: ["Load the fonts once (nuxt.config head.link or a global @font-face):", "  { rel: 'stylesheet', href: '" + FONT_HREF + "' }"] });
  } else if (nuxtSrc.indexOf("Fustat") !== -1) {
    steps.push({ id: "fonts", title: "Fonts (Fustat + DM Mono)", file: "nuxt.config.js", status: "ok", note: "already loaded" });
  } else {
    var headIdx = nuxtSrc.search(/head\s*:\s*\{/);
    var linkM = nuxtSrc.match(/link\s*:\s*\[/);
    if (headIdx !== -1 && linkM && linkM.index > headIdx) {
      steps.push({ id: "fonts", title: "Fonts (Fustat + DM Mono)", file: "nuxt.config.js", status: "do",
        note: "append Google Fonts stylesheet to head.link[]",
        apply: function () {
          var src = read(NUXT);
          if (src.indexOf("Fustat") !== -1) return true;
          var hIdx = src.search(/head\s*:\s*\{/);
          var lM = src.match(/link\s*:\s*\[/);
          if (hIdx === -1 || !lM || lM.index < hIdx) return false;
          var idx = lM.index + lM[0].length;
          var out = src.slice(0, idx) + "\n      { rel: 'stylesheet', href: '" + FONT_HREF + "' }," + src.slice(idx);
          return write(NUXT, out);
        } });
    } else {
      steps.push({ id: "fonts", title: "Fonts (Fustat + DM Mono)", file: "nuxt.config.js", status: "manual",
        note: "no head.link[] found \u2014 file untouched",
        manual: [
          "Add to nuxt.config.js:",
          "  head: {",
          "    link: [{ rel: 'stylesheet', href: '" + FONT_HREF + "' }],",
          "  },"
        ] });
    }
  }

  // 7) npm dependencies
  var pkg = null;
  try { pkg = JSON.parse(read(PKGJSON)); } catch (e) { pkg = null; }
  var have = {};
  if (pkg) {
    var d, k;
    for (k in (pkg.dependencies || {})) have[k] = 1;
    for (k in (pkg.devDependencies || {})) have[k] = 1;
  }
  var missing = DEPS.filter(function (x) { return !have[x]; });
  var pm = exists(path.join(REPO, "yarn.lock")) ? "yarn add -D" : exists(path.join(REPO, "pnpm-lock.yaml")) ? "pnpm add -D" : "npm i -D";
  var pmCmd = pm + " " + DEPS.join(" ");
  var pmHint = pm === "npm i -D" ? ["  (if npm reports ERESOLVE, the repo has a pre-existing peer conflict \u2014 append --legacy-peer-deps)"] : [];
  if (!pkg) {
    steps.push({ id: "deps", title: "Icon packages (" + DEPS.join(", ") + ")", file: "package.json", status: "manual",
      note: "package.json not found/unreadable", manual: ["Run in your repo root:", "  " + pmCmd].concat(pmHint) });
  } else if (!missing.length) {
    steps.push({ id: "deps", title: "Icon packages (" + DEPS.join(", ") + ")", file: "package.json", status: "ok", note: "already installed" });
  } else if (SKIP_NPM) {
    steps.push({ id: "deps", title: "Icon packages (" + DEPS.join(", ") + ")", file: "package.json", status: "manual",
      note: "--skip-npm \u2014 run it yourself", manual: ["Run in your repo root:", "  " + pmCmd].concat(pmHint) });
  } else {
    steps.push({ id: "deps", title: "Icon packages (" + DEPS.join(", ") + ")", file: "package.json", status: "do",
      note: "run: " + pmCmd,
      apply: function () {
        console.log(D("  installing " + DEPS.join(" + ") + " (quiet \u2014 full npm log goes into report.txt)..."));
        var r1 = runPm(pmCmd);
        if (r1.ok) { console.log(D("  installed.")); return true; }
        if (pm === "npm i -D" && r1.out.indexOf("ERESOLVE") !== -1) {
          console.log(Y("  npm hit ERESOLVE \u2014 a peer-dependency conflict that already exists inside this repo, not in the design system."));
          console.log(Y("  Retrying with --legacy-peer-deps (npm 6 behavior \u2014 standard for legacy Nuxt 2 repos)..."));
          var r2 = runPm(pmCmd + " --legacy-peer-deps");
          if (r2.ok) {
            console.log(G("  installed OK with --legacy-peer-deps."));
            console.log(D("  Tip: add a .npmrc at the repo root containing legacy-peer-deps=true so plain npm install works here too."));
            return true;
          }
        }
        console.log(R("  package manager failed \u2014 last lines of its output:"));
        r1.out.split("\n").slice(-8).forEach(function (l) { console.log(D("    " + l)); });
        console.log(R("  run this yourself later:"));
        console.log("    " + pmCmd + (pm === "npm i -D" ? "   (append --legacy-peer-deps if npm reports ERESOLVE)" : ""));
        return false;
      } });
  }

  // 8) CLAUDE.md
  var claudeSrc = read(CLAUDE);
  if (claudeSrc === null) {
    steps.push({ id: "claude", title: "AI rules (CLAUDE.md at repo root)", file: "CLAUDE.md", status: "do",
      note: "create root CLAUDE.md (readable pointer + @import of the design-system rules)",
      apply: function () { return write(CLAUDE, ROOT_CLAUDE_CONTENT); } });
  } else if (claudeSrc.indexOf("design-system/CLAUDE.md") !== -1 || claudeSrc.indexOf("catalog/catalog.md") !== -1) {
    steps.push({ id: "claude", title: "AI rules (CLAUDE.md at repo root)", file: "CLAUDE.md", status: "ok", note: "design-system rules already included" });
  } else {
    steps.push({ id: "claude", title: "AI rules (CLAUDE.md at repo root)", file: "CLAUDE.md", status: "manual",
      note: "existing CLAUDE.md has no design-system rules \u2014 file untouched",
      manual: [
        "Add these lines to your root CLAUDE.md (the plain pointer works for ANY AI tool;",
        "the @ line auto-imports the full rules in Claude Code):",
        "  This repo uses the E-Systems Design System (vendored in design-system/).",
        "  Read design-system/catalog/catalog.md before any UI work; full rules: design-system/CLAUDE.md",
        "  @design-system/CLAUDE.md"
      ] });
  }

  // 9) sample page — living smoke test (rendered with THIS repo's detected Tailwind prefix, if any)
  var exSrcRaw = read(EXAMPLE_SRC);
  var exRendered = exSrcRaw !== null ? renderExample(exSrcRaw, prefix) : null;
  var exDest = read(EXAMPLE_DEST);
  if (exSrcRaw === null) {
    steps.push({ id: "example", title: "Sample page (living smoke test)", file: "pages/design-system-example.vue", status: "manual",
      note: "scripts/example-page.vue missing from the package", manual: ["Re-extract design-system-dev.zip \u2014 scripts/example-page.vue is missing."] });
  } else if (exDest === exRendered) {
    steps.push({ id: "example", title: "Sample page (living smoke test)", file: "pages/design-system-example.vue", status: "ok", note: "already present \u2014 open /design-system-example" });
  } else if (exDest !== null) {
    steps.push({ id: "example", title: "Sample page (living smoke test)", file: "pages/design-system-example.vue", status: "manual",
      note: "a DIFFERENT design-system-example.vue exists \u2014 file untouched",
      manual: ["pages/design-system-example.vue exists with different content (maybe you edited it \u2014 that is fine).", "Fresh copy if you ever want it back: design-system/scripts/example-page.vue"] });
  } else {
    steps.push({ id: "example", title: "Sample page (living smoke test)", file: "pages/design-system-example.vue", status: "do",
      note: (prefix ? "create demo page (classes prefixed '" + prefix + "' to match your Tailwind config)" : "create demo page \u2014 after npm run dev, open /design-system-example"),
      apply: function () { return write(EXAMPLE_DEST, exRendered); } });
  }

  return steps;
}

// ---------- repo analysis + report ----------
function analyzeRepo() {
  var twSrc = read(TW);
  var nuxtSrc = read(NUXT);
  var pkg = null;
  try { pkg = JSON.parse(read(PKGJSON)); } catch (e) { pkg = null; }
  var a = [];
  a.push(["node", process.version + " (installer uses built-ins only)"]);
  a.push(["package manager", exists(path.join(REPO, "yarn.lock")) ? "yarn (yarn.lock found)" : exists(path.join(REPO, "pnpm-lock.yaml")) ? "pnpm (pnpm-lock.yaml found)" : "npm (no yarn/pnpm lockfile found)"]);
  var npmrcSrc = read(path.join(REPO, ".npmrc"));
  if (npmrcSrc !== null && /legacy-peer-deps\s*=\s*true/.test(npmrcSrc)) a.push([".npmrc", "legacy-peer-deps=true (npm installs use npm 6 peer behavior)"]);
  a.push(["design-system/", exists(path.join(DS, "dist", "tailwind.preset.js")) && exists(path.join(DS, "catalog", "catalog.md")) ? "package v" + VERSION + " \u2014 dist/, catalog/, adapters/ present" : "INCOMPLETE \u2014 re-extract design-system-dev.zip"]);
  if (nuxtSrc === null) {
    a.push(["nuxt.config.js", "NOT FOUND \u2014 nuxt steps become manual"]);
  } else {
    var kind = (/export default\s*\{/.test(nuxtSrc) && !/module\.exports\s*=\s*\{/.test(nuxtSrc)) ? "ESM (export default)" : "CJS (module.exports)";
    var headIdx = nuxtSrc.search(/head\s*:\s*\{/);
    var linkM = nuxtSrc.match(/link\s*:\s*\[/);
    a.push(["nuxt.config.js", kind + " \u2014 "
      + (/css\s*:\s*\[/.test(nuxtSrc) ? "css[] found" : "no css[] (key will be added)") + ", "
      + (/plugins\s*:\s*\[/.test(nuxtSrc) ? "plugins[] found" : "no plugins[] (key will be added)") + ", "
      + (headIdx !== -1 && linkM && linkM.index > headIdx ? "head.link[] found" : "no head.link[] (fonts become manual)")]);
  }
  if (twSrc === null) {
    a.push(["tailwind.config.js", "NOT FOUND \u2014 tailwind steps become manual"]);
  } else if (/export default\s*\{/.test(twSrc) && !/module\.exports\s*=\s*\{/.test(twSrc)) {
    a.push(["tailwind.config.js", "ESM shape \u2014 will NOT be edited (manual steps instead)"]);
  } else if (/presets\s*:\s*\[/.test(twSrc) || ROOT_OBJ_RE.test(twSrc)) {
    var pfx = twSrc.match(/prefix\s*:\s*['\"]([^'\"]+)['\"]/);
    a.push(["tailwind.config.js", "CJS \u2014 "
      + (/presets\s*:\s*\[/.test(twSrc) ? "presets[] found" : "no presets[] (key will be added)") + ", "
      + (/plugins\s*:\s*\[/.test(twSrc) ? "plugins[] found" : "no plugins[] (key will be added)")
      + (pfx ? ", prefix '" + pfx[1] + "'" : "")]);
  } else {
    a.push(["tailwind.config.js", "unrecognized shape \u2014 will NOT be edited (manual steps instead)"]);
  }
  var pluginSrc = read(PLUGIN);
  a.push(["plugins/design-system.js", pluginSrc === null ? "absent \u2014 will be created" : pluginSrc.indexOf("design-system/adapters/vue") !== -1 ? "present and imports the kit \u2014 kept as is" : "present with DIFFERENT content \u2014 will NOT be touched"]);
  var claudeSrc = read(CLAUDE);
  a.push(["CLAUDE.md (root)", claudeSrc === null ? "absent \u2014 will be created (readable pointer + @import)" : (claudeSrc.indexOf("design-system/CLAUDE.md") !== -1 || claudeSrc.indexOf("catalog/catalog.md") !== -1) ? "already references the design-system rules" : "present WITHOUT design-system rules \u2014 will NOT be touched (one-line manual add)"]);
  var have = {};
  if (pkg) {
    var k;
    for (k in (pkg.dependencies || {})) have[k] = 1;
    for (k in (pkg.devDependencies || {})) have[k] = 1;
  }
  var missing = DEPS.filter(function (x) { return !have[x]; });
  a.push(["icon packages", !pkg ? "package.json not found/unreadable" : missing.length ? "missing: " + missing.join(", ") : "all installed"]);
  a.push(["sample page", read(EXAMPLE_DEST) === null ? "absent \u2014 will be created (pages/design-system-example.vue)" : "present"]);
  return a;
}
function printAnalysis(a) {
  console.log(B("  Repo analysis ") + D("(what was detected \u2014 this decides the path the installer takes):"));
  var w = 0;
  a.forEach(function (x) { if (x[0].length > w) w = x[0].length; });
  a.forEach(function (x) {
    console.log("    " + CY(x[0]) + new Array(w - x[0].length + 1).join(" ") + "  " + x[1]);
  });
  console.log("");
}
function planLinesPlain(steps, asDoctor) {
  return steps.map(function (s) {
    var label = asDoctor
      ? (s.status === "ok" ? "OK" : s.status === "do" ? "NOT WIRED" : s.status.toUpperCase())
      : (s.status === "ok" ? "OK" : s.status === "do" ? "WILL DO" : s.status.toUpperCase());
    return "  [" + label + "] " + s.title + "  (" + s.file + ")  " + (s.note || "");
  });
}
function saveReport(analysis, before, after) {
  try {
    var L = [];
    L.push("E-Systems Design System \u2014 installer report");
    L.push("time:    " + new Date().toISOString());
    L.push("package: v" + VERSION);
    L.push("repo:    " + REPO);
    L.push("");
    L.push("REPO ANALYSIS (detected before install \u2014 this decided the path taken)");
    (analysis || []).forEach(function (x) { L.push("  " + x[0] + ": " + x[1]); });
    L.push("");
    L.push("PLAN");
    L = L.concat(planLinesPlain(before, false));
    L.push("");
    L.push("RESULT (re-scan after apply)");
    L = L.concat(planLinesPlain(after, true));
    after.filter(function (s) { return s.status === "manual" && s.manual; }).forEach(function (s) {
      L.push("");
      L.push("MANUAL STEP \u2014 " + s.title);
      s.manual.forEach(function (l) { L.push("  " + l); });
    });
    L.push("");
    L.push("files backed up (pristine originals in this folder): " + (manifest.modified.join(", ") || "none"));
    L.push("files created by installer: " + (manifest.created.join(", ") || "none"));
    if (NPM_LOG) { L.push(""); L.push("PACKAGE MANAGER LOG (hidden from the console to keep it readable)"); L.push(NPM_LOG); }
    var dir = ensureBackupDir();
    fs.writeFileSync(path.join(dir, "report.txt"), L.join("\n") + "\n");
    if (!exists(path.join(dir, "manifest.json"))) fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
  } catch (e) { /* the report must never break an install */ }
}

// ---------- rendering ----------
function banner() {
  console.log("");
  console.log(B("  E-Systems Design System \u2014 installer") + D("  (package v" + VERSION + ")"));
  console.log(D("  repo: " + REPO));
  console.log("");
}
function printPlan(steps, asDoctor) {
  var icons = { ok: G("\u2713"), do: CY("\u2192"), manual: Y("!"), fatal: R("\u2717") };
  var doctorIcons = { ok: G("\u2713"), do: R("\u2717"), manual: Y("!"), fatal: R("\u2717") };
  steps.forEach(function (s) {
    var ic = (asDoctor ? doctorIcons : icons)[s.status];
    var label = asDoctor
      ? (s.status === "ok" ? "OK" : s.status === "do" ? "NOT WIRED" : s.status.toUpperCase())
      : (s.status === "ok" ? "OK    " : s.status === "do" ? "WILL DO" : s.status.toUpperCase());
    console.log("  " + ic + " " + B(label) + "  " + s.title + D("  [" + s.file + "] ") + D(s.note || ""));
  });
}
function printManuals(steps) {
  var manuals = steps.filter(function (s) { return s.status === "manual" && s.manual; });
  if (!manuals.length) return;
  console.log("");
  console.log(Y(B("  Manual steps (installer refuses to guess \u2014 nothing was overwritten):")));
  manuals.forEach(function (s) {
    console.log("");
    console.log(Y("  \u25a0 " + s.title));
    s.manual.forEach(function (l) { console.log("    " + l); });
  });
}

// ---------- undo ----------
function undo() {
  banner();
  if (!exists(BACKUP_ROOT)) { console.log(R("  No .ds-backup/ folder \u2014 nothing to undo.")); process.exit(1); }
  var dirs = fs.readdirSync(BACKUP_ROOT).filter(function (d) {
    return fs.statSync(path.join(BACKUP_ROOT, d)).isDirectory() && d.indexOf("-restored") === -1;
  }).sort();
  if (!dirs.length) { console.log(R("  No backups found \u2014 nothing to undo.")); process.exit(1); }
  var last = dirs[dirs.length - 1];
  var dir = path.join(BACKUP_ROOT, last);
  var man = null;
  try { man = JSON.parse(read(path.join(dir, "manifest.json"))); } catch (e) {}
  if (!man) { console.log(R("  Backup " + last + " has no manifest.json \u2014 restore manually from " + rel(dir))); process.exit(1); }
  console.log(B("  Restoring backup " + last + ":"));
  (man.modified || []).forEach(function (r) {
    var from = path.join(dir, r), to = path.join(REPO, r);
    if (exists(from)) { fs.copyFileSync(from, to); console.log("  " + G("\u2713") + " restored  " + r); }
  });
  (man.created || []).forEach(function (r) {
    var to = path.join(REPO, r);
    if (exists(to)) { fs.unlinkSync(to); console.log("  " + G("\u2713") + " removed   " + r + D("  (was created by installer)")); }
  });
  fs.renameSync(dir, dir + "-restored");
  console.log("");
  console.log(G(B("  Undo complete.")) + D("  (backup kept at " + rel(dir + "-restored") + ")"));
}

// ---------- browser setup UI (what Setup.bat / Setup.command launch) ----------
function stepData(st) { return { id: st.id, title: st.title, file: st.file, status: st.status, note: st.note || "", manual: st.manual || null }; }

var UI_HTML = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>E-Systems Design System — Setup</title><style>
*{box-sizing:border-box;margin:0}body{font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;color:#37352f;background:#f7f7f5;padding:32px 14px}
.wrap{max-width:720px;margin:0 auto;background:#fff;border:1px solid #e9e9e7;border-radius:10px;padding:26px 30px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
h1{font-size:19px;margin-bottom:2px}.sub{color:#787774;font-size:12.5px;margin-bottom:18px}.sub code,.note code{background:#f1f1ef;padding:1px 5px;border-radius:4px;font-size:11.5px}
h2{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#787774;margin:20px 0 6px}
.kv{display:grid;grid-template-columns:190px 1fr;gap:2px 12px;font-size:12.5px}.kv b{color:#787774;font-weight:500}
.row{display:flex;gap:10px;padding:7px 2px;border-bottom:1px solid #f1f1ef;align-items:baseline}.row:last-child{border-bottom:0}
.chip{flex:0 0 84px;text-align:center;font-size:10.5px;font-weight:600;padding:2px 0;border-radius:99px}
.c-ok{background:#dbeddb;color:#1c3829}.c-do{background:#e7f3f8;color:#183347}.c-manual{background:#fbecdd;color:#49290e}.c-fatal,.c-fail{background:#ffe2dd;color:#5d1715}
.t{flex:1}.t small{display:block;color:#787774}.file{color:#787774;font-size:11px;white-space:nowrap}
.btn{display:inline-block;background:#2383e2;color:#fff;border:0;border-radius:6px;padding:9px 22px;font-size:14px;font-weight:600;cursor:pointer;margin-top:18px}
.btn:disabled{opacity:.55;cursor:wait}.btn2{background:#fff;color:#37352f;border:1px solid #d3d3d0;margin-left:8px}
.note{background:#f7f7f5;border:1px solid #e9e9e7;border-radius:6px;padding:10px 14px;font-size:12.5px;margin-top:14px}
.good{background:#dbeddb;border-color:#cadfca}.warn{background:#fbecdd;border-color:#f0ddc8}pre{font:11.5px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;margin:4px 0 0}
</style></head><body><div class="wrap" id="app">Loading…</div><script>
var S=null,busy=false;
var closeTimer=null;
function esc(x){return String(x).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function chip(st,verify){var m={ok:["c-ok","OK"],do:[verify?"c-fail":"c-do",verify?"NOT WIRED":"WILL DO"],manual:["c-manual","MANUAL"],fatal:["c-fatal","FATAL"]};var x=m[st]||m.manual;return "<span class=\'chip "+x[0]+"\'>"+x[1]+"</span>"}
function rows(list,verify){return list.map(function(p){return "<div class=\'row\'>"+chip(p.status,verify)+"<span class=\'t\'>"+esc(p.title)+"<small>"+esc(p.note)+"</small></span><span class=\'file\'>"+esc(p.file)+"</span></div>"}).join("")}
function manuals(list){var ms=list.filter(function(p){return p.status==="manual"&&p.manual});if(!ms.length)return "";return "<h2>Manual steps (nothing was overwritten)</h2>"+ms.map(function(p){return "<div class=\'note warn\'><b>"+esc(p.title)+"</b><pre>"+esc(p.manual.join(String.fromCharCode(10)))+"</pre></div>"}).join("")}
function render(){var el=document.getElementById("app");var todo=S.plan.filter(function(p){return p.status==="do"}).length;var fatal=S.plan.some(function(p){return p.status==="fatal"});
var success=false;
var h="<h1>E-Systems Design System — Setup</h1><div class=\'sub\'>package v"+esc(S.version)+" · repo <code>"+esc(S.repo)+"</code></div>";
h+="<h2>Repo analysis</h2><div class=\'kv\'>"+S.analysis.map(function(a){return "<b>"+esc(a[0])+"</b><span>"+esc(a[1])+"</span>"}).join("")+"</div>";
if(S.phase!=="done"){h+="<h2>Plan — nothing changed yet</h2>"+rows(S.plan,false)+manuals(S.plan);
if(fatal){h+="<div class=\'note warn\'>Cannot continue — fix the FATAL item above (usually: re-extract the zip).</div>"}
else if(todo){h+="<div class=\'note\'>Every modified file is backed up to <code>.ds-backup/</code> first · rollback anytime: <code>--undo</code></div><button class=\'btn\' id=\'go\' onclick=\'doApply()\'>Apply "+todo+" step(s)</button>"}
else{h+="<div class=\'note good\'><b>Everything is already wired.</b> Run <code>npm run dev</code> and open <code>/design-system-example</code>.</div>";success=true}}
else{h+="<h2>Result</h2>"+S.results.map(function(r){return "<div class=\'row\'><span class=\'chip "+(r.ok?"c-ok":"c-fail")+"\'>"+(r.ok?"DONE":"FAILED")+"</span><span class=\'t\'>"+esc(r.title)+"</span><span class=\'file\'>"+esc(r.file)+"</span></div>"}).join("");
h+="<h2>Verification (re-scan)</h2>"+rows(S.verify,true)+manuals(S.verify);
h+=S.allGreen?"<div class=\'note good\'><b>All wired ✅</b> — now run <code>npm run dev</code> and open <code>/design-system-example</code> to see the design system live.</div>":"<div class=\'note warn\'><b>Some steps need you</b> — see the rows and manual steps above. Full detail: <code>"+esc(S.report||"report.txt")+"</code></div>";
if(S.backup){h+="<div class=\'note\'>Backups: <code>"+esc(S.backup)+"</code> · rollback: <code>node design-system/scripts/install.js --undo</code> · full report incl. npm log: <code>"+esc(S.report)+"</code></div>"}
success=!!S.allGreen}
if(success){h+="<div class=\'note good\' id=\'closeWrap\'>Setup is done. <span id=\'closeNote\'>Closing automatically in 5s…</span> <a href=\'#\' onclick=\'keepOpen();return false;\'>Keep it open</a></div>"}
h+="<button class=\'btn btn2\' onclick=\'quit()\'>Close now</button>";
el.innerHTML=h;
if(success){scheduleAutoClose(5)}else if(closeTimer){clearTimeout(closeTimer);closeTimer=null}}
function scheduleAutoClose(sec){var n=sec;if(closeTimer){clearTimeout(closeTimer);closeTimer=null}(function tick(){var el=document.getElementById("closeNote");if(!el)return;if(n<=0){quit();return}el.textContent="Closing automatically in "+n+"s…";n--;closeTimer=setTimeout(tick,1000)})()}
function keepOpen(){if(closeTimer){clearTimeout(closeTimer);closeTimer=null}var el=document.getElementById("closeWrap");if(el)el.innerHTML="Staying open — click Close whenever you are done."}
function doApply(){if(busy)return;busy=true;var b=document.getElementById("go");b.disabled=true;b.textContent="Applying… npm can take a minute";fetch("/api/apply",{method:"POST"}).then(function(r){return r.json()}).then(function(s){S=s;busy=false;render();window.scrollTo(0,0)}).catch(function(){b.textContent="Connection lost — check the terminal window"})}
function quit(){if(closeTimer){clearTimeout(closeTimer);closeTimer=null}fetch("/api/quit",{method:"POST"});document.body.innerHTML="<div class=\'wrap\'><h1>Done ✅</h1><div class=\'sub\'>This tab and the terminal window will close automatically.</div></div>"}
fetch("/api/state").then(function(r){return r.json()}).then(function(s){S=s;render()});
</script></body></html>`;

function uiMain() {
  var http = require("http");
  var state = { phase: "plan", version: VERSION, repo: REPO, analysis: analyzeRepo(), plan: makePlan().map(stepData), results: null, verify: null, backup: null, report: null, allGreen: false };
var backstopScheduled = false;
function scheduleBackstop() { if (backstopScheduled) return; backstopScheduled = true; setTimeout(function () { try { process.exit(0); } catch (e) {} }, 20000); }
  var server = http.createServer(function (req, res) {
    function j(o, code) { res.writeHead(code || 200, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); }
    if (req.method === "GET" && (req.url === "/" || req.url.indexOf("/?") === 0)) { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); res.end(UI_HTML); return; }
    if (req.method === "GET" && req.url === "/api/state") { if (state.phase !== "done") { state.plan = makePlan().map(stepData); var nothingToDo = !state.plan.some(function (st) { return st.status === "do" || st.status === "fatal"; }); if (nothingToDo) scheduleBackstop(); } return j(state); }
    if (req.method === "POST" && req.url === "/api/apply") {
      if (state.phase === "applying") return j({ error: "busy" }, 409);
      state.phase = "applying";
      var steps = makePlan();
      var results = [];
      steps.filter(function (st) { return st.status === "do"; }).forEach(function (st) {
        var ok = false;
        try { ok = st.apply(); } catch (e) { ok = false; }
        results.push({ id: st.id, title: st.title, file: st.file, ok: ok });
      });
      saveManifest();
      var after = makePlan();
      saveReport(state.analysis, steps, after);
      state.results = results;
      state.verify = after.map(stepData);
      state.backup = backupDir ? rel(backupDir) : null;
      state.report = backupDir ? rel(path.join(backupDir, "report.txt")) : null;
      state.allGreen = !after.some(function (st) { return st.status === "do" || st.status === "fatal"; }) && !results.some(function (r) { return !r.ok; });
      if (state.allGreen) scheduleBackstop();
      state.phase = "done";
      return j(state);
    }
    if (req.method === "POST" && req.url === "/api/quit") { j({ bye: true }); setTimeout(function () { process.exit(0); }, 150); return; }
    j({ error: "not found" }, 404);
  });
  server.listen(PORT, "127.0.0.1", function () {
    var url = "http://127.0.0.1:" + server.address().port + "/";
    banner();
    console.log(G(B("  Setup UI is running \u2014 continue in your browser:")));
    console.log(B("    " + url));
    console.log(D("  (If no browser opened, copy that address into one. Keep this window open; it closes itself when you click Close.)"));
    if (!NO_OPEN) openBrowser(url);
  });
}

// ---------- main ----------
function applyPlan(steps, analysis) {
  var todo = steps.filter(function (s) { return s.status === "do"; });
  console.log("");
  var failed = [];
  todo.forEach(function (s) {
    var okRes = false;
    try { okRes = s.apply(); } catch (e) { okRes = false; console.log(R("  error: " + e.message)); }
    if (okRes) console.log("  " + G("\u2713") + " done  " + s.title + D("  [" + s.file + "]"));
    else { failed.push(s); console.log("  " + R("\u2717") + " failed  " + s.title + D("  [" + s.file + "] ") + Y("see message above / manual steps")); }
  });
  saveManifest();

  // verify by re-planning
  var after = makePlan();
  var stillTodo = after.filter(function (s) { return s.status === "do" || s.status === "fatal"; });
  console.log("");
  console.log(B("  Verification (re-scan):"));
  printPlan(after, true);
  printManuals(after);
  console.log("");
  saveReport(analysis, steps, after);
  if (backupDir) {
    console.log(D("  Backups of every touched file: " + rel(backupDir) + "   (rollback: node design-system/scripts/install.js --undo)"));
    console.log(D("  Full report (analysis + plan + result): " + rel(path.join(backupDir, "report.txt"))));
  }
  if (!stillTodo.length && !failed.length) {
    console.log(G(B("  All wired. Run your app (e.g. npm run dev) and enjoy.")));
    var manualsLeft = after.filter(function (s) { return s.status === "manual"; });
    if (manualsLeft.length) console.log(Y("  (" + manualsLeft.length + " manual step(s) listed above still need you.)"));
  } else {
    console.log(R(B("  Some steps did not complete \u2014 see above.")));
    process.exitCode = 1;
  }
}

function main() {
  if (MODE === "help") {
    banner();
    console.log(read(__filename).split("*/")[0].split("\n").filter(function (l) { return l.indexOf("*") === 0 || l.indexOf(" *") === 0; }).map(function (l) { return l.replace(/^\s?\*\s?/, "  "); }).join("\n"));
    return;
  }
  if (MODE === "undo") return undo();
  if (UI && MODE === "install") return uiMain();
  banner();
  var analysis = analyzeRepo();
  printAnalysis(analysis);
  var steps = makePlan();
  if (MODE === "doctor") {
    console.log(B("  Doctor \u2014 read-only health check:"));
    printPlan(steps, true);
    printManuals(steps);
    var notOk = steps.filter(function (s) { return s.status !== "ok"; });
    console.log("");
    console.log(notOk.length ? Y(B("  " + notOk.length + " item(s) need attention.")) : G(B("  All checks green \u2014 fully wired.")));
    process.exitCode = notOk.length ? 1 : 0;
    return;
  }
  var fatal = steps.filter(function (s) { return s.status === "fatal"; });
  console.log(B("  Plan ") + D("(nothing has been changed yet)") + B(":"));
  printPlan(steps, false);
  if (fatal.length) {
    console.log("");
    console.log(R(B("  Cannot continue: ")) + fatal[0].note);
    process.exit(1);
  }
  var todo = steps.filter(function (s) { return s.status === "do"; });
  if (DRY) {
    printManuals(steps);
    console.log("");
    console.log(D("  --dry-run: nothing was changed. " + todo.length + " step(s) would be applied."));
    return;
  }
  if (!todo.length) {
    printManuals(steps);
    console.log("");
    console.log(G(B("  Nothing to do \u2014 everything is already wired.")));
    return;
  }
  console.log("");
  console.log(D("  Every modified file is backed up to .ds-backup/ first. Rollback anytime: --undo"));
  if (YES) return applyPlan(steps, analysis);
  var rl = require("readline").createInterface({ input: process.stdin, output: process.stdout });
  rl.question(B("  Apply these " + todo.length + " step(s) now? ") + D("[Enter = yes, n = cancel] "), function (a) {
    rl.close();
    if (/^n/i.test(String(a).trim())) { console.log(D("  Cancelled. Nothing was changed.")); return; }
    applyPlan(steps, analysis);
  });
}

main();
