// CUSTOM glyph supplement — REAL Tabler outline SVG path data (MIT, tabler-icons v3) for glyphs the
// editor toolbar + password field need but that aren't in the auto-embedded curated set
// (src/icons.generated.ts). Hand-maintained because a wiped sandbox has no offline @tabler/icons
// source to run scripts/gen-icons.mjs against. Path data is the published Tabler geometry, so
// figma.createNodeFromSvg renders the TRUE glyph (the headless stub still falls back to a square).
// Merged with the generated set in src/icons.ts. To add more: drop another entry here (or, once
// @tabler/icons is reinstalled, move the name into scripts/gen-icons.mjs and re-run).

const wrap = (body: string): string =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none" />${body}</svg>`

export const EXTRA_ICONS: Record<string, string> = {
	"arrow-back-up": wrap(`<path d="M9 14l-4 -4l4 -4" /><path d="M5 10h11a4 4 0 1 1 0 8h-1" />`),
	"arrow-forward-up": wrap(`<path d="M15 14l4 -4l-4 -4" /><path d="M19 10h-11a4 4 0 1 0 0 8h1" />`),
	"bold": wrap(`<path d="M7 5h6a3.5 3.5 0 0 1 0 7h-6z" /><path d="M13 12h1a3.5 3.5 0 0 1 0 7h-7v-7" />`),
	"italic": wrap(`<path d="M11 5l6 0" /><path d="M7 19l6 0" /><path d="M14 5l-4 14" />`),
	"underline": wrap(`<path d="M7 5v5a5 5 0 0 0 10 0v-5" /><path d="M5 19h14" />`),
	"align-left": wrap(`<path d="M4 6l16 0" /><path d="M4 12l10 0" /><path d="M4 18l14 0" />`),
	"align-center": wrap(`<path d="M4 6l16 0" /><path d="M8 12l8 0" /><path d="M6 18l12 0" />`),
	"align-right": wrap(`<path d="M4 6l16 0" /><path d="M10 12l10 0" /><path d="M6 18l14 0" />`),
	"align-justified": wrap(`<path d="M4 6l16 0" /><path d="M4 12l16 0" /><path d="M4 18l12 0" />`),
	"indent-increase": wrap(`<path d="M20 6l-11 0" /><path d="M20 12l-7 0" /><path d="M20 18l-11 0" /><path d="M4 8l4 4l-4 4" />`),
	"indent-decrease": wrap(`<path d="M20 6l-11 0" /><path d="M20 12l-9 0" /><path d="M20 18l-11 0" /><path d="M8 8l-4 4l4 4" />`),
	"list": wrap(`<path d="M9 6l11 0" /><path d="M9 12l11 0" /><path d="M9 18l11 0" /><path d="M5 6l0 .01" /><path d="M5 12l0 .01" /><path d="M5 18l0 .01" />`),
	"list-numbers": wrap(`<path d="M11 6h9" /><path d="M11 12h9" /><path d="M12 18h8" /><path d="M4 16a2 2 0 1 1 4 0c0 .591 -.5 1 -1 1.5l-3 2.5h4" /><path d="M6 10v-6l-2 2" />`),
	"link": wrap(`<path d="M9 15l6 -6" /><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" /><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />`),
	"unlink": wrap(`<path d="M10 14a3.5 3.5 0 0 0 5 0l4 -4a3.5 3.5 0 0 0 -5 -5l-.5 .5" /><path d="M14 10a3.5 3.5 0 0 0 -5 0l-4 4a3.5 3.5 0 0 0 5 5l.5 -.5" /><path d="M16 21v-2" /><path d="M19 16h2" /><path d="M3 8h2" /><path d="M8 3v2" />`),
	"eye-off": wrap(`<path d="M10.585 10.587a2 2 0 0 0 2.829 2.828" /><path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87" /><path d="M3 3l18 18" />`),
}

export function hasExtraIcon(name: string): boolean {
	return typeof name === "string" && Object.prototype.hasOwnProperty.call(EXTRA_ICONS, name)
}
