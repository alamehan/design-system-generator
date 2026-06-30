// Single source of truth for glyphs: merges the auto-embedded curated Tabler set
// (icons.generated.ts — produced by scripts/gen-icons.mjs from node_modules/@tabler) with the
// hand-maintained custom supplement (icons.extra.ts). All consumers (renderer, no-halu audit, icon
// assertion) import from HERE so BOTH sources are always validated together and stay in lockstep.
import { ICONS as GENERATED } from "./icons.generated"
import { EXTRA_ICONS } from "./icons.extra"

export const ICONS: Record<string, string> = { ...GENERATED, ...EXTRA_ICONS }

export function hasIcon(name: string): boolean {
	return typeof name === "string" && Object.prototype.hasOwnProperty.call(ICONS, name)
}
