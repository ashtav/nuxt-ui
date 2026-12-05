<template>
  <div>
    <!-- Backdrop for Mobile -->
    <div
      v-if="isOpen"
      @click="$emit('close')"
      class="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
    />

    <aside
      class="sidebar-root fixed top-0 left-0 z-50 h-screen flex flex-col border-r border-theme-border bg-theme-card"
      :class="[
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        isMinimized ? 'sidebar-minimized' : ''
      ]"
      aria-label="Sidebar"
    >
      <!-- ─── Header ────────────────────────────────────────────── -->
      <div class="h-16 shrink-0 flex items-center px-4 border-b border-theme-border bg-theme-card overflow-hidden">
        <!-- Logo Icon — click to expand when minimized -->
        <div
          class="flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600 text-white font-bold text-lg shadow-sm shrink-0 transition-transform duration-200 hover:scale-105 cursor-pointer"
          @click="isMinimized ? toggleMinimize() : navigateTo('/')"
          :title="isMinimized ? 'Expand Sidebar' : 'Go to Dashboard'"
        >
          N
        </div>

        <!-- Brand Name — fades + slides out when minimized -->
        <NuxtLink
          to="/"
          class="sidebar-text font-extrabold text-[18px] tracking-tight text-slate-800 dark:text-white"
        >
          Nuxt UI
        </NuxtLink>

        <!-- Collapse / Expand Toggle — always visible, pushed to the right -->
        <button
          @click="toggleMinimize"
          class="hidden md:flex ml-auto shrink-0 relative items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-theme-hover transition duration-200 cursor-pointer"
          :class="{ 'left-10': isMinimized }"
          :title="isMinimized ? 'Expand Sidebar' : 'Collapse Sidebar'"
        >
          <Icon name="sidebar-left-01" />
        </button>
      </div>

      <!-- ─── Search & Filter (hidden when minimized) ──────────── -->
      <div v-if="!isMinimized" class="px-3 pt-3 pb-2 border-b border-theme-border space-y-2">
        <FormSearch
          ref="searchInputRef"
          v-model="searchQuery"
          :debounce="0"
          placeholder="Search components..."
          @keydown.enter="navigateToFirstMatch"
          @keydown.esc="searchQuery = ''"
        />

        <div class="flex items-center justify-between px-0.5">
          <span class="text-[10px] text-slate-400">
            {{ activeCount }} active
          </span>
          <button
            type="button"
            @click="hideComingSoon = !hideComingSoon"
            class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md transition-colors cursor-pointer"
            :class="hideComingSoon
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-theme-hover'"
          >
            <Icon :name="hideComingSoon ? 'tick-02' : 'filter'" class="text-[11px]" />
            <span>Active only</span>
          </button>
        </div>
      </div>

      <!-- ─── Navigation ────────────────────────────────────────── -->
      <nav
        ref="navContainerRef"
        class="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-5 scrollbar-thin pb-24"
      >
        <div v-if="filteredMenuGroups.length === 0" class="px-2 py-8 text-center text-xs text-slate-400">
          No components match "{{ searchQuery }}"
        </div>

        <div v-for="(group, gIdx) in filteredMenuGroups" :key="gIdx">
          <!-- Group label -->
          <p
            class="sidebar-group-text mb-1.5 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 select-none whitespace-nowrap"
          >
            {{ group.label }}
          </p>

          <!-- Menu items -->
          <div class="space-y-0.5">
            <template v-for="(menu, mIdx) in group.menus" :key="mIdx">
              <UiTooltip
                :content="isDisabled(menu) ? `${menu.label} (Coming Soon)` : menu.label"
                position="right"
                :disabled="!isMinimized"
                block
                teleport
              >
                <NuxtLink
                  v-if="!isDisabled(menu)"
                  :to="menu.path!"
                  class="menu-item group relative flex items-center px-2 py-2 rounded-xl text-sm transition-colors duration-200 cursor-pointer"
                  :class="isActive(menu.path!) ? 'menu-active' : 'menu-inactive'"
                  :title="!isMinimized ? menu.label : undefined"
                  @click="$emit('close')"
                >
                  <!-- Icon -->
                  <div class="shrink-0 flex items-center justify-center w-6 h-6 relative">
                    <Icon :name="menu.icon" class="text-base" />
                  </div>

                  <!-- Label -->
                  <span
                    class="sidebar-text flex-1 truncate font-medium text-left"
                    :class="isMinimized ? 'minimize' : ''"
                  >
                    {{ menu.label }}
                  </span>

                  <!-- Active indicator dot -->
                  <span
                    v-if="isActive(menu.path!)"
                    class="sidebar-dot shrink-0 w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 ml-auto"
                  />
                </NuxtLink>

                <div
                  v-else
                  class="menu-item menu-disabled group relative flex items-center px-2 py-2 rounded-xl text-sm cursor-not-allowed opacity-75 dark:opacity-40 select-none"
                  :title="!isMinimized ? `${menu.label} (Coming Soon)` : undefined"
                >
                  <!-- Icon -->
                  <div class="shrink-0 flex items-center justify-center w-6 h-6 relative">
                    <Icon :name="menu.icon" class="text-base" />
                  </div>

                  <!-- Label -->
                  <span
                    class="sidebar-text flex-1 truncate font-medium text-left"
                    :class="isMinimized ? 'minimize' : ''"
                  >
                    {{ menu.label }}
                  </span>

                  <!-- Lock icon -->
                  <span
                    v-if="!isMinimized"
                    class="shrink-0 text-slate-400 dark:text-slate-500 ml-auto flex items-center justify-center text-xs"
                  >
                    <Icon name="lock" class="text-xs" />
                  </span>
                </div>
              </UiTooltip>
            </template>
          </div>
        </div>
      </nav>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onBeforeUnmount } from 'vue'

export interface MenuItem {
  label: string
  icon: string
  path?: string
}

export interface MenuGroup {
  label: string
  menus: MenuItem[]
}

withDefaults(defineProps<{
  isOpen?: boolean
}>(), {
  isOpen: false
})

defineEmits<{
  (e: 'close'): void
}>()

const route = useRoute()
const { isMinimized, toggleMinimize } = useSidebar()
const navContainerRef = ref<HTMLElement | null>(null)
const searchInputRef = ref<{ focus: () => void; select: () => void } | null>(null)
const searchQuery = ref('')
const hideComingSoon = ref(false)

const isDisabled = (menu: MenuItem) => !menu.path || menu.path === '#'
const isActive = (path: string) => route.path === path

const activeCount = computed(() =>
  menuGroups.reduce((sum, g) => sum + g.menus.filter((m) => !isDisabled(m)).length, 0)
)

const filteredMenuGroups = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return menuGroups
    .map((group) => ({
      ...group,
      menus: group.menus.filter((m) => {
        if (hideComingSoon.value && isDisabled(m)) return false
        if (!q) return true
        return m.label.toLowerCase().includes(q) || group.label.toLowerCase().includes(q)
      })
    }))
    .filter((g) => g.menus.length > 0)
})

const navigateToFirstMatch = () => {
  for (const group of filteredMenuGroups.value) {
    const firstActive = group.menus.find((m) => !isDisabled(m))
    if (firstActive?.path) {
      navigateTo(firstActive.path)
      searchQuery.value = ''
      return
    }
  }
}

const focusSearch = async () => {
  if (isMinimized.value) toggleMinimize()
  await nextTick()
  searchInputRef.value?.focus()
  searchInputRef.value?.select()
}

const handleGlobalKeydown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    focusSearch()
  }
}

const scrollToActiveMenu = async (smooth = false) => {
  await nextTick()
  const activeEl = navContainerRef.value?.querySelector('.menu-active') as HTMLElement | null
  if (activeEl) {
    activeEl.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' })
  }
}

watch(() => route.path, () => {
  scrollToActiveMenu(true)
})

onMounted(() => {
  scrollToActiveMenu(false)
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('playground:focus-search', focusSearch)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('playground:focus-search', focusSearch)
})

const menuGroups: MenuGroup[] = [
  {
    label: 'Overview',
    menus: [
      { label: 'Dashboard', icon: 'dashboard-square-01', path: '/' }
    ]
  },
  {
    label: 'Form Components',
    menus: [
      { label: 'FormInput', icon: 'pencil-edit-02', path: '/form/input' },
      { label: 'FormSearch', icon: 'search-01', path: '/form/search' },
      { label: 'FormSelect', icon: 'menu-square', path: '/form/select' },
      { label: 'FormPhoneInput', icon: 'call', path: '/form/phone-input' },
      { label: 'FormDatePicker', icon: 'calendar-03', path: '/form/date-picker' },
      { label: 'FormDateRange', icon: 'calendar-favorite-01', path: '/form/date-range' },
      { label: 'FormTimePicker', icon: 'clock-01', path: '/form/time-picker' },
      { label: 'FormTextarea', icon: 'note', path: '/form/textarea' },
      { label: 'FormRichTextarea', icon: 'quill-write-02', path: '/form/rich-textarea' },
      { label: 'FormCheckbox', icon: 'checkmark-square-02', path: '/form/checkbox' },
      { label: 'FormRadio', icon: 'record', path: '/form/radio' },
      { label: 'FormSwitch', icon: 'toggle-on', path: '/form/switch' },
      { label: 'FormSlider', icon: 'sliders-horizontal', path: '/form/slider' },
      { label: 'FormNumber', icon: 'calculate', path: '/form/number' },
      { label: 'FormPassword', icon: 'lock-password', path: '/form/password' },
      { label: 'FormFile', icon: 'attachment', path: '/form/file' },
      { label: 'FormAudio', icon: 'mic-01', path: '/form/audio' },
      { label: 'FormCombobox', icon: 'filter-mail-square', path: '/form/combobox' },
      { label: 'FormChipInput', icon: 'tags', path: '/form/chip-input' },
      { label: 'FormPinInput', icon: 'security-password', path: '/form/pin-input' },
      { label: 'FormRating', icon: 'star', path: '/form/rating' },
      { label: 'FormColorPicker', icon: 'paint-board', path: '/form/color-picker' }
    ]
  },
  {
    label: 'UI Components',
    menus: [
      { label: 'UiModal', icon: 'browser', path: '/ui/modal' },
      { label: 'UiButton', icon: 'cursor-01', path: '/ui/button' },
      { label: 'UiTooltip', icon: 'bubble-chat-notification', path: '/ui/tooltip' },
      { label: 'UiDropdownMenu', icon: 'menu-02', path: '/ui/dropdown-menu' },
      { label: 'UiConfirmDialog', icon: 'alert-02', path: '/ui/confirm-dialog' },
      { label: 'UiLoadingOverlay', icon: 'loading-01', path: '/ui/loading-overlay' },
      { label: 'UiAvatar', icon: 'user', path: '/ui/avatar' },
      { label: 'UiToaster', icon: 'notification-01', path: '/ui/toaster' },
      { label: 'UiTabs', icon: 'dashboard-square-01', path: '/ui/tabs' },
      { label: 'UiCounter', icon: 'chart-increase', path: '/ui/counter' },
      { label: 'UiAudioPlayer', icon: 'volume-high', path: '/ui/audio-player' },
      { label: 'UiBadge', icon: 'tag-01', path: '/ui/badge' },
      { label: 'UiAlert', icon: 'information-circle', path: '/ui/alert' },
      { label: 'UiSkeleton', icon: 'loading-02', path: '/ui/skeleton' },
      { label: 'UiEmptyState', icon: 'inbox', path: '/ui/empty-state' },
      { label: 'UiProgress', icon: 'chart-bar-line', path: '/ui/progress' },
      { label: 'UiAccordion', icon: 'menu-collapse', path: '/ui/accordion' },
      { label: 'UiBreadcrumb', icon: 'arrow-right-01', path: '/ui/breadcrumb' },
      { label: 'UiCard', icon: 'credit-card', path: '/ui/card' },
      { label: 'UiImageCropperModal', icon: 'crop', path: '/ui/image-cropper' }
    ]
  },
  {
    label: 'Charts',
    menus: [
      { label: 'AreaChart', icon: 'chart-line-data-01', path: '/ui/chart-area' },
      { label: 'BarChart', icon: 'chart-column', path: '/ui/chart-bar' },
      { label: 'LineChart', icon: 'chart-increase', path: '/ui/chart-line' },
      { label: 'Pie & Donut', icon: 'pie-chart', path: '/ui/chart-pie' },
      { label: 'SparklineChart', icon: 'activity-01', path: '/ui/chart-sparkline' },
      { label: 'RadarChart', icon: 'chart-radar', path: '/ui/chart-radar' }
    ]
  },
  {
    label: 'Layout & Blocks',
    menus: [
      { label: 'UiPageContainer', icon: 'layout-03', path: '/ui/page-container' },
      { label: 'UiPageHeader', icon: 'layout-01', path: '/ui/page-header' },
      { label: 'UiSearchFilterPanel', icon: 'filter-edit', path: '/ui/search-filter-panel' },
      { label: 'UiActiveFilters', icon: 'filter', path: '/ui/active-filters' }
    ]
  },
  {
    label: 'Core & Utilities',
    menus: [
      { label: 'Table', icon: 'layout-table-02', path: '#' },
      { label: 'Icon (Hugeicons)', icon: 'star', path: '#' },
      { label: 'Label', icon: 'text', path: '#' },
      { label: 'Formatters', icon: 'code-circle', path: '#' }
    ]
  }
]
</script>

<style scoped lang="scss">
.sidebar-root {
  width: 16rem;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar-group-text {
  opacity: 1;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar-minimized {
  width: 4.7rem;

  .sidebar-group-text {
    opacity: 0;
  }
}

.sidebar-text {
  display: block;
  max-width: 200px;
  opacity: 1;
  overflow: hidden;
  white-space: nowrap;
  transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-left: 12px;

  &.minimize {
    max-width: 0px;
    margin-left: 0px;
    opacity: 0;
  }
}

.sidebar-minimized .sidebar-dot {
  display: none;
}

.menu-item {
  overflow: hidden;
}

.menu-active {
  background-color: rgb(236 253 245);
  color: rgb(5 150 105);
}

.menu-active:hover {
  background-color: rgb(209 250 229);
}

:is(.dark) .menu-active {
  background-color: rgb(6 78 59 / 0.4);
  color: rgb(52 211 153);
}

:is(.dark) .menu-active:hover {
  background-color: rgb(6 78 59 / 0.6);
}

.menu-inactive {
  color: rgb(71 85 105);
}

.menu-inactive:hover {
  background-color: rgb(248 250 252);
  color: rgb(15 23 42);
}

.menu-disabled {
  color: rgb(148 163 184 / 0.7);
}

:is(.dark) .menu-disabled {
  color: rgb(71 85 105 / 0.7);
}

:is(.dark) .menu-inactive {
  color: rgb(148 163 184);
}

:is(.dark) .menu-inactive:hover {
  background-color: var(--bg-hover);
  color: rgb(241 245 249);
}

.sidebar-minimized .menu-item {
  justify-content: center;
}
</style>

