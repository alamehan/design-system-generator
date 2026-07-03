<!-- composite-06 CandidateInfoBlock — label + value display for panel body cards. Value via prop, default slot (e.g. chips), or `entries` (experience rows). -->
<template>
  <div class="es-info" :class="{ 'es-info--grouped': grouped }">
    <span v-if="label" class="es-info__label ts-bold-body-md">{{ label }}</span>
    <div v-if="entries.length" class="es-info__entries">
      <div v-for="(e, i) in entries" :key="i" class="es-info__entry">
        <span class="es-info__entry-title ts-bold-body-sm">{{ e.title }}</span>
        <span v-if="e.subtitle" class="es-info__entry-subtitle ts-regular-label-sm">{{ e.subtitle }}</span>
      </div>
    </div>
    <div v-else class="es-info__value ts-regular-body-md"><slot>{{ value }}</slot></div>
  </div>
</template>

<script>
export default {
  name: "EInfoBlock",
  props: {
    label: { type: String, default: "" },
    value: { type: [String, Number], default: "" },
    entries: { type: Array, default: () => [] }, // spec experience rows: [{ title, subtitle? }]
    grouped: { type: Boolean, default: false }, // spec grouped-card: surface-strong wrapper
  },
};
</script>

<style scoped>
.es-info { display: flex; flex-direction: column; gap: var(--space-xxs); }
.es-info__label { color: var(--color-system-text-mute); }
.es-info__value { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-xxs); color: var(--color-system-text-head); }
.es-info__entries { display: flex; flex-direction: column; gap: var(--space-xs); }
.es-info__entry { display: flex; flex-direction: column; }
.es-info__entry-title { color: var(--color-system-text-head); }
.es-info__entry-subtitle { color: var(--color-system-text-body); }
.es-info--grouped {
  background: var(--color-system-surface-strong);
  border-radius: var(--radius-md);
  padding: var(--space-lg) var(--space-xxl);
  gap: var(--space-xs);
}
</style>
