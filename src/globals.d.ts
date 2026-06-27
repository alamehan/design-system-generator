// Ambient globals provided by the Figma plugin runtime.
// We keep `figma` as `any` on purpose so the core stays portable between the real
// Figma runtime and the headless test stub (see src/figma-stub.ts). Teams that want
// stricter types can add @figma/plugin-typings later.
declare const figma: any
declare const __html__: string
