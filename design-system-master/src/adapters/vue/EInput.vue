<!-- atom-08 Input — single-line field with label/helper/error + focus ring. v-model. Icons via #left/#right. Variants: basic|search|dropdown|date (spec types Basic/Search/SearchWithIcon/Dropdown/DatePicker). -->
<template>
  <label class="es-field">
    <span v-if="label" class="es-field__label ts-regular-body-md">
      {{ label }}<span v-if="required" class="es-field__req">&nbsp;*</span>
    </span>
    <span class="es-field__box" :class="{ 'is-error': error, 'is-disabled': disabled, 'is-dropdown': variant === 'dropdown' }">
      <span v-if="$slots.left" class="es-field__icon"><slot name="left" /></span>
      <span v-else-if="variant === 'search'" class="es-field__icon"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.3-4.3"></path></svg></span>
      <input
        class="es-field__input ts-regular-body-md"
        :type="type"
        :value="value"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="variant === 'dropdown'"
        :aria-invalid="error ? 'true' : null"
        @input="$emit('input', $event.target.value)"
        @click="$emit('click', $event)"
      />
      <span v-if="$slots.right" class="es-field__icon"><slot name="right" /></span>
      <span v-else-if="variant === 'dropdown'" class="es-field__icon"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg></span>
      <span v-else-if="variant === 'date'" class="es-field__icon"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="2"></rect><path d="M16 3v4"></path><path d="M8 3v4"></path><path d="M4 11h16"></path></svg></span>
    </span>
    <span v-if="error && errorText" class="es-field__msg is-error ts-regular-body-sm">{{ errorText }}</span>
    <span v-else-if="helper" class="es-field__msg ts-regular-body-sm">{{ helper }}</span>
  </label>
</template>

<script>
export default {
  name: "EInput",
  props: {
    value: { type: [String, Number], default: "" },
    type: { type: String, default: "text" }, // text|search|password|number|email
    variant: { type: String, default: "basic" }, // basic|search|dropdown|date — adds spec input types (SearchWithIcon/Dropdown/DatePicker) without changing the HTML type
    label: { type: String, default: "" },
    placeholder: { type: String, default: "" },
    helper: { type: String, default: "" },
    error: { type: Boolean, default: false },
    errorText: { type: String, default: "" },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
  },
};
</script>

<style scoped>
.es-field { display: flex; flex-direction: column; gap: var(--space-xxs); }
.es-field__label { color: var(--color-system-text-body); }
.es-field__req { color: var(--color-semantic-error); }
.es-field__box {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  background: var(--color-neutral-pure-white);
  border: var(--stroke-thin) solid var(--color-system-border-soft);
  border-radius: var(--radius-md);
  padding: var(--space-sm) var(--space-lg);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.es-field__box:focus-within { border-color: var(--color-brand-brand); box-shadow: var(--shadow-State-Focus); }
.es-field__box.is-error { border-color: var(--color-semantic-error); box-shadow: var(--shadow-State-Error); }
.es-field__box.is-disabled { background: var(--color-neutral-muted); border-color: var(--color-system-border-strong); }
.es-field__box.is-dropdown,
.es-field__box.is-dropdown .es-field__input { cursor: pointer; }
.es-field__icon { display: inline-flex; align-items: center; color: var(--color-system-text-body); }
.es-field__input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-system-text-head);
}
.es-field__input::placeholder { color: var(--color-system-text-mute); }
.es-field__input:disabled { color: var(--color-system-text-mute); cursor: not-allowed; }
.es-field__msg { color: var(--color-system-text-mute); }
.es-field__msg.is-error { color: var(--color-semantic-error); }
</style>
