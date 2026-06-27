// Color helpers: hex -> Figma RGB(A) and a SOLID paint factory.

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
	const h = (hex || "").replace("#", "")
	const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h
	const r = parseInt(f.slice(0, 2), 16) / 255
	const g = parseInt(f.slice(2, 4), 16) / 255
	const b = parseInt(f.slice(4, 6), 16) / 255
	return { r: r || 0, g: g || 0, b: b || 0 }
}

export function hexToRgba(hex: string): { r: number; g: number; b: number; a: number } {
	const h = (hex || "").replace("#", "")
	const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h
	const { r, g, b } = hexToRgb(hex)
	const a = f.length >= 8 ? parseInt(f.slice(6, 8), 16) / 255 : 1
	return { r, g, b, a: isNaN(a) ? 1 : a }
}

export function solid(hex: string): any {
	return { type: "SOLID", color: hexToRgb(hex) }
}
