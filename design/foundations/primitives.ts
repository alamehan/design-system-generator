// FOUNDATION · Primitives  →  Figma collection "1. Primitives" (single "Base" mode).
//
// The raw, mode-independent palette and scales. These are LITERAL values — semantic
// tokens (semantic.ts) and dimensions (dimensions.ts) alias/reference these by name.
//
// Naming drives Figma variable SCOPES (see src/passes/tokens.ts → numberScopes):
//   stroke/*  → STROKE_FLOAT      radius/*  → CORNER_RADIUS
// Every name contains a "group/name" slash so Figma nests it in a folder.
//
// To add a primitive: add one entry here. To use it, reference its name from a
// semantic/dimension token or directly as a node's literal fallback.
export default {
	color: {
		"base/white": "#FFFFFF",
		"gray/50": "#F9FAFB",
		"gray/100": "#F3F4F6",
		"gray/200": "#E5E7EB",
		"gray/300": "#D1D5DB",
		"gray/400": "#9CA3AF",
		"gray/500": "#6B7280",
		"gray/600": "#4B5563",
		"gray/700": "#374151",
		"gray/800": "#1F2937",
		"gray/900": "#111827",
		"gray/950": "#030712",
		"blue/100": "#DBEAFE",
		"blue/300": "#93C5FD",
		"blue/500": "#3B82F6",
		"blue/700": "#1D4ED8",
		"blue/950": "#172554",
		"green/100": "#DCFCE7",
		"green/400": "#4ADE80",
		"green/500": "#22C55E",
		"green/700": "#15803D",
		"green/950": "#052E16",
		"amber/100": "#FEF3C7",
		"amber/400": "#FBBF24",
		"amber/500": "#F59E0B",
		"amber/700": "#B45309",
		"amber/950": "#451A03",
		"red/100": "#FEE2E2",
		"red/400": "#F87171",
		"red/500": "#EF4444",
		"red/700": "#B91C1C",
		"red/950": "#450A0A",
		"sky/100": "#E0F2FE",
		"sky/400": "#38BDF8",
		"sky/500": "#0EA5E9",
		"sky/700": "#0369A1",
		"sky/950": "#082F49",
		"violet/300": "#C4B5FD",
		"violet/500": "#8B5CF6",
	},
	number: {
		"stroke/thin": 1,
		"stroke/regular": 2,
		"radius/md": 6,
		"radius/lg": 8,
		"radius/full": 9999,
	},
}
