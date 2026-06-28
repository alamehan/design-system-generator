// PRESETS — ready-to-use sample OVERLAYS for the plugin UI's input box.
//
// Each `doc` is a partial schema document that gets merged additively over the base design/
// (see src/schema.ts → mergeDoc), so everything here stays bound to the real foundations.
// main.ts sends these to the UI (dropdown); test/staged.ts asserts each one passes checkDoc,
// so a shipped preset can never be broken. They double as copy-paste templates for authoring.
//
// Every token referenced below already exists in design/foundations — that is the whole point:
// a preset shows how to build NEW things on TOP of the existing system without inventing tokens.

export type Preset = { id: string; label: string; description: string; doc: any }

const presets: Preset[] = [
	{
		id: "badge",
		label: "Komponen baru: Badge",
		description: "Satu komponen baru paling sederhana — pill merah berisi angka. Pola 'tambah komponen'.",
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
								fill: ["color/error", "#EF4444"],
								children: [{ kind: "text", value: "9+", style: "label/sm-bold", color: "color/pure-white" }],
							},
						},
					],
				},
			],
		},
	},
	{
		id: "theme-green",
		label: "Override tema: brand → hijau",
		description: "Overlay TOKENS — alihkan keluarga warna brand ke hijau. Run Foundations lalu Components untuk lihat efeknya.",
		doc: {
			tokens: {
				semantic: {
					"color/brand": { Light: "green/500", Dark: "green/400" },
					"color/brand-strong": { Light: "green/700", Dark: "green/500" },
					"color/brand-surface-soft": { Light: "green/100", Dark: "green/950" },
				},
			},
		},
	},
	{
		id: "combo",
		label: "Kombo: komponen custom + page",
		description: "Komponen BARU (Stat) + page Dashboard yang memakai Stat (baru) BERSAMA Button & Alert (yang sudah ada) — semua terikat foundations.",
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
								fill: ["color/pure-white", "#FFFFFF"], stroke: ["color/border-soft", "stroke/thin", "#E5E7EB", 1],
								children: [
									{ kind: "text", value: "1,248", style: "title/md", color: "color/text-head" },
									{ kind: "text", value: "Total users", style: "body/sm", color: "color/text-mute" },
								],
							},
						},
					],
				},
			],
			pages: [
				{
					name: "Dashboard",
					node: {
						kind: "frame", dir: "col", width: 420, align: ["MIN", "MIN"],
						pad: ["space/xxl", "space/xxl"], gap: ["space/lg", 12],
						fill: ["color/surface-soft", "#F9FAFB"],
						children: [
							{ kind: "text", value: "Dashboard", style: "title/md", color: "color/text-head" },
							{
								kind: "frame", dir: "row", width: "hug", align: ["MIN", "MIN"], gap: ["space/sm", 8], children: [
									{ kind: "instance", component: "Stat" },
									{ kind: "instance", component: "Button", props: { type: "Filled" }, overrides: { text: "New report" } },
								],
							},
							{ kind: "instance", component: "Alert", props: { type: "Success" }, overrides: { text: "All systems operational." } },
						],
					},
				},
			],
		},
	},
]

export default presets
