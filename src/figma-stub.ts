// In-memory fake of the Figma plugin API for headless testing (NOT bundled into the
// plugin). It records what the renderer sets so the harness can assert correctness
// without a real Figma runtime. Call installStub() before running the pipeline.
//
// FIDELITY: the stub models real-Figma invariants that bite us, notably page membership.
// Newly created nodes attach to figma.currentPage (like real Figma), and
// combineAsVariants throws if the grouped nodes are not on the same page as the parent.
//
// figma._created exposes everything the token pass made (collections, variables, styles)
// so the harness can verify modes, aliases, scopes, and per-mode values.

let idc = 0
const nid = (p: string) => `${p}_${++idc}`

// Font-load tracking — models real Figma's rule that a text node's font must be loaded
// (figma.loadFontAsync) before `characters` can be written, AND that a freshly INSTANTIATED
// (cloned) text node needs its font (re)loaded AFTER instantiation before it can be edited.
// Reset per createFigmaStub(). Makes the harness reproduce the real-Figma bug where an instance
// text override is silently dropped when the renderer edits the text without reloading the font.
let fontTick = 0
const loadedFontAt = new Map<string, number>()
function fontKey(fn: any): string {
	return fn && typeof fn === "object" ? `${fn.family}|${fn.style}` : "?"
}
function defineCharacters(node: any): void {
	Object.defineProperty(node, "characters", {
		configurable: true,
		enumerable: true,
		get() {
			return this._characters || ""
		},
		set(v: any) {
			const at = loadedFontAt.get(fontKey(this.fontName))
			// Must be loaded; for a clone (instance), loaded AFTER the clone was created.
			const ready = at !== undefined && (!this._cloneTick || at > this._cloneTick)
			if (!ready) throw new Error(`Cannot write to node: font "${fontKey(this.fontName)}" is not loaded`)
			this._characters = String(v)
		},
	})
}

const SCALAR_KEYS = [
	"name",
	"visible", // real Figma: cloning/instancing preserves per-child visibility (hide overrides)
	"layoutMode",
	"primaryAxisSizingMode",
	"counterAxisSizingMode",
	"primaryAxisAlignItems",
	"counterAxisAlignItems",
	"width",
	"height",
	"cornerRadius",
	"itemSpacing",
	"paddingTop",
	"paddingRight",
	"paddingBottom",
	"paddingLeft",
	"clipsContent",
	"layoutGrow",
	"layoutSizingHorizontal",
	"layoutSizingVertical",
	"strokeWeight",
	"strokeAlign",
	"primaryAxisAlignItems",
	"counterAxisAlignItems",
	"characters",
	"fontSize",
	"textAutoResize",
	"textStyleId",
	"effectStyleId",
]

// Walk up the parent chain to find the PAGE a node lives on (or null if unparented).
function pageOf(node: any): any {
	let n = node
	while (n) {
		if (n.type === "PAGE") return n
		n = n._parent
	}
	return null
}

function makeNode(type: string): any {
	const node: any = {
		id: nid(type.toLowerCase()),
		type,
		name: "",
		children: [] as any[],
		_parent: null as any,
		_plugin: {} as Record<string, string>,
		fills: [] as any[],
		strokes: [] as any[],
		dashPattern: [] as number[],
		effects: [] as any[],
		boundVariables: {} as Record<string, any>,
		layoutMode: "NONE",
		primaryAxisSizingMode: "AUTO",
		counterAxisSizingMode: "AUTO",
		primaryAxisAlignItems: "MIN",
		counterAxisAlignItems: "MIN",
		width: 10,
		height: 10,
		x: 0,
		y: 0,
		cornerRadius: 0,
		itemSpacing: 0,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		appendChild(c: any) {
			if (c._parent) {
				const i = c._parent.children.indexOf(c)
				if (i >= 0) c._parent.children.splice(i, 1)
			}
			this.children.push(c)
			c._parent = this
		},
		// Real Figma API — insert at a specific index (used by the iconGlyph swap to replace a
		// glyph node IN PLACE so sibling order is preserved).
		insertChild(index: number, c: any) {
			if (c._parent) {
				const i = c._parent.children.indexOf(c)
				if (i >= 0) c._parent.children.splice(i, 1)
			}
			this.children.splice(Math.max(0, Math.min(index, this.children.length)), 0, c)
			c._parent = this
		},
		resize(w: number, h: number) {
			this.width = w
			this.height = h
			this.primaryAxisSizingMode = "FIXED"
			this.counterAxisSizingMode = "FIXED"
		},
		setPluginData(k: string, v: string) {
			this._plugin[k] = v
		},
		getPluginData(k: string) {
			return this._plugin[k] || ""
		},
		setBoundVariable(field: string, v: any) {
			this.boundVariables[field] = { type: "VARIABLE_ALIAS", id: v && v.id }
		},
		async setTextStyleIdAsync(id: string) {
			this.textStyleId = id
		},
		async setEffectStyleIdAsync(id: string) {
			this.effectStyleId = id
		},
		async setFillStyleIdAsync(id: string) {
			this.fillStyleId = id
		},
		remove() {
			if (this._parent) {
				const i = this._parent.children.indexOf(this)
				if (i >= 0) this._parent.children.splice(i, 1)
				this._parent = null
			}
		},
	}
	return node
}

function deepClone(src: any): any {
	const c = makeNode(src.type)
	for (const k of SCALAR_KEYS) if (k !== "characters" && src[k] !== undefined) c[k] = src[k]
	c.fills = JSON.parse(JSON.stringify(src.fills || []))
	c.strokes = JSON.parse(JSON.stringify(src.strokes || []))
	c.effects = JSON.parse(JSON.stringify(src.effects || []))
	c.boundVariables = JSON.parse(JSON.stringify(src.boundVariables || {}))
	if (src.fontName) c.fontName = src.fontName
	// A cloned (instance) text node carries the master's text but must have its font (re)loaded
	// AFTER instantiation before it can be edited — mirrors the real-Figma instance-text rule.
	if (src.type === "TEXT") {
		c._characters = src._characters || ""
		c._cloneTick = fontTick
		defineCharacters(c)
	}
	for (const ch of src.children || []) c.appendChild(deepClone(ch))
	return c
}

function makeComponent(): any {
	const c = makeNode("COMPONENT")
	c.createInstance = () => {
		const inst = deepClone(c)
		inst.type = "INSTANCE"
		inst.mainComponent = c
		return inst
	}
	return c
}

function makeText(): any {
	const t = makeNode("TEXT")
	t._characters = ""
	t.fontName = { family: "Inter", style: "Regular" }
	t.fontSize = 14
	t.textAutoResize = "NONE"
	defineCharacters(t)
	return t
}

type Created = {
	collections: any[]
	variables: any[]
	textStyles: any[]
	effectStyles: any[]
	paintStyles: any[]
}

function makeVariables(created: Created): any {
	return {
		createVariableCollection(name: string) {
			const coll: any = {
				id: nid("coll"),
				name,
				modes: [{ modeId: nid("mode"), name: "Mode 1" }],
				defaultModeId: "",
				addMode(n: string) {
					const m = { modeId: nid("mode"), name: n }
					this.modes.push(m)
					return m.modeId
				},
				renameMode(id: string, n: string) {
					const m = this.modes.find((x: any) => x.modeId === id)
					if (m) m.name = n
				},
			}
			coll.defaultModeId = coll.modes[0].modeId
			created.collections.push(coll)
			return coll
		},
		createVariable(name: string, coll: any, type: string) {
			const v: any = {
				id: nid("var"),
				name,
				resolvedType: type,
				scopes: [] as string[],
				valuesByMode: {} as Record<string, any>,
				_collection: coll, variableCollectionId: coll.id,
				setValueForMode(modeId: string, val: any) {
					this.valuesByMode[modeId] = val
				},
			}
			created.variables.push(v)
			return v
		},
		createVariableAlias(v: any) {
			return { type: "VARIABLE_ALIAS", id: v && v.id }
		},
		async getLocalVariableCollectionsAsync() {
				return created.collections
			},
			async getLocalVariablesAsync() {
				return created.variables
			},
			setBoundVariableForPaint(paint: any, field: string, v: any) {
			return { ...paint, boundVariables: { [field]: { type: "VARIABLE_ALIAS", id: v && v.id } } }
		},
	}
}

export function createFigmaStub(): any {
	fontTick = 0
	loadedFontAt.clear()
	const created: Created = { collections: [], variables: [], textStyles: [], effectStyles: [], paintStyles: [] }
	const root: any = {
		type: "DOCUMENT",
		children: [] as any[],
		appendChild(p: any) {
			if (!this.children.includes(p)) this.children.push(p)
			p._parent = this
		},
	}

	// Like real Figma, there is an initial page and a currentPage. New nodes land here
	// until they're explicitly appended elsewhere.
	const firstPage = makeNode("PAGE")
	firstPage.name = "Page 1"
	root.appendChild(firstPage)

	const figma: any = {
		_created: created,
		root,
		currentPage: firstPage,
		// Factories attach the new node to currentPage, mirroring real Figma behavior.
		createFrame() {
			const n = makeNode("FRAME")
			// Real Figma frames are created with a default opaque white fill.
			n.fills = [{ type: "SOLID", visible: true, color: { r: 1, g: 1, b: 1 } }]
			this.currentPage.appendChild(n)
			return n
		},
		createText() {
			const n = makeText()
			this.currentPage.appendChild(n)
			return n
		},
		createComponent() {
			const n = makeComponent()
			// Real Figma components are created with a default opaque white fill.
			n.fills = [{ type: "SOLID", visible: true, color: { r: 1, g: 1, b: 1 } }]
			this.currentPage.appendChild(n)
			return n
		},
		createRectangle() {
			const n = makeNode("RECTANGLE")
			this.currentPage.appendChild(n)
			return n
		},
		createPage() {
			return makeNode("PAGE")
		},
		async setCurrentPageAsync(p: any) {
			this.currentPage = p
		},
		combineAsVariants(comps: any[], parent: any) {
			// Real-Figma invariant: grouped nodes must be on the same page as the parent.
			const parentPage = parent && parent.type === "PAGE" ? parent : pageOf(parent)
			for (const c of comps) {
				if (pageOf(c) !== parentPage)
					throw new Error(
						"in combineAsVariants: Grouped nodes must be in the same page as the parent",
					)
			}
			const set = makeNode("COMPONENT_SET")
			if (parent && typeof parent.appendChild === "function") parent.appendChild(set)
			for (const c of comps) set.appendChild(c)
			return set
		},
		createTextStyle() {
			const st: any = {
				id: nid("tstyle"),
				name: "",
				fontName: { family: "Inter", style: "Regular" },
				fontSize: 14,
				lineHeight: { unit: "AUTO" },
			}
			created.textStyles.push(st)
			return st
		},
		createEffectStyle() {
			const es: any = { id: nid("estyle"), name: "", effects: [] as any[] }
			created.effectStyles.push(es)
			return es
		},
		createPaintStyle() {
			const ps: any = { id: nid("pstyle"), name: "", paints: [] as any[] }
			created.paintStyles.push(ps)
			return ps
		},
		variables: makeVariables(created),
		async loadFontAsync(f: any) {
			loadedFontAt.set(fontKey(f), ++fontTick)
		},
		async loadAllPagesAsync() {},
			async getLocalTextStylesAsync() {
				return created.textStyles
			},
			async getLocalEffectStylesAsync() {
				return created.effectStyles
			},
			async getLocalPaintStylesAsync() {
				return created.paintStyles
			},
		showUI() {},
		ui: { onmessage: null, postMessage() {} },
		notify() {},
	}
	return figma
}

export function installStub(): any {
	const figma = createFigmaStub()
	;(globalThis as any).figma = figma
	return figma
}
