<!-- layout-07 Modal — overlay dialog per spec: System body = surface-strong + white content card; radius none; shadow 2XL. v-model = open. Sizes sm|md|lg|fullscreen. -->
<template>
  <transition name="es-modal" appear>
    <div v-if="value" class="es-modal" :class="{ 'es-modal--fullscreen': size === 'fullscreen' }">
    <div class="es-modal__backdrop" @click="close"></div>
    <div class="es-modal__dialog" :class="'es-modal__dialog--' + size" role="dialog" aria-modal="true">
      <div class="es-modal__header">
        <h3 class="es-modal__title ts-bold-title-md">{{ title }}</h3>
        <button type="button" class="es-modal__close" aria-label="Close" @click="close"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"></path><path d="M6 6l12 12"></path></svg></button>
      </div>
      <div :class="['es-modal__body', browser ? 'es-modal__body--browser' : 'es-modal__body--system']"><div class="es-modal__card"><slot /></div></div>
      <div v-if="$slots.footer" class="es-modal__footer"><slot name="footer" /></div>
    </div>
  </div>
    </transition>
</template>

<script>
export default {
  name: "EModal",
  props: {
    value: { type: Boolean, default: false },
    title: { type: String, default: "" },
    size: { type: String, default: "md" }, // sm|md|lg|fullscreen
    browser: { type: Boolean, default: false }, // Browser type: plain white body (default System: surface-strong body + white content card)
  },
  methods: {
    close() {
      this.$emit("input", false);
      this.$emit("close");
    },
  },
};
</script>

<style scoped>
.es-modal { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; padding: var(--space-xxl); }
.es-modal__backdrop { position: absolute; inset: 0; background: var(--color-neutral-pure-black); opacity: 0.5; }
.es-modal__dialog {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  max-height: 100%;
  overflow: hidden;
  background: var(--color-neutral-pure-white);
  border-radius: var(--radius-none);
  box-shadow: var(--shadow-2XL);
}
.es-modal__dialog--sm { max-width: 420px; }
.es-modal__dialog--md { max-width: 520px; }
.es-modal__dialog--lg { max-width: 720px; }
.es-modal--fullscreen { padding: var(--space-none); }
.es-modal__dialog--fullscreen { max-width: none; height: 100%; max-height: none; }
.es-modal__dialog--fullscreen .es-modal__body { flex: 1; }
.es-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  padding: var(--space-xl) var(--space-xxl);
  border-bottom: var(--stroke-thin) solid var(--color-system-border-soft);
}
.es-modal__title { color: var(--color-system-text-head); }
.es-modal__close { display: inline-flex; align-items: center; border: none; background: transparent; cursor: pointer; color: var(--color-system-text-mute); font-size: 1.15em; line-height: 1; padding: 0; }
.es-modal__close:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); border-radius: var(--radius-md); }
.es-modal__body { overflow-y: auto; color: var(--color-system-text-body); }
.es-modal__body--system { background: var(--color-system-surface-strong); padding: var(--space-lg) var(--space-xxl); }
.es-modal__body--system .es-modal__card { background: var(--color-neutral-pure-white); border-radius: var(--radius-md); padding: var(--space-xxl); }
.es-modal__body--browser { background: var(--color-neutral-pure-white); padding: var(--space-lg) var(--space-xxl); }
.es-modal__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-lg);
  padding: var(--space-sm) var(--space-xxl);
  border-top: var(--stroke-thin) solid var(--color-system-border-soft);
}
.es-modal-enter-active, .es-modal-leave-active { transition: opacity 0.22s ease; }
.es-modal-enter, .es-modal-leave-to { opacity: 0; }
.es-modal-enter-active .es-modal__dialog, .es-modal-leave-active .es-modal__dialog { transition: transform 0.22s ease; }
.es-modal-enter .es-modal__dialog, .es-modal-leave-to .es-modal__dialog { transform: translateY(12px) scale(0.98); }
</style>
