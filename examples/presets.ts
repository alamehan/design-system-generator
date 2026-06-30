// PRESETS — ready-to-use sample OVERLAYS for the plugin UI's Advanced input.
//
// Each preset is SCOPED to one layer (foundations | components | pages) so it only appears in
// that tab's preset dropdown. Its `doc` is a partial schema document merged additively over the
// base design/ (see src/schema.ts → mergeDoc), so everything stays bound to the real foundations.
// main.ts sends these to the UI; test/staged.ts asserts each one passes checkDoc, so a shipped
// preset can never be broken. They double as copy-paste templates.
//
// Every token referenced below already exists in design/foundations — a preset shows how to build
// NEW things on TOP of the existing system without inventing tokens. Page presets compose from
// EXISTING base components, so they work standalone.

export type Preset = { id: string; scope: "foundations" | "components" | "pages"; label: string; description: string; doc: any }

const presets: Preset[] = [
	// ── FOUNDATIONS ──────────────────────────────────────────────────────────────────────────
	{
		id: "theme-green",
		scope: "foundations",
		label: "Theme: brand → green",
		description: "Token overlay: re-point the brand color family to green. Run Foundations, then Components, to see it.",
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
		label: "Badge (notification pill)",
		description: "A new single-variant component — a small red count pill. Bound to existing tokens.",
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
		label: "Stat (metric card)",
		description: "A new metric card: big value + label, on a bordered surface. Uses existing tokens & styles only.",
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
		label: "Dashboard (uses existing components)",
		description: "A new page composed entirely from EXISTING base components (Chip, Button, Toast). No custom component needed.",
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
]

export default presets
