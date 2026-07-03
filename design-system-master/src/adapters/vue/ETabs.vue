<!-- atom-16 Tabs — Basic (pill) or Underline. v-model = active index. items: [{label}]. -->
<template>
  <div :class="['es-tabs', 'es-tabs--' + variant]" role="tablist">
    <button
      v-for="(tab, i) in items"
      :key="i"
      type="button"
      role="tab"
      :aria-selected="value === i ? 'true' : 'false'"
      :class="['es-tabs__tab', 'ts-bold-body-md', { 'is-active': value === i }]"
      @click="$emit('input', i)"
    >
      {{ tab.label }}
    </button>
  </div>
</template>

<script>
export default {
  name: "ETabs",
  props: {
    value: { type: Number, default: 0 },
    items: { type: Array, default: () => [] }, // [{ label }]
    variant: { type: String, default: "basic" }, // basic|underline
  },
};
</script>

<style scoped>
.es-tabs { display: inline-flex; }
.es-tabs__tab {
  border: none;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.es-tabs__tab:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); }

/* Basic (pill in a muted container) */
.es-tabs--basic {
  gap: var(--space-3xs);
  background: var(--color-neutral-muted);
  border-radius: var(--radius-lg);
  padding: var(--space-3xs);
}
.es-tabs--basic .es-tabs__tab {
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  color: var(--color-system-text-body);
}
.es-tabs--basic .es-tabs__tab.is-active { background: var(--color-neutral-pure-white); color: var(--color-system-text-head); }

/* Underline */
.es-tabs--underline {
  gap: var(--space-sm);
  padding: var(--space-none);
  border-bottom: var(--stroke-thin) solid var(--color-system-border-strong);
}
.es-tabs--underline .es-tabs__tab {
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-none);
  margin-bottom: calc(-1 * var(--stroke-thin));
  border-bottom: 2px solid transparent;
  color: var(--color-system-text-mute);
}
.es-tabs--underline .es-tabs__tab.is-active { border-bottom-color: var(--color-brand-brand); color: var(--color-brand-brand); }
</style>
