// PAGE · Candidate Pipeline — the full-page sample, faithful to the benchmark
// design-system-master/screenshot_benchmark/"Sample Pages Index - 1.png".
//
// CANVAS CONTRACT (user requirement): the page is EXACTLY 1366px wide and at LEAST 768px tall
// (grows with content). The Sidebar rail stretches the full height (height:"fill"), the AppBar
// spans the content column, and the content area (surface-soft) fills the rest.
//
// THE TABLE is column-major: seven fixed-width column stacks (56 checkbox · 96 photo · 240 name ·
// 240 position · 180 matching · 240 status · 226 action = 1278 = the content's inner width), each
// holding [TableColumn header + 3 cells] stretched to the column width via width:"fill" — so the
// checkbox column is narrow, text columns are wide, and nothing overflows. Header heights are
// uniform (TableColumn's 76px floor), cells 48px, so the three candidate rows align across columns.
// Only the two per-row VARYING cells (matching % tone, status chip tone) are page-level frames
// using the exact TableRow cell chrome — the reference's own way of varying pattern cells.
const ico = (glyph: string, ink: string, size = 16) => ({ kind: "instance", component: "Icon", props: { glyph }, iconColor: ink, iconSize: size })

// ── page-local pieces (data only) ─────────────────────────────────────────────────────────────
const ctxChip = (glyph: string, label: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/xs", 6],
	pad: ["space/xs", "space/sm"], radius: ["radius/md", 6],
	fill: ["system/surface-strong", "#F3F4F6"],
	children: [ico(glyph, "system/text-body", 14), { kind: "text", value: label, style: "body/sm-bold", color: "system/text-head" }],
})
const selectPill = (marker: any, label: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
	pad: ["space/xs", "space/sm"], radius: ["radius/md", 6],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-medium", "stroke/thin", "#DBDEE3", 1],
	children: [marker, { kind: "text", value: label, style: "body/md-bold", color: "system/text-head" }, ico("chevron-down", "system/text-mute", 14)],
})
const actionDrop = (label: string) => ({
	kind: "frame", dir: "row", width: "hug", align: ["MIN", "CENTER"], gap: ["space/sm", 8],
	pad: ["space/xs", "space/sm"], radius: ["radius/md", 6],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
	children: [{ kind: "text", value: label, style: "body/md-bold", color: "brand/brand" }, ico("chevron-down", "brand/brand", 16)],
})
const iconChip = (glyph: string) => ({
	kind: "frame", dir: "row", width: 36, minHeight: 36, align: ["CENTER", "CENTER"],
	radius: ["radius/md", 6],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["brand/brand", "stroke/thin", "#3B82F6", 1],
	children: [ico(glyph, "brand/brand", 16)],
})

// the TableRow cell chrome, for the per-row VARYING cells (matching % + status tone)
const cell = (children: any[], center = false) => ({
	kind: "frame", dir: "row", width: "fill", minHeight: 48, align: [center ? "CENTER" : "MIN", "CENTER"], gap: ["space/xs", 6],
	pad: ["space/xs", "space/md"],
	fill: ["neutral/pure-white", "#FFFFFF"],
	stroke: ["system/border-soft", "stroke/thin", "#E5E7EB", 1],
	children,
})
const matchCell = (pct: string, tone: "success" | "warning" | "error") => cell([
	{
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		pad: ["space/3xs", "space/sm"], radius: ["radius/full", 9999],
		fill: [`semantic/${tone}-surface-soft`, "#DCFCE7"],
		stroke: [`semantic/${tone}`, "stroke/thin", "#22C55E", 1],
		children: [{ kind: "text", value: pct, style: "label/sm-bold", color: `semantic/${tone}-strong` }],
	},
	{ kind: "text", value: "View", style: "body/sm-bold", color: "brand/brand" },
])
const statusCell = (label: string, type: string) => cell([
	{ kind: "instance", component: "StatusChip", props: { type }, overrides: { text: label } },
])

// table pieces: a COLUMN STACK = fixed-width col of [header + cells], each stretched to fit
const tcol = (w: number, header: any, cells: any[]) => ({
	kind: "frame", dir: "col", width: w, align: ["MIN", "MIN"],
	children: [{ ...header, width: "fill" }, ...cells.map((c: any) => ({ ...c, width: "fill" }))],
})
const tc = (type: string, title?: string) => ({ kind: "instance", component: "TableColumn", props: { type }, ...(title ? { overrides: { text: title } } : {}) })
const tr = (type: string, text?: string) => ({ kind: "instance", component: "TableRow", props: { type }, ...(text ? { overrides: { text } } : {}) })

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

export default {
	name: "Candidate Pipeline",
	node: {
		kind: "frame", dir: "row", width: 1366, minHeight: 768, align: ["MIN", "MIN"],
		fill: ["neutral/pure-white", "#FFFFFF"],
		children: [
			// full-height rail (60px hug) — stretches to the page height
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
								cluster([
									selectPill({ kind: "box", w: 10, h: 10, radius: ["radius/full", 9999], fill: ["semantic/error", "#EF4444"] }, "Urgent"),
									selectPill(ico("bolt", "semantic/error", 14), "Hard"),
									actionDrop("Action"),
									iconChip("layout-grid"),
									{
										kind: "frame", dir: "row", width: 36, minHeight: 36, align: ["CENTER", "CENTER"], radius: ["radius/md", 6],
										fill: ["semantic/error-surface-soft", "#FEE2E2"],
										children: [ico("x", "semantic/error", 16)],
									},
								]),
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
									actionDrop("Bulk Action"),
									cluster([
										{ kind: "instance", component: "FormControlMaster", props: { type: "SwitchUnselected", state: "Enabled" }, hide: ["TEXT"] },
										{ kind: "text", value: "Recommended", style: "body/md-bold", color: "system/text-head" },
									], ["space/xs", 6]),
								], ["space/lg", 12]),
								{ kind: "instance", component: "Pagination", props: { type: "Compact" } },
								cluster([iconChip("arrow-right"), iconChip("loader-2"), iconChip("settings"), iconChip("layout-grid")], ["space/xs", 6]),
							]),
							// ── the data table: 7 column stacks (56+96+240+240+180+240+226 = 1278) ──
							{
								kind: "frame", dir: "row", width: "fill", align: ["MIN", "MIN"],
								radius: ["radius/lg", 8],
								children: [
									tcol(56, tc("OnlyCheckbox"), [tr("OnlyCheckbox"), tr("OnlyCheckbox"), tr("OnlyCheckbox")]),
									tcol(96, tc("OnlyTitle", "Photo"), [tr("OnlyPhoto"), tr("OnlyPhoto"), tr("OnlyPhoto")]),
									tcol(240, tc("FullSearch", "Candidate Name"), [
										tr("TextLink", "Drew Cano Bowo"), tr("TextLink", "Rosalee Melvin Sari"), tr("TextLink", "Joshua Wilson Rizky"),
									]),
									tcol(240, tc("FullSearch", "Last Position"), [
										tr("TextOnly", "Project Coordinator"), tr("TextOnly", "Program Manager"), tr("TextOnly", "Agile Coach"),
									]),
									tcol(180, tc("FullSelect", "Matching"), [
										matchCell("95%", "success"), matchCell("79%", "warning"), matchCell("55%", "error"),
									]),
									tcol(240, tc("FullSelect", "Status"), [
										statusCell("Applied", "Default"), statusCell("Submit to KAM", "Info"), statusCell("Hired", "Success"),
									]),
									tcol(226, tc("OnlyTitle", "Action"), [tr("ActionDropdown"), tr("ActionDropdown"), tr("ActionDropdown")]),
								],
							},
						],
					},
				],
			},
		],
	},
}
