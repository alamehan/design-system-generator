// COMPONENT · Icon (Foundations) — the real E-Systems "Icon (Tabler)" component: one variant per
// glyph (the embedded Tabler set). Other components place an INSTANCE of this so a designer can SWAP
// an instance's icon WITHOUT editing the master (which would change every usage). The glyph renders
// as a true vector in Figma (figma.createNodeFromSvg); the placing component overrides the instance's
// color per context (e.g. white on a Filled button) via the `instance.iconColor` field.
//
// The glyph names MUST match the embedded set (src/icons.generated.ts) — the harness `assert-icons`
// validates this headlessly, so a typo here fails loud.
const GLYPHS = [
	"plus", "minus", "x", "check",
	"chevron-down", "chevron-up", "chevron-left", "chevron-right",
	"folder", "search", "settings", "user", "bell", "edit", "trash",
	"dots", "dots-vertical",
	"info-circle", "circle-check", "circle-x", "circle-plus", "alert-triangle",
	"layout-grid", "bolt", "loader-2", "arrow-right", "eye", "calendar", "lock", "mail",
	// Editor toolbar + password reveal (real geometry in src/icons.extra.ts) — instanced by
	// RichTextEditor (toolbar) & FormInputUsed (eye-off). Adding them here lets those components
	// place an Icon INSTANCE instead of a raw glyph.
	"eye-off", "arrow-back-up", "arrow-forward-up", "bold", "italic", "underline",
	"align-left", "align-center", "align-right", "align-justified",
	"indent-increase", "indent-decrease", "list", "list-numbers", "link", "unlink",
	// Fase C2 (layout components): table-column sort glyph + first/last-page paginators.
	"arrows-sort", "chevrons-left", "chevrons-right",
]

const v = (glyph: string) => ({
	props: { glyph },
	node: {
		kind: "frame", dir: "row", width: "hug", align: ["CENTER", "CENTER"],
		children: [{ kind: "icon", glyph, size: 20, color: "system/text-head" }],
	},
})

export default {
	name: "Icon",
	section: "Foundations",
	description: "A single Tabler glyph rendered as a real vector. Swap any instance to another glyph.",
	usage: "Anywhere an icon is needed — inside buttons, inputs, chips, menus and breadcrumbs.",
	props: { glyph: GLYPHS },
	properties: ["Glyph", "Color"],
	variants: GLYPHS.map(v),
}
