<!-- atom-04 CustomButton — neutral low-emphasis button (breadcrumb/navigation). System surface, no brand color. Icons via #left / #right slots. -->
<template>
  <button
    type="button"
    class="es-custombtn ts-bold-body-md"
    :aria-current="current ? 'page' : null"
    @click="$emit('click', $event)"
  >
    <span v-if="$slots.left" class="es-custombtn__icon"><slot name="left" /></span>
    <slot>{{ label }}</slot>
    <span v-if="$slots.right" class="es-custombtn__icon"><slot name="right" /></span>
  </button>
</template>

<script>
export default {
  name: "ECustomButton",
  props: {
    label: { type: String, default: "" },
    current: { type: Boolean, default: false }, // aria-current="page" for the active breadcrumb segment
  },
};
</script>

<style scoped>
.es-custombtn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-sm) var(--space-lg);
  background: var(--color-system-surface-strong);
  color: var(--color-system-text-body);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}
.es-custombtn:hover { background: var(--color-neutral-muted); color: var(--color-system-text-head); }
.es-custombtn:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); }
.es-custombtn__icon { display: inline-flex; align-items: center; font-size: 1.15em; }
</style>
