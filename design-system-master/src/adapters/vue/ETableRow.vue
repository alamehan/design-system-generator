<!-- layout-11 TableRow — data cell (td) for EDataTable. 17 types. value: string | [primary, secondary] | {type,label} | array of chips. Actions via default slot on ActionIcons/ActionDropdown. -->
<template>
  <td class="es-cell ts-regular-body-md" :class="'es-cell--' + type">
    <div v-if="type === 'ReplaceMe'" class="es-cell__replace">Replace me</div>
    <span v-else-if="type === 'EmptyValue'" class="es-cell__mute">—</span>
    <label v-else-if="type === 'OnlyCheckbox' || type === 'ChooseBox'" class="es-cell__center">
      <input type="checkbox" class="es-cell__checkbox" :checked="!!value" @change="$emit('change', $event.target.checked)" />
    </label>
    <label v-else-if="type === 'ChooseRadio'" class="es-cell__center">
      <input type="radio" class="es-cell__checkbox" :checked="!!value" @change="$emit('change', true)" />
    </label>
    <span v-else-if="type === 'OnlyPhoto'" class="es-cell__center">
      <slot><e-avatar :src="stringValue || null" size="sm" /></slot>
    </span>
    <a v-else-if="type === 'TextLink'" class="es-cell__link" :href="href" @click="$emit('click', $event)">{{ primary }}</a>
    <div v-else-if="type === 'TextMulti' || type === 'TextMultiLink'" class="es-cell__multi">
      <a v-if="type === 'TextMultiLink'" class="es-cell__link" :href="href" @click="$emit('click', $event)">{{ primary }}</a>
      <span v-else class="es-cell__primary">{{ primary }}</span>
      <span v-if="secondary" class="es-cell__mute ts-regular-body-sm">{{ secondary }}</span>
    </div>
    <div v-else-if="type === 'TextIndicator'" class="es-cell__indicator">
      <span class="es-cell__dot" :class="'es-cell__dot--' + indicator"></span>
      <span>{{ primary }}</span>
    </div>
    <div v-else-if="type === 'TextCurrency1'" class="es-cell__currency">
      <span v-if="secondary" class="es-cell__mute">{{ secondary }}</span>
      <span class="es-cell__primary">{{ primary }}</span>
    </div>
    <div v-else-if="type === 'TextCurrency2'" class="es-cell__multi">
      <span class="es-cell__primary">{{ primary }}</span>
      <span v-if="secondary" class="es-cell__mute ts-regular-body-sm">{{ secondary }}</span>
    </div>
    <span v-else-if="type === 'ChipStatus'" class="es-cell__chips">
      <e-status-chip v-if="chips.length" :type="chips[0].type" :label="chips[0].label" />
    </span>
    <span v-else-if="type === 'ChipMulti'" class="es-cell__chips">
      <e-status-chip v-for="(c, i) in chips" :key="i" :type="c.type" :label="c.label" />
    </span>
    <span v-else-if="type === 'ActionIcons' || type === 'ActionDropdown'" class="es-cell__actions"><slot /></span>
    <span v-else class="es-cell__primary"><slot>{{ primary }}</slot></span>
  </td>
</template>

<script>
import EStatusChip from "./EStatusChip.vue";
import EAvatar from "./EAvatar.vue";

export default {
  name: "ETableRow",
  components: { EStatusChip, EAvatar },
  props: {
    type: { type: String, default: "TextOnly" }, // TextOnly|TextLink|TextMulti|TextMultiLink|TextIndicator|TextCurrency1|TextCurrency2|ChipStatus|ChipMulti|ActionIcons|ActionDropdown|OnlyCheckbox|OnlyPhoto|ChooseBox|ChooseRadio|EmptyValue|ReplaceMe
    value: { type: [String, Number, Boolean, Array, Object], default: "" },
    href: { type: String, default: "#" },
    indicator: { type: String, default: "success" }, // success|warning|error|info
  },
  computed: {
    primary() {
      if (Array.isArray(this.value)) return this.value.length ? this.value[0] : "";
      if (this.value && typeof this.value === "object") return this.value.label || "";
      return this.value;
    },
    secondary() {
      if (Array.isArray(this.value)) return this.value.length > 1 ? this.value[1] : "";
      if (this.value && typeof this.value === "object") return this.value.sub || "";
      return "";
    },
    chips() {
      if (Array.isArray(this.value)) return this.value;
      if (this.value && typeof this.value === "object") return [this.value];
      return [];
    },
    stringValue() {
      return typeof this.value === "string" ? this.value : "";
    },
  },
};
</script>

<style scoped>
.es-cell {
  background: var(--color-neutral-pure-white);
  border-bottom: var(--stroke-thin) solid var(--color-system-border-soft);
  padding: var(--space-xl) var(--space-md);
  color: var(--color-system-text-head);
  vertical-align: middle;
}
tr:hover > .es-cell { background: var(--color-system-surface-soft); }
tr.is-selected > .es-cell { background: var(--color-brand-brand-surface-soft); }
.es-cell__mute { color: var(--color-system-text-mute); }
.es-cell__primary { color: var(--color-system-text-head); }
.es-cell__multi { display: flex; flex-direction: column; gap: var(--space-3xs); min-width: 0; }
.es-cell__link { color: var(--color-brand-brand); text-decoration: underline; cursor: pointer; }
.es-cell__link:focus-visible { outline: none; box-shadow: var(--shadow-State-Focus); border-radius: var(--radius-md); }
.es-cell__center { display: flex; align-items: center; justify-content: center; cursor: pointer; }
.es-cell__checkbox { accent-color: var(--color-brand-brand); cursor: pointer; }
.es-cell__indicator { display: flex; align-items: center; gap: var(--space-sm); }
.es-cell__dot { width: 0.5em; height: 0.5em; border-radius: var(--radius-full); flex-shrink: 0; }
.es-cell__dot--success { background: var(--color-semantic-success); }
.es-cell__dot--warning { background: var(--color-semantic-warning); }
.es-cell__dot--error { background: var(--color-semantic-error); }
.es-cell__dot--info { background: var(--color-semantic-info); }
.es-cell__currency { display: flex; align-items: baseline; gap: var(--space-sm); }
.es-cell__chips { display: inline-flex; flex-wrap: wrap; gap: var(--space-sm); }
.es-cell__actions { display: inline-flex; align-items: center; gap: var(--space-xxs); }
.es-cell--ActionIcons .es-cell__actions > *,
.es-cell__actionbtn {
  background: var(--color-neutral-pure-white);
  border: var(--stroke-thin) solid var(--color-brand-brand);
  border-radius: var(--radius-md);
  padding: var(--space-sm);
}
.es-cell__replace {
  background: var(--color-brand-brand-surface-soft);
  border: var(--stroke-thin) solid var(--color-brand-brand);
  border-radius: var(--radius-md);
  color: var(--color-brand-brand);
  padding: var(--space-sm);
  text-align: center;
}
</style>
