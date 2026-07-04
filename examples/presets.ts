// PRESETS — ready-made sample OVERLAYS for the plugin UI's Advanced "+ Add" menu.
//
// Each preset's `doc` is a partial schema document merged additively over the base design/ (see
// src/schema.ts → mergeDoc / mergeOverlays), so everything stays bound to the real foundations.
// main.ts ships them to the UI in `init`; test/staged.ts asserts each one passes checkDoc, so a
// shipped preset can never be broken. They double as copy-paste templates.
//
// Curation rules (keep this list SHORT and useful — one preset per idea):
//   • theme-green — the canonical "retheme without touching components" demo.
//   • badge / stat — the two smallest useful custom components (pill + card).
//   • dashboard — a MINI page: a few base components composed together.
//   • candidate-pipeline — the FULL benchmark page, imported from design/pages (single source of
//     truth — no duplication): the definitive "how to compose a real screen" reference, mirrored in
//     the Guide's "Page formulas" tab. It's the whole app shell + bands + column-major table.
// Every token referenced below already exists in design/foundations; every instance's props match
// a real variant. (The `scope` field is metadata only.)
//
// Author: Raihan Allaam (@alamehan · https://alamehan.github.io/).

import CandidatePipeline from "../design/pages/candidate-pipeline"

export type Preset = { id: string; scope: "foundations" | "components" | "pages"; label: string; description: string; doc: any }

const presets: Preset[] = [
	// ── THEME ────────────────────────────────────────────────────────────────────────────────
	{
		id: "theme-green",
		scope: "foundations",
		label: "Theme · Brand → green",
		description: "Re-point the brand color family to green — components & pages recolor live via the variables.",
		doc: {
			tokens: {
				semantic: {
					"brand/brand": { Light: "green/500", Dark: "green/400" },
					"brand/brand-strong": { Light: "green/700", Dark: "green/500" },
					"brand/brand-surface-soft": { Light: "green/100", Dark: "green/950" },
				},
			},
		},
	},

	// ── COMPONENTS ───────────────────────────────────────────────────────────────────────────
	{
		id: "badge",
		scope: "components",
		label: "Component · Badge",
		description: "A small red notification pill — the smallest useful custom component.",
		doc: {
			components: [
				{
					name: "Badge",
					section: "Data display",
					props: {},
					variants: [
						{
							props: {},
							node: {
								kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
								pad: ["space/3xs", "space/sm"], radius: ["radius/full", 9999],
								fill: ["semantic/error", "#EF4444"],
								children: [{ kind: "text", value: "9+", style: "label/sm-bold", color: "neutral/pure-white" }],
							},
						},
					],
				},
			],
		},
	},
	{
		id: "stat",
		scope: "components",
		label: "Component · Stat card",
		description: "A metric card: big value + label on a bordered surface.",
		doc: {
			components: [
				{
					name: "Stat",
					section: "Data display",
					props: {},
					variants: [
						{
							props: {},
							node: {
								kind: "frame", dir: "col", width: 160, align: ["MIN", "MIN"],
								pad: ["space/lg", "space/lg"], gap: ["space/3xs", 2], radius: ["radius/lg", 8],
								fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
								children: [
									{ kind: "text", value: "1,248", style: "title/md", color: "system/text-head" },
									{ kind: "text", value: "Total users", style: "body/sm", color: "system/text-mute" },
								],
							},
						},
					],
				},
			],
		},
	},

	// ── PAGES ────────────────────────────────────────────────────────────────────────────────
	{
		id: "dashboard",
		scope: "pages",
		label: "Page · Mini dashboard",
		description: "A small screen composed from a few base components (Chip, Button, Toast).",
		doc: {
			pages: [
				{
					name: "Dashboard",
					node: {
						kind: "frame", dir: "col", width: 420, align: ["MIN", "MIN"],
						pad: ["space/xxl", "space/xxl"], gap: ["space/lg", 12],
						fill: ["system/surface-soft", "#F9FAFB"],
						children: [
							{ kind: "text", value: "Dashboard", style: "title/md", color: "system/text-head" },
							{
								kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8], children: [
									{ kind: "instance", component: "Chip", props: { style: "Colored", type: "MD-1" }, overrides: { text: "Live" } },
									{ kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "New report" } },
								],
							},
							{ kind: "instance", component: "Toast", props: { style: "Filled", type: "Info" }, overrides: { text: "Revenue up 12%" } },
							{ kind: "instance", component: "Toast", props: { style: "Filled", type: "Success" }, overrides: { text: "All systems operational." } },
						],
					},
				},
			],
		},
	},
	{
		// The REAL benchmark full page, imported straight from design/pages (one source of truth).
		// It IS the worked example the Guide's "Page formulas" tab describes: 1366×768 app shell
		// (full-height Sidebar + AppBar) → context/pipeline/toolbar bands → column-major data table,
		// 100% composed from base components. Load it via "+ Add" to study a complete real screen.
		id: "candidate-pipeline",
		scope: "pages",
		label: "Page · Candidate Pipeline (full benchmark)",
		description: "The definitive full-page reference (1366×768): Sidebar + AppBar + context bar + stage stepper + toolbar + a 7-column data table. Composed entirely from base components — study it to build your own pages.",
		doc: { pages: [CandidatePipeline] },
	},
]

export default presets
