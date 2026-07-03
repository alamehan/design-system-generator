<!-- layout-10 TableColumn — header cell (th) for EDataTable. 11 types incl. sortable, checkbox select-all, inline search/select/date. Icons via #icon slot. -->
<template>
  <th
    class="es-col ts-bold-body-md"
    :class="'es-col--' + type"
    :style="widthStyle"
    scope="col"
    :aria-sort="ariaSort"
  >
    <div v-if="type === 'ReplaceMe'" class="es-col__replace">Replace me</div>
    <label v-else-if="type === 'OnlyCheckbox'" class="es-col__center">
      <input type="checkbox" class="es-col__checkbox" :checked="checked" @change="$emit('change', $event.target.checked)" />
    </label>
    <div v-else-if="type === 'FullSearch' || type === 'FullSearchWithIcon'" class="es-col__field">
      <svg v-if="type === 'FullSearchWithIcon'" class="es-col__fieldicon" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.3-4.3"></path></svg>
      <input class="es-col__input ts-regular-body-md" :value="value" :placeholder="placeholder || label" @input="$emit('input', $event.target.value)" />
    </div>
    <div v-else-if="type === 'FullSelect'" class="es-col__field">
      <select class="es-col__select ts-regular-body-md" :value="value" @change="$emit('input', $event.target.value)">
        <option value="">{{ placeholder || label }}</option>
        <option v-for="opt in options" :key="opt" :value="opt">{{ opt }}</option>
      </select>
    </div>
    <div v-else-if="type === 'FullDatePicker'" class="es-col__field">
      <input class="es-col__input ts-regular-body-md" :value="value" :placeholder="placeholder || label" @input="$emit('input', $event.target.value)" />
      <svg class="es-col__fieldicon" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="2"></rect><path d="M16 3v4"></path><path d="M8 3v4"></path><path d="M4 11h16"></path></svg>
    </div>
    <button v-else-if="type === 'TitleAndSort'" type="button" class="es-col__sortbtn" @click="$emit('sort')">
      <span>{{ label }}</span>
      <svg class="es-col__sorticon" :class="'is-' + sortDir" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="es-col__sortup" d="M8 9l4-4 4 4"></path><path class="es-col__sortdown" d="M8 15l4 4 4-4"></path></svg>
    </button>
    <div v-else class="es-col__title">
      <span v-if="$slots.icon && type === 'TitleWithIcon1'" class="es-col__icon"><slot name="icon" /></span>
      <span class="es-col__labelwrap">
        <span class="es-col__label">{{ label }}</span>
        <span v-if="type === 'WithSubtitle' && subtitle" class="es-col__subtitle ts-regular-body-sm">{{ subtitle }}</span>
      </span>
      <span v-if="$slots.icon && type === 'TitleWithIcon2'" class="es-col__icon"><slot name="icon" /></span>
    </div>
  </th>
</template>

<script>
export default {
  name: "ETableColumn",
  props: {
    type: { type: String, default: "OnlyTitle" }, // OnlyTitle|TitleAndSort|WithSubtitle|OnlyCheckbox|TitleWithIcon1|TitleWithIcon2|FullSearch|FullSearchWithIcon|FullSelect|FullDatePicker|ReplaceMe
    label: { type: String, default: "Column" },
    subtitle: { type: String, default: "" },
    width: { type: Number, default: null }, // px; spec default 160
    sortDir: { type: String, default: "none" }, // none|asc|desc
    checked: { type: Boolean, default: false },
    value: { type: String, default: "" }, // FullSearch/FullSelect/FullDatePicker value
    placeholder: { type: String, default: "" },
    options: { type: Array, default: () => [] }, // FullSelect options
  },
  computed: {
    ariaSort() {
      if (this.type !== "TitleAndSort") return null;
      if (this.sortDir === "asc") return "ascending";
      if (this.sortDir === "desc") return "descending";
      return "none";
    },
    widthStyle() {
      return this.width ? { width: this.width + "px", minWidth: this.width + "px" } : null;
    },
  },
};
</script>

<style scoped>
.es-col {
  background: var(--color-system-surface-strong);
  border-right: var(--stroke-thin) solid var(--color-system-border-soft);
  border-bottom: var(--stroke-thin) solid var(--color-system-border-soft);
  padding: var(--space-sm);
  color: var(--color-system-text-head);
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;
}
.es-col:last-child { border-right: none; }
.es-col__title { display: flex; align-items: center; gap: var(--space-sm); }
.es-col__labelwrap { display: inline-flex; flex-direction: column; min-width: 0; }
.es-col__subtitle { color: var(--color-system-text-mute); }
.es-col__icon { display: inline-flex; align-items: center; font-size: 1.15em; }
.es-col__center { display: flex; align-items: center; justify-content: center; cursor: pointer; }
.es-col__checkbox { accent-color: var(--color-brand-brand); cursor: pointer; }
.es-col__sortbtn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  border: none;
  background: transparent;
  padding: 0;
  font: inherit;
  color: var(--color-system-text-head);
  cursor: pointer;
}
.es-col__sortbtn:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); border-radius: var(--radius-md); }
.es-col__sorticon { color: var(--color-system-text-mute); }
.es-col__sorticon.is-asc .es-col__sortdown { opacity: 0.35; }
.es-col__sorticon.is-desc .es-col__sortup { opacity: 0.35; }
.es-col__field { display: flex; align-items: center; gap: var(--space-sm); }
.es-col__fieldicon { color: var(--color-system-text-mute); flex-shrink: 0; }
.es-col__input,
.es-col__select {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-system-text-head);
  font-weight: normal;
  cursor: inherit;
}
.es-col__input::placeholder { color: var(--color-system-text-mute); }
.es-col__select { cursor: pointer; color: var(--color-system-text-mute); }
.es-col__replace {
  background: var(--color-brand-brand-surface-soft);
  border: var(--stroke-thin) solid var(--color-brand-brand);
  border-radius: var(--radius-md);
  color: var(--color-brand-brand);
  padding: var(--space-sm);
  text-align: center;
}
</style>
