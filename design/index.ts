// ┌─────────────────────────────────────────────────────────────────────────────────────────┐
// │ THE MASTER INDEX — composes the whole E-Systems design system into ONE schema object.     │
// │                                                                                           │
// │ This is the single thing the engine consumes:                                            │
// │   • src/main.ts  (the Figma plugin)  `import schema from "../design"`                     │
// │   • test/harness.ts (headless tests) default input when no JSON path is given             │
// │                                                                                           │
// │ It is PURE DATA — there is no rendering logic here. The engine in src/ renders whatever   │
// │ this object contains; it never names a specific color/component/page. Swap this folder    │
// │ for any conforming JSON (see examples/toy.json) and the same engine still works.          │
// │                                                                                           │
// │ Shape (validated in src/schema.ts): { meta, tokens, components, pages }                   │
// └─────────────────────────────────────────────────────────────────────────────────────────┘

import meta from "./meta"
import tokens from "./foundations"
import components from "./components"
import pages from "./pages"

export default { meta, tokens, components, pages }
