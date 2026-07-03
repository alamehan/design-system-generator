// PREVIEW-ONLY stub augmentation. The Advanced tab renders a live preview by running the REAL
// pipeline against the REAL figma-stub inside the plugin's UI iframe. Two real-Figma APIs the
// harness deliberately leaves out matter VISUALLY, so the preview adds them onto a fresh stub
// INSTANCE (never onto src/figma-stub.ts itself — the shared harness stays untouched):
//
//   • createNodeFromSvg — so `icon` SpecNodes take the real-glyph branch in makeIcon
//     (src/render/specnode.ts). The node carries a child with a stroke paint so the engine's
//     colorizeIconStrokes / recolorIcon bind the token color exactly like in Figma. The glyph
//     itself is recovered at serialization time from the node NAME ("icon:<glyph>") + width,
//     because deepClone (instancing) only copies scalar keys — a custom _svg field would be lost.
//
//   • rescale — the `instance.iconSize` override. Real Figma scales the whole subtree, so we do
//     the same by multiplying every numeric layout/text field recursively. Baking the scale into
//     the tree (instead of remembering a factor) survives deepClone when a composite master that
//     contains a scaled Icon instance is itself instanced on a page.

// Numeric fields rescale() must multiply — mirrors what real Figma scales on a node.
const SCALE_FIELDS = [
	"width", "height", "minHeight",
	"paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
	"itemSpacing", "cornerRadius", "fontSize", "strokeWeight",
]

function scaleTree(node: any, f: number): void {
	for (const k of SCALE_FIELDS) if (typeof node[k] === "number") node[k] = node[k] * f
	for (const ch of node.children || []) scaleTree(ch, f)
}

export function augmentStubForPreview(figma: any): void {
	// Real-glyph branch for makeIcon. Returns a fixed-size node whose single child carries a
	// stroke paint (Tabler outline glyphs draw with stroke), so the engine's token binders run
	// on it unchanged. Attaches to currentPage like the real API.
	figma.createNodeFromSvg = (svg: string) => {
		const size = (attr: string) => {
			const m = String(svg).match(new RegExp(attr + '="([0-9.]+)"'))
			return m ? Number(m[1]) : 24
		}
		const n = figma.createFrame()
		n.name = "svg"
		n.layoutMode = "NONE"
		n.fills = []
		n.width = size("width")
		n.height = size("height")
		n.primaryAxisSizingMode = "FIXED"
		n.counterAxisSizingMode = "FIXED"
		const vec = figma.createFrame()
		vec.name = "vector"
		vec.fills = []
		vec.strokes = [{ type: "SOLID", color: { r: 0, g: 0, b: 0 } }] // colorizeIconStrokes re-binds this
		n.appendChild(vec)
		return n
	}

	// Give every instance a real rescale() so `instance.iconSize` takes effect in the preview.
	const origCreateComponent = figma.createComponent.bind(figma)
	figma.createComponent = () => {
		const c = origCreateComponent()
		const origCreateInstance = c.createInstance.bind(c)
		c.createInstance = () => {
			const inst = origCreateInstance()
			inst.rescale = (f: number) => scaleTree(inst, f)
			return inst
		}
		return c
	}
}
