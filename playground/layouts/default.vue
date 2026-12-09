<template>
  <div
    class="min-h-screen bg-slate-50 dark:bg-theme-app text-slate-900 dark:text-slate-100 transition-colors duration-200">
    <!-- Sidebar Component -->
    <Sidebar :isOpen="isSidebarOpen" @close="isSidebarOpen = false" />

    <!-- Main Content Wrapper (shifts when sidebar is expanded/minimized) -->
    <div class="flex flex-col min-h-screen transition-all duration-300"
      :class="isMinimized ? 'md:pl-[4.7rem]' : 'md:pl-64'">
      <!-- Top Navbar -->
      <header
        class="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-theme-border bg-white/80 dark:bg-theme-card/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between transition-colors duration-200">
        <div class="flex items-center gap-3">
          <!-- Mobile Menu Toggle Button -->
          <button @click="isSidebarOpen = true"
            class="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover cursor-pointer"
            aria-label="Open Sidebar">
            <Icon name="menu-02" class="text-xl" />
          </button>

          <!-- Current Breadcrumb -->
          <div class="flex items-center gap-2 text-sm font-medium">
            <NuxtLink to="/" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              Nuxt UI
            </NuxtLink>
            <span class="text-slate-300 dark:text-slate-600">/</span>
            <span class="text-slate-800 dark:text-white">
              {{ currentPageTitle }}
            </span>
          </div>
        </div>

        <!-- Right Action Controls -->
        <div class="flex items-center gap-2.5">
          <!-- Quick Search Trigger -->
          <button type="button" @click="triggerSearch"
            class="hidden md:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-theme-input hover:bg-slate-200 dark:hover:bg-theme-hover border border-slate-200/80 dark:border-theme-border transition-colors cursor-pointer">
            <Icon name="search-01" class="text-xs" />
            <span>Search...</span>
            <kbd
              class="px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-theme-card border border-slate-200 dark:border-theme-border rounded text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <!-- Centralized Master Radius Switcher -->
          <div
            class="hidden sm:flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-theme-input border border-slate-200/80 dark:border-theme-border text-[11px]">
            <span class="px-1.5 text-slate-400 font-semibold">Radius:</span>
            <button v-for="r in radiusPresets" :key="r.value" type="button" @click="setRadius(r.value)"
              class="px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer" :class="radius === r.value
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-theme-hover'">
              {{ r.label }}
            </button>
          </div>

          <a href="https://github.com/ashtav/nuxt-ui" target="_blank" rel="noopener noreferrer"
            class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-theme-input text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-theme-hover border border-slate-200/80 dark:border-theme-border transition-colors">
            <Icon name="github" class="text-sm" />
            <span>GitHub</span>
          </a>

          <UiButton variant="ghost" size="sm" :icon="isDark ? 'sun-01' : 'moon-02'" @click="toggleTheme"
            tooltip="Toggle Light / Dark Mode" tooltip-position="bottom">
            {{ isDark ? 'Light' : 'Dark' }}
          </UiButton>

          <UiButton variant="ghost" size="sm" icon="settings-02" class="!px-2" @click="isThemeSettingsOpen = true"
            tooltip="Theme Settings" tooltip-position="bottom" />
        </div>
      </header>

      <!-- Theme Customizer Right Drawer -->
      <ThemeSettingsDrawer v-model:open="isThemeSettingsOpen" />

      <!-- Main Body Content Area -->
      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const route = useRoute()
const { isDark, radius, toggleTheme, setRadius } = useTheme()
const { isMinimized } = useSidebar()

const isSidebarOpen = ref(false)
const isThemeSettingsOpen = ref(false)

const triggerSearch = () => {
  if (import.meta.client) {
    window.dispatchEvent(new CustomEvent('playground:focus-search'))
  }
}

const radiusPresets = [
  { label: '0', value: '0px' },
  { label: 'SM', value: '0.35rem' },
  { label: 'MD', value: '0.55rem' },
  { label: 'LG', value: '0.85rem' }
]

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/docs': 'Documentation',
  '/form/input': 'FormInput Showcase',
  '/form/search': 'FormSearch Showcase',
  '/form/select': 'FormSelect Showcase',
  '/form/phone-input': 'FormPhoneInput Showcase',
  '/form/date-picker': 'FormDatePicker Showcase',
  '/form/date-range': 'FormDateRange Showcase',
  '/form/time-picker': 'FormTimePicker Showcase',
  '/form/textarea': 'FormTextarea Showcase',
  '/form/rich-textarea': 'FormRichTextarea Showcase',
  '/form/checkbox': 'FormCheckbox Showcase',
  '/form/radio': 'FormRadio Showcase',
  '/form/switch': 'FormSwitch Showcase',
  '/form/slider': 'FormSlider Showcase',
  '/form/number': 'FormNumber Showcase',
  '/form/password': 'FormPassword Showcase',
  '/form/file': 'FormFile Showcase',
  '/form/audio': 'FormAudio Showcase',
  '/form/combobox': 'FormCombobox Showcase',
  '/form/chip-input': 'FormChipInput Showcase',
  '/form/pin-input': 'FormPinInput Showcase',
  '/form/rating': 'FormRating Showcase',
  '/form/color-picker': 'FormColorPicker Showcase',
  '/ui/modal': 'UiModal Showcase',
  '/ui/button': 'UiButton Showcase',
  '/ui/tooltip': 'UiTooltip Showcase',
  '/ui/dropdown-menu': 'UiDropdownMenu Showcase',
  '/ui/confirm-dialog': 'UiConfirmDialog Showcase',
  '/ui/loading-overlay': 'UiLoadingOverlay Showcase',
  '/ui/avatar': 'UiAvatar Showcase',
  '/ui/toaster': 'UiToaster Showcase',
  '/ui/active-filters': 'UiActiveFilters Showcase',
  '/ui/search-filter-panel': 'UiSearchFilterPanel Showcase',
  '/ui/page-container': 'UiPageContainer Showcase',
  '/ui/page-header': 'UiPageHeader Showcase',
  '/ui/tabs': 'UiTabs Showcase',
  '/ui/counter': 'UiCounter Showcase',
  '/ui/audio-player': 'UiAudioPlayer Showcase',
  '/ui/chart-area': 'AreaChart Showcase',
  '/ui/chart-bar': 'BarChart Showcase',
  '/ui/chart-line': 'LineChart Showcase',
  '/ui/chart-pie': 'Pie & Donut Chart Showcase',
  '/ui/chart-sparkline': 'SparklineChart Showcase',
  '/ui/chart-radar': 'RadarChart Showcase',
  '/ui/badge': 'UiBadge Showcase',
  '/ui/alert': 'UiAlert Showcase',
  '/ui/skeleton': 'UiSkeleton Showcase',
  '/ui/empty-state': 'UiEmptyState Showcase',
  '/ui/progress': 'UiProgress Showcase',
  '/ui/accordion': 'UiAccordion Showcase',
  '/ui/breadcrumb': 'UiBreadcrumb Showcase',
  '/ui/card': 'UiCard Showcase',
  '/ui/image-cropper': 'UiImageCropperModal Showcase',
  '/core/table': 'Table Showcase',
  '/core/icon': 'Icon (Hugeicons) Showcase',
  '/core/formatters': 'Formatters Showcase'
}

const currentPageTitle = computed(() => {
  return (route.meta?.title as string) || pageTitles[route.path] || 'Dashboard'
})
</script>
