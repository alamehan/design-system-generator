// gen-foundations.mjs — Generate the FULL E-Systems foundations from the source of truth
// (reference/e-systems-tokens.json), so Local Variables mirror the real design system exactly
// (no manual transcription → no typos, no hallucination). Emits:
//   design/foundations/primitives.ts   (all color palettes + named number scales)
//   design/foundations/semantic.ts     (all semantic GROUPS, grouped names, Light/Dark aliases)
// Run from repo root: node scripts/gen-foundations.mjs
//
// The reference is a STREAM of concatenated JSON docs (one per token-set), not one object — we
// split on top-level brace depth. Semantic names mirror the reference groups: system/*, neutral/*,
// brand/*, semantic/*, component/*, gradient/*, illustration/*, other/*, social/*.

import fs from "node:fs"

const SRC = "reference/e-systems-tokens.json"
const raw = fs.readFileSync(SRC, "utf8")

// ── split concatenated top-level JSON objects ────────────────────────────────────────────────
function splitDocs(s) {
	const out = []
	let depth = 0, start = -1, inStr = false, esc = false
	for (let i = 0; i < s.length; i++) {
		const c = s[i]
		if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue }
		if (c === '"') { inStr = true; continue }
		if (c === "{") { if (depth === 0) start = i; depth++ }
		else if (c === "}") { depth--; if (depth === 0) out.push(s.slice(start, i + 1)) }
	}
	return out.map((d) => JSON.parse(d))
}
const docs = splitDocs(raw)
const bySet = {}
for (const d of docs) { const t = d.$metadata && d.$metadata.tokenSet; if (t) bySet[t] = d }

const prim = bySet["primitives"]
const sDark = bySet["semantic.dark"]
const sLight = bySet["semantic.light"]

// ── 1. PRIMITIVES (colors) ───────────────────────────────────────────────────────────────────
// color-original.<palette>.<shade> -> <palette>/<shade> ; color-extend.<p>.<s> -> <p>/<s>
// color-others.neutral.pure-white|gray|black -> base/white|gray|black
// color-others.company.<x> -> company/<x> ; color-others.illustration.<x> -> illustration/<x>
const colors = {} // name -> hex
const order = [] // preserve insertion order
function addColor(name, hex) { if (!(name in colors)) order.push(name); colors[name] = String(hex).toUpperCase() }

for (const [pal, shades] of Object.entries(prim["color-original"])) for (const [sh, hex] of Object.entries(shades)) addColor(`${pal}/${sh}`, hex)
for (const [pal, shades] of Object.entries(prim["color-extend"])) for (const [sh, hex] of Object.entries(shades)) addColor(`${pal}/${sh}`, hex)
const others = prim["color-others"]
addColor("base/white", others.neutral["pure-white"])
addColor("base/gray", others.neutral["pure-gray"])
addColor("base/black", others.neutral["pure-black"])
for (const [k, hex] of Object.entries(others.company)) addColor(`company/${k}`, hex)
for (const [k, hex] of Object.entries(others.illustration)) addColor(`illustration/${k}`, hex)

// ── resolve a semantic value -> a primitive NAME (promoting literals into primitives) ──────────
function rgbaToHex(v) {
	const m = v.match(/rgba?\(([^)]+)\)/i)
	if (!m) return null
	const parts = m[1].split(",").map((x) => x.trim())
	const [r, g, b] = parts
	const h = (n) => Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, "0").toUpperCase()
	return `#${h(r)}${h(g)}${h(b)}`
}
// group is used to name promoted literal primitives (e.g. social/facebook)
function resolve(value, group, role) {
	if (value == null) return null
	const v = String(value)
	if (v[0] === "{") {
		const path = v.slice(1, -1) // color-original.gray.500
		const parts = path.split(".")
		const root = parts[0]
		if (root === "color-original" || root === "color-extend") return `${parts[1]}/${parts[2]}`
		if (root === "color-others") {
			if (parts[1] === "neutral") return parts[2] === "pure-white" ? "base/white" : parts[2] === "pure-black" ? "base/black" : "base/gray"
			if (parts[1] === "company") return `company/${parts[2]}`
			if (parts[1] === "illustration") return `illustration/${parts[2]}`
		}
		return null
	}
	// literal hex / rgba -> promote into primitives under <group>/<role>
	let hex = /^#[0-9A-Fa-f]{6}$/.test(v) ? v.toUpperCase() : (v.startsWith("rgb") ? rgbaToHex(v) : null)
	if (!hex) return null
	const name = `${group}/${role}`
	addColor(name, hex)
	return name
}

// ── 2. SEMANTIC (grouped, Light/Dark) ──────────────────────────────────────────────────────────
const groupPrefix = { system: "system", neutral: "neutral", brand: "brand", semantic: "semantic", component: "component", gradients: "gradient", illustration: "illustration", others: "other", socials: "social" }
const semantic = {} // name -> {Light, Dark}
const semOrder = []
const groups = Object.keys(groupPrefix).filter((g) => sLight[g])
for (const g of groups) {
	const pfx = groupPrefix[g]
	for (const role of Object.keys(sLight[g])) {
		const L = resolve(sLight[g][role], pfx, role)
		const D = resolve((sDark[g] || {})[role], pfx, role)
		if (!L || !D) continue // skip anything we can't bind (keeps everything variable-bound)
		const name = `${pfx}/${role}`
		if (!(name in semantic)) semOrder.push(name)
		semantic[name] = { Light: L, Dark: D }
	}
}
// chrome: the dashed COMPONENT_SET border the engine draws (violet exists in the palette already)
if (!semantic["component/set-border"]) { semOrder.push("component/set-border"); semantic["component/set-border"] = { Light: "violet/500", Dark: "violet/300" } }

// ── named number scales (component-facing) — keep scoped names from the Tokens collections ─────
const spacingDoc = bySet["spacing"]
const numbers = { "stroke/none": 0, "stroke/thin": 1, "stroke/regular": 2 }
for (const [k, v] of Object.entries(spacingDoc["corner-radius"])) numbers[`radius/${k}`] = v // none/md/lg/full/figma-frame/figma-section

// ── emit TS ────────────────────────────────────────────────────────────────────────────────────
const q = (s) => `"${s}"`
function emitPrimitives() {
	let s = `// FOUNDATION · Primitives  →  Figma collection "1. Primitives" (single "Base" mode).
// GENERATED from reference/e-systems-tokens.json by scripts/gen-foundations.mjs — do not hand-edit;
// re-run the script to regenerate. The FULL E-Systems primitive palette (every Tailwind ramp +
// extends + company/illustration), plus scoped number scales. Literal-only semantic values
// (socials, others) are promoted here so every semantic token can still ALIAS a primitive.
export default {
\tcolor: {
`
	for (const n of order) s += `\t\t${q(n)}: ${q(colors[n])},\n`
	s += `\t},\n\tnumber: {\n`
	for (const [n, v] of Object.entries(numbers)) s += `\t\t${q(n)}: ${v},\n`
	s += `\t},\n}\n`
	return s
}
function emitSemantic() {
	let s = `// FOUNDATION · Semantic colors  →  Figma collection "2. Theme" (one mode per meta.themeModes).
// GENERATED from reference/e-systems-tokens.json by scripts/gen-foundations.mjs — do not hand-edit.
// Names mirror the real E-Systems groups: system/* brand/* semantic/* component/* neutral/*
// gradient/* illustration/* other/* social/*. Each value aliases a primitive per theme mode.
export default {
`
	for (const n of semOrder) {
		const e = semantic[n]
		s += `\t${q(n)}: { Light: ${q(e.Light)}, Dark: ${q(e.Dark)} },\n`
	}
	s += `}\n`
	return s
}

fs.writeFileSync("design/foundations/primitives.ts", emitPrimitives())
fs.writeFileSync("design/foundations/semantic.ts", emitSemantic())
console.log(`✅ generated: primitives ${order.length} colors + ${Object.keys(numbers).length} numbers · semantic ${semOrder.length} roles (Light/Dark)`)
