// PAGE · Candidate Pipeline — the full-page sample, faithful to the benchmark
// design-system-master/screenshot_benchmark/"Sample Pages Index - 1.png".
//
// CANVAS CONTRACT: exactly 1366px wide, at least 768px tall (grows with content). Sidebar
// stretches full height (height:"fill"), AppBar spans the content column.
//
// EVERYTHING IS AN INSTANCE of a built master — no redrawn look-alikes: context chips = Chip,
// Urgent/Hard = Chip(SM-2), Action/Bulk Action = SplitButton, every square icon button =
// IconButton (glyph swapped per instance via `iconGlyph`, exactly Figma's swap-nested-Icon
// workflow), close = IconButton recolored to the error tones, matching % = StatusChip with its
// glyphs hidden, status = StatusChip, table = TableColumn/TableRow stacks, toggle =
// FormControlMaster(Switch), stages = Stepper, pager = Pagination.
//
// THE TABLE is column-major: seven fixed-width stacks (56 checkbox · 96 photo · 240 name ·
// 240 position · 180 matching · 240 status · 226 action = 1278 = the content's inner width);
// header cells share TableColumn's uniform 76px floor, data cells 48px, 7 candidate rows.
// The only page-authored frame in the table is the 48px CELL CHROME around the two per-row
// varying chips — the reference's own way of varying pattern cells.

// ── instance shorthands ───────────────────────────────────────────────────────────────────────
const ctxChip = (glyph: string, label: string) => ({
	kind: "instance", component: "Chip", props: { style: "Neutral", type: "MD-2" },
	overrides: { text: label }, iconGlyph: glyph, iconColor: "system/text-body", hide: [2],
})
const urgencyChip = (label: string, glyph: string) => ({
	kind: "instance", component: "Chip", props: { style: "Neutral", type: "SM-2" },
	overrides: { text: label }, iconGlyph: glyph, iconColor: "semantic/error",
	recolor: { fill: ["neutral/pure-white", "#FFFFFF"] },
})
const splitBtn = (label: string) => ({
	kind: "instance", component: "SplitButton", props: { type: "Outlined", state: "Default" }, overrides: { text: label },
})
// iconColor is REQUIRED here: after swapComponent, the new glyph's stroke doesn't inherit the
// master's brand override cleanly (some paths keep system/text-head → mixed colors, the layout-grid
// anomaly). Recoloring after the swap forces every glyph stroke to brand uniformly.
const iconBtn = (glyph: string) => ({
	kind: "instance", component: "IconButton", props: { type: "Outlined", state: "Default" }, iconGlyph: glyph, iconColor: "brand/brand",
})
const closeBtn = () => ({
	kind: "instance", component: "IconButton", props: { type: "Tonal", state: "Default" },
	iconGlyph: "x", iconColor: "semantic/error",
	recolor: { fill: ["semantic/error-surface-soft", "#FEE2E2"] },
})
const tc = (type: string, title?: string) => ({ kind: "instance", component: "TableColumn", props: { type }, ...(title ? { overrides: { text: title } } : {}) })
const tr = (type: string, text?: string) => ({ kind: "instance", component: "TableRow", props: { type }, ...(text ? { overrides: { text } } : {}) })

// ── the two per-row varying cells (TableRow cell chrome around StatusChip instances) ──────────
const cell = (children: any[]) => ({
	kind: "frame", dir: "row", width: "fill", minHeight: 48, align: ["MIN", "CENTER"], gap: ["space/xs", 6],
	pad: ["space/xs", "space/md"],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	children,
})
const matchCell = (pct: string, tone: string) => cell([
	{ kind: "instance", component: "StatusChip", props: { type: tone }, overrides: { text: pct }, hide: ["Icon"] },
	{ kind: "text", value: "View", style: "body/sm-bold", color: "brand/brand" },
])
// benchmark status pills are CLEAN colored text (no bolt/info) → hide the StatusChip's glyphs
const statusCell = (label: string, type: string) => cell([
	{ kind: "instance", component: "StatusChip", props: { type }, overrides: { text: label }, hide: ["Icon"] },
])

// a table column stack: fixed width, [header + 7 cells] stretched to fit
const tcol = (w: number, header: any, cells: any[]) => ({
	kind: "frame", dir: "col", width: w, align: ["MIN", "MIN"],
	children: [{ ...header, width: "fill" }, ...cells.map((c: any) => ({ ...c, width: "fill" }))],
})

// white content band
const band = (children: any[]) => ({
	kind: "frame", dir: "row", width: "fill", align: ["SPACE_BETWEEN", "CENTER"], gap: ["space/lg", 12],
	pad: ["space/sm", "space/lg"], radius: ["radius/lg", 8],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	children,
})
const cluster = (children: any[], gapTok: [string, number] = ["space/sm", 8]) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: gapTok, children,
})

// ── the seven candidates (benchmark shows a filled screen — "1 of 7") ─────────────────────────
const CANDIDATES: Array<[string, string, string, string, string, string]> = [
	["Drew Cano Bowo", "Project Coordinator", "95%", "Success", "Applied", "Default"],
	["Rosalee Melvin Sari", "Program Manager", "79%", "Warning", "Submit to KAM", "Info"],
	["Eduard Franz Hadi", "Scrum Master", "88%", "Success", "Interview", "Brand"],
	["Olivia Rhye Dewi", "Delivery Manager", "72%", "Warning", "Offer Sent", "Sem-Yellow"],
	["Lyle Kauffman Budi", "Agile Coach", "91%", "Success", "Hired", "Success"],
	["Nala Goins Putri", "Project Admin", "55%", "Error", "Rejected", "Error"],
	["Joshua Wilson Rizky", "PMO Analyst", "66%", "Warning", "On Hold", "Sem-Lime"],
]

export default {
	name: "Candidate Pipeline",
	node: {
		kind: "frame", dir: "row", width: 1366, minHeight: 768, align: ["MIN", "MIN"],
		fill: ["neutral/pure-white", "#FFFFFF"],
		children: [
			{ kind: "instance", component: "Sidebar", height: "fill" },
			{
				kind: "frame", dir: "col", width: "fill", align: ["MIN", "MIN"],
				children: [
					{ kind: "instance", component: "AppBar", width: "fill" },
					{
						kind: "frame", dir: "col", width: "fill", height: "fill", align: ["MIN", "MIN"], gap: ["space/lg", 12],
						pad: ["space/xl", "space/xl"],
						fill: ["system/surface-soft", "#F9FAFB"],
						children: [
							// ── context bar: job chips LEFT · urgency + actions RIGHT ─────────────
							band([
								cluster([ctxChip("folder", "Job ID: 11442"), ctxChip("user", "Needed: 10"), ctxChip("alert-triangle", "Lack: 2")]),
								cluster([urgencyChip("Urgent", "alert-triangle"), urgencyChip("Hard", "bolt"), splitBtn("Action"), iconBtn("layout-grid"), closeBtn()]),
							]),
							// ── pipeline: job identity + stage bar ────────────────────────────────
							band([
								{
									kind: "frame", dir: "col", width: "hug", align: ["MIN", "MIN"], gap: ["space/3xs", 2],
									children: [
										{ kind: "text", value: "Project Manager", style: "title/md-bold", color: "system/text-head" },
										{ kind: "text", value: "PT. Huawei Device", style: "body/sm", color: "system/text-mute" },
									],
								},
								{ kind: "instance", component: "Stepper", props: { type: "Stages" } },
							]),
							// ── toolbar: bulk + toggle LEFT · pagination CENTER · view controls RIGHT ─
							band([
								cluster([
									splitBtn("Bulk Action"),
									cluster([
										{ kind: "instance", component: "FormControlMaster", props: { type: "SwitchUnselected", state: "Enabled" }, hide: ["TEXT"] },
										{ kind: "text", value: "Recommended", style: "body/md-bold", color: "system/text-head" },
									], ["space/xs", 6]),
								], ["space/lg", 12]),
								{ kind: "instance", component: "Pagination", props: { type: "Compact" } },
								cluster([iconBtn("arrow-right"), iconBtn("loader-2"), iconBtn("settings"), iconBtn("layout-grid")], ["space/xs", 6]),
							]),
							// ── the data table: 7 column stacks (56+96+240+240+180+240+226 = 1278) ──
							{
								kind: "frame", dir: "row", width: "fill", align: ["MIN", "MIN"],
								radius: ["radius/lg", 8],
								children: [
									tcol(56, tc("OnlyCheckbox"), CANDIDATES.map(() => tr("OnlyCheckbox"))),
									tcol(96, tc("OnlyTitle", "Photo"), CANDIDATES.map(() => tr("OnlyPhoto"))),
									tcol(240, tc("FullSearch", "Candidate Name"), CANDIDATES.map((c) => tr("TextLink", c[0]))),
									tcol(240, tc("FullSearch", "Last Position"), CANDIDATES.map((c) => tr("TextOnly", c[1]))),
									tcol(180, tc("FullSelect", "Matching"), CANDIDATES.map((c) => matchCell(c[2], c[3]))),
									tcol(240, tc("FullSelect", "Status"), CANDIDATES.map((c) => statusCell(c[4], c[5]))),
									tcol(226, tc("OnlyTitle", "Action"), CANDIDATES.map(() => tr("ActionDropdown"))),
								],
							},
						],
					},
				],
			},
		],
	},
}
