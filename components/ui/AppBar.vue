<template>
  <header
    class="w-full transition-colors"
    :class="[
      sticky ? 'sticky top-0' : 'relative',
      blur ? 'bg-white/85 dark:bg-theme-card/85 backdrop-blur-md' : 'bg-white dark:bg-theme-card',
      bordered ? 'border-b border-theme-border' : '',
      elevated ? 'shadow-sm' : '',
      safeAreaTop ? 'pt-[env(safe-area-inset-top,0px)]' : ''
    ]"
    :style="sticky ? { zIndex: String(zIndex) } : undefined"
  >
    <div
      class="relative h-14 px-3 sm:px-4 gap-2"
      :class="(centerTitle && !searching) ? 'grid grid-cols-[1fr_minmax(0,auto)_1fr] items-center' : 'flex items-center justify-between'"
    >
      <!-- Left: Leading / Back Button (smoothly expands when showBack is false & searching opens) -->
      <div class="flex items-center min-w-0" :class="(centerTitle && !searching) ? 'justify-start' : 'flex-1 min-w-0'">
        <slot name="leading" :searching="searching" :close-search="closeSearch">
          <div
            v-if="hasLeadingButton || searchable"
            class="shrink-0 overflow-hidden transition-all duration-200 ease-out"
            :class="(searching || hasLeadingButton) ? 'w-9 mr-1.5 opacity-100 translate-x-0' : 'w-0 mr-0 opacity-0 -translate-x-2 pointer-events-none'"
          >
            <button
              type="button"
              :aria-label="searching ? 'Close search' : (showBack || !!backTo ? 'Go back' : 'Menu')"
              :tabindex="(searching || hasLeadingButton) ? 0 : -1"
              @click="handleLeadingClick"
              class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary cursor-pointer"
            >
              <Icon :name="searching ? backIcon : (leadingIcon || backIcon)" class="text-lg" />
            </button>
          </div>
        </slot>

        <!-- Non-centered Title OR Active Inline Search Input -->
        <div v-if="!centerTitle || searching" class="relative flex-1 min-w-0 flex items-center">
          <Transition
            enter-active-class="transition-all duration-200 ease-out"
            enter-from-class="opacity-0 translate-x-2"
            enter-to-class="opacity-100 translate-x-0"
            leave-active-class="transition-all duration-150 ease-in absolute inset-y-0 left-0 right-0 flex items-center pointer-events-none"
            leave-from-class="opacity-100 translate-x-0"
            leave-to-class="opacity-0 translate-x-2"
          >
            <div v-if="searching" class="w-full min-w-0">
              <div
                class="flex h-9 w-full items-center gap-2 rounded-lg transition-shadow"
                :class="transparentSearch
                  ? 'bg-transparent border-transparent px-1'
                  : 'border border-theme-input bg-slate-50 dark:bg-theme-input px-2.5 focus-within:ring-2 focus-within:ring-theme-primary focus-within:border-theme-primary'"
              >
                <Icon
                  name="search-01"
                  class="shrink-0 text-sm text-slate-400 dark:text-slate-500 pointer-events-none"
                />
                <input
                  ref="searchInputRef"
                  v-model="search"
                  type="text"
                  :placeholder="searchPlaceholder"
                  @keydown.esc.stop.prevent="closeSearch"
                  @keydown.enter.prevent="emit('search-submit', search)"
                  class="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
                />
                <button
                  v-if="search"
                  type="button"
                  aria-label="Clear search"
                  @click="clearSearch"
                  class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <Icon name="cancel-01" class="text-xs" />
                </button>
              </div>
            </div>
          </Transition>

          <!-- Left-aligned Title & Subtitle (glides left-to-right smoothly when search opens) -->
          <Transition
            enter-active-class="transition-all duration-200 ease-out"
            enter-from-class="opacity-0 -translate-x-3"
            enter-to-class="opacity-100 translate-x-0"
            leave-active-class="transition-all duration-200 ease-out absolute inset-y-0 left-0 right-0 flex flex-col justify-center pointer-events-none"
            leave-from-class="opacity-100 translate-x-0"
            leave-to-class="opacity-0 translate-x-4"
          >
            <div v-if="!searching && !centerTitle" class="min-w-0 w-full pl-0.5">
              <slot name="title">
                <h1 v-if="title" class="text-base font-bold text-slate-900 dark:text-white truncate leading-tight">
                  {{ title }}
                </h1>
                <p v-if="subtitle" class="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5">
                  {{ subtitle }}
                </p>
              </slot>
            </div>
          </Transition>
        </div>
      </div>

      <!-- Center Title (true-centered via 3-column grid; slides left & fades when search opens) -->
      <Transition
        enter-active-class="transition-all duration-200 ease-out"
        enter-from-class="opacity-0 -translate-x-8"
        enter-to-class="opacity-100 translate-x-0"
        leave-active-class="transition-all duration-200 ease-out absolute inset-y-0 left-0 right-0 flex flex-col items-center justify-center pointer-events-none"
        leave-from-class="opacity-100 translate-x-0"
        leave-to-class="opacity-0 -translate-x-10"
      >
        <div v-if="centerTitle && !searching" class="min-w-0 text-center px-2">
          <slot name="title">
            <h1 v-if="title" class="text-base font-bold text-slate-900 dark:text-white truncate leading-tight">
              {{ title }}
            </h1>
            <p v-if="subtitle" class="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5">
              {{ subtitle }}
            </p>
          </slot>
        </div>
      </Transition>

      <!-- Right: Search Trigger + Actions -->
      <div class="flex items-center gap-1.5" :class="(centerTitle && !searching) ? 'justify-end' : 'shrink-0'">
        <!-- Search Icon Trigger -->
        <UiTooltip v-if="searchable && !searching" content="Search" position="bottom">
          <button
            type="button"
            aria-label="Search"
            @click="openSearch"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary cursor-pointer"
          >
            <Icon name="search-01" class="text-[16px]" />
          </button>
        </UiTooltip>

        <!-- Action Buttons (mirrors UiModal actions API) -->
        <template v-for="(action, idx) in visibleActions" :key="idx">
          <UiDropdownMenu
            v-if="(action.children && action.children.length > 0) || (action.options && action.options.length > 0)"
            :options="action.children || action.options || []"
            align="right"
            teleport
          >
            <UiTooltip :content="action.tooltip" position="bottom">
              <button
                type="button"
                :disabled="action.disabled || action.loading"
                class="relative inline-flex h-8 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
                :class="getActionButtonClass(action)"
              >
                <Icon v-if="action.icon" :name="action.icon" class="text-[16px]" />
                <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
                <span
                  v-if="action.badge !== undefined && action.badge !== null && action.badge !== '' && action.badge !== 0"
                  class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white"
                >
                  {{ action.badge }}
                </span>
              </button>
            </UiTooltip>
          </UiDropdownMenu>

          <UiTooltip v-else :content="action.tooltip" position="bottom">
            <button
              type="button"
              :disabled="action.disabled || action.loading"
              @click="action.onclick ? action.onclick($event) : action.onClick?.($event)"
              class="relative inline-flex h-8 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
              :class="getActionButtonClass(action)"
            >
              <svg v-if="action.loading" class="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <Icon v-else-if="action.icon" :name="action.icon" class="text-[16px]" />
              <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
              <span
                v-if="action.badge !== undefined && action.badge !== null && action.badge !== '' && action.badge !== 0"
                class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white"
              >
                {{ action.badge }}
              </span>
            </button>
          </UiTooltip>
        </template>

        <!-- Custom Actions Slot -->
        <slot name="actions" :searching="searching" />
      </div>
    </div>

    <!-- Built-in Tabs Strip (mirrors UiTabs UI/UX) -->
    <div
      v-if="tabs && tabs.length > 0"
      class="px-3 sm:px-4"
      :class="[
        tabsBorderTop ? 'border-t border-theme-border' : '',
        tabsVariant === 'pill' ? (tabsBorderTop ? 'py-2' : 'pb-2') : ''
      ]"
    >
      <UiTabs
        v-model="activeTab"
        :options="tabs"
        :variant="tabsVariant"
        :truncate="tabsTruncate"
        :bordered="false"
      />
    </div>

    <!-- Optional Bottom Slot (e.g. tabs or filter strip inside sticky AppBar) -->
    <div v-if="$slots.bottom">
      <slot name="bottom" />
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { DropdownItem } from './DropdownMenu.vue'

export interface AppBarAction {
  icon?: string
  tooltip?: string
  label?: string
  variant?: 'primary' | 'secondary' | 'danger'
  badge?: number | string
  onclick?: (event: MouseEvent) => void
  onClick?: (event: MouseEvent) => void
  disabled?: boolean
  loading?: boolean
  show?: boolean
  children?: DropdownItem[]
  options?: DropdownItem[]
}

export interface AppBarTab {
  label?: string
  value: string
  icon?: string
  tooltip?: string
  badge?: boolean | number | string
  count?: number | string
}

interface Props {
  title?: string
  subtitle?: string
  showBack?: boolean
  backTo?: string
  backIcon?: string
  leadingIcon?: string
  centerTitle?: boolean
  searchable?: boolean
  searchPlaceholder?: string
  transparentSearch?: boolean
  clearSearchOnClose?: boolean
  actions?: AppBarAction[]
  tabs?: AppBarTab[]
  tabsVariant?: 'pill' | 'underline'
  tabsTruncate?: boolean
  tabsBorderTop?: boolean
  sticky?: boolean
  bordered?: boolean
  blur?: boolean
  elevated?: boolean
  safeAreaTop?: boolean
  zIndex?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  subtitle: '',
  showBack: false,
  backTo: '',
  backIcon: 'arrow-left-02',
  leadingIcon: '',
  centerTitle: false,
  searchable: false,
  searchPlaceholder: 'Search...',
  transparentSearch: false,
  clearSearchOnClose: true,
  actions: () => [],
  tabs: () => [],
  tabsVariant: 'underline',
  tabsTruncate: true,
  tabsBorderTop: false,
  sticky: true,
  bordered: true,
  blur: true,
  elevated: false,
  safeAreaTop: false,
  zIndex: '30',
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'leading-click'): void
  (e: 'search-submit', query: string): void
  (e: 'search-clear'): void
}>()

const search = defineModel<string>('search', { default: '' })
const searching = defineModel<boolean>('searching', { default: false })
const activeTab = defineModel<string>('tab', { default: '' })

watch(
  () => props.tabs,
  (nextTabs) => {
    if (nextTabs && nextTabs.length > 0 && !nextTabs.some((t) => t.value === activeTab.value)) {
      activeTab.value = nextTabs[0]!.value
    }
  },
  { immediate: true }
)

const searchInputRef = ref<HTMLInputElement | null>(null)

const visibleActions = computed(() =>
  (props.actions || []).filter((action) => action && action.show !== false)
)

const getActionButtonClass = (action: AppBarAction) => {
  if (action.variant === 'primary') {
    return 'px-3 gap-1.5 rounded-lg text-xs font-semibold bg-theme-primary hover:bg-theme-primary-hover text-white cursor-pointer shadow-xs'
  }
  if (action.label) {
    return 'px-2.5 gap-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-theme-input dark:hover:bg-theme-hover dark:text-slate-200 border border-slate-200/80 dark:border-theme-border cursor-pointer'
  }
  if (action.variant === 'danger') {
    return 'w-8 rounded-lg text-slate-500 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer'
  }
  return 'w-8 rounded-lg text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-theme-hover cursor-pointer'
}

const hasLeadingButton = computed(() => props.showBack || !!props.backTo || !!props.leadingIcon)

const handleBack = () => {
  emit('back')
  if (props.backTo) {
    navigateTo(props.backTo)
  }
}

const handleLeadingClick = () => {
  if (searching.value) {
    closeSearch()
    return
  }
  if (props.showBack || props.backTo) {
    handleBack()
    return
  }
  emit('leading-click')
}

const openSearch = () => {
  searching.value = true
  nextTick(() => {
    searchInputRef.value?.focus()
  })
}

watch(searching, (val) => {
  if (val) {
    nextTick(() => {
      searchInputRef.value?.focus()
    })
  }
})

const clearSearch = () => {
  search.value = ''
  emit('search-clear')
  nextTick(() => {
    searchInputRef.value?.focus()
  })
}

const closeSearch = () => {
  searching.value = false
  if (props.clearSearchOnClose && search.value) {
    search.value = ''
    emit('search-clear')
  }
}

defineExpose({
  openSearch,
  closeSearch,
})
</script>

