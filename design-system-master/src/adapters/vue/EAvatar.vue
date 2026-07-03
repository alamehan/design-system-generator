<!-- asset-01 Avatar — image (src, e.g. shipped ava-*.svg) or initials fallback. Full radius + soft border per spec. -->
<template>
  <span :class="['es-avatar', 'ts-bold-body-md', 'es-avatar--' + size]">
    <img v-if="src" :src="src" :alt="name || 'avatar'" class="es-avatar__img" />
    <template v-else>{{ display }}</template>
  </span>
</template>

<script>
export default {
  name: "EAvatar",
  props: {
    src: { type: String, default: "" }, // image URL (use shipped assets/avatars when available)
    name: { type: String, default: "" },
    initials: { type: String, default: "" },
    size: { type: String, default: "md" }, // xs|sm|md|lg|xl
  },
  computed: {
    display() {
      if (this.initials) return this.initials.slice(0, 2).toUpperCase();
      const parts = this.name.trim().split(/\s+/).filter(Boolean);
      if (!parts.length) return "?";
      return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
    },
  },
};
</script>

<style scoped>
.es-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  border: var(--stroke-thin) solid var(--color-system-border-soft);
  border-radius: var(--radius-full);
  background: var(--color-brand-brand-surface-soft);
  color: var(--color-brand-brand-strong);
}
.es-avatar__img { width: 100%; height: 100%; object-fit: cover; }
.es-avatar--xs { width: 24px; height: 24px; font-size: 0.625em; }
.es-avatar--sm { width: 32px; height: 32px; font-size: 0.75em; }
.es-avatar--md { width: 40px; height: 40px; }
.es-avatar--lg { width: 48px; height: 48px; font-size: 1.125em; }
.es-avatar--xl { width: 64px; height: 64px; font-size: 1.375em; }
</style>
