<!-- layout-09 DataTable — table shell: horizontal-scroll area + #columns (ETableColumn row) + default slot (tr > ETableRow cells) + #footer (EPagination). Mark selected rows with class "is-selected" on the tr. -->
<template>
  <div class="es-table" :aria-label="ariaLabel">
    <div class="es-table__scroll">
      <table class="es-table__table">
        <thead>
          <tr><slot name="columns" /></tr>
        </thead>
        <tbody>
          <slot />
        </tbody>
      </table>
    </div>
    <div v-if="loading" class="es-table__state ts-regular-body-md">{{ loadingText }}</div>
    <div v-else-if="empty" class="es-table__state ts-regular-body-md"><slot name="empty">{{ emptyText }}</slot></div>
    <div v-if="$slots.footer" class="es-table__footer"><slot name="footer" /></div>
  </div>
</template>

<script>
export default {
  name: "EDataTable",
  props: {
    loading: { type: Boolean, default: false },
    empty: { type: Boolean, default: false },
    loadingText: { type: String, default: "Loading\u2026" },
    emptyText: { type: String, default: "No data to display" },
    ariaLabel: { type: String, default: "Data table" },
  },
};
</script>

<!-- Not scoped on purpose: rules must reach slotted ETableColumn/ETableRow cells. Everything is namespaced under .es-table. -->
<style>
.es-table {
  display: flex;
  flex-direction: column;
  background: var(--color-neutral-pure-white);
  border: var(--stroke-thin) solid var(--color-system-border-soft);
  border-radius: var(--radius-md);
  overflow: hidden;
}
.es-table__scroll { overflow-x: auto; }
.es-table__table { width: 100%; border-collapse: separate; border-spacing: 0; }
.es-table__table thead th { background: var(--color-system-surface-strong); padding: var(--space-sm); }
.es-table__table tbody tr:hover td { background: var(--color-system-surface-soft); }
.es-table__table tbody tr.is-selected td { background: var(--color-brand-brand-surface-soft); }
.es-table__scroll::-webkit-scrollbar { height: 10px; }
.es-table__scroll::-webkit-scrollbar-track { background: var(--color-system-border-soft); }
.es-table__scroll::-webkit-scrollbar-thumb {
  background: var(--color-neutral-pure-white);
  border: var(--stroke-thin) solid var(--color-system-border-soft);
  border-radius: var(--radius-full);
}
.es-table__state {
  padding: var(--space-xxl);
  text-align: center;
  color: var(--color-system-text-mute);
}
.es-table__footer { border-top: var(--stroke-thin) solid var(--color-system-border-soft); }
</style>
