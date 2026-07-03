<!-- atom-12 FormControl (Switch) — boolean toggle. v-model. -->
<template>
  <label class="es-switch" :class="{ 'is-disabled': disabled }">
    <button
      type="button"
      role="switch"
      :aria-checked="value ? 'true' : 'false'"
      :disabled="disabled"
      class="es-switch__track"
      :class="{ 'is-on': value }"
      @click="toggle"
    >
      <span class="es-switch__thumb"></span>
    </button>
    <span v-if="label" class="es-switch__label ts-regular-body-md">{{ label }}</span>
  </label>
</template>

<script>
export default {
  name: "ESwitch",
  props: {
    value: { type: Boolean, default: false },
    label: { type: String, default: "" },
    disabled: { type: Boolean, default: false },
  },
  methods: {
    toggle() {
      if (!this.disabled) this.$emit("input", !this.value);
    },
  },
};
</script>

<style scoped>
.es-switch { display: inline-flex; align-items: center; gap: var(--space-sm); }
.es-switch.is-disabled { opacity: 0.5; }
.es-switch__track {
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  padding: var(--space-3xs);
  border: none;
  border-radius: var(--radius-full);
  background: var(--color-system-text-mute);
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.es-switch__track.is-on { background: var(--color-brand-brand); }
.es-switch__track:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); }
.es-switch__track:disabled { cursor: not-allowed; background: var(--color-neutral-muted); }
.es-switch__thumb {
  display: block;
  width: 20px;
  height: 20px;
  border-radius: var(--radius-full);
  background: var(--color-neutral-pure-white);
  box-shadow: var(--shadow-Base);
  transition: transform 0.15s ease;
}
.es-switch__track.is-on .es-switch__thumb { transform: translateX(16px); }
.es-switch__label { color: var(--color-system-text-head); }
</style>
