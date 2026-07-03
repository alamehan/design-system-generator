<!-- atom-09 Textarea — multi-line field. v-model. -->
<template>
  <label class="es-ta">
    <span v-if="label" class="es-ta__label ts-regular-body-md">{{ label }}</span>
    <span class="es-ta__box" :class="{ 'is-error': error, 'is-disabled': disabled }">
      <textarea
        class="es-ta__input ts-regular-body-md"
        :rows="rows"
        :value="value"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-invalid="error ? 'true' : null"
        @input="$emit('input', $event.target.value)"
      ></textarea>
    </span>
    <span v-if="error && errorText" class="es-ta__msg is-error ts-regular-body-sm">{{ errorText }}</span>
    <span v-else-if="helper" class="es-ta__msg ts-regular-body-sm">{{ helper }}</span>
  </label>
</template>

<script>
export default {
  name: "ETextarea",
  props: {
    value: { type: String, default: "" },
    label: { type: String, default: "" },
    placeholder: { type: String, default: "" },
    helper: { type: String, default: "" },
    rows: { type: Number, default: 4 },
    error: { type: Boolean, default: false },
    errorText: { type: String, default: "" },
    disabled: { type: Boolean, default: false },
  },
};
</script>

<style scoped>
.es-ta { display: flex; flex-direction: column; gap: var(--space-xxs); }
.es-ta__label { color: var(--color-system-text-body); }
.es-ta__box {
  background: var(--color-neutral-pure-white);
  border: var(--stroke-thin) solid var(--color-system-border-soft);
  border-radius: var(--radius-md);
  padding: var(--space-sm) var(--space-lg);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.es-ta__box:focus-within { border-color: var(--color-brand-brand); box-shadow: var(--shadow-State-Focus); }
.es-ta__box.is-error { border-color: var(--color-semantic-error); box-shadow: var(--shadow-State-Error); }
.es-ta__box.is-disabled { background: var(--color-neutral-muted); border-color: var(--color-system-border-strong); }
.es-ta__input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  resize: vertical;
  color: var(--color-system-text-head);
  font-family: inherit;
}
.es-ta__input::placeholder { color: var(--color-system-text-mute); }
.es-ta__msg { color: var(--color-system-text-mute); }
.es-ta__msg.is-error { color: var(--color-semantic-error); }
</style>
