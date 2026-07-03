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
//   • app-screen — a FULL page: a realistic screen built ONLY from base components
//     (Breadcrumbs, Buttons, Tabs, search input, StatusChips, IconButtons, Toast).
// Every token referenced below already exists in design/foundations; every instance's props match
// a real variant. (The `scope` field is metadata only.)

export type Preset = { id: string; scope: "foundations" | "components" | "pages"; label: string; description: string; doc: any }

// ── shared building shorthands (data only — expanded inline into each doc) ────────────────────
const memberRow = (name: string, email: string, status: string) => ({
	kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"],
	pad: ["space/xs", "space/3xs"],
	children: [
		{
			kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
			children: [
				{ kind: "box", w: 36, h: 36, radius: ["radius/full", 9999], fill: ["brand/brand-surface-soft", "#DBEAFE"] },
				{
					kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
					children: [
						{ kind: "text", value: name, style: "body/md-bold", color: "system/text-head" },
						{ kind: "text", value: email, style: "body/sm", color: "system/text-mute" },
					],
				},
			],
		},
		{
			kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
			children: [
				{ kind: "instance", component: "StatusChip", props: { type: status } },
				{ kind: "instance", component: "IconButton", props: { type: "Ghost", state: "Default" } },
			],
		},
	],
})
const rule = () => ({ kind: "divider", fill: ["system/border-soft", "#E5E7EB"], width: "fill" })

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
		id: "app-screen",
		scope: "pages",
		label: "Page · Full app screen",
		description: "A complete, realistic screen built ONLY from base components: breadcrumbs, header actions, tabs, search toolbar, a member list with status chips, and a toast.",
		doc: {
			pages: [
				{
					name: "App Screen",
					node: {
						kind: "frame", dir: "col", width: 960, align: ["MIN", "MIN"],
						pad: ["space/xxl", "space/xxl"], gap: ["space/lg", 12],
						fill: ["system/surface-soft", "#F9FAFB"],
						children: [
							{ kind: "instance", component: "Breadcrumbs", props: { state: "Basic" } },
							{
								kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"],
								children: [
									{
										kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
										children: [
											{ kind: "text", value: "Team members", style: "title/lg-bold", color: "system/text-head" },
											{ kind: "text", value: "Manage who has access to this workspace.", style: "body/sm", color: "system/text-mute" },
										],
									},
									{
										kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
										children: [
											{ kind: "instance", component: "Button", props: { type: "Outlined", state: "Default" }, overrides: { text: "Export" } },
											{ kind: "instance", component: "Button", props: { type: "Filled", state: "Default" }, overrides: { text: "Invite member" } },
										],
									},
								],
							},
							{ kind: "instance", component: "Tabs", props: { type: "Basic Text Only" } },
							{
								kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"],
								children: [
									{ kind: "instance", component: "FormInputUsed", props: { type: "Search with Icon", state: "Inactive" } },
									{
										kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
										children: [
											{ kind: "instance", component: "Button", props: { type: "Tonal", state: "Default" }, overrides: { text: "Filters" } },
											{ kind: "instance", component: "IconButton", props: { type: "Ghost", state: "Default" } },
										],
									},
								],
							},
							{
								kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"],
								pad: ["space/lg", "space/lg"], gap: ["space/sm", 8], radius: ["radius/lg", 8],
								fill: ["neutral/pure-white", "#FFFFFF"], stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
								children: [
									memberRow("Raihan A.", "raihan.a@example.com", "Success"),
									rule(),
									memberRow("Sinta W.", "sinta.w@example.com", "Warning"),
									rule(),
									memberRow("Bagus P.", "bagus.p@example.com", "Default"),
								],
							},
							{ kind: "instance", component: "Toast", props: { style: "Filled", type: "Success" }, overrides: { text: "All changes saved." } },
						],
					},
				},
			],
		},
	},
]

export default presets
