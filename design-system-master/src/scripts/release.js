/**
 * E-Systems Design System — release packager (author only).
 * Run via the "Ship to Devs" button, or:  node src/scripts/release.js
 *
 * Rebuilds, assembles a CLEAN developer package in a temp folder, zips it, and
 * leaves ONLY one file behind: release/design-system-dev.zip.
 * The ZIP is created with Node's built-in zlib — no external zip/PowerShell/WinRAR
 * needed — so it works identically on Windows, macOS, and Linux.
 *
 * Output: release/design-system-dev.zip   <-- send THIS to the developers.
 * INCLUDES: README.md, README.html, CLAUDE.md, dist/, catalog/ (+ specs), assets/, adapters/vue/.
 * EXCLUDES author-only sources under src/ (foundations.json, components/, scripts/).
 */
const fs=require('fs'),path=require('path'),os=require('os'),zlib=require('zlib'),{execSync}=require('child_process');
const SCRIPTS=__dirname;                     // design-system/src/scripts
const SRC=path.resolve(SCRIPTS,'..');        // design-system/src
const DS=path.resolve(SCRIPTS,'..','..');    // design-system/ (root)

// --- built-in cross-platform ZIP writer (deflate) ---
function crc32(buf){let c=~0;for(let i=0;i<buf.length;i++){c^=buf[i];for(let k=0;k<8;k++)c=(c>>>1)^(0xEDB88320&-(c&1));}return (~c)>>>0;}
function zipDir(rootDir,baseName,outPath){
  const files=[];
  (function walk(dir,rel){for(const name of fs.readdirSync(dir).sort()){const full=path.join(dir,name);const r=rel?rel+'/'+name:name;if(fs.statSync(full).isDirectory())walk(full,r);else files.push({full,name:(baseName?baseName+'/':'')+r});}})(rootDir,'');
  const dosTime=0,dosDate=21025; // 2021-01-01 (valid DOS date)
  const local=[],central=[];let offset=0;
  for(const f of files){
    const data=fs.readFileSync(f.full);const crc=crc32(data);const comp=zlib.deflateRawSync(data);const nb=Buffer.from(f.name,'utf8');
    const lh=Buffer.alloc(30);lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(0x0800,6);lh.writeUInt16LE(8,8);lh.writeUInt16LE(dosTime,10);lh.writeUInt16LE(dosDate,12);lh.writeUInt32LE(crc,14);lh.writeUInt32LE(comp.length,18);lh.writeUInt32LE(data.length,22);lh.writeUInt16LE(nb.length,26);lh.writeUInt16LE(0,28);
    local.push(lh,nb,comp);
    const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(0x031E,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(0x0800,8);ch.writeUInt16LE(8,10);ch.writeUInt16LE(dosTime,12);ch.writeUInt16LE(dosDate,14);ch.writeUInt32LE(crc,16);ch.writeUInt32LE(comp.length,20);ch.writeUInt32LE(data.length,24);ch.writeUInt16LE(nb.length,28);ch.writeUInt16LE(0,30);ch.writeUInt16LE(0,32);ch.writeUInt16LE(0,34);ch.writeUInt16LE(0,36);ch.writeUInt32LE(((f.name.slice(-8)==='.command'?0o100755:0o100644)<<16)>>>0,38);ch.writeUInt32LE(offset,42);
    central.push(ch,nb);
    offset+=lh.length+nb.length+comp.length;
  }
  const cd=Buffer.concat(central);const eocd=Buffer.alloc(22);eocd.writeUInt32LE(0x06054b50,0);eocd.writeUInt16LE(0,4);eocd.writeUInt16LE(0,6);eocd.writeUInt16LE(files.length,8);eocd.writeUInt16LE(files.length,10);eocd.writeUInt32LE(cd.length,12);eocd.writeUInt32LE(offset,16);eocd.writeUInt16LE(0,20);
  fs.writeFileSync(outPath,Buffer.concat([...local,cd,eocd]));
  return files.length;
}

console.log('1) building (regenerating dist/ + catalog/)...');
execSync('node '+JSON.stringify(path.join(SCRIPTS,'build.js')),{stdio:'inherit'});
console.log('2) assembling dev package (in a temp folder)...');
const staging=fs.mkdtempSync(path.join(os.tmpdir(),'es-ds-'));
const PKG=path.join(staging,'design-system');
fs.mkdirSync(PKG,{recursive:true});
fs.cpSync(path.join(DS,'dist'),path.join(PKG,'dist'),{recursive:true});
fs.mkdirSync(path.join(PKG,'catalog'),{recursive:true});
fs.copyFileSync(path.join(DS,'catalog','catalog.md'),path.join(PKG,'catalog','catalog.md'));
fs.copyFileSync(path.join(DS,'catalog','index.json'),path.join(PKG,'catalog','index.json'));
fs.cpSync(path.join(SRC,'components'),path.join(PKG,'catalog','components'),{recursive:true});
const ASSETS=path.join(SRC,'assets');
if(fs.existsSync(ASSETS))fs.cpSync(ASSETS,path.join(PKG,'assets'),{recursive:true,filter:s=>path.basename(s)!=='.gitkeep'});
const ADAPTERS=path.join(SRC,'adapters');
if(fs.existsSync(ADAPTERS))fs.cpSync(ADAPTERS,path.join(PKG,'adapters'),{recursive:true});
// one-command installer + double-click wrappers (v1.3)
fs.mkdirSync(path.join(PKG,'scripts'),{recursive:true});
fs.copyFileSync(path.join(SCRIPTS,'install.js'),path.join(PKG,'scripts','install.js'));
fs.copyFileSync(path.join(SCRIPTS,'conformance.js'),path.join(PKG,'scripts','conformance.js'));
fs.copyFileSync(path.join(SCRIPTS,'example-page.vue'),path.join(PKG,'scripts','example-page.vue'));
// interactive onboarding guide (v1.3 checkpoint-1): bundled so devs get the visual README too
fs.copyFileSync(path.join(SRC,'docs','README.html'),path.join(PKG,'README.html'));
fs.writeFileSync(path.join(PKG,'Setup.bat'),'@echo off\r\ntitle E-Systems Design System - Setup\r\ncd /d "%~dp0"\r\nnode scripts\\install.js --ui\r\nif errorlevel 1 (\r\n echo.\r\n pause\r\n) else (\r\n del "%~f0" >nul 2>&1\r\n)\r\n');
fs.writeFileSync(path.join(PKG,'Setup.command'),'#!/bin/bash\n# E-Systems Design System - double-click setup (macOS).\n# If Gatekeeper blocks it: right-click > Open, or run: bash design-system/Setup.command\ncd "$(dirname "$0")"\nnode scripts/install.js --ui\nCODE=$?\nif [ $CODE -ne 0 ]; then\n echo\n read -n 1 -s -r -p "Press any key to close..."\n echo\nelse\n rm -f -- "$0"\nfi\n');
fs.writeFileSync(path.join(PKG,'CLAUDE.md'),fs.readFileSync(path.join(SRC,'CLAUDE.md'),'utf8').split('src/components').join('catalog/components'));
for(const rel of ['catalog/catalog.md','catalog/index.json']){const p=path.join(PKG,rel);fs.writeFileSync(p,fs.readFileSync(p,'utf8').split('src/components').join('catalog/components'));}
const R=[
'# E-Systems Design System',
'',
'Plug-and-play, AI-grounded UI design system. Ready to use \u2014 no build step required.',
'',
'> **In the `portal-nuxt` E-Systems repo, the wiring + `CLAUDE.md` \u00a75 are already done.** Just make sure this `design-system/` folder is present, then run the app. The steps below are only for adding it to a *fresh* repo.',
'',
'## \u26a1 Quick setup (recommended \u2014 one double-click)',
'1. Place this `design-system/` folder at your repo root \u2192 `<your-repo>/design-system/`.',
'2. **Windows:** double-click `design-system/Setup.bat` \u00b7 **macOS:** double-click `design-system/Setup.command` (Gatekeeper blocking it? right-click \u2192 Open, or run `bash design-system/Setup.command`). It opens a small setup page in your browser (works on Windows & macOS) \u2014 review the plan, click Apply, done. Prefer the plain terminal? `node design-system/scripts/install.js`. Setup also creates a live demo page \u2014 a 13-page sample showcase (recruitment dashboard + 12 real product pages: index tables, an offer wizard, a fullscreen resume builder, bulk approval, an employment-detail panel — use the bottom-left FAB to switch pages), hand-tested by the design system author \u2014 after `npm run dev`, open `/design-system-example`.',
'3. Done. The installer wires everything in the manual list below, automatically.',
'',
'**Why it is safe:** it first prints a full **repo analysis** (what it detected and which path it takes) plus its full plan, and asks before changing anything; it never overwrites or deletes existing content (conflicts become clearly printed manual steps); every file it touches is backed up to `.ds-backup/` first (`--undo` rolls back); and it is idempotent \u2014 re-run it anytime. Extras: `--doctor` (read-only health check), `--dry-run`, `--yes`, `--skip-npm`. Every run also saves its analysis + plan + result to `.ds-backup/<timestamp>/report.txt` \u2014 send that file along when asking for help.',
'',
'## Manual setup (fallback / reference \u2014 the installer does all of this)',
'0. Place this `design-system/` folder at your repo root \u2192 `E-Systems/design-system/`.',
'1. **CLAUDE.md — merge OR import (it is compact, ~40 lines).** Either paste it into your repo `CLAUDE.md`, or keep yours untouched and add one line: `@design-system/CLAUDE.md` (Claude Code auto-loads it). Ships pre-configured for E-Systems (§5 filled) — nothing to edit. *Adapting another repo/brand?* Edit §5.',
'2. **Tailwind:**',
'   ```js',
'   // tailwind.config.js',
"   module.exports = { presets: [require('./design-system/dist/tailwind.preset.js')] }",
'   ```',
'3. **Global CSS (one line):**',
'   ```css',
"   @import './design-system/dist/variables.css';",
'   ```',
'4. **Font (one-time):** text styles use **Fustat** (+ **DM Mono** for code). Load them once (Google Fonts `<link>` or `@font-face`). Safe fallbacks are built in, but without the font the look is off-brand.',
'5. **Tabler icons:** base class is `i-tabler-<name>` \u2014 if your repo has a Tailwind `prefix` set, prepend it (e.g. this repo uses `tw-`, so `tw-i-tabler-<name>`; the installer\'s sample page detects your prefix automatically). Needs an Iconify plugin: `npm i -D @iconify/tailwind @iconify-json/tabler`, then add `require("@iconify/tailwind").addDynamicIconSelectors()` to `plugins` in `tailwind.config.js`. (Already wired in portal-nuxt.) If npm reports **ERESOLVE**, that is a pre-existing peer-dependency conflict inside the repo itself \u2014 the installer auto-retries with `--legacy-peer-deps`; when running the command manually, append that flag.',
'6. **Dark mode:** add a `dark` class on `<html>`/`<body>`. Non-Tailwind stacks can use `dist/variables.css` (`var(--color-...)`).',
'',
'## How the AI stays on-system',
'The AI reads `catalog/catalog.md` in full before building any UI (every component + every token), then opens `catalog/components/<code>-*.json` for exact detail. The rules are in `CLAUDE.md`. This is what keeps AI-built features consistent with the design system.',
'',
'## AI decision flow',
'```mermaid',
'flowchart TD',
'    A["Feature request"] --> Z["Read catalog.md (ground first)"]',
'    Z --> B["Break into UI parts"]',
'    B --> C{"Part of shell / sidebar / navbar?"}',
'    C -- Yes --> C1["Reuse existing shell \u2014 do NOT rebuild"]',
'    C -- No --> D{"Already in the repo? (existing component or library, e.g. Kendo)"}',
'    D -- Yes --> D1["Reuse it, theme with foundations tokens"]',
'    D -- No --> E{"Exists in the catalog?"}',
'    E -- Yes --> E1["Open its spec, map token to class"]',
'    E -- No --> F{"Composable from existing atoms?"}',
'    F -- Yes --> F1["Compose from existing components"]',
'    F -- No --> G1["STOP: tell user a NEW component is needed; on approval build from foundations only"]',
'    C1 --> H{"Need a new value or dependency?"}',
'    D1 --> H',
'    E1 --> H',
'    F1 --> H',
'    G1 --> H',
'    H -- Yes --> H1["STOP: ask user \u2014 this is a design-system / stack change"]',
'    H -- No --> I["Self-check: no hardcode, all states, dark mode"]',
'    H1 --> I',
'    I --> J["Report: components used, anything new, assumptions"]',
'```',
'',
'## Token \u2192 class mapping',
'A token `a.b.c` becomes class `a-b-c` (e.g. `brand.brand` \u2192 `bg-brand-brand`). The full list of in-use tokens is in `catalog/catalog.md`.',
'',
'## Optional: Vue component kit',
'Prefer ready-made components over composing from tokens? `adapters/vue/` ships Vue 2 components (EButton, EStatusChip, EInput, EModal, \u2026) styled purely from `dist/variables.css` \u2014 no Tailwind, no prefix. See `adapters/vue/README.md`.',
'',
'## What is in here',
'```',
'design-system/',
'\u251c\u2500\u2500 README.md      \u2190 this file',
'\u251c\u2500\u2500 README.html    \u2190 interactive guide \u2014 open in a browser (ID/EN, start here if you prefer visuals)',
'\u251c\u2500\u2500 Setup.bat / Setup.command / scripts/install.js  \u2190 one-click setup with browser UI (safe, idempotent, --undo)',
'\u251c\u2500\u2500 CLAUDE.md      \u2190 AI rules (move to repo root)',
'\u251c\u2500\u2500 dist/          \u2190 import these (Tailwind preset + CSS variables)',
'\u251c\u2500\u2500 assets/        \u2190 icon/avatar/illustration/logo files (referenced by the catalog)',
'\u251c\u2500\u2500 adapters/vue/  \u2190 optional ready-made Vue 2 components (CSS-var based, no Tailwind)',
'\u2514\u2500\u2500 catalog/       \u2190 AI grounding (read-only)',
'    \u251c\u2500\u2500 catalog.md',
'    \u251c\u2500\u2500 index.json',
'    \u2514\u2500\u2500 components/  (component specs)',
'```',
'',
'> Ready-to-use build. Do not hand-edit `dist/` or `catalog/` \u2014 they are generated by the design system author.',
''].join('\n');
fs.writeFileSync(path.join(PKG,'README.md'),R);
console.log('3) zipping (built-in, no external tools)...');
const relDir=path.join(DS,'release');fs.mkdirSync(relDir,{recursive:true});const zipPath=path.join(relDir,'design-system-dev.zip');
try{fs.rmSync(zipPath,{force:true});}catch(e){}
const n=zipDir(PKG,'design-system',zipPath);
fs.rmSync(staging,{recursive:true,force:true});
const kb=Math.round(fs.statSync(zipPath).size/1024);
console.log('\nDONE  design-system-dev.zip ('+n+' files, '+kb+' KB)');
console.log('Send this file to your developers:');
console.log('  '+zipPath);
