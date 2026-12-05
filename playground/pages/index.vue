<template>
  <div class="space-y-12">
    <!-- Hero Section -->
    <section class="rounded-2xl p-6 sm:p-10 border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card shadow-xs">
      <div class="max-w-3xl space-y-4">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
            Nuxt Layer v1.0.0
          </span>
          <span class="text-xs text-slate-400">Production-ready Components</span>
        </div>

        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Universal Nuxt UI Layer
        </h1>
        <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          A reusable library of form controls, Cupertino modal depth layers (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">#stack</code>), Hugeicons, and responsive design tokens ready for all Nuxt 3 &amp; 4 projects.
        </p>

        <div class="pt-2 flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2 bg-slate-100 dark:bg-theme-input px-3.5 py-2 rounded-lg text-xs font-mono border border-slate-200/80 dark:border-theme-border text-slate-700 dark:text-slate-200">
            <span>extends: ['nuxt-ui']</span>
          </div>
          <UiButton
            size="sm"
            icon="copy-01"
            variant="secondary"
            @click="copySnippet"
          >
            {{ copied ? 'Copied!' : 'Copy Configuration' }}
          </UiButton>
          <UiButton
            size="sm"
            icon="pencil-edit-02"
            variant="primary"
            to="/form/input"
          >
            Explore FormInput Showcase
          </UiButton>
        </div>
      </div>
    </section>

    <!-- Component Highlights Grid -->
    <section class="space-y-6">
      <div>
        <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Icon name="grid-view" class="text-emerald-500" />
          <span>Component Navigation</span>
        </h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          Select any component below or from the sidebar menu to view its interactive showcase and full documentation.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <NuxtLink
          v-for="item in showcaseCards"
          :key="item.to"
          :to="item.to"
          class="group block p-6 rounded-2xl border-2 border-emerald-500/40 bg-emerald-50/20 dark:bg-emerald-950/20 hover:border-emerald-500 transition-all duration-200 cursor-pointer shadow-xs"
        >
          <div class="flex items-center justify-between mb-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 flex items-center justify-center text-xl">
              <Icon :name="item.icon" />
            </div>
            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-600 text-white">
              Active Showcase
            </span>
          </div>
          <h3 class="text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {{ item.title }}
          </h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {{ item.description }}
          </p>
        </NuxtLink>
      </div>
    </section>

    <!-- Utilities & Formatters Quick Overview -->
    <section class="space-y-6">
      <div>
        <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Icon name="code-circle" class="text-emerald-500" />
          <span>Built-in Formatters &amp; Utilities</span>
        </h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">Available globally across all components and pages via Nuxt auto-imports.</p>
      </div>

      <div class="p-5 rounded-xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span class="text-xs text-slate-400 block">formatIDR(1250000)</span>
            <span class="font-semibold text-emerald-600 dark:text-emerald-400">{{ formatIDR(1250000) }}</span>
          </div>
          <div>
            <span class="text-xs text-slate-400 block">thousandFormat(2500000)</span>
            <span class="font-semibold text-slate-700 dark:text-slate-200">{{ thousandFormat(2500000) }}</span>
          </div>
          <div>
            <span class="text-xs text-slate-400 block">getInitials('Ashta Developer')</span>
            <span class="font-semibold text-slate-700 dark:text-slate-200">{{ getInitials('Ashta Developer') }}</span>
          </div>
          <div>
            <span class="text-xs text-slate-400 block">ucwords('hello world nuxt')</span>
            <span class="font-semibold text-slate-700 dark:text-slate-200">{{ ucwords('hello world nuxt') }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({
  title: 'Dashboard'
})

const showcaseCards = [
  {
    to: '/form/input',
    icon: 'pencil-edit-02',
    title: 'FormInput',
    description: 'Full API reference, real-time playground, validation states, automatic formatters (currency, phone, code), character counter, and code generator.'
  },
  {
    to: '/form/search',
    icon: 'search-01',
    title: 'FormSearch',
    description: 'Debounced search emission, Enter-only search trigger mode, integrated loading spinner, instant clear action, and live event inspector.'
  },
  {
    to: '/form/select',
    icon: 'menu-square',
    title: 'FormSelect',
    description: 'Teleported combobox select with local & server-side search, custom option creation (allowCustom), scoped slots, and primitive/object normalization.'
  },
  {
    to: '/form/phone-input',
    icon: 'call',
    title: 'FormPhoneInput',
    description: 'International phone input with searchable 240+ country dial codes, E.164 digit enforcement, leading zero stripping, and separate country/number v-models.'
  },
  {
    to: '/form/date-picker',
    icon: 'calendar-03',
    title: 'FormDatePicker',
    description: 'Teleported calendar popover supporting single, range, multiple, and month modes, time wheel picker, min/max bounds, and disabled day rules.'
  },
  {
    to: '/form/date-range',
    icon: 'calendar-favorite-01',
    title: 'FormDateRange',
    description: 'Synchronized two-column From/To date range picker with automatic cross-date bounds, maxToday constraint, and two-way v-model:from / v-model:to.'
  },
  {
    to: '/form/textarea',
    icon: 'note',
    title: 'FormTextarea',
    description: 'Multi-line textarea with configurable rows, resize control, live character counter, flex-grow mode, and validation states.'
  },
  {
    to: '/form/rich-textarea',
    icon: 'quill-write-02',
    title: 'FormRichTextarea',
    description: 'Lightweight WYSIWYG rich text editor with formatting toolbar, lists, floating placeholder, and distraction-free fullscreen mode.'
  },
  {
    to: '/form/checkbox',
    icon: 'checkmark-square-02',
    title: 'FormCheckbox',
    description: 'Unified checkbox supporting single boolean mode (with optional label & subtitle) and group mode (default & pill variants).'
  },
  {
    to: '/form/radio',
    icon: 'record',
    title: 'FormRadio',
    description: 'Accessible radio button group with default & pill (with icon) variants, vertical/horizontal layouts, and skeleton loading.'
  },
  {
    to: '/form/switch',
    icon: 'toggle-on',
    title: 'FormSwitch',
    description: 'Tactile boolean toggle switch with liquid press-stretch animation and spring bounce overshoot.'
  },
  {
    to: '/form/slider',
    icon: 'sliders-horizontal',
    title: 'FormSlider',
    description: 'Range slider with clickable tick marks, live value badge, custom discrete steps, and custom value formatting.'
  },
  {
    to: '/form/number',
    icon: 'calculate',
    title: 'FormNumber',
    description: 'Numeric stepper input with minus/plus buttons, mouse wheel scroll-to-change, unit suffix, and min/max clamping.'
  },
  {
    to: '/form/password',
    icon: 'lock-password',
    title: 'FormPassword',
    description: 'Secure password input with visibility toggle and built-in configurable password generator popover.'
  },
  {
    to: '/form/file',
    icon: 'attachment',
    title: 'FormFile',
    description: 'File picker converting uploads to Base64 data URLs with minSize/maxSize validation and multi-file support.'
  },
  {
    to: '/form/audio',
    icon: 'mic-01',
    title: 'FormAudio',
    description: 'Audio input with live microphone recording, canvas visualizer, local file upload, and inline playback.'
  },
  {
    to: '/form/combobox',
    icon: 'filter-mail-square',
    title: 'FormCombobox',
    description: 'Multi-select tag combobox with searchable dropdown, custom tag creation, email validation, and max limit.'
  },
  {
    to: '/form/chip-input',
    icon: 'tags',
    title: 'FormChipInput',
    description: 'Free-form chip input with Enter/Comma creation, bulk paste splitting, deduplication, and email validation.'
  },
  {
    to: '/form/time-picker',
    icon: 'clock-01',
    title: 'FormTimePicker',
    description: 'Two-column hour & minute picker supporting single and range modes, minute steps, and min/max hour bounds.'
  },
  {
    to: '/form/pin-input',
    icon: 'security-password',
    title: 'FormPinInput',
    description: 'OTP / PIN verification input with auto-focus next box, backspace navigation, paste auto-fill, and masking.'
  },
  {
    to: '/form/rating',
    icon: 'star',
    title: 'FormRating',
    description: 'Interactive star rating input with hover preview, configurable max stars, sm/md/lg sizing, and readonly mode.'
  },
  {
    to: '/form/color-picker',
    icon: 'paint-board',
    title: 'FormColorPicker',
    description: 'Hex color picker with native swatch button, synced hex text input, and customizable preset color swatches.'
  },
  {
    to: '/ui/modal',
    icon: 'browser',
    title: 'UiModal',
    description: 'Center dialog & right slide-over drawer with tabs, header actions, expandable fullscreen, and Cupertino #stack layers.'
  },
  {
    to: '/ui/button',
    icon: 'cursor-01',
    title: 'UiButton',
    description: 'Versatile button with 8 semantic variants, 5 sizes, loading spinner, leading/trailing icons, and built-in tooltip.'
  },
  {
    to: '/ui/tooltip',
    icon: 'bubble-chat-notification',
    title: 'UiTooltip',
    description: 'Viewport-aware hover tooltip with automatic collision flipping, Teleport support, and rich #content slot.'
  },
  {
    to: '/ui/dropdown-menu',
    icon: 'menu-02',
    title: 'UiDropdownMenu',
    description: 'Dropdown menu with cascading hover submenus, keyboard shortcuts, dividers, danger items, and #header slot.'
  },
  {
    to: '/ui/confirm-dialog',
    icon: 'alert-02',
    title: 'UiConfirmDialog',
    description: 'Programmatic confirmation & alert dialog via ui.confirm() with async loading, type-to-confirm, prompt input, and checkbox.'
  },
  {
    to: '/ui/loading-overlay',
    icon: 'loading-01',
    title: 'UiLoadingOverlay',
    description: 'Full-screen glassmorphic blocking loader via ui.loading() with optional cancellable action.'
  },
  {
    to: '/ui/avatar',
    icon: 'user',
    title: 'UiAvatar',
    description: 'User avatar with deterministic fallback initials, color hashing, 6 sizes, 3 shapes, and online/offline status dots.'
  },
  {
    to: '/ui/toaster',
    icon: 'notification-01',
    title: 'UiToaster',
    description: 'Theme-synced toast notifications powered by vue-sonner with rich colors, promise tracking, and click-to-copy.'
  },
  {
    to: '/ui/active-filters',
    icon: 'filter',
    title: 'UiActiveFilters',
    description: 'Dismissible filter summary bar with semantic color badges and one-click Clear All action.'
  },
  {
    to: '/ui/search-filter-panel',
    icon: 'filter-edit',
    title: 'UiSearchFilterPanel',
    description: 'All-in-one table toolbar with per-page selector, search input, actions dropdown, summary, and active filters.'
  },
  {
    to: '/ui/page-container',
    icon: 'layout-03',
    title: 'UiPageContainer',
    description: 'Standardized responsive page wrapper with consistent padding, vertical spacing, and max-w-[1600px] width.'
  },
  {
    to: '/ui/page-header',
    icon: 'layout-01',
    title: 'UiPageHeader',
    description: 'Responsive page header with icon, title, subtitle, action dropdowns, badges, and mobile FAB.'
  },
  {
    to: '/ui/tabs',
    icon: 'dashboard-square-01',
    title: 'UiTabs',
    description: 'Adaptive tab bar with pill/underline variants, animated indicator, overflow More dropdown, and auto-centering scroll.'
  },
  {
    to: '/ui/counter',
    icon: 'chart-increase',
    title: 'UiCounter',
    description: 'Animated numeric counter with tabular-nums, thousands separator, decimals, prefix/suffix, and easing curves.'
  },
  {
    to: '/ui/audio-player',
    icon: 'volume-high',
    title: 'UiAudioPlayer',
    description: 'Custom HTML5 audio player with seek scrubber, playback speed cycling, mute toggle, and minimal/full modes.'
  },
  {
    to: '/ui/chart-area',
    icon: 'chart-line-data-01',
    title: 'AreaChart',
    description: 'Zero-dependency SVG area chart with gradient fill, hover guideline, halo dots, and theme-aware tooltips.'
  },
  {
    to: '/ui/chart-bar',
    icon: 'chart-column',
    title: 'BarChart',
    description: 'Zero-dependency SVG grouped bar chart with column highlight, multi-series comparison, and responsive labels.'
  },
  {
    to: '/ui/chart-line',
    icon: 'chart-increase',
    title: 'LineChart',
    description: 'Zero-dependency multi-series SVG line chart with smooth curves, hover guideline, legend, and tooltips.'
  },
  {
    to: '/ui/chart-pie',
    icon: 'pie-chart',
    title: 'Pie & Donut Chart',
    description: 'Zero-dependency SVG Pie & Donut chart with hover slice expansion, synced legend, and center readout.'
  },
  {
    to: '/ui/chart-sparkline',
    icon: 'activity-01',
    title: 'SparklineChart',
    description: 'Ultra-lightweight inline trend chart for KPI cards and table cells with automatic upward/downward color.'
  },
  {
    to: '/ui/chart-radar',
    icon: 'chart-radar',
    title: 'RadarChart',
    description: 'Zero-dependency multi-series SVG radar/spider chart for skill assessments and competency comparisons.'
  },
  {
    to: '/ui/badge',
    icon: 'tag-01',
    title: 'UiBadge',
    description: 'Semantic status badge and removable tag with 6 colors, soft/solid/outline variants, and pulsing dots.'
  },
  {
    to: '/ui/alert',
    icon: 'information-circle',
    title: 'UiAlert',
    description: 'Inline contextual callout banner with 4 semantic variants, automatic icons, and dismissible support.'
  },
  {
    to: '/ui/skeleton',
    icon: 'loading-02',
    title: 'UiSkeleton',
    description: 'Lightweight shimmer loading placeholder for avatars, multi-line text blocks, and rounded cards.'
  },
  {
    to: '/ui/empty-state',
    icon: 'inbox',
    title: 'UiEmptyState',
    description: 'Consistent empty state placeholder for tables and lists with icon badge, message, and CTA button.'
  },
  {
    to: '/ui/progress',
    icon: 'chart-bar-line',
    title: 'UiProgress',
    description: 'Accessible linear progress bar with semantic colors, percentage readout, and indeterminate mode.'
  },
  {
    to: '/ui/accordion',
    icon: 'menu-collapse',
    title: 'UiAccordion',
    description: 'Smooth collapsible accordion supporting single or multiple open sections and custom slots.'
  },
  {
    to: '/ui/breadcrumb',
    icon: 'arrow-right-01',
    title: 'UiBreadcrumb',
    description: 'Accessible navigation breadcrumb trail with NuxtLink support and customizable separator icon.'
  },
  {
    to: '/ui/card',
    icon: 'credit-card',
    title: 'UiCard',
    description: 'Structured container card with header title/subtitle, actions slot, footer slot, and hoverable mode.'
  },
  {
    to: '/ui/image-cropper',
    icon: 'crop',
    title: 'UiImageCropperModal',
    description: 'Image cropper modal with circle/rectangle stencils, rotate, flip, 6 live photo filters, and JPEG compression.'
  },
  {
    to: '/core/table',
    icon: 'layout-table-02',
    title: 'Table',
    description: 'Enterprise data table with CSS Grid tracks, sorting, frozen columns, skeleton loading, mobile reflow, and pagination.'
  },
  {
    to: '/core/icon',
    icon: 'star',
    title: 'Icon (Hugeicons)',
    description: 'Searchable Hugeicons gallery with click-to-copy <Icon name="..." /> snippets.'
  },
  {
    to: '/core/formatters',
    icon: 'code-circle',
    title: 'Formatters',
    description: 'Auto-imported formatting utilities: formatIDR, ucwords, ucfirst, renderTextWithLinks, and more.'
  }
]

const copied = ref(false)
const copySnippet = async () => {
  await copyToClipboard("export default defineNuxtConfig({\n  extends: ['nuxt-ui']\n})")
  copied.value = true
  toast.success('Configuration copied to clipboard!')
  setTimeout(() => { copied.value = false }, 2000)
}
</script>

