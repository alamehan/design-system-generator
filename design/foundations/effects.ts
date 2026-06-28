// FOUNDATION · Effects  →  Figma EFFECT STYLES (folder-nested by the "group/name" slash).
//
// Each effect is an array of shadow specs: { type, x, y, blur, color } where `color` is an
// 8-digit hex (#RRGGBBAA — the last two digits are alpha). A `frame` SpecNode references one
// of these names via its `effect` field.
//
// To add a shadow: add one entry; the value is an array so you can stack multiple shadows.
export default {
	"shadow/sm": [{ type: "DROP_SHADOW", x: 0, y: 1, blur: 2, color: "#0000000d" }],
	"shadow/md": [{ type: "DROP_SHADOW", x: 0, y: 4, blur: 6, color: "#0000001a" }],
}
