<template>
  <UiModal
    :open="open"
    size="md"
    :show-close-button="false"
    :fullscreen-on-mobile="false"
    body-class="!p-0 !overflow-hidden flex-1 min-h-0 flex flex-col"
    @update:open="emit('update:open', $event)"
  >
    <div class="flex flex-col flex-1 min-h-0">
      <!-- Search Input Header -->
      <div class="flex items-center gap-2.5 px-4 py-3 border-b border-theme-border shrink-0">
        <Icon name="search-01" class="text-slate-400 text-base shrink-0" />
        <input
          ref="inputRef"
          v-model="query"
          type="text"
          autofocus
          placeholder="Search components, charts, templates, docs..."
          class="flex-1 bg-transparent text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          @keydown.esc="emit('update:open', false)"
        />
        <button
          v-if="query"
          type="button"
          class="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          @click="query = ''"
        >
          <Icon name="cancel-01" class="text-xs" />
        </button>
        <kbd class="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-theme-app border border-theme-border rounded">
          ESC
        </kbd>
      </div>

      <!-- Single Scrollable Results List -->
      <div class="flex-1 min-h-0 max-h-[45dvh] sm:max-h-[380px] overflow-y-auto overscroll-contain touch-pan-y p-2 space-y-3">
        <div v-if="flatMatches.length === 0" class="py-12 text-center text-xs text-slate-400">
          No results found for "{{ query }}"
        </div>

        <div v-for="group in groupedMatches" :key="group.label" class="space-y-1">
          <div class="flex items-center justify-between px-2.5 pt-1">
            <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {{ group.label }}
            </p>
            <button
              v-if="group.label === 'Recent'"
              type="button"
              class="text-[10px] font-medium text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
              @click="clearRecents"
            >
              Clear
            </button>
          </div>
          <button
            v-for="item in group.items"
            :key="`${group.label}-${item.path}`"
            :data-cmd-key="`${group.label}-${item.path}`"
            type="button"
            class="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer"
            :class="flatMatches[activeIndex]?.key === `${group.label}-${item.path}`
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover'"
            @mouseenter="activeIndex = flatMatches.findIndex(m => m.key === `${group.label}-${item.path}`)"
            @click="navigateToItem(item.path)"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <Icon :name="group.label === 'Recent' ? 'clock-01' : item.icon" class="text-sm shrink-0 opacity-75" />
              <span class="truncate">{{ item.label }}</span>
            </div>
            <span class="text-[10px] font-mono text-slate-400 shrink-0">{{ item.path }}</span>
          </button>
        </div>
      </div>

      <!-- Footer Hints -->
      <div class="px-4 py-2 border-t border-theme-border bg-slate-50/70 dark:bg-theme-app/60 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
        <div class="flex items-center gap-3">
          <span><kbd class="font-mono">↑↓</kbd> Navigate</span>
          <span><kbd class="font-mono">↵</kbd> Open</span>
        </div>
        <span>{{ flatMatches.length }} items</span>
      </div>
    </div>
  </UiModal>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const RECENT_STORAGE_KEY = 'nuxt-ui:recent-searches'
const MAX_RECENTS = 5

const router = useRouter()
const query = ref('')
const activeIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const recentPaths = ref<string[]>([])

const catalog = [
  { group: 'Overview', label: 'Dashboard', icon: 'dashboard-square-01', path: '/' },
  { group: 'Overview', label: 'Documentation', icon: 'book-open-01', path: '/docs' },
  { group: 'Form Components', label: 'FormInput', icon: 'pencil-edit-02', path: '/form/input' },
  { group: 'Form Components', label: 'FormSearch', icon: 'search-01', path: '/form/search' },
  { group: 'Form Components', label: 'FormSelect', icon: 'menu-square', path: '/form/select' },
  { group: 'Form Components', label: 'FormPhoneInput', icon: 'call', path: '/form/phone-input' },
  { group: 'Form Components', label: 'FormDatePicker', icon: 'calendar-03', path: '/form/date-picker' },
  { group: 'Form Components', label: 'FormDateRange', icon: 'calendar-favorite-01', path: '/form/date-range' },
  { group: 'Form Components', label: 'FormMonthPicker', icon: 'calendar-02', path: '/form/month-picker' },
  { group: 'Form Components', label: 'FormTimePicker', icon: 'clock-01', path: '/form/time-picker' },
  { group: 'Form Components', label: 'FormTextarea', icon: 'text-align-left', path: '/form/textarea' },
  { group: 'Form Components', label: 'FormRichTextarea', icon: 'text-font', path: '/form/rich-textarea' },
  { group: 'Form Components', label: 'FormCheckbox', icon: 'checkmark-square-02', path: '/form/checkbox' },
  { group: 'Form Components', label: 'FormRadio', icon: 'radio-button', path: '/form/radio' },
  { group: 'Form Components', label: 'FormSwitch', icon: 'toggle-on', path: '/form/switch' },
  { group: 'Form Components', label: 'FormSlider', icon: 'sliders-horizontal', path: '/form/slider' },
  { group: 'Form Components', label: 'FormNumber', icon: 'calculator', path: '/form/number' },
  { group: 'Form Components', label: 'FormPassword', icon: 'lock-password', path: '/form/password' },
  { group: 'Form Components', label: 'FormFile', icon: 'file-attachment', path: '/form/file' },
  { group: 'Form Components', label: 'FormAudio', icon: 'mic-01', path: '/form/audio' },
  { group: 'Form Components', label: 'FormPinInput', icon: 'pin-code', path: '/form/pin-input' },
  { group: 'Form Components', label: 'FormRating', icon: 'star', path: '/form/rating' },
  { group: 'Form Components', label: 'FormColorPicker', icon: 'paint-board', path: '/form/color-picker' },
  { group: 'UI Components', label: 'UiAppBar', icon: 'layout-top', path: '/ui/app-bar' },
  { group: 'UI Components', label: 'UiNavbar', icon: 'layout-01', path: '/ui/navbar' },
  { group: 'UI Components', label: 'UiModal', icon: 'browser', path: '/ui/modal' },
  { group: 'UI Components', label: 'UiButton', icon: 'cursor-01', path: '/ui/button' },
  { group: 'UI Components', label: 'UiButtonGroup', icon: 'layout-grid', path: '/ui/button-group' },
  { group: 'UI Components', label: 'UiTooltip', icon: 'bubble-chat-notification', path: '/ui/tooltip' },
  { group: 'UI Components', label: 'UiDropdownMenu', icon: 'menu-02', path: '/ui/dropdown-menu' },
  { group: 'UI Components', label: 'UiConfirmDialog', icon: 'alert-02', path: '/ui/confirm-dialog' },
  { group: 'UI Components', label: 'UiLoadingOverlay', icon: 'loading-01', path: '/ui/loading-overlay' },
  { group: 'UI Components', label: 'UiAvatar', icon: 'user', path: '/ui/avatar' },
  { group: 'UI Components', label: 'UiToaster', icon: 'notification-01', path: '/ui/toaster' },
  { group: 'UI Components', label: 'UiTabs', icon: 'dashboard-square-01', path: '/ui/tabs' },
  { group: 'UI Components', label: 'UiCounter', icon: 'chart-increase', path: '/ui/counter' },
  { group: 'UI Components', label: 'UiAudioPlayer', icon: 'volume-high', path: '/ui/audio-player' },
  { group: 'UI Components', label: 'UiBadge', icon: 'tag-01', path: '/ui/badge' },
  { group: 'UI Components', label: 'UiAlert', icon: 'information-circle', path: '/ui/alert' },
  { group: 'UI Components', label: 'UiSkeleton', icon: 'loading-02', path: '/ui/skeleton' },
  { group: 'UI Components', label: 'UiEmptyState', icon: 'inbox', path: '/ui/empty-state' },
  { group: 'UI Components', label: 'UiProgress', icon: 'chart-bar-line', path: '/ui/progress' },
  { group: 'UI Components', label: 'UiAccordion', icon: 'menu-collapse', path: '/ui/accordion' },
  { group: 'UI Components', label: 'UiBreadcrumb', icon: 'arrow-right-01', path: '/ui/breadcrumb' },
  { group: 'UI Components', label: 'UiCard', icon: 'credit-card', path: '/ui/card' },
  { group: 'UI Components', label: 'UiCarousel', icon: 'image-02', path: '/ui/carousel' },
  { group: 'UI Components', label: 'UiImageCropperModal', icon: 'crop', path: '/ui/image-cropper' },
  { group: 'Charts', label: 'AreaChart', icon: 'chart-line-data-01', path: '/ui/chart-area' },
  { group: 'Charts', label: 'BarChart', icon: 'chart-column', path: '/ui/chart-bar' },
  { group: 'Charts', label: 'LineChart', icon: 'chart-increase', path: '/ui/chart-line' },
  { group: 'Charts', label: 'Pie & Donut', icon: 'pie-chart', path: '/ui/chart-pie' },
  { group: 'Charts', label: 'SparklineChart', icon: 'activity-01', path: '/ui/chart-sparkline' },
  { group: 'Charts', label: 'RadarChart', icon: 'chart-radar', path: '/ui/chart-radar' },
  { group: 'Layout & Blocks', label: 'UiPageContainer', icon: 'layout-03', path: '/ui/page-container' },
  { group: 'Layout & Blocks', label: 'UiPageHeader', icon: 'layout-01', path: '/ui/page-header' },
  { group: 'Layout & Blocks', label: 'UiSearchFilterPanel', icon: 'filter-edit', path: '/ui/search-filter-panel' },
  { group: 'Layout & Blocks', label: 'UiActiveFilters', icon: 'filter', path: '/ui/active-filters' },
  { group: 'Layout & Blocks', label: 'UiCalendar', icon: 'calendar-03', path: '/ui/calendar' },
  { group: 'Core & Utilities', label: 'Table', icon: 'layout-table-02', path: '/core/table' },
  { group: 'Core & Utilities', label: 'Confetti', icon: 'sparkles', path: '/core/confetti' },
  { group: 'Core & Utilities', label: 'Sortable', icon: 'drag-drop-vertical', path: '/core/sortable' },
  { group: 'Core & Utilities', label: 'Icon (Hugeicons)', icon: 'star', path: '/core/icon' },
  { group: 'Core & Utilities', label: 'Formatters', icon: 'code-circle', path: '/core/formatters' },
  { group: 'Templates', label: 'Product Management', icon: 'package', path: '/templates/products' },
  { group: 'Templates', label: 'User Profile', icon: 'user', path: '/templates/profile' },
  { group: 'Templates', label: 'Settings', icon: 'settings-02', path: '/templates/settings' },
  { group: 'Templates', label: 'Blank Canvas', icon: 'layers-01', path: '/templates/blank' }
]

const loadRecents = () => {
  if (!import.meta.client) return
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    recentPaths.value = Array.isArray(parsed) ? parsed.filter(p => typeof p === 'string') : []
  } catch {
    recentPaths.value = []
  }
}

const saveRecent = (path: string) => {
  const next = [path, ...recentPaths.value.filter(p => p !== path)].slice(0, MAX_RECENTS)
  recentPaths.value = next
  if (import.meta.client) {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next))
    } catch {}
  }
}

const clearRecents = () => {
  recentPaths.value = []
  if (import.meta.client) {
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY)
    } catch {}
  }
}

const groupedMatches = computed(() => {
  const q = query.value.trim().toLowerCase()
  const groups: { label: string; items: typeof catalog }[] = []

  // When query is empty, show Recent searches at the very top
  if (!q && recentPaths.value.length > 0) {
    const recentItems = recentPaths.value
      .map(path => catalog.find(c => c.path === path))
      .filter((item): item is (typeof catalog)[number] => Boolean(item))
    if (recentItems.length > 0) {
      groups.push({ label: 'Recent', items: recentItems })
    }
  }

  const filtered = q
    ? catalog.filter(i => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q) || i.path.toLowerCase().includes(q))
    : catalog

  const map = new Map<string, typeof catalog>()
  for (const item of filtered) {
    if (!map.has(item.group)) map.set(item.group, [])
    map.get(item.group)!.push(item)
  }
  for (const [label, items] of map.entries()) {
    groups.push({ label, items })
  }

  return groups
})

const flatMatches = computed(() => {
  return groupedMatches.value.flatMap(g =>
    g.items.map(item => ({ ...item, key: `${g.label}-${item.path}` }))
  )
})

watch(query, () => { activeIndex.value = 0 })

watch(() => props.open, (isOpen) => {
  if (isOpen) {
    loadRecents()
    query.value = ''
    activeIndex.value = 0
    const focusSearchInput = () => {
      if (props.open) {
        inputRef.value?.focus({ preventScroll: true })
      }
    }
    nextTick(() => {
      focusSearchInput()
      if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(focusSearchInput)
      }
      setTimeout(focusSearchInput, 60)
    })
  }
})

const scrollActiveIntoView = () => {
  nextTick(() => {
    const active = flatMatches.value[activeIndex.value]
    if (!active || !import.meta.client) return
    const el = document.querySelector(`[data-cmd-key="${CSS.escape(active.key)}"]`) as HTMLElement | null
    el?.scrollIntoView({ block: 'nearest' })
  })
}

const moveSelection = (delta: number) => {
  const total = flatMatches.value.length
  if (total === 0) return
  activeIndex.value = (activeIndex.value + delta + total) % total
  scrollActiveIntoView()
}

const navigateToItem = (path: string) => {
  saveRecent(path)
  emit('update:open', false)
  router.push(path)
}

const selectActive = () => {
  const item = flatMatches.value[activeIndex.value]
  if (item) navigateToItem(item.path)
}

// Global shortcuts + keyboard navigation while modal is open
const handleKeydown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    emit('update:open', !props.open)
    return
  }
  if (e.altKey && e.key.toLowerCase() === 's') {
    e.preventDefault()
    emit('update:open', true)
    return
  }
  if (!props.open) return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    moveSelection(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    moveSelection(-1)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    selectActive()
  }
}

onMounted(() => {
  loadRecents()
  if (import.meta.client) window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener('keydown', handleKeydown)
})
</script>
