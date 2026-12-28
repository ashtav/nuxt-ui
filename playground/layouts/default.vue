<template>
  <div
    class="min-h-screen bg-slate-50 dark:bg-theme-app text-slate-900 dark:text-slate-100 transition-colors duration-200">
    <!-- Sidebar Component -->
    <Sidebar :isOpen="isSidebarOpen" @close="isSidebarOpen = false" />

    <!-- Main Content Wrapper (shifts when sidebar is expanded/minimized) -->
    <div class="flex flex-col min-h-screen transition-all duration-300"
      :class="[
        isMinimized ? 'md:pl-[4.7rem]' : 'md:pl-64',
        hasTabs ? (tabsMobileOnly ? 'pt-[6.3125rem] md:pt-16' : 'pt-[6.3125rem]') : 'pt-16'
      ]">
      <!-- Top Navbar -->
      <Navbar
        root-label="Nuxt UI"
        :page-title="currentPageTitle"
        show-github
        @open-sidebar="isSidebarOpen = true"
        @open-search="isSearchModalOpen = true"
        @open-theme-settings="isThemeSettingsOpen = true"
      />

      <!-- Theme Customizer Right Drawer -->
      <ThemeSettingsDrawer v-model:open="isThemeSettingsOpen" />

      <!-- Quick Command Search Modal -->
      <CommandSearchModal v-model:open="isSearchModalOpen" />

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
const { isMinimized } = useSidebar()
const { hasTabs, mobileOnly: tabsMobileOnly } = useNavbarTabsState()

const isSidebarOpen = ref(false)
const isThemeSettingsOpen = ref(false)
const isSearchModalOpen = ref(false)

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/docs': 'Documentation',
  '/form/input': 'FormInput Showcase',
  '/form/search': 'FormSearch Showcase',
  '/form/select': 'FormSelect Showcase',
  '/form/phone-input': 'FormPhoneInput Showcase',
  '/form/date-picker': 'FormDatePicker Showcase',
  '/form/date-range': 'FormDateRange Showcase',
  '/form/month-picker': 'FormMonthPicker Showcase',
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
  '/ui/app-bar': 'UiAppBar Showcase',
  '/ui/navbar': 'UiNavbar Showcase',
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
