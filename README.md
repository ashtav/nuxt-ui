# Nuxt UI Layer (`@ashtav/nuxt-ui`)

A pragmatic, production-ready **Nuxt 3 / Nuxt 4 UI Layer** built with Vue 3 (`<script setup lang="ts">`) and Tailwind CSS. Designed for real-world dashboards, admin panels, and SaaS applications — zero bloated boilerplate, full dark mode support, and auto-imported components & utilities.

---

## Highlights & Features

### Form Components (`Form*`)
- **Text & Search**: `FormInput` (currency, phone, code formatters, character counter, validation), `FormSearch` (debounced, Enter-only mode, loading spinner), `FormTextarea`, `FormRichTextarea`
- **Selection & Pickers**: `FormSelect` (teleported combobox, local/remote search, `allowCustom`), `FormPhoneInput` (240+ country dial codes, E.164), `FormDatePicker` (single, range, multiple, month, time wheel), `FormDateRange`, `FormTimePicker`, `FormColorPicker`
- **Controls & Media**: `FormCheckbox`, `FormSwitch`, `FormRadio`, `FormSlider`, `FormRating`, `FormPinInput`, `FormFile`, `FormAudio`

### UI Components (`Ui*`)
- **Overlays & Feedback**: `UiModal` (floating drawer, nested modal stack, `#stack` sub-view, focus trap, backdrop shake), `UiConfirmDialog`, `UiLoadingOverlay`, `UiToaster`, `UiAlert`, `UiTooltip`, `UiDropdownMenu` (keyboard navigation, teleport, badges, headings)
- **Navigation & Display**: `UiButton` (`elevated`, `shine`, `outline`), `UiButtonGroup` (segmented, split buttons, vertical/block), `UiTabs` (animated sliding pill/underline, auto-overflow `More`), `UiAccordion`, `UiBreadcrumb`, `UiBadge`, `UiAvatar`, `UiCard`, `UiProgress` (steps, milestone, striped, indeterminate), `UiSkeleton`, `UiEmptyState`, `UiCounter`
- **Media & Interactive**: `UiAudioPlayer` (exam/restricted mode, equalizer, hover scrubber), `UiImageCropperModal`, `UiCarousel` (live 1:1 drag-to-move, rubber-band resistance, autoplay, multi-card `per-view`)

### Pure-SVG Charts (Zero Chart Library Dependencies)
- `UiAreaChart`, `UiBarChart` (vertical & horizontal), `UiLineChart`, `UiPieChart` (Pie & Donut), `UiSparklineChart`, `UiRadarChart`

### Layout & Blocks
- `UiPageContainer` (mobile rubber-band Pull & Release to Refresh)
- `UiPageHeader` (teleported action dropdowns)
- `UiSearchFilterPanel` & `UiActiveFilters`
- `UiCalendar` (Month / Week / Day views, collapsible mini-calendar sidebar, category filters, live search, settings popover)

### Core & Utilities
- **`<Table>`**: CSS Grid proportional (`minmax(0, Xfr)`) & wide spreadsheet layouts, frozen/sticky left & right columns, **hold right-click drag-to-scroll**, row right-click context menus (`:row-actions`), **expandable sub-rows** (`#expand`), **drag-to-resize columns** (`resizable`), responsive breakpoint columns (`hideOn`), mobile card reflow (`responsive` + `#responsive`), skeleton shimmer, and pagination.
- **`<Icon>`**: Self-hosted **HugeIcons Stroke Rounded** (4,481 icons, zero external CDN dependency) with `size` presets and horizontal `flip`.
- **`utils/format.ts` & `utils/utils.ts`**: Auto-imported universal formatters (`formatIDR`, `thousandFormat`, `parseCurrency`, `formatDate`, `formatDateTime`, `formatDurationFromTimes`, `ucfirst`, `ucwords`, `renderTextWithLinks`, `getInitials`, `copyToClipboard`, `debounce`, etc.).

---

## Usage as a Nuxt Layer

Extend this repository in your `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  extends: ['github:ashtav/nuxt-ui']
})
```

All `Form*`, `Ui*`, `<Table>`, `<Icon>`, and `utils/*` helpers are automatically registered via Nuxt auto-imports.

---

## Local Playground

```bash
# Install dependencies
yarn install

# Run interactive component showcase
yarn dev

# Production build check
yarn build
```
