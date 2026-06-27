// Plugin entry. Opens the UI, logs "hello", and runs the pipeline on demand against
// the bundled toy schema. The real design-system JSON wiring arrives in later phases.

import { loadSchema, runAll } from "./pipeline"
import eSystems from "../examples/e-systems.json"

figma.showUI(__html__, { width: 320, height: 260 })
console.log("hello from DSG plugin")

figma.ui.onmessage = async (msg: any) => {
	if (msg && msg.type === "run") {
		try {
			const schema = loadSchema(eSystems as any)
			const report = await runAll(schema)
			figma.ui.postMessage({ type: "done", report })
			figma.notify("DSG: generated tokens, components & pages ✓")
		} catch (e: any) {
			const message = String((e && e.message) || e)
			figma.ui.postMessage({ type: "error", message })
			figma.notify("DSG error: " + message)
		}
	}
}
