// rename-tokens.mjs — one-off migration: the foundations moved from flat `color/*` semantic names
// to reference-mirroring GROUPED names (system/* brand/* semantic/* component/* neutral/*). Rewrite
// every consumer's token references accordingly. EXCLUDES examples/toy.json (a self-contained second
// design system with its OWN color/* tokens) and intentional test fixtures (color/NOPE, color/custom).
// Run from repo root: node scripts/rename-tokens.mjs
import fs from "node:fs"

// ordered specific -> general (so color/component-set-border is handled before color/border, etc.)
const MAP = [
	["color/component-set-border", "component/set-border"],
	["color/brand", "brand/brand"],
	["color/accent", "brand/accent"],
	["color/button", "component/button"],
	["color/text", "system/text"],
	["color/surface", "system/surface"],
	["color/border", "system/border"],
	["color/muted", "neutral/muted"],
	["color/pure-", "neutral/pure-"],
	["color/success", "semantic/success"],
	["color/warning", "semantic/warning"],
	["color/error", "semantic/error"],
	["color/info", "semantic/info"],
	["color/sem-", "semantic/sem-"],
]

const files = [
	...fs.readdirSync("design/components").filter((f) => f.endsWith(".ts")).map((f) => `design/components/${f}`),
	...fs.readdirSync("design/pages").filter((f) => f.endsWith(".ts")).map((f) => `design/pages/${f}`),
	"examples/presets.ts",
	"test/staged.ts",
	"src/render/layout.ts",
]

let totalReplacements = 0
for (const file of files) {
	let s = fs.readFileSync(file, "utf8")
	let before = s
	for (const [from, to] of MAP) s = s.split(from).join(to)
	if (s !== before) {
		// count how many changed (rough)
		const n = (before.match(/color\//g) || []).length - (s.match(/color\//g) || []).length
		totalReplacements += n
		fs.writeFileSync(file, s)
		console.log(`  ${file}: -${n} color/ refs`)
	}
}
console.log(`✅ renamed ${totalReplacements} token refs across consumers (toy.json + intentional fixtures untouched)`)
