// Design-system metadata — the small header every conforming document carries.
//
//   name         · shown in the UI / used to tag things.
//   fonts        · the two font families this system uses. `sans` is the default
//                  family for typography tokens; `mono` is available via family:"mono".
//   themeModes   · one Figma mode per entry in the "2. Theme" collection (semantic colors).
//   densityModes · one Figma mode per entry in the "3. Dimensions" collection (spacing).
//
// Both mode arrays MUST be non-empty (validated in src/schema.ts). The FIRST entry is
// the default/base mode. Renaming or reordering them re-shapes the generated collections.
export default {
	name: "E-Systems",
	fonts: { sans: "Fustat", mono: "DM Mono" },
	themeModes: ["Light", "Dark"],
	densityModes: ["Standard", "Compact"],
}
