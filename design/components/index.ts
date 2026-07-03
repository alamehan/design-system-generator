// COMPONENTS INDEX — the registry. Lists every component module, in build order.
//
// Order matters: it is the order components are laid out on the "DSG · Components" page AND the
// dependency order — a component that places an `instance` of another MUST come AFTER it (masters/
// blueprints before the components that nest them). Output count == this array's length.
//
// Naming: the "*Used" components are the product-facing usage of a blueprint (FormInputUsed uses the
// form-input shell, FormControlUsed groups FormControlMaster, ContextMenuUsed uses the menu-item
// master). The "*Master" components are the internal atomic building blocks they instance.
//
// ── To ADD a component ─────────────────────────────────────────────────────────────────────
//   1. Copy a file from design/templates/ → design/components/<name>.ts.
//   2. Add an import line below + an entry in the array (after any component it instances).
//   3. Reference only tokens that exist in design/foundations; icons = an Icon instance (define the
//      glyph in design/components/icon.ts first). Run `npm run check`.

import Icon from "./icon"
import Button from "./button"
import IconButton from "./icon-button"
import CustomButton from "./custom-button"
import SplitButton from "./split-button"
import Chip from "./chip"
import StatusChip from "./status-chip"
import Toast from "./toast"
import FormInputMaster from "./form-input-master"
import FormInputField from "./form-input-field"
import FormInputUsed from "./input"
import TextArea from "./textarea"
import RichTextEditor from "./rich-text-editor"
import FormControlMaster from "./form-control-master"
import FormControlUsed from "./form-control"
import RangeSlider from "./range-slider"
import Breadcrumbs from "./breadcrumb"
import ContextMenuItemMaster from "./context-menu-item-master"
import ContextMenuUsed from "./context-menu"
import Tabs from "./tabs"
// Fase C2 — the layout/asset tier the benchmark FULL PAGES are assembled from (design-system-master):
import Avatar from "./avatar"
import InfoBlock from "./info-block"
import Pagination from "./pagination"
import TableColumn from "./table-column"
import TableRow from "./table-row"
import PanelSection from "./panel-section"
import Panel from "./panel"
import Modal from "./modal"
import AppBar from "./app-bar"
import Sidebar from "./sidebar"
import Stepper from "./stepper"
import FilterField from "./filter-field"
import CandidateCard from "./candidate-card"

// C2 layout tier — dependency order: Avatar/InfoBlock before the cells & shells that nest them;
// PanelSection before Panel/Modal; AppBar needs Avatar.
export default [
	Icon, Button, IconButton, CustomButton, SplitButton, Chip, StatusChip, Toast,
	FormInputMaster, FormInputField, FormInputUsed, TextArea, RichTextEditor,
	FormControlMaster, FormControlUsed, RangeSlider, Breadcrumbs,
	ContextMenuItemMaster, ContextMenuUsed, Tabs,
	Avatar, InfoBlock, Pagination, TableColumn, TableRow, PanelSection, Panel, Modal, AppBar, Sidebar,
	Stepper, FilterField, CandidateCard,
]
