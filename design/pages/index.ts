// PAGES INDEX — lists every page module. Each becomes its own tagged Figma page "DSG · <name>"
// (in addition to the auto "DSG · Components" gallery). Output count == this array's length.
//
// ── To ADD a page ───────────────────────────────────────────────────────────────────────────
//   1. Create design/pages/<name>.ts exporting { name, node }.
//   2. Add an import line below + an entry in the array. No other file changes.
//   3. Compose with `instance` nodes that reference component names from design/components.
//   4. Run `npm run check`.

import Sample from "./sample"
import Gradients from "./gradients"

export default [Sample, Gradients]
