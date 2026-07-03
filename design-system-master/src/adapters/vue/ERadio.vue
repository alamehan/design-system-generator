<!-- atom-12 FormControl (Radio) — one radio in a group. v-model = selected value; `option` = this radio's value. -->
<template>
  <label class="es-radio" :class="{ 'is-disabled': disabled }">
    <span class="es-radio__dot" :class="{ 'is-on': value === option }">
      <span v-if="value === option" class="es-radio__inner"></span>
    </span>
    <input
      type="radio"
      class="es-radio__native"
      :checked="value === option"
      :disabled="disabled"
      @change="$emit('input', option)"
    />
    <span v-if="label" class="es-radio__label ts-regular-body-md">{{ label }}</span>
  </label>
</template>

<script>
export default {
  name: "ERadio",
  props: {
    value: { type: [String, Number, Boolean], default: null }, // group v-model
    option: { type: [String, Number, Boolean], required: true }, // this radio's value
    label: { type: String, default: "" },
    disabled: { type: Boolean, default: false },
  },
};
</script>

<style scoped>
.es-radio { display: inline-flex; align-items: center; gap: var(--space-sm); cursor: pointer; }
.es-radio.is-disabled { opacity: 0.5; cursor: not-allowed; }
.es-radio__dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex: none;
  border: var(--stroke-thin) solid var(--color-system-text-mute);
  border-radius: var(--radius-full);
  background: var(--color-neutral-pure-white);
  transition: border-color 0.15s ease;
}
.es-radio__dot.is-on { border-color: var(--color-brand-brand); }
.es-radio__inner { width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-brand-brand); }
.es-radio__native { position: absolute; opacity: 0; width: 0; height: 0; }
.es-radio:focus-within .es-radio__dot { box-shadow: var(--shadow-State-Focus); }
.es-radio__label { color: var(--color-system-text-head); }
</style>
