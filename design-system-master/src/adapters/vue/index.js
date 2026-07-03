/**
 * E-Systems Design System — Vue 2 adapter kit.
 * Ready-made components that implement the catalog specs using ONLY design-system
 * CSS variables from dist/variables.css (no Tailwind, no prefix — works in any Vue 2 repo).
 *
 * Install (registers all components globally):
 *   import Vue from 'vue'
 *   import DesignSystem from '~/design-system/adapters/vue'
 *   Vue.use(DesignSystem)
 *
 * Or import individually:
 *   import { EButton, EStatusChip } from '~/design-system/adapters/vue'
 *
 * Requires: dist/variables.css loaded globally (colors, scales, .ts-* text styles).
 * This is a CURATED CORE — extend it by copying an existing file's pattern and adding it below.
 */
import EButton from "./EButton.vue";
import EIconButton from "./EIconButton.vue";
import EStatusChip from "./EStatusChip.vue";
import EChip from "./EChip.vue";
import EInput from "./EInput.vue";
import ETextarea from "./ETextarea.vue";
import ESwitch from "./ESwitch.vue";
import ECheckbox from "./ECheckbox.vue";
import ERadio from "./ERadio.vue";
import ETabs from "./ETabs.vue";
import EBreadcrumb from "./EBreadcrumb.vue";
import EToast from "./EToast.vue";
import EAvatar from "./EAvatar.vue";
import EPagination from "./EPagination.vue";
import EModal from "./EModal.vue";
import EPanel from "./EPanel.vue";
import EInfoBlock from "./EInfoBlock.vue";
import ESplitButton from "./ESplitButton.vue";
import ECustomButton from "./ECustomButton.vue";
import EDropdownMenu from "./EDropdownMenu.vue";
import EDataTable from "./EDataTable.vue";
import ETableColumn from "./ETableColumn.vue";
import ETableRow from "./ETableRow.vue";
import ECandidateCard from "./ECandidateCard.vue";
import EFilterField from "./EFilterField.vue";
import EFilterPanel from "./EFilterPanel.vue";
import EPanelSection from "./EPanelSection.vue";

const components = {
  EButton,
  EIconButton,
  EStatusChip,
  EChip,
  EInput,
  ETextarea,
  ESwitch,
  ECheckbox,
  ERadio,
  ETabs,
  EBreadcrumb,
  EToast,
  EAvatar,
  EPagination,
  EModal,
  EPanel,
  EInfoBlock,
  ESplitButton,
  ECustomButton,
  EDropdownMenu,
  EDataTable,
  ETableColumn,
  ETableRow,
  ECandidateCard,
  EFilterField,
  EFilterPanel,
  EPanelSection,
};

const DesignSystem = {
  install(Vue) {
    Object.keys(components).forEach((name) => Vue.component(name, components[name]));
  },
};

export default DesignSystem;
export {
  EButton,
  EIconButton,
  EStatusChip,
  EChip,
  EInput,
  ETextarea,
  ESwitch,
  ECheckbox,
  ERadio,
  ETabs,
  EBreadcrumb,
  EToast,
  EAvatar,
  EPagination,
  EModal,
  EPanel,
  EInfoBlock,
  ESplitButton,
  ECustomButton,
  EDropdownMenu,
  EDataTable,
  ETableColumn,
  ETableRow,
  ECandidateCard,
  EFilterField,
  EFilterPanel,
  EPanelSection,
};
