// FOUNDATION · Semantic colors  →  Figma collection "2. Theme" (one mode per meta.themeModes).
//
// Role-based colors. Each value is a map of theme-mode → a PRIMITIVE name (semantic.ts
// aliases primitives; it never invents a new hex). At render time each entry becomes a
// variable whose value, per mode, is an ALIAS to the matching primitive variable.
//
// RULE (harness checkFillRoles): foreground roles (text*/border*/on*) must NOT be used as
// a frame `fill`. RULE (modes are meaningful): at least one role must differ across modes.
//
// To add a semantic color: add one entry with a value for EVERY theme mode, each pointing
// at a primitive that exists in primitives.ts.
export default {
	"color/text-head": { Light: "gray/800", Dark: "gray/100" },
	"color/text-body": { Light: "gray/600", Dark: "gray/400" },
	"color/text-mute": { Light: "gray/400", Dark: "gray/500" },
	"color/surface-soft": { Light: "gray/50", Dark: "gray/950" },
	"color/surface-strong": { Light: "gray/200", Dark: "gray/800" },
	"color/border-soft": { Light: "gray/200", Dark: "gray/800" },
	"color/border-strong": { Light: "gray/300", Dark: "gray/700" },
	"color/pure-white": { Light: "base/white", Dark: "gray/900" },
	"color/brand": { Light: "blue/500", Dark: "blue/300" },
	"color/brand-strong": { Light: "blue/700", Dark: "blue/500" },
	"color/brand-surface-soft": { Light: "blue/100", Dark: "blue/950" },
	"color/success": { Light: "green/500", Dark: "green/400" },
	"color/success-strong": { Light: "green/700", Dark: "green/500" },
	"color/success-surface-soft": { Light: "green/100", Dark: "green/950" },
	"color/warning": { Light: "amber/500", Dark: "amber/400" },
	"color/warning-strong": { Light: "amber/700", Dark: "amber/500" },
	"color/warning-surface-soft": { Light: "amber/100", Dark: "amber/950" },
	"color/error": { Light: "red/500", Dark: "red/400" },
	"color/error-strong": { Light: "red/700", Dark: "red/500" },
	"color/error-surface-soft": { Light: "red/100", Dark: "red/950" },
	"color/info": { Light: "sky/500", Dark: "sky/400" },
	"color/info-strong": { Light: "sky/700", Dark: "sky/500" },
	"color/info-surface-soft": { Light: "sky/100", Dark: "sky/950" },
	"color/component-set-border": { Light: "violet/500", Dark: "violet/300" },
}
