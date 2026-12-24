<template>
  <div class="space-y-12 pb-16">
    <!-- Hero Section -->
    <section class="rounded-2xl p-6 sm:p-10 border border-theme-border bg-white dark:bg-theme-card">
      <div class="max-w-3xl space-y-4">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
            Nuxt Layer v{{ appVersion }}
          </span>
          <span class="text-xs text-slate-400">Production-ready Components</span>
        </div>

        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Universal Nuxt UI Layer
        </h1>
        <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          A reusable library of form controls, Cupertino modal depth layers (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">#stack</code>), pure-SVG charts, Hugeicons, and responsive design tokens ready for all Nuxt 3 &amp; 4 projects.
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
            icon="dashboard-square-01"
            variant="primary"
            to="/templates/dashboard"
          >
            View Dashboard Template
          </UiButton>
        </div>
      </div>
    </section>

    <!-- Grouped Component & Template Navigation -->
    <div class="space-y-14">
      <section v-for="group in showcaseGroups" :key="group.label" class="space-y-5">
        <div class="space-y-1">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white leading-tight">
            {{ group.label }}
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            {{ group.description }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <NuxtLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="group block p-5 rounded-theme-card border border-theme-border bg-white dark:bg-theme-card hover:border-theme-primary/50 transition-colors cursor-pointer"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg">
                <Icon :name="item.icon" />
              </div>
              <Icon name="arrow-right-01" class="text-sm text-slate-300 dark:text-slate-600 group-hover:text-theme-primary group-hover:translate-x-0.5 transition-all" />
            </div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white group-hover:text-theme-primary transition-colors">
              {{ item.title }}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {{ item.description }}
            </p>
          </NuxtLink>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({
  title: 'Dashboard'
})

const runtimeConfig = useRuntimeConfig()
const appVersion = runtimeConfig.public.appVersion || '1.0.8'

interface ShowcaseItem {
  to: string
  icon: string
  title: string
  description: string
}

interface ShowcaseGroup {
  label: string
  icon: string
  description: string
  items: ShowcaseItem[]
}

const showcaseGroups: ShowcaseGroup[] = [
  {
    label: 'Form Components',
    icon: 'pencil-edit-02',
    description: 'Accessible form inputs, pickers, masks, and validation controls (sorted A–Z).',
    items: [
      {
        to: '/form/audio',
        icon: 'mic-01',
        title: 'FormAudio',
        description: 'Audio input with live microphone recording, canvas visualizer, local file upload, and inline playback.'
      },
      {
        to: '/form/checkbox',
        icon: 'checkmark-square-02',
        title: 'FormCheckbox',
        description: 'Unified checkbox supporting single boolean mode (with optional label & subtitle) and group mode (default & pill variants).'
      },
      {
        to: '/form/chip-input',
        icon: 'tags',
        title: 'FormChipInput',
        description: 'Free-form chip input with Enter/Comma creation, bulk paste splitting, deduplication, and email validation.'
      },
      {
        to: '/form/color-picker',
        icon: 'paint-board',
        title: 'FormColorPicker',
        description: 'Hex color picker with native swatch button, synced hex text input, and customizable preset color swatches.'
      },
      {
        to: '/form/combobox',
        icon: 'filter-mail-square',
        title: 'FormCombobox',
        description: 'Multi-select tag combobox with searchable dropdown, custom tag creation, email validation, and max limit.'
      },
      {
        to: '/form/date-picker',
        icon: 'calendar-03',
        title: 'FormDatePicker',
        description: 'Teleported calendar popover supporting single, range, multiple, and month modes, time wheel picker, and min/max bounds.'
      },
      {
        to: '/form/date-range',
        icon: 'calendar-favorite-01',
        title: 'FormDateRange',
        description: 'Synchronized two-column From/To date range picker with automatic cross-date bounds and two-way v-model:from / v-model:to.'
      },
      {
        to: '/form/file',
        icon: 'attachment',
        title: 'FormFile',
        description: 'File picker converting uploads to Base64 data URLs with minSize/maxSize validation and multi-file support.'
      },
      {
        to: '/form/group',
        icon: 'layers-01',
        title: 'FormGroup',
        description: 'Attached vertical or horizontal input group that merges adjacent FormInput and FormSelect controls with shared label & error.'
      },
      {
        to: '/form/input',
        icon: 'pencil-edit-02',
        title: 'FormInput',
        description: 'Full API reference, real-time playground, validation states, automatic formatters (currency, phone, code), and character counter.'
      },
      {
        to: '/form/input-mask',
        icon: 'text-number-sign',
        title: 'FormInputMask',
        description: 'Zero-dependency input mask supporting pattern tokens (0/a/*), smart date/time clamping, IPv4 ranges, currency, and units.'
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
        description: 'Secure password input with visibility toggle, strength meter, and built-in configurable password generator.'
      },
      {
        to: '/form/phone-input',
        icon: 'call',
        title: 'FormPhoneInput',
        description: 'International phone input with searchable 240+ country dial codes, E.164 digit enforcement, and visual dash/space masking.'
      },
      {
        to: '/form/pin-input',
        icon: 'security-password',
        title: 'FormPinInput',
        description: 'OTP / PIN verification input with auto-focus next box, backspace navigation, paste auto-fill, and masking.'
      },
      {
        to: '/form/radio',
        icon: 'record',
        title: 'FormRadio',
        description: 'Accessible radio button group with default & pill (with icon) variants, vertical/horizontal layouts, and skeleton loading.'
      },
      {
        to: '/form/rating',
        icon: 'star',
        title: 'FormRating',
        description: 'Interactive star rating input with hover preview, configurable max stars, sm/md/lg sizing, and readonly mode.'
      },
      {
        to: '/form/rich-textarea',
        icon: 'quill-write-02',
        title: 'FormRichTextarea',
        description: 'Lightweight WYSIWYG rich text editor with formatting toolbar, lists, floating placeholder, and distraction-free fullscreen mode.'
      },
      {
        to: '/form/search',
        icon: 'search-01',
        title: 'FormSearch',
        description: 'Debounced search emission, Enter-only search trigger mode, integrated loading spinner, instant clear action, and live inspector.'
      },
      {
        to: '/form/select',
        icon: 'menu-square',
        title: 'FormSelect',
        description: 'Teleported combobox select with local & server-side search, custom option creation (allowCustom), and scoped slots.'
      },
      {
        to: '/form/slider',
        icon: 'sliders-horizontal',
        title: 'FormSlider',
        description: 'Range slider with clickable tick marks, live value badge, custom discrete steps, and custom value formatting.'
      },
      {
        to: '/form/switch',
        icon: 'toggle-on',
        title: 'FormSwitch',
        description: 'Tactile boolean toggle switch with prefix/suffix layout, optional label/subtitle/icon, and spring bounce animation.'
      },
      {
        to: '/form/textarea',
        icon: 'note',
        title: 'FormTextarea',
        description: 'Multi-line textarea with configurable rows, resize control, live character counter, flex-grow mode, and validation states.'
      },
      {
        to: '/form/time-picker',
        icon: 'clock-01',
        title: 'FormTimePicker',
        description: 'Two-column hour & minute picker supporting single and range modes, minute steps, and min/max hour bounds.'
      }
    ]
  },
  {
    label: 'UI Components',
    icon: 'grid-view',
    description: 'Interface primitives, overlays, feedback, and containers (sorted A–Z).',
    items: [
      {
        to: '/ui/accordion',
        icon: 'menu-collapse',
        title: 'UiAccordion',
        description: 'Smooth collapsible accordion supporting single or multiple open sections and custom slots.'
      },
      {
        to: '/ui/alert',
        icon: 'information-circle',
        title: 'UiAlert',
        description: 'Inline contextual callout banner with 4 semantic variants, automatic icons, and dismissible support.'
      },
      {
        to: '/ui/audio-player',
        icon: 'volume-high',
        title: 'UiAudioPlayer',
        description: 'Custom HTML5 audio player with seek scrubber, playback speed cycling, mute toggle, and minimal/full modes.'
      },
      {
        to: '/ui/avatar',
        icon: 'user',
        title: 'UiAvatar & UiAvatarGroup',
        description: 'User avatar with deterministic initials, status dots, and stacked overlapping UiAvatarGroup with +N overflow counter.'
      },
      {
        to: '/ui/badge',
        icon: 'tag-01',
        title: 'UiBadge',
        description: 'Semantic status badge and removable tag with 6 colors, soft/solid/outline variants, and pulsing dots.'
      },
      {
        to: '/ui/breadcrumb',
        icon: 'arrow-right-01',
        title: 'UiBreadcrumb',
        description: 'Accessible navigation breadcrumb trail with NuxtLink support and customizable separator icon.'
      },
      {
        to: '/ui/button',
        icon: 'cursor-01',
        title: 'UiButton',
        description: 'Versatile button with 8 semantic variants, 5 sizes, loading spinner, leading/trailing icons, and built-in tooltip.'
      },
      {
        to: '/ui/button-group',
        icon: 'layout-grid',
        title: 'UiButtonGroup',
        description: 'Segmented button container merging adjacent action buttons with shared borders and active states.'
      },
      {
        to: '/ui/card',
        icon: 'credit-card',
        title: 'UiCard',
        description: 'Themed container card with header icon actions, split footer buttons/links, stacked & 3D ribbon variants, and bottom progress.'
      },
      {
        to: '/ui/carousel',
        icon: 'image-02',
        title: 'UiCarousel',
        description: 'Responsive media & card carousel with touch swipe, navigation arrows, indicators, and autoplay support.'
      },
      {
        to: '/ui/confirm-dialog',
        icon: 'alert-02',
        title: 'UiConfirmDialog',
        description: 'Programmatic confirmation & alert dialog via ui.confirm() with async loading, type-to-confirm, and prompt input.'
      },
      {
        to: '/ui/counter',
        icon: 'chart-increase',
        title: 'UiCounter',
        description: 'Animated numeric counter with tabular-nums, thousands separator, decimals, prefix/suffix, and easing curves.'
      },
      {
        to: '/ui/dropdown-menu',
        icon: 'menu-02',
        title: 'UiDropdownMenu',
        description: 'Dropdown menu with cascading hover submenus, keyboard shortcuts, dividers, danger items, and #header slot.'
      },
      {
        to: '/ui/empty-state',
        icon: 'inbox',
        title: 'UiEmptyState',
        description: 'Consistent empty state placeholder for tables and lists with icon badge, message, and CTA button.'
      },
      {
        to: '/ui/grid',
        icon: 'layout-grid',
        title: 'UiGrid',
        description: 'Mobile-friendly responsive CSS Grid and shortest-column balanced Masonry layout with ResizeObserver rebalancing.'
      },
      {
        to: '/ui/image-cropper',
        icon: 'crop',
        title: 'UiImageCropperModal',
        description: 'Image cropper modal with circle/rectangle stencils, rotate, flip, 6 live photo filters, and JPEG compression.'
      },
      {
        to: '/ui/intro',
        icon: 'compass-01',
        title: 'UiIntro',
        description: 'Lightweight guided tour & onboarding spotlight via ui.intro() or <UiIntro> with SVG mask cutout and keyboard navigation.'
      },
      {
        to: '/ui/loading-overlay',
        icon: 'loading-01',
        title: 'UiLoadingOverlay',
        description: 'Full-screen glassmorphic blocking loader via ui.loading() with optional cancellable action.'
      },
      {
        to: '/ui/app-bar',
        icon: 'layout-top',
        title: 'UiAppBar',
        description: 'Mobile-first top app bar with leading back arrow, title, inline expandable search input, and modal-style actions.'
      },
      {
        to: '/ui/navbar',
        icon: 'layout-01',
        title: 'UiNavbar',
        description: 'Global dashboard top navbar shell with sidebar offset, mobile menu button, breadcrumb title, #actions, and integrated tabs.'
      },
      {
        to: '/ui/modal',
        icon: 'browser',
        title: 'UiModal',
        description: 'Center, right/left slide-over, and bottom sheet modal with tabs, header actions, mobile fullscreen, and #stack layers.'
      },
      {
        to: '/ui/popover',
        icon: 'bubble-chat',
        title: 'UiPopover',
        description: 'Interactive floating panel powered by @floating-ui/dom with flip/shift, directional arrow, and click/hover triggers.'
      },
      {
        to: '/ui/progress',
        icon: 'chart-bar-line',
        title: 'UiProgress',
        description: 'Accessible linear progress bar with semantic colors, striped mode, percentage readout, and milestone step variants.'
      },
      {
        to: '/ui/skeleton',
        icon: 'loading-02',
        title: 'UiSkeleton',
        description: 'Lightweight shimmer loading placeholder for avatars, multi-line text blocks, and rounded cards.'
      },
      {
        to: '/ui/tabs',
        icon: 'dashboard-square-01',
        title: 'UiTabs',
        description: 'Adaptive tab bar with pill/underline variants, animated indicator, overflow More dropdown, and auto-centering scroll.'
      },
      {
        to: '/ui/toaster',
        icon: 'notification-01',
        title: 'UiToaster',
        description: 'Theme-synced toast notifications powered by vue-sonner with rich colors, promise tracking, and click-to-copy.'
      },
      {
        to: '/ui/tooltip',
        icon: 'bubble-chat-notification',
        title: 'UiTooltip',
        description: 'Viewport-aware hover tooltip with automatic collision flipping, Teleport support, and rich #content slot.'
      }
    ]
  },
  {
    label: 'Charts',
    icon: 'chart-line-data-01',
    description: 'Zero-dependency pure-SVG data visualizations (sorted A–Z).',
    items: [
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
        description: 'SVG grouped, stacked, and horizontal bar chart with column highlight, striped/outline modes, and Net/Total tooltips.'
      },
      {
        to: '/ui/chart-geo',
        icon: 'globe-02',
        title: 'GeoChart',
        description: 'Natural Earth 50m SVG world map (233 countries) with choropleth shading, auto-zoom filtering, smooth zoom, and drag pan.'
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
        title: 'Pie & Donut',
        description: 'Zero-dependency SVG Pie & Donut chart with hover slice expansion, synced legend, and center readout.'
      },
      {
        to: '/ui/chart-radar',
        icon: 'chart-radar',
        title: 'RadarChart',
        description: 'Zero-dependency multi-series SVG radar/spider chart for skill assessments and competency comparisons.'
      },
      {
        to: '/ui/chart-sparkline',
        icon: 'activity-01',
        title: 'SparklineChart',
        description: 'Interactive inline line/bar sparkline with crosshair, comparison dashed series, and teleported tooltips.'
      }
    ]
  },
  {
    label: 'Layout & Blocks',
    icon: 'layout-03',
    description: 'Page-level structural blocks and filter toolbars (sorted A–Z).',
    items: [
      {
        to: '/ui/active-filters',
        icon: 'filter',
        title: 'UiActiveFilters',
        description: 'Dismissible filter summary bar with semantic color badges and one-click Clear All action.'
      },
      {
        to: '/ui/calendar',
        icon: 'calendar-03',
        title: 'UiCalendar',
        description: 'Standalone interactive month/event calendar component for scheduling and date selection.'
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
        to: '/ui/search-filter-panel',
        icon: 'filter-edit',
        title: 'UiSearchFilterPanel',
        description: 'All-in-one table toolbar with per-page selector, search input, actions dropdown, summary, and active filters.'
      }
    ]
  },
  {
    label: 'Core & Utilities',
    icon: 'code-circle',
    description: 'Enterprise table, animations, drag-and-drop, icons, and formatters.',
    items: [
      {
        to: '/core/table',
        icon: 'layout-table-02',
        title: 'Table',
        description: 'Enterprise data table with CSS Grid tracks, sorting, frozen columns, accordion expand, mobile reflow, and pagination.'
      },
      {
        to: '/core/confetti',
        icon: 'sparkles',
        title: 'Confetti',
        description: 'Canvas celebration burst with pause/resume particle freezing and customizable colors.'
      },
      {
        to: '/core/sortable',
        icon: 'drag-drop-vertical',
        title: 'Sortable',
        description: 'Lightweight drag-and-drop reordering composable and list wrapper.'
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
  },
  {
    label: 'Templates',
    icon: 'layers-01',
    description: 'Full-page production templates built exclusively with our components.',
    items: [
      {
        to: '/templates/dashboard',
        icon: 'dashboard-square-01',
        title: 'Dashboard',
        description: 'Analytics overview with KPI sparklines, stacked traffic bar chart, 50m GeoChart map, storage bar, and commit feed.'
      },
      {
        to: '/templates/products',
        icon: 'package',
        title: 'Product Management',
        description: 'Catalog management page with search filters, data table, and slide-over product editor.'
      },
      {
        to: '/templates/users',
        icon: 'user-group',
        title: 'User Management',
        description: 'Employee directory with KPI cards, status tabs, bulk delete, 5-tab detail drawer, and right slide-over invite modal.'
      },
      {
        to: '/templates/roles',
        icon: 'security-check',
        title: 'Roles & Permissions',
        description: 'RBAC management with role overview cards, UiAvatarGroup members, and searchable module permission matrix.'
      },
      {
        to: '/templates/activity-logs',
        icon: 'activity-01',
        title: 'Activity Logs',
        description: 'Audit trail with 7-day trend AreaChart, category Donut chart, filters, table, and payload inspector drawer.'
      },
      {
        to: '/templates/profile',
        icon: 'user',
        title: 'User Profile',
        description: 'Account profile page with avatar cropping, personal details, and security overview.'
      },
      {
        to: '/templates/settings',
        icon: 'settings-02',
        title: 'Settings',
        description: 'Multi-tab workspace settings covering general info, notifications, appearance theme, and security.'
      },
      {
        to: '/templates/blank',
        icon: 'layers-01',
        title: 'Blank Canvas',
        description: 'Minimal starter layout shell ready for custom application pages.'
      }
    ]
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
