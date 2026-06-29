// COMPONENTS INDEX — the registry. Lists every component module, in build order.
//
// Order matters: it is the order components are laid out on the "DSG · Components" page and
// the order reported by the harness. Output count == this array's length (no defaults injected).
//
// ── To ADD a component ─────────────────────────────────────────────────────────────────────
//   1. Create design/components/<name>.ts  (copy an existing file as a template).
//   2. Add an import line below + an entry in the array. THAT'S IT — no other file changes.
//   3. Reference only tokens that exist in design/foundations (or add them there first).
//   4. Run `npm run check`. The generic harness assertions verify it automatically.
// See design/README.md for the full proven-works authoring guide.

import Icon from "./icon"
import Button from "./button"
import IconButton from "./icon-button"
import CustomButton from "./custom-button"
import SplitButton from "./split-button"
import Breadcrumb from "./breadcrumb"
import Input from "./input"
import Checkbox from "./checkbox"
import Switch from "./switch"
import Chip from "./chip"
import StatusChip from "./status-chip"
import Avatar from "./avatar"
import Alert from "./alert"
import Card from "./card"
import Toast from "./toast"

// Order matters: components COMPOSE earlier ones via `instance` (Button/IconButton/Breadcrumb place
// an Icon instance; SplitButton/Breadcrumb compose Button/IconButton/CustomButton). The instanced
// master MUST be built first (MASTERS fills in this order) — so Icon leads the list.
export default [Icon, Button, IconButton, CustomButton, SplitButton, Breadcrumb, Input, Checkbox, Switch, Chip, StatusChip, Avatar, Alert, Card, Toast]
