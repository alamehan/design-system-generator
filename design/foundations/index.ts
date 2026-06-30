// FOUNDATIONS INDEX — assembles the five token groups into `schema.tokens`.
//
// Each leaf file maps 1:1 to a Figma output:
//   primitives  → collection "1. Primitives" (Base mode, literal values)
//   semantic    → collection "2. Theme"      (one mode per theme,   aliases to primitives)
//   dimensions  → collection "3. Dimensions" (one mode per density, literal numbers)
//   typography  → text styles
//   effects     → effect styles
//
// Adding a whole new token GROUP would mean a new key here + engine support; adding tokens
// to an existing group is just editing the relevant leaf file — this index never changes.

import primitives from "./primitives"
import semantic from "./semantic"
import dimensions from "./dimensions"
import typography from "./typography"
import effects from "./effects"
import paintStyles from "./paint-styles"

export default { primitives, semantic, dimensions, typography, effects, paintStyles }
