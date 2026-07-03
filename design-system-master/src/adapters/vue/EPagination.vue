<!-- layout-03 Pagination — spec footer bar on surface-strong: count label + page buttons. v-model = current page. -->
<template>
  <nav class="es-pg ts-regular-body-md" aria-label="Pagination">
    <span class="es-pg__count"><slot name="count">{{ countText }}</slot></span>
    <span class="es-pg__pages">
      <button type="button" class="es-pg__btn es-pg__navbtn" :disabled="value <= 1" aria-label="Previous page" @click="go(value - 1)"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6l6 6"></path></svg></button>
      <template v-if="!compact">
        <button
          v-for="p in pages"
          :key="p"
          type="button"
          class="es-pg__btn ts-bold-body-md"
          :class="{ 'is-active': p === value }"
          :aria-current="p === value ? 'page' : null"
          @click="go(p)"
        >{{ p }}</button>
      </template>
      <button type="button" class="es-pg__btn es-pg__navbtn" :disabled="value >= pages" aria-label="Next page" @click="go(value + 1)"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6l-6 6"></path></svg></button>
    </span>
  </nav>
</template>

<script>
export default {
  name: "EPagination",
  props: {
    value: { type: Number, default: 1 }, // current page (v-model)
    pages: { type: Number, default: 1 }, // total number of pages
    totalItems: { type: Number, default: null }, // optional: enables "Showing x–y of N"
    itemsPerPage: { type: Number, default: null },
    compact: { type: Boolean, default: false }, // spec Compact type: count + prev/next only
  },
  computed: {
    countText() {
      if (this.totalItems != null && this.itemsPerPage != null) {
        const start = this.totalItems === 0 ? 0 : (this.value - 1) * this.itemsPerPage + 1;
        const end = Math.min(this.value * this.itemsPerPage, this.totalItems);
        return "Showing " + start + "\u2013" + end + " of " + this.totalItems;
      }
      return "Page " + this.value + " of " + this.pages;
    },
  },
  methods: {
    go(p) {
      if (p >= 1 && p <= this.pages && p !== this.value) this.$emit("input", p);
    },
  },
};
</script>

<style scoped>
.es-pg {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-lg);
  background: var(--color-system-surface-strong);
  border-top: var(--stroke-thin) solid var(--color-system-border-soft);
  padding: var(--space-sm) var(--space-xxl);
  color: var(--color-system-text-head);
}
.es-pg__count { color: var(--color-system-text-mute); }
.es-pg__pages { display: inline-flex; align-items: center; gap: var(--space-sm); }
.es-pg__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 var(--space-xs);
  border: none;
  background: transparent;
  border-radius: var(--radius-md);
  color: var(--color-system-text-body);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.es-pg__btn:hover:not(:disabled):not(.is-active) { background: var(--color-system-surface-soft); }
.es-pg__btn:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); }
.es-pg__btn.is-active { background: var(--color-brand-brand); color: var(--color-neutral-pure-white); }
.es-pg__btn:disabled { opacity: 0.4; cursor: not-allowed; }
.es-pg__navbtn svg { display: block; }
</style>
