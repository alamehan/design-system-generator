# Vue 2 adapter kit (optional)

Ready-made Vue 2 components for teams that want components instead of composing markup from tokens.

- **Universal:** styled purely with design-system **CSS variables** (`dist/variables.css`) — no Tailwind,
  no utility prefix. Works in any Vue 2 repo; dark mode flips automatically under a `.dark` ancestor.
- **Icon-agnostic:** components that show icons take them via **slots** (`#left`, `#right`, `#icon`), so
  your repo keeps using its own icon system (Tabler, Font Awesome, inline SVG…).
- Core tokens + specs stay framework-agnostic; this folder is the **Vue binding** only.

## Install (Nuxt 2 example)
```js
// plugins/design-system.js
import Vue from "vue";
import DesignSystem from "~/design-system/adapters/vue";
Vue.use(DesignSystem);
```
```js
// nuxt.config.js
plugins: ["@/plugins/design-system"],
css: ["~/design-system/dist/variables.css", /* …then your tailwind.css */],
```
Then use anywhere: `<EButton type="Filled">Save</EButton>`.

## Components
| Component | Spec | Key props / model |
|-----------|------|-------------------|
| `EButton` | atom-01 | `type` (Filled/Outlined/Tonal/Elevated/Ghost), `disabled`, `block`; slots `#left`/`#right` |
| `EIconButton` | atom-02 | `type`, `label` (aria), `disabled`; default slot = icon |
| `EStatusChip` | atom-06 | `type` (11 semantic), `label` — single size per spec (bold body-md) |
| `EChip` | atom-05 | `variant` (Neutral/Colored/Gradient), `size`, `closable`; `@close` |
| `EInput` | atom-08 | `v-model`, `type`, `variant` (basic/search/dropdown/date), `label`, `helper`, `error`, `errorText`, `disabled`; slots `#left`/`#right` |
| `ETextarea` | atom-09 | `v-model`, `rows`, `label`, `error` |
| `ESwitch` | atom-12 | `v-model` (Boolean), `label`, `disabled` |
| `ECheckbox` | atom-12 | `v-model` (Boolean), `label`, `indeterminate`, `disabled` |
| `ERadio` | atom-12 | `v-model` (group value), `option` (this value), `label`, `disabled` |
| `ETabs` | atom-16 | `v-model` (index), `items:[{label}]`, `variant` (basic/underline) |
| `EBreadcrumb` | atom-14 | `items:[{label, href?}]`, `type` (basic/brand) |
| `EToast` | atom-07 | `type`, `variant` (Filled/Outlined), `title`, `description`, `dismissible`; slot `#icon`; `@close` |
| `EAvatar` | asset-01 | `src` (photo) or `name`/`initials`, `size` (xs/sm/md/lg/xl) |
| `EPagination` | layout-03 | `v-model` (current page), `pages`, `total-items` + `items-per-page` ("Showing X-Y of N" bar), `compact`; slot `#count` |
| `EModal` | layout-07 | `v-model` (open), `title`, `size` (sm/md/lg/fullscreen), `browser` (white body; default body is system surface-strong with an auto content card); slots default + `#footer`; `@close` |
| `EPanel` | layout-05 | `v-model` (open), `title`, `width`; slots default (wrap groups in `.es-panel__card`) + `#subheader` + `#footer`; `@close` |
| `EInfoBlock` | composite-06 | `label`, `value` (or default slot), `entries:[{title, subtitle}]`, `grouped` |
| `ESplitButton` | atom-03 | `type` (Filled/Outlined/Tonal), `label`, `items` (menu), `disabled`; `@click` (primary) + `@select` (menu item) |
| `ECustomButton` | atom-04 | `label`, `current` (aria-current); slots `#left`/`#right` — neutral nav/breadcrumb button |
| `EDropdownMenu` | atom-15 | `v-model` (open), `items:[{label, isDangerous?, isDisabled?, divider?, group?}]`, `placement`, `maxHeight`; default slot = trigger; `@select` |
| `EFilterField` | composite-04 | `label`, `type` (General/Date/Phone/MaxMin/Slider); slots default (inputs) + `#icon`/`#options`/`#suggestions` |
| `EFilterPanel` | composite-07 | `title`, `activeCount`, `clearLabel`, `applyLabel`; default slot = `EFilterField` stack; `@apply`/`@clear` |
| `ECandidateCard` | composite-08 | `name`, `headline`, `selected`; slots `#avatar`/`#chips`/default (info rows)/`#actions` (shown on hover) |
| `EPanelSection` | layout-06 | `type` (HeaderTitle/HeaderOption/SubHeader/FooterDefault/HeaderDocViewer/BarVideoPlayer/TextEditor), `title`; slots `#left`/default/`#right` |
| `EDataTable` | layout-09 | `loading`, `empty`, `emptyText`; slots `#columns` (ETableColumn row), default (`<tr>` of ETableRow; mark selected rows with class `is-selected`), `#footer` (EPagination) |
| `ETableColumn` | layout-10 | `type` (11: OnlyTitle/TitleAndSort/WithSubtitle/OnlyCheckbox/TitleWithIcon1·2/FullSearch(+WithIcon)/FullSelect/FullDatePicker/ReplaceMe), `label`, `width`, `sortDir`; `@sort`/`@input`/`@change` |
| `ETableRow` | layout-11 | `type` (17: TextOnly/TextLink/TextMulti(Link)/TextIndicator/TextCurrency1·2/ChipStatus/ChipMulti/ActionIcons/ActionDropdown/checkbox·radio·photo/EmptyValue/ReplaceMe), `value`, `href`, `indicator` |

## Notes
- Every component is verified against its spec JSON by the conformance checker (`node src/scripts/conformance.js` in the author repo, `node scripts/conformance.js` in the shipped package) — keep it green when editing.
- Not exhaustive — covers the atoms, table/filter/card composites and common layout pieces. Compose these for full pages.
- Need a component that isn't here? Build it from the same CSS variables (see the existing files as the pattern), or add a spec upstream first.
- Do not hardcode hex/px — use `var(--color-*)`, `var(--space-*)`, `var(--radius-*)`, `var(--shadow-*)`, `var(--stroke-*)` and the `.ts-*` text-style classes.
- Every interactive component shows the standard focus ring (`--shadow-State-Focus`) on keyboard focus (`:focus-visible`/`:focus-within`).
