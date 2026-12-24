<template>
  <div
    ref="containerRef"
    class="px-4 sm:px-6 lg:px-8 mx-auto transition-colors duration-300 relative"
    :class="[maxWidthClass, hasFab ? 'pb-24 md:pb-6 lg:pb-8' : 'pb-4 sm:pb-6 lg:pb-8']"
  >
    <!-- Mobile Pull-to-Refresh Indicator (Touch / Mobile Devices) -->
    <div
      v-if="isPullEnabled"
      aria-live="polite"
      class="md:hidden overflow-hidden flex items-end justify-center pointer-events-none select-none will-change-[height,opacity]"
      :class="isDragging ? '' : 'transition-[height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'"
      :style="{
        height: `${indicatorHeight}px`,
        opacity: indicatorOpacity
      }"
    >
      <div
        class="mb-1 p-[1.5px] rounded-full will-change-transform"
        :class="isDragging ? '' : 'transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'"
        :style="pillBorderStyle"
      >
        <div
          class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-theme-card text-xs font-semibold transition-colors duration-150"
          :class="
            isDone || isReadyToRefresh || isBusy
              ? 'text-theme-primary'
              : 'text-slate-500 dark:text-slate-400'
          "
        >
        <!-- Done Checkmark -->
        <svg v-if="isDone" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 text-theme-primary shrink-0">
          <path d="M20 6 9 17l-5-5" />
        </svg>

        <!-- Spinning Loader -->
        <svg v-else-if="isBusy" class="animate-spin h-3.5 w-3.5 text-theme-primary shrink-0" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>

        <!-- Radial Pull Progress Ring + Arrow -->
        <span v-else class="relative inline-flex items-center justify-center w-4 h-4 shrink-0">
          <svg class="w-4 h-4 -rotate-90" viewBox="0 0 20 20">
            <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2" class="opacity-20" />
            <circle
              cx="10"
              cy="10"
              r="8"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              :stroke-dasharray="50.26"
              :stroke-dashoffset="50.26 * (1 - pullRatio)"
              class="text-theme-primary"
            />
          </svg>
        </span>

        <span :class="isReadyToRefresh && !isBusy && !isDone ? 'animate-[pulse_0.7s_ease-in-out_infinite]' : ''">{{ statusLabel }}</span>
        </div>
      </div>
    </div>

    <div class="pt-4 sm:pt-6 lg:pt-8 space-y-3.5 sm:space-y-6 lg:space-y-8">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, provide, watch, onMounted, onBeforeUnmount } from 'vue'

const hasFab = ref(false)
provide('uiPageContainerRegisterFab', (active: boolean) => {
  hasFab.value = active
})

const props = withDefaults(defineProps<{
  /** Async or sync handler invoked when user pulls down to refresh on mobile */
  onRefresh?: () => Promise<any> | any
  /** Explicitly toggle pull-to-refresh (auto-enabled when onRefresh is passed) */
  pullToRefresh?: boolean
  /** Optional external loading state */
  refreshing?: boolean
  /** Max container width preset */
  maxWidth?: '1600' | '7xl' | 'full'
  pullLabel?: string
  releaseLabel?: string
  refreshingLabel?: string
  doneLabel?: string
}>(), {
  onRefresh: undefined,
  pullToRefresh: true,
  refreshing: false,
  maxWidth: '1600',
  pullLabel: 'Pull to refresh',
  releaseLabel: 'Release to refresh',
  refreshingLabel: 'Refreshing...',
  doneLabel: 'Updated'
})

const THRESHOLD = 58
const MAX_PULL = 92
const RESTING_HEIGHT = 52

const containerRef = ref<HTMLElement | null>(null)
const pullDistance = ref(0)
const isDragging = ref(false)
const isInternalRefreshing = ref(false)
const isDone = ref(false)

let touchTracking = false
let pullLocked = false
let hapticFired = false
let startX = 0
let startY = 0
let doneTimer: ReturnType<typeof setTimeout> | null = null

const maxWidthClass = computed(() => {
  if (props.maxWidth === 'full') return 'max-w-full'
  if (props.maxWidth === '7xl') return 'max-w-7xl'
  return 'max-w-[1600px]'
})

const isPullEnabled = computed(() => Boolean(props.pullToRefresh && props.onRefresh))
// Visual indicator only shows when refresh was triggered via pull-to-refresh (never during initial page load)
const isBusy = computed(() => isInternalRefreshing.value)
const isLoadingBlocked = computed(() => Boolean(isInternalRefreshing.value || props.refreshing))
const pullRatio = computed(() => Math.min(1, Math.max(0, pullDistance.value / THRESHOLD)))
const isReadyToRefresh = computed(() => pullDistance.value >= THRESHOLD)

const indicatorHeight = computed(() => {
  if (isDone.value) return RESTING_HEIGHT
  if (isBusy.value) return Math.max(RESTING_HEIGHT, pullDistance.value)
  return pullDistance.value
})

const indicatorOpacity = computed(() => {
  if (isBusy.value || isDone.value) return 1
  if (pullDistance.value <= 2) return 0
  return Math.min(1, Math.pow(pullDistance.value / (THRESHOLD * 0.75), 1.15))
})

const pillBorderStyle = computed(() => {
  const ratio = (isBusy.value || isDone.value) ? 1 : pullRatio.value
  const deg = Math.round(ratio * 3600) / 10
  return {
    background: `conic-gradient(from 0deg, var(--primary, #10b981) ${deg}deg, var(--border-default, #e2e8f0) ${deg}deg)`
  }
})

const statusLabel = computed(() => {
  if (isDone.value) return props.doneLabel
  if (isBusy.value) return props.refreshingLabel
  if (isReadyToRefresh.value) return props.releaseLabel
  return props.pullLabel
})

watch(isReadyToRefresh, (ready) => {
  if (ready && isDragging.value && !hapticFired) {
    hapticFired = true
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(12)
    }
  }
})

const hasScrolledAncestor = (target: EventTarget | null): boolean => {
  let el = target as HTMLElement | null
  const root = containerRef.value
  while (el && el !== root && el !== document.body) {
    if (el.scrollTop > 0) {
      const style = window.getComputedStyle(el)
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') return true
    }
    el = el.parentElement
  }
  return false
}

const isBlockedByOverlay = (target: EventTarget | null): boolean => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true
  if (window.innerWidth >= 768) return true
  if (document.documentElement.style.overflow === 'hidden') return true
  if (Number((window as any).__activeModalsCount || 0) > 0) return true
  const el = target as HTMLElement | null
  if (el?.closest('[role="dialog"], [data-no-pull-refresh]')) return true
  return false
}

const handleTouchStart = (e: TouchEvent) => {
  if (!isPullEnabled.value || isLoadingBlocked.value || isDone.value) return
  if (e.touches.length !== 1 || window.scrollY > 2) return
  if (isBlockedByOverlay(e.target) || hasScrolledAncestor(e.target)) return

  const touch = e.touches[0]
  if (!touch) return
  touchTracking = true
  pullLocked = false
  hapticFired = false
  startX = touch.clientX
  startY = touch.clientY
}

const handleTouchMove = (e: TouchEvent) => {
  if (!touchTracking || isLoadingBlocked.value) return
  const touch = e.touches[0]
  if (!touch) return

  const dx = touch.clientX - startX
  const dy = touch.clientY - startY

  if (!pullLocked) {
    if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) {
      touchTracking = false
      return
    }
    if (dy > 8) {
      pullLocked = true
      isDragging.value = true
    }
  }

  if (pullLocked) {
    e.preventDefault()
    // Subtract deadzone (8px) so pull starts cleanly from 0px without an initial jump
    const effectiveDy = Math.max(0, dy - 8)
    // Rubber-band iOS-like asymptotic resistance curve (subpixel-smooth)
    pullDistance.value = MAX_PULL * (1 - Math.exp(-effectiveDy / 160))
  }
}

const triggerRefresh = async () => {
  if (!props.onRefresh || isInternalRefreshing.value) return
  isInternalRefreshing.value = true
  pullDistance.value = RESTING_HEIGHT
  try {
    await props.onRefresh()
    isInternalRefreshing.value = false
    isDone.value = true
    if (doneTimer) clearTimeout(doneTimer)
    doneTimer = setTimeout(() => {
      isDone.value = false
      pullDistance.value = 0
    }, 550)
  } catch {
    isInternalRefreshing.value = false
    pullDistance.value = 0
  }
}

const handleTouchEnd = () => {
  if (!touchTracking) return
  touchTracking = false
  isDragging.value = false

  if (pullLocked && isReadyToRefresh.value) {
    triggerRefresh()
  } else {
    pullDistance.value = 0
  }
  pullLocked = false
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: false })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true })
  }
})

onBeforeUnmount(() => {
  if (doneTimer) clearTimeout(doneTimer)
  if (typeof window !== 'undefined') {
    window.removeEventListener('touchstart', handleTouchStart)
    window.removeEventListener('touchmove', handleTouchMove)
    window.removeEventListener('touchend', handleTouchEnd)
    window.removeEventListener('touchcancel', handleTouchEnd)
  }
})

defineExpose({ triggerRefresh })
</script>
