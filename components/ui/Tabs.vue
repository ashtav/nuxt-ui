<template>
  <!-- Scrollable Strip (when truncate=false) -->
  <div
    v-if="!truncate"
    ref="mobileContainerRef"
    class="relative flex items-center gap-1 w-full overflow-x-auto scrollbar-none select-none"
    :class="variant === 'underline' && bordered ? 'border-b border-slate-200 dark:border-theme-border' : ''"
    @wheel="handleScrollWheel"
  >
    <!-- Sliding Active Indicator (Scrollable Strip) -->
    <span
      aria-hidden="true"
      class="pointer-events-none absolute left-0"
      :class="[
        variant === 'underline'
          ? 'bottom-0 h-0.5 bg-theme-primary rounded-t-sm z-10'
          : 'top-0 rounded-lg bg-slate-100 dark:bg-theme-hover z-0',
        mobilePillReady ? 'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''
      ]"
      :style="variant === 'underline' ? { opacity: mobilePillStyle.opacity, width: mobilePillStyle.width, transform: mobilePillStyle.transform } : mobilePillStyle"
    />
    <button
      v-for="(option, idx) in options"
      :key="'scroll-' + option.value"
      :ref="el => { if (el) mobileTabRefs[idx] = el as HTMLButtonElement }"
      type="button"
      :aria-label="option.label || option.tooltip || option.value"
      :title="option.tooltip"
      @click="selectScrollTab(option.value, idx)"
      class="text-xs font-medium rounded-lg capitalize transition-colors duration-200 whitespace-nowrap relative z-10 cursor-pointer inline-flex items-center gap-1.5"
      :class="[
        !option.label && getTabCount(option) === null ? 'px-2.5' : 'px-3.5',
        variant === 'underline' ? 'py-2.5' : 'py-1.5',
        expandedButtonClass,
        modelValue === option.value
          ? 'text-theme-primary font-semibold'
          : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
      ]"
    >
      <Icon v-if="option.icon" :name="option.icon" class="text-[14px] shrink-0" />
      <span v-if="option.label" :class="expanded ? 'truncate' : ''">{{ option.label }}</span>
      <span
        v-if="getTabCount(option) !== null"
        class="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none transition-colors"
        :class="modelValue === option.value
          ? 'bg-theme-primary/10 dark:bg-theme-primary/15 text-theme-primary '
          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'"
      >
        {{ getTabCount(option) }}
      </span>
      <span v-if="option.badge === true" class="absolute top-1 right-1 flex h-2 w-2">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
      </span>
    </button>
  </div>

  <!-- Auto-Truncating Responsive Tabs with More dropdown (all screen sizes when truncate=true) -->
  <div
    v-else
    ref="containerRef"
    class="flex relative items-center gap-1 w-full select-none"
    :class="variant === 'underline' && bordered ? 'border-b border-slate-200 dark:border-theme-border' : ''"
  >
    <!-- Sliding Active Indicator (Desktop / Truncate) -->
    <span
      aria-hidden="true"
      class="pointer-events-none absolute left-0"
      :class="[
        variant === 'underline'
          ? 'bottom-0 h-0.5 bg-theme-primary rounded-t-sm z-10'
          : 'top-0 rounded-lg bg-slate-100 dark:bg-theme-hover z-0',
        desktopPillReady ? 'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''
      ]"
      :style="variant === 'underline' ? { opacity: desktopPillStyle.opacity, width: desktopPillStyle.width, transform: desktopPillStyle.transform } : desktopPillStyle"
    />
    <!-- Tab buttons (always rendered, but hidden via CSS class if they overflow) -->
    <button
      v-for="(option, idx) in options"
      :key="'desktop-' + option.value"
      :ref="el => { if (el) tabRefs[idx] = el as HTMLButtonElement }"
      type="button"
      :aria-label="option.label || option.tooltip || option.value"
      :title="option.tooltip"
      @click="selectTab(option.value)"
      class="text-xs font-medium rounded-lg capitalize transition-colors duration-200 whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5"
      :class="[
        !option.label && getTabCount(option) === null ? 'px-2.5' : 'px-3.5',
        variant === 'underline' ? 'py-2.5' : 'py-1.5',
        expandedButtonClass,
        modelValue === option.value
          ? 'text-theme-primary font-semibold'
          : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200',
        idx >= visibleCount ? 'invisible absolute top-0 left-0 pointer-events-none -z-10' : 'relative z-10'
      ]"
    >
      <Icon v-if="option.icon" :name="option.icon" class="text-[14px] shrink-0" />
      <span v-if="option.label" :class="expanded ? 'truncate' : ''">{{ option.label }}</span>
      <span
        v-if="getTabCount(option) !== null"
        class="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none transition-colors"
        :class="modelValue === option.value
          ? 'bg-theme-primary/10 dark:bg-theme-primary/15 text-theme-primary '
          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'"
      >
        {{ getTabCount(option) }}
      </span>
      <span v-if="option.badge === true" class="absolute top-1 right-1 flex h-2 w-2">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
      </span>
    </button>

    <!-- More Dropdown Button (Teleported via UiDropdownMenu so it never gets clipped by overflow-hidden parents) -->
    <div v-show="dropdownOptions.length > 0" ref="dropdownRef" class="relative z-10 shrink-0">
      <UiDropdownMenu :options="moreDropdownItems" align="right" width="w-48" teleport v-slot="{ open }">
        <button
          type="button"
          class="px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors duration-200 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          :class="[
            isDropdownActive
              ? 'text-theme-primary font-semibold'
              : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
          ]"
        >
          <span>{{ dropdownButtonLabel }}</span>
          <i class="hgi hgi-stroke hgi-arrow-down-01 text-[10px] transition-transform duration-200"
            :class="{ 'rotate-180': open }"></i>
        </button>
      </UiDropdownMenu>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'

interface TabOption {
  label?: string
  value: string
  icon?: string
  tooltip?: string
  badge?: boolean | number | string
  count?: number | string
}

const getTabCount = (option: TabOption): number | string | null => {
  if (option.count !== undefined && option.count !== null && option.count !== '') return option.count
  if (typeof option.badge === 'number' || (typeof option.badge === 'string' && option.badge !== '')) return option.badge
  return null
}

const props = withDefaults(defineProps<{
  options: TabOption[]
  /** Visual style: 'pill' (segmented background) or 'underline' (bottom indicator bar) */
  variant?: 'pill' | 'underline'
  /** When true, overflowing tabs collapse into a More dropdown. When false, tabs scroll horizontally with auto-centering on click. */
  truncate?: boolean
  /** Shows bottom hairline border for underline variant */
  bordered?: boolean
  /** Expand tabs to equal widths. Use 'mobile' to expand only on mobile (< 640px) without stretching on desktop. */
  expanded?: boolean | 'mobile'
}>(), {
  variant: 'pill',
  truncate: true,
  bordered: true,
  expanded: false
})

const expandedButtonClass = computed(() => {
  if (props.expanded === true) return 'flex-1 basis-0 min-w-0 justify-center'
  if (props.expanded === 'mobile') return 'flex-1 basis-0 min-w-0 justify-center sm:flex-none sm:basis-auto sm:justify-start'
  return 'shrink-0'
})

const modelValue = defineModel<string>({ required: true })

const containerRef = ref<HTMLDivElement | null>(null)
const mobileContainerRef = ref<HTMLDivElement | null>(null)
const dropdownRef = ref<HTMLDivElement | null>(null)
const tabRefs = ref<HTMLButtonElement[]>([])
const mobileTabRefs = ref<HTMLButtonElement[]>([])

const desktopPillReady = ref(false)
const desktopPillStyle = ref<Record<string, string>>({ opacity: '0', width: '0px', height: '0px', transform: 'translateX(0px)' })
const mobilePillReady = ref(false)
const mobilePillStyle = ref<Record<string, string>>({ opacity: '0', width: '0px', height: '0px', transform: 'translateX(0px)' })

const updatePills = (animate = true) => {
  const activeIdx = props.options.findIndex(o => o.value === modelValue.value)

  // Desktop pill
  const desktopTarget: HTMLElement | null = isDropdownActive.value
    ? dropdownRef.value
    : (activeIdx >= 0 && activeIdx < visibleCount.value ? (tabRefs.value[activeIdx] || null) : null)

  if (desktopTarget && desktopTarget.offsetWidth > 0) {
    if (!animate) desktopPillReady.value = false
    desktopPillStyle.value = {
      opacity: '1',
      width: `${desktopTarget.offsetWidth}px`,
      height: `${desktopTarget.offsetHeight}px`,
      transform: `translateX(${desktopTarget.offsetLeft}px)`
    }
    if (!animate) {
      requestAnimationFrame(() => { desktopPillReady.value = true })
    }
  } else {
    desktopPillStyle.value = { opacity: '0', width: '0px', height: '0px', transform: 'translateX(0px)' }
  }

  // Mobile pill
  const mobileTarget = activeIdx >= 0 ? (mobileTabRefs.value[activeIdx] || null) : null
  if (mobileTarget && mobileTarget.offsetWidth > 0) {
    if (!animate) mobilePillReady.value = false
    mobilePillStyle.value = {
      opacity: '1',
      width: `${mobileTarget.offsetWidth}px`,
      height: `${mobileTarget.offsetHeight}px`,
      transform: `translateX(${mobileTarget.offsetLeft}px)`
    }
    if (!animate) {
      requestAnimationFrame(() => { mobilePillReady.value = true })
    }
  }
}

const visibleCount = ref(props.options.length)
const isOpen = ref(false)

// Options that are currently hidden/moved into the dropdown
const dropdownOptions = computed(() => {
  return props.options.slice(visibleCount.value)
})

const moreDropdownItems = computed(() => {
  return dropdownOptions.value.map(opt => {
    const count = getTabCount(opt)
    return {
      label: opt.label || opt.tooltip || opt.value,
      icon: opt.icon,
      checked: modelValue.value === opt.value,
      badge: count !== null ? count : undefined,
      onClick: () => selectDropdownTab(opt.value)
    }
  })
})

// Check if any active tab is inside the dropdown
const isDropdownActive = computed(() => {
  return dropdownOptions.value.some(opt => opt.value === modelValue.value)
})

// Dynamic label for the dropdown button
const dropdownButtonLabel = computed(() => {
  if (isDropdownActive.value) {
    const activeOpt = dropdownOptions.value.find(opt => opt.value === modelValue.value)
    return activeOpt ? (activeOpt.label || activeOpt.tooltip || activeOpt.value) : 'More'
  }
  return 'More'
})

const selectTab = (val: string) => {
  modelValue.value = val
  isOpen.value = false
}

const centerScrollTab = (idx: number, behavior: ScrollBehavior = 'smooth') => {
  const container = mobileContainerRef.value
  const target = mobileTabRefs.value[idx]
  if (!container || !target) return
  const scrollLeft = target.offsetLeft - (container.clientWidth / 2) + (target.offsetWidth / 2)
  container.scrollTo({ left: scrollLeft, behavior })
}

const selectScrollTab = (val: string, idx: number) => {
  modelValue.value = val
  isOpen.value = false
  nextTick(() => centerScrollTab(idx, 'smooth'))
}

const handleScrollWheel = (e: WheelEvent) => {
  const container = mobileContainerRef.value
  if (!container || container.scrollWidth <= container.clientWidth) return
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    container.scrollLeft += e.deltaY
    e.preventDefault()
  }
}

const selectDropdownTab = (val: string) => {
  modelValue.value = val
  isOpen.value = false
}

const toggleDropdown = (e: Event) => {
  e.stopPropagation()
  isOpen.value = !isOpen.value
}

// Logic to calculate how many tabs fit in the container
const calculateLayout = () => {
  if (!containerRef.value) return

  const isCurrentlyExpanded = props.expanded === true || (props.expanded === 'mobile' && typeof window !== 'undefined' && window.innerWidth < 640)
  if (isCurrentlyExpanded) {
    visibleCount.value = props.options.length
    nextTick(() => updatePills(true))
    return
  }

  const containerWidth = containerRef.value.clientWidth
  if (containerWidth === 0) return

  const tabWidths = tabRefs.value.map(el => el ? el.getBoundingClientRect().width + 4 : 0) // 4px gap
  const dropdownBtnWidth = isDropdownActive.value ? 140 : 80

  const totalWidth = tabWidths.reduce((sum, w) => sum + w, 0)

  // Kalau semua tab muat tanpa perlu dropdown sama sekali, tampilkan semua
  if (totalWidth <= containerWidth) {
    visibleCount.value = props.options.length
    nextTick(() => updatePills(true))
    return
  }

  // Kalau tidak muat, baru hitung berapa yang muat sambil reserve ruang untuk tombol "More"
  let accumulatedWidth = 0
  let fitIndex = 0

  for (let i = 0; i < tabWidths.length; i++) {
    const nextWidth = accumulatedWidth + (tabWidths[i] ?? 0)
    if (nextWidth <= containerWidth - dropdownBtnWidth) {
      accumulatedWidth = nextWidth
      fitIndex = i + 1
    } else {
      break
    }
  }

  visibleCount.value = Math.max(1, fitIndex)
  nextTick(() => updatePills(true))
}

// Click outside handler
const handleClickOutside = (e: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

// Resize Observer to trigger layout calculation
let resizeObserver: ResizeObserver | null = null
let mobileResizeObserver: ResizeObserver | null = null

onMounted(() => {
  nextTick(() => {
    calculateLayout()
    nextTick(() => updatePills(false))
  })

  // Recalculate setelah font selesai load
  if (document.fonts) {
    document.fonts.ready.then(() => {
      calculateLayout()
    })
  }

  window.addEventListener('click', handleClickOutside)

  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      calculateLayout()
    })
    resizeObserver.observe(containerRef.value)
  }

  if (mobileContainerRef.value) {
    mobileResizeObserver = new ResizeObserver(() => {
      updatePills(true)
    })
    mobileResizeObserver.observe(mobileContainerRef.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('click', handleClickOutside)
  if (resizeObserver) {
    resizeObserver.disconnect()
  }
  if (mobileResizeObserver) {
    mobileResizeObserver.disconnect()
  }
})

watch(mobileContainerRef, (el) => {
  if (mobileResizeObserver) {
    mobileResizeObserver.disconnect()
    mobileResizeObserver = null
  }
  if (el) {
    mobileResizeObserver = new ResizeObserver(() => {
      updatePills(true)
    })
    mobileResizeObserver.observe(el)
    nextTick(() => updatePills(false))
  }
})

watch(containerRef, (el) => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (el) {
    resizeObserver = new ResizeObserver(() => {
      calculateLayout()
    })
    resizeObserver.observe(el)
    nextTick(() => {
      calculateLayout()
      nextTick(() => updatePills(false))
    })
  }
})

// Recalculate on options, truncate, expanded, or modelValue change
watch([() => props.options, () => props.truncate, () => props.expanded, () => modelValue.value], () => {
  nextTick(() => {
    if (props.truncate) {
      calculateLayout()
    } else {
      updatePills(true)
      const activeIdx = props.options.findIndex(o => o.value === modelValue.value)
      if (activeIdx >= 0) centerScrollTab(activeIdx, 'smooth')
    }
  })
}, { deep: true })
</script>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.15s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
</style>
