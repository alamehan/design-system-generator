<!-- layout-05 Panel — slide-in side panel per spec anatomy: header (title-md) / body on surface-strong with white cards / footer. v-model = open. -->
<template>
  <div class="es-panel-root">
    <transition name="es-panel-fade" appear>
      <div v-if="value" class="es-panel__scrim" @click="close"></div>
    </transition>
    <transition name="es-panel-slide" appear>
      <aside v-if="value" class="es-panel" :style="{ width: width + 'px' }" role="dialog" aria-modal="true">
        <header class="es-panel__header">
          <h3 class="es-panel__title ts-bold-title-md">{{ title }}</h3>
          <button type="button" class="es-panel__close" aria-label="Close" @click="close"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"></path><path d="M6 6l12 12"></path></svg></button>
        </header>
        <div v-if="$slots.subheader" class="es-panel__subheader"><slot name="subheader" /></div>
        <div class="es-panel__body"><slot /></div>
        <footer v-if="$slots.footer" class="es-panel__footer"><slot name="footer" /></footer>
      </aside>
    </transition>
  </div>
</template>

<script>
export default {
  name: "EPanel",
  props: {
    value: { type: Boolean, default: false }, // v-model = open
    title: { type: String, default: "" },
    width: { type: Number, default: 480 },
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
.es-panel__scrim {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: var(--color-neutral-pure-black);
  opacity: 0.4;
  z-index: 9000;
}
.es-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  max-width: 92vw;
  display: flex;
  flex-direction: column;
  background: var(--color-neutral-pure-white);
  border-left: var(--stroke-thin) solid var(--color-system-border-strong);
  box-shadow: var(--shadow-2XL);
  z-index: 9001;
}
.es-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  padding: var(--space-xl) var(--space-xxl);
  background: var(--color-neutral-pure-white);
  border-bottom: var(--stroke-thin) solid var(--color-system-border-soft);
}
.es-panel__title { color: var(--color-system-text-head); }
.es-panel__close { display: inline-flex; align-items: center; border: none; background: transparent; cursor: pointer; color: var(--color-system-text-mute); font-size: 1.15em; line-height: 1; padding: 0; }
.es-panel__close:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); border-radius: var(--radius-md); }
.es-panel__subheader { background: var(--color-neutral-pure-white); border-bottom: var(--stroke-thin) solid var(--color-system-border-soft); padding: 0 var(--space-xxl); }
.es-panel__body {
  flex: 1;
  overflow-y: auto;
  background: var(--color-system-surface-strong);
  padding: var(--space-lg) var(--space-xxl);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}
.es-panel__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-lg);
  padding: var(--space-sm) var(--space-xxl);
  background: var(--color-neutral-pure-white);
  border-top: var(--stroke-thin) solid var(--color-system-border-soft);
}
.es-panel-fade-enter-active, .es-panel-fade-leave-active { transition: opacity 0.2s ease; }
.es-panel-fade-enter, .es-panel-fade-leave-to { opacity: 0; }
.es-panel-slide-enter-active, .es-panel-slide-leave-active { transition: transform 0.25s ease; }
.es-panel-slide-enter, .es-panel-slide-leave-to { transform: translateX(100%); }
</style>

<!-- Unscoped on purpose: .es-panel__card styles CARDS PASSED VIA SLOT (spec body-card: white, radius md, padding xxl, gap lg). -->
<style>
.es-panel__card {
  background: var(--color-neutral-pure-white);
  border-radius: var(--radius-md);
  padding: var(--space-xxl);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}
</style>
