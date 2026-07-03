<!-- atom-14 Breadcrumb — items:[{label, href?}]. Last item = current. Icon-free (glyph separator). -->
<template>
  <nav class="es-bc" aria-label="Breadcrumb">
    <ol class="es-bc__list">
      <li v-for="(item, i) in items" :key="i" class="es-bc__li">
        <a
          v-if="i < items.length - 1"
          :href="item.href || '#'"
          class="es-bc__item ts-bold-body-md"
          @click="$emit('navigate', { item: item, index: i, event: $event })"
        >{{ item.label }}</a>
        <span
          v-else
          class="es-bc__current ts-bold-body-md"
          :class="{ 'es-bc__current--brand': type === 'brand' }"
          aria-current="page"
        >{{ item.label }}</span>
        <span v-if="i < items.length - 1" class="es-bc__sep" aria-hidden="true"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6l-6 6"></path></svg></span>
      </li>
    </ol>
  </nav>
</template>

<script>
export default {
  name: "EBreadcrumb",
  props: {
    items: { type: Array, default: () => [] }, // [{ label, href? }]
    type: { type: String, default: "basic" }, // basic|brand
  },
};
</script>

<style scoped>
.es-bc__list { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-none); margin: 0; padding: 0; list-style: none; }
.es-bc__li { display: inline-flex; align-items: center; }
.es-bc__item {
  display: inline-flex;
  text-decoration: none;
  background: var(--color-system-surface-strong);
  color: var(--color-system-text-body);
  border-radius: var(--radius-md);
  padding: var(--space-sm) var(--space-lg);
  transition: background-color 0.15s ease, color 0.15s ease;
}
.es-bc__item:hover { background: var(--color-neutral-muted); color: var(--color-system-text-head); }
.es-bc__item:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); }
.es-bc__current { display: inline-flex; padding: var(--space-sm) var(--space-lg); border-radius: var(--radius-md); color: var(--color-system-text-head); }
.es-bc__current--brand { background: var(--color-component-button-tonal); color: var(--color-brand-brand); }
.es-bc__sep { display: inline-flex; align-items: center; color: var(--color-system-text-mute); padding: 0 var(--space-xxs); font-size: 1.05em; }
</style>
