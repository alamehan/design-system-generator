<!-- composite-04 FilterField — one filter row inside EFilterPanel. Types: General|Date|Phone|MaxMin|Slider. Inputs go in the default slot; optional #icon, #options (checkbox list), #suggestions (chips). -->
<template>
  <div class="es-ffield" :class="'es-ffield--' + type" role="group">
    <div class="es-ffield__header">
      <span v-if="$slots.icon" class="es-ffield__icon"><slot name="icon" /></span>
      <span class="es-ffield__label ts-bold-body-md">{{ label }}</span>
    </div>
    <div class="es-ffield__body"><slot /></div>
    <div v-if="$slots.options" class="es-ffield__options"><slot name="options" /></div>
    <div v-if="$slots.suggestions" class="es-ffield__suggestions"><slot name="suggestions" /></div>
  </div>
</template>

<script>
export default {
  name: "EFilterField",
  props: {
    label: { type: String, default: "Filter Name" },
    type: { type: String, default: "General" }, // General|Date|Phone|MaxMin|Slider
  },
};
</script>

<style scoped>
.es-ffield {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  background: var(--color-neutral-pure-white);
  border-bottom: var(--stroke-thin) solid var(--color-system-border-soft);
  padding: var(--space-lg) var(--space-xxl);
}
.es-ffield__header { display: flex; align-items: center; gap: var(--space-sm); }
.es-ffield__icon { display: inline-flex; align-items: center; color: var(--color-system-text-body); }
.es-ffield__label { color: var(--color-system-text-head); }
.es-ffield__body { display: flex; flex-direction: column; gap: var(--space-sm); }
.es-ffield--MaxMin .es-ffield__body { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-sm); }
.es-ffield__options { display: flex; flex-direction: column; gap: var(--space-sm); }
.es-ffield__suggestions { display: flex; flex-wrap: wrap; gap: var(--space-sm); }
</style>
