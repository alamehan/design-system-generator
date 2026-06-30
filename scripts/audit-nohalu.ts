// One-off NO-HALU audit: prove every token/style/gradient/icon/instance reference in
// the live design/ resolves to a REAL defined foundation entry (no silent literal fallback).
import { installStub } from "../src/figma-stub"
import { loadSchema, runAll } from "../src/pipeline"
import designSystem from "../design"
import { collectTokenRefs } from "../src/schema"
import { MASTERS, REG } from "../src/registry"
import { ICONS } from "../src/icons"

function collectIconGlyphs(s: any): string[] {
	const set = new Set<string>()
	const walk = (n: any) => {
		if (!n || typeof n !== "object") return
		if (n.kind === "icon" && n.glyph) set.add(n.glyph)
		// Icon INSTANCE: props.glyph
		if (n.kind === "instance" && n.component === "Icon" && n.props && n.props.glyph) set.add(n.props.glyph)
		for (const ch of n.children || []) walk(ch)
	}
	for (const c of s.components || []) for (const v of c.variants || []) walk(v.node)
	for (const p of s.pages || []) walk(p.node)
	return [...set]
}

function collectInstanceComponents(s: any): string[] {
	const set = new Set<string>()
	const walk = (n: any) => {
		if (!n || typeof n !== "object") return
		if (n.kind === "instance" && n.component) set.add(n.component)
		for (const ch of n.children || []) walk(ch)
	}
	for (const c of s.components || []) for (const v of c.variants || []) walk(v.node)
	for (const p of s.pages || []) walk(p.node)
	return [...set]
}

async function main() {
	installStub()
	const schema = loadSchema(designSystem)
	await runAll(schema)

	const refs = collectTokenRefs(schema)
	const glyphs = collectIconGlyphs(schema)
	const instComps = collectInstanceComponents(schema)
	const compNames = new Set<string>((schema.components || []).map((c: any) => c.name))

	const halu: string[] = []
	const unbound: string[] = []

	// 1) colors: must EXIST in REG and have a bound variable (not literal fallback)
	for (const r of refs.colors) {
		const e = REG.colors.get(r)
		if (!e) halu.push(`COLOR halu: "${r}" not defined in foundations`)
		else if (!e.variable) unbound.push(`COLOR "${r}" exists but bound variable is null`)
	}
	// 2) numbers
	for (const r of refs.numbers) {
		const e = REG.numbers.get(r)
		if (!e) halu.push(`NUMBER halu: "${r}" not defined`)
		else if (!e.variable) unbound.push(`NUMBER "${r}" exists but bound variable is null`)
	}
	// 3) text styles
	for (const r of refs.textStyles) if (!REG.textStyles.has(r)) halu.push(`TEXT-STYLE halu: "${r}" not defined`)
	// 4) effects
	for (const r of refs.effects) if (!REG.effectStyles.has(r)) halu.push(`EFFECT halu: "${r}" not defined`)
	// 5) gradients (the harness GAP — checked here explicitly)
	for (const r of refs.gradients) if (!REG.paintStyles.has(r)) halu.push(`GRADIENT halu: "${r}" not a defined paint-style`)
	// 6) icon glyphs
	for (const g of glyphs) if (!(g in ICONS)) halu.push(`ICON halu: glyph "${g}" not in embedded Tabler set`)
	// 7) instance component refs
	for (const c of instComps) if (!compNames.has(c)) halu.push(`INSTANCE halu: component "${c}" not registered`)

	console.log("── NO-HALU AUDIT (live design/) ──")
	console.log(`refs: colors=${refs.colors.length} numbers=${refs.numbers.length} text=${refs.textStyles.length} effects=${refs.effects.length} gradients=${refs.gradients.length} glyphs=${glyphs.length} instanceComps=${instComps.length}`)
	console.log(`defined: colors=${REG.colors.size} numbers=${REG.numbers.size} text=${REG.textStyles.size} effects=${REG.effectStyles.size} paintStyles=${REG.paintStyles.size} components=${MASTERS.size}`)
	if (refs.gradients.length) console.log(`gradient refs used: ${refs.gradients.join(", ")}`)
	if (halu.length) {
		console.error(`\n❌ HALU/UNDEFINED REFERENCES (${halu.length}):`)
		for (const h of halu) console.error("  • " + h)
	}
	if (unbound.length) {
		console.error(`\n⚠️ DEFINED-BUT-UNBOUND (${unbound.length}):`)
		for (const u of unbound) console.error("  • " + u)
	}
	if (!halu.length && !unbound.length) console.log("\n✅ NO HALU — every reference resolves to a real, variable-bound foundation entry.")
	process.exit(halu.length || unbound.length ? 1 : 0)
}
main().catch((e) => { console.error("audit crashed:", e); process.exit(2) })
