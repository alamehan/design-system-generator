// Pass 3 — pages. Each page is a SpecNode tree rendered onto its own tagged Figma
// page. `instance` nodes resolve against MASTERS built in pass 2.

import { PAGES } from "../registry"
import { createTaggedPage } from "../render/layout"
import { instanceLog, renderSpecNode, resetInstanceLog } from "../render/specnode"

export async function buildPages(schema: any): Promise<{
	built: number
	instancesResolved: number
	unresolved: string[]
}> {
	resetInstanceLog()
	PAGES.clear()
	let built = 0
	for (const pg of schema.pages || []) {
		const page = createTaggedPage("DSG · " + pg.name)
		const root = await renderSpecNode(pg.node)
		if (root) {
			try { page.appendChild(root) } catch {}
			PAGES.set(pg.name, { node: root })
		}
		built++
	}
	return {
		built,
		instancesResolved: instanceLog.resolved,
		unresolved: [...instanceLog.unresolved],
	}
}
