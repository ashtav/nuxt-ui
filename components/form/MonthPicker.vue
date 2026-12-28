<template>
  <div class="flex flex-col gap-1 w-full">
    <!-- Label -->
    <label
      v-if="label"
      :for="triggerId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start"
    >
      <span>{{ label }}</span>
      <span v-if="required && !readonly" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Month Stepper Control (matches FormInput / FormNumber sizing & styling) -->
    <div
      ref="rootRef"
      class="relative flex h-11 sm:h-9 w-full items-center rounded-lg border transition-all focus-within:ring-2"
      :class="[
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        readonly ? 'cursor-default select-none focus-within:ring-0 focus-within:border-theme-input' : '',
        error
          ? 'border-red-500 dark:border-red-500 focus-within:ring-red-500 focus-within:border-red-500 bg-red-50/10 dark:bg-red-950/10'
          : 'border-theme-input bg-theme-input focus-within:ring-theme-primary focus-within:border-theme-primary'
      ]"
    >
      <!-- Clickable Month & Year Label (left-aligned, opens Month/Year popover) -->
      <button
        :id="triggerId"
        ref="triggerRef"
        type="button"
        :disabled="disabled"
        :aria-readonly="readonly || undefined"
        :aria-expanded="open"
        :tabindex="readonly ? -1 : undefined"
        @click="toggleOpen"
        @keydown="handleKeyDown"
        class="flex h-full flex-1 min-w-0 items-center justify-between gap-2 pl-3 pr-2 text-base sm:text-sm font-medium text-slate-900 dark:text-white transition-colors focus:outline-none truncate"
        :class="[
          readonly ? 'cursor-default select-none' : 'cursor-pointer hover:text-theme-primary'
        ]"
      >
        <span class="inline-flex items-center gap-2 min-w-0">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span class="truncate">{{ formattedMonthYear }}</span>
        </span>
        <svg
          v-if="!readonly"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-150"
          :class="open ? 'rotate-180 text-theme-primary' : ''"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <!-- Suffix Controls: United Stepper Group [< | >] matching FormNumber -->
      <div
        v-if="!readonly"
        class="shrink-0 mr-[3px] h-9 sm:h-7 flex items-center rounded-md border border-slate-200 dark:border-theme-border bg-slate-100/80 dark:bg-theme-card overflow-hidden shadow-2xs select-none"
      >
        <!-- Previous Month Button -->
        <button
          type="button"
          :disabled="disabled || isPrevDisabled"
          @click="goToPrevMonth"
          title="Previous month"
          aria-label="Previous month"
          class="flex h-full w-9 sm:w-7 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 active:bg-slate-300 dark:hover:bg-theme-hover transition-colors disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer focus:outline-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
            stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <!-- Vertical Separator Line -->
        <div class="w-px h-3.5 bg-slate-200 dark:bg-theme-border shrink-0"></div>

        <!-- Next Month Button -->
        <button
          type="button"
          :disabled="disabled || isNextDisabled"
          @click="goToNextMonth"
          title="Next month"
          aria-label="Next month"
          class="flex h-full w-9 sm:w-7 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 active:bg-slate-300 dark:hover:bg-theme-hover transition-colors disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer focus:outline-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
            stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Month & Year Picker Popover / Mobile Bottom Sheet (matches FormDatePicker UI/UX) -->
    <Teleport to="body">
      <!-- Mobile Bottom Sheet Backdrop -->
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="open && isMobileSheet"
          @click="closePopover"
          @wheel.prevent
          @touchmove.prevent
          :style="(isSheetDragging || isSheetDismissing) ? backdropDragStyle : undefined"
          class="fixed inset-0 z-[10040] bg-slate-950/60 dark:bg-black/75"
          :class="isSheetDragging ? '' : 'transition-opacity duration-200 ease-out'"
        />
      </Transition>

      <Transition
        :enter-active-class="isMobileSheet ? 'transition ease-out duration-250' : 'transition ease-out duration-100'"
        :enter-from-class="isMobileSheet ? 'opacity-0 translate-y-8' : 'opacity-0 scale-95'"
        :enter-to-class="isMobileSheet ? 'opacity-100 translate-y-0' : 'opacity-100 scale-100'"
        :leave-active-class="isMobileSheet ? 'transition ease-in duration-200' : 'transition ease-in duration-75'"
        :leave-from-class="isMobileSheet ? 'opacity-100 translate-y-0' : 'opacity-100 scale-100'"
        :leave-to-class="isMobileSheet ? 'opacity-0 translate-y-8' : 'opacity-0 scale-95'"
      >
        <div
          v-if="open"
          ref="popoverRef"
          @touchstart="onSheetBodyTouchStart"
          @touchmove="onSheetBodyTouchMove"
          @touchend="onSheetBodyTouchEnd"
          @touchcancel="onSheetBodyTouchEnd"
          class="fixed z-[10050] border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card"
          :class="[
            isMobileSheet
              ? 'inset-x-3 bottom-3 mx-auto max-w-md rounded-2xl shadow-2xl p-4 overscroll-contain will-change-transform'
              : 'rounded-lg shadow-lg p-2.5',
            isMobileSheet && !isSheetDragging ? 'transition-transform duration-200 ease-out' : ''
          ]"
          :style="isMobileSheet ? sheetDragStyle : popoverStyle"
        >
          <!-- Draggable Mobile Sheet Handle -->
          <div
            v-if="isMobileSheet && !showYearSelector"
            class="-mx-4 -mt-4 pt-3 pb-2.5 px-4 flex justify-center touch-none cursor-grab active:cursor-grabbing select-none"
            @touchstart.stop.passive="onSheetHandleTouchStart"
            @touchmove.stop="onSheetBodyTouchMove"
            @touchend.stop="onSheetBodyTouchEnd"
            @touchcancel.stop="onSheetBodyTouchEnd"
            @mousedown.stop="onSheetHandleMouseDown"
          >
            <div class="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
          </div>

          <!-- Navigation Header (Year Prev/Next & Clickable Year Pill) -->
          <div v-if="!showYearSelector" class="flex items-center justify-between mb-2">
            <button
              type="button"
              @click="goToPrevViewYear"
              :disabled="viewYear <= effectiveMinYear"
              :class="isMobileSheet ? 'h-9 w-9' : 'h-6 w-6'"
              class="inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="isMobileSheet ? 'h-5 w-5' : 'h-3.5 w-3.5'">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              @click="openYearSelector"
              :class="isMobileSheet ? 'text-sm px-3 py-1' : 'text-xs px-2.5 py-0.5'"
              class="font-semibold text-slate-800 dark:text-slate-100 hover:text-theme-primary transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-theme-hover flex items-center gap-1 cursor-pointer"
            >
              <span>{{ viewYear }}</span>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transition-transform"
                :class="isMobileSheet ? 'h-4 w-4' : 'h-3 w-3'">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              @click="goToNextViewYear"
              :disabled="viewYear >= effectiveMaxYear"
              :class="isMobileSheet ? 'h-9 w-9' : 'h-6 w-6'"
              class="inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="isMobileSheet ? 'h-5 w-5' : 'h-3.5 w-3.5'">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <!-- Unified Calendar Body -->
          <div
            class="overflow-hidden transition-[height] duration-200 ease-out"
            :class="showYearSelector ? (isMobileSheet ? '-mx-4 -mt-4 rounded-t-2xl' : '-mx-2.5 -mt-2.5 rounded-t-lg') : ''"
          >
            <!-- Year Selector Grid (Edge-to-edge 4-col scrollable grid with floating top-center toggle, matching FormDatePicker) -->
            <div
              v-if="showYearSelector"
              :style="isMobileSheet && mobileYearHeight ? { height: `${mobileYearHeight}px` } : undefined"
              class="relative border-b border-theme-border"
            >
              <!-- Floating Absolute Top-Center Year Toggle -->
              <button
                type="button"
                @click="showYearSelector = false"
                :class="isMobileSheet ? 'top-2.5 text-sm px-3 py-1' : 'top-2 text-xs px-2.5 py-1'"
                class="absolute left-1/2 -translate-x-1/2 z-20 rounded-full font-semibold text-slate-800 dark:text-slate-100 hover:text-theme-primary bg-white/85 dark:bg-theme-card/90 backdrop-blur-md border border-theme-primary shadow-xs flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>{{ viewYear }}</span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="rotate-180"
                  :class="isMobileSheet ? 'h-4 w-4' : 'h-3 w-3'">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              <div
                ref="yearContainerRef"
                class="dp-year-scroll bg-white dark:bg-theme-card overflow-y-auto"
                :class="isMobileSheet ? 'pt-11 pb-6 h-full' : 'pt-10 pb-5 max-h-[210px]'"
              >
                <div class="grid grid-cols-4 gap-px bg-slate-200 dark:bg-theme-border border-t border-slate-200 dark:border-theme-border">
                  <button
                    v-for="year in yearsList"
                    :key="year"
                    type="button"
                    :data-active-year="year === viewYear ? 'true' : undefined"
                    @click="selectYear(year)"
                    class="text-center transition-colors font-medium cursor-pointer"
                    :class="[
                      isMobileSheet ? 'py-3 text-sm' : 'py-2 text-[13px]',
                      year === viewYear
                        ? 'bg-theme-primary text-white font-semibold dark:text-white'
                        : 'bg-white dark:bg-theme-card text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-theme-hover'
                    ]"
                  >
                    {{ year }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Month Selector Grid (3x4 1px Grid Border Matrix matching FormDatePicker) -->
            <div
              v-else
              class="grid grid-cols-3 gap-px bg-slate-200 dark:bg-theme-border rounded-lg border border-slate-200 dark:border-theme-border overflow-hidden"
            >
              <button
                v-for="(mLabel, idx) in shortMonthNames"
                :key="idx"
                type="button"
                :disabled="isMonthDisabled(viewYear, idx + 1)"
                @click="selectMonth(viewYear, idx + 1)"
                :class="[
                  isMobileSheet ? 'py-3 text-sm' : 'py-2.5 text-xs',
                  viewYear === parsedValue.year && idx + 1 === parsedValue.month
                    ? 'bg-theme-primary text-white font-semibold dark:text-white z-10 shadow-xs'
                    : isMonthDisabled(viewYear, idx + 1)
                      ? 'bg-slate-50 dark:bg-theme-app/50 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                      : viewYear === nowYear && idx + 1 === nowMonth
                        ? 'bg-theme-primary/10 dark:bg-theme-primary/15 text-theme-primary font-semibold hover:bg-theme-primary/10 dark:hover:bg-emerald-950/50'
                        : 'bg-white dark:bg-theme-card text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-theme-hover'
                ]"
                class="text-center transition-colors font-medium flex flex-col items-center justify-center relative cursor-pointer disabled:cursor-not-allowed"
              >
                <span>{{ mLabel }}</span>
                <span
                  v-if="viewYear === nowYear && idx + 1 === nowMonth && !(viewYear === parsedValue.year && idx + 1 === parsedValue.month)"
                  class="absolute bottom-1 w-1 h-1 rounded-full bg-theme-primary"
                />
              </button>
            </div>
          </div>

          <!-- Footer (matching FormDatePicker) -->
          <div
            v-if="showCurrent"
            ref="footerRef"
            :class="[
              isMobileSheet ? '-mx-4 px-4' : '-mx-2.5 px-2.5',
              !showYearSelector
                ? (isMobileSheet ? 'mt-2 pt-4 border-t border-theme-border' : 'mt-2 pt-2 border-t border-theme-border')
                : (isMobileSheet ? 'pt-4' : 'pt-2')
            ]"
            class="flex gap-2"
          >
            <button
              type="button"
              :disabled="isMonthDisabled(nowYear, nowMonth)"
              @click="goToCurrentMonth"
              :class="isMobileSheet ? 'py-2.5 text-sm' : 'py-1.5 text-xs'"
              class="flex-1 rounded-lg bg-slate-100 dark:bg-theme-hover text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-200 dark:hover:bg-theme-border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              This Month
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Error message display -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>

    <!-- Hint / Help Text -->
    <span v-else-if="hint || $slots.hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      <slot name="hint">{{ hint }}</slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, useId, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useBottomSheetDrag } from '../../composables/useBottomSheetDrag'

interface Props {
  modelValue?: string | null
  label?: string
  hint?: string
  required?: boolean
  readonly?: boolean
  disabled?: boolean
  error?: string | boolean
  /** Minimum selectable month in 'YYYY-MM' format */
  min?: string
  /** Maximum selectable month in 'YYYY-MM' format */
  max?: string
  /** Minimum selectable year when min is not set */
  minYear?: number
  /** Maximum selectable year when max is not set */
  maxYear?: number
  /** BCP 47 locale tag used for month formatting (e.g. 'en-US', 'id-ID') */
  locale?: string
  /** Display month as full name ('long') or abbreviated ('short') */
  monthFormat?: 'long' | 'short'
  /** Show bottom sheet on mobile viewports (< 768px) */
  mobileSheet?: boolean
  /** Show quick "This Month" footer action */
  showCurrent?: boolean
}

const now = new Date()
const nowYear = now.getFullYear()
const nowMonth = now.getMonth() + 1

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  label: '',
  hint: '',
  required: false,
  readonly: false,
  disabled: false,
  error: false,
  min: undefined,
  max: undefined,
  minYear: 1970,
  maxYear: 2100,
  locale: 'en-US',
  monthFormat: 'long',
  mobileSheet: true,
  showCurrent: true
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const triggerId = useId()
const rootRef = ref<HTMLDivElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const popoverRef = ref<HTMLDivElement | null>(null)
const yearContainerRef = ref<HTMLDivElement | null>(null)
const footerRef = ref<HTMLDivElement | null>(null)

const open = ref(false)
const showYearSelector = ref(false)
const viewYear = ref(nowYear)
const mobileYearHeight = ref<number | null>(null)
const popoverStyle = ref<Record<string, string>>({})
const isMobileViewport = ref(false)

const isMobileSheet = computed(() => props.mobileSheet && isMobileViewport.value)

const pad = (n: number) => String(n).padStart(2, '0')
const formatYearMonth = (year: number, month: number) => `${year}-${pad(month)}`

const parseYearMonth = (val?: string | null): { year: number; month: number } | null => {
  if (!val || typeof val !== 'string') return null
  const match = val.trim().match(/^(\d{4})-(\d{1,2})/)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return null
  return { year, month }
}

const parsedValue = computed(() => {
  return parseYearMonth(props.modelValue) ?? { year: nowYear, month: nowMonth }
})

const parsedMin = computed(() => parseYearMonth(props.min))
const parsedMax = computed(() => parseYearMonth(props.max))

const effectiveMinYear = computed(() => parsedMin.value ? parsedMin.value.year : props.minYear)
const effectiveMaxYear = computed(() => parsedMax.value ? parsedMax.value.year : props.maxYear)

const yearsList = computed(() => {
  const start = effectiveMinYear.value
  const end = Math.max(start, effectiveMaxYear.value)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

const toMonthIndex = (year: number, month: number) => year * 12 + (month - 1)

const clampMonth = (year: number, month: number): { year: number; month: number } => {
  let idx = toMonthIndex(year, month)
  const minIdx = parsedMin.value
    ? toMonthIndex(parsedMin.value.year, parsedMin.value.month)
    : toMonthIndex(effectiveMinYear.value, 1)
  const maxIdx = parsedMax.value
    ? toMonthIndex(parsedMax.value.year, parsedMax.value.month)
    : toMonthIndex(effectiveMaxYear.value, 12)

  if (idx < minIdx) idx = minIdx
  if (idx > maxIdx) idx = maxIdx

  return {
    year: Math.floor(idx / 12),
    month: (idx % 12) + 1
  }
}

const isMonthDisabled = (year: number, month: number) => {
  const idx = toMonthIndex(year, month)
  const minIdx = parsedMin.value
    ? toMonthIndex(parsedMin.value.year, parsedMin.value.month)
    : toMonthIndex(effectiveMinYear.value, 1)
  const maxIdx = parsedMax.value
    ? toMonthIndex(parsedMax.value.year, parsedMax.value.month)
    : toMonthIndex(effectiveMaxYear.value, 12)
  return idx < minIdx || idx > maxIdx
}

const isPrevDisabled = computed(() => {
  const prev = parsedValue.value.month === 1
    ? { year: parsedValue.value.year - 1, month: 12 }
    : { year: parsedValue.value.year, month: parsedValue.value.month - 1 }
  return isMonthDisabled(prev.year, prev.month)
})

const isNextDisabled = computed(() => {
  const next = parsedValue.value.month === 12
    ? { year: parsedValue.value.year + 1, month: 1 }
    : { year: parsedValue.value.year, month: parsedValue.value.month + 1 }
  return isMonthDisabled(next.year, next.month)
})

const formattedMonthYear = computed(() => {
  try {
    const d = new Date(parsedValue.value.year, parsedValue.value.month - 1, 1)
    return new Intl.DateTimeFormat(props.locale, {
      month: props.monthFormat,
      year: 'numeric'
    }).format(d)
  } catch {
    return formatYearMonth(parsedValue.value.year, parsedValue.value.month)
  }
})

const shortMonthNames = computed(() => {
  return Array.from({ length: 12 }, (_, idx) => {
    try {
      return new Intl.DateTimeFormat(props.locale, { month: 'short' }).format(new Date(2024, idx, 1))
    } catch {
      return String(idx + 1)
    }
  })
})

const commitValue = (year: number, month: number) => {
  const clamped = clampMonth(year, month)
  const formatted = formatYearMonth(clamped.year, clamped.month)
  emit('update:modelValue', formatted)
  emit('change', formatted)
}

const goToPrevMonth = () => {
  if (props.disabled || props.readonly || isPrevDisabled.value) return
  const { year, month } = parsedValue.value
  if (month === 1) commitValue(year - 1, 12)
  else commitValue(year, month - 1)
}

const goToNextMonth = () => {
  if (props.disabled || props.readonly || isNextDisabled.value) return
  const { year, month } = parsedValue.value
  if (month === 12) commitValue(year + 1, 1)
  else commitValue(year, month + 1)
}

const goToPrevViewYear = () => {
  if (viewYear.value > effectiveMinYear.value) {
    viewYear.value -= 1
  }
}

const goToNextViewYear = () => {
  if (viewYear.value < effectiveMaxYear.value) {
    viewYear.value += 1
  }
}

const openYearSelector = () => {
  if (!showYearSelector.value && isMobileSheet.value && popoverRef.value) {
    const popoverRect = popoverRef.value.getBoundingClientRect()
    if (footerRef.value) {
      mobileYearHeight.value = Math.max(200, Math.round(footerRef.value.getBoundingClientRect().top - popoverRect.top))
    } else {
      mobileYearHeight.value = Math.max(200, Math.round(popoverRect.height - 16))
    }
  }
  showYearSelector.value = !showYearSelector.value
}

const selectYear = (year: number) => {
  viewYear.value = year
  commitValue(year, parsedValue.value.month)
  showYearSelector.value = false
}

const selectMonth = (year: number, month: number) => {
  if (isMonthDisabled(year, month)) return
  commitValue(year, month)
  closePopover()
}

const goToCurrentMonth = () => {
  if (isMonthDisabled(nowYear, nowMonth)) return
  commitValue(nowYear, nowMonth)
  closePopover()
}

watch(showYearSelector, async (isOpen) => {
  if (isOpen) {
    await nextTick()
    const container = yearContainerRef.value
    const activeEl = container?.querySelector('[data-active-year="true"]') as HTMLElement | null
    if (container && activeEl) {
      container.scrollTop = activeEl.offsetTop - container.clientHeight / 2 + activeEl.offsetHeight / 2
    }
  }
})

const {
  isDragging: isSheetDragging,
  isDismissingByDrag: isSheetDismissing,
  sheetDragStyle,
  backdropDragStyle,
  onHandleTouchStart: onSheetHandleTouchStart,
  onHandleMouseDown: onSheetHandleMouseDown,
  onBodyTouchStart: onSheetBodyTouchStart,
  onBodyTouchMove: onSheetBodyTouchMove,
  onBodyTouchEnd: onSheetBodyTouchEnd
} = useBottomSheetDrag({
  enabled: () => isMobileSheet.value && open.value,
  panelRef: popoverRef,
  scrollRef: yearContainerRef,
  onDismiss: () => closePopover()
})

const updatePopoverPosition = () => {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth < 768
  }
  if (!rootRef.value || isMobileSheet.value) return

  const rect = rootRef.value.getBoundingClientRect()
  const popoverWidth = 240
  const popoverHeight = 250
  const spaceBelow = window.innerHeight - rect.bottom
  const placeAbove = spaceBelow < popoverHeight && rect.top > popoverHeight

  const maxLeft = Math.max(16, window.innerWidth - popoverWidth - 16)
  const left = Math.min(Math.max(16, rect.left), maxLeft)

  popoverStyle.value = {
    left: `${left}px`,
    width: `${popoverWidth}px`,
    ...(placeAbove
      ? { bottom: `${window.innerHeight - rect.top + 4}px`, top: 'auto' }
      : { top: `${rect.bottom + 4}px`, bottom: 'auto' })
  }
}

const openPopover = () => {
  if (props.disabled || props.readonly) return
  viewYear.value = parsedValue.value.year
  showYearSelector.value = false
  open.value = true
  nextTick(updatePopoverPosition)
}

const closePopover = () => {
  open.value = false
  showYearSelector.value = false
}

const toggleOpen = () => {
  if (open.value) closePopover()
  else openPopover()
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (props.disabled || props.readonly) return
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    goToPrevMonth()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    goToNextMonth()
  } else if (e.key === 'Escape' && open.value) {
    e.preventDefault()
    closePopover()
  }
}

const handleDocumentClick = (e: MouseEvent) => {
  if (!open.value) return
  const target = e.target as Node | null
  if (target && (rootRef.value?.contains(target) || popoverRef.value?.contains(target))) return
  closePopover()
}

const handleScrollOrResize = () => {
  if (open.value) updatePopoverPosition()
}

watch(open, (isOpen) => {
  if (isOpen) {
    document.addEventListener('mousedown', handleDocumentClick)
    window.addEventListener('resize', handleScrollOrResize)
    window.addEventListener('scroll', handleScrollOrResize, true)
  } else {
    document.removeEventListener('mousedown', handleDocumentClick)
    window.removeEventListener('resize', handleScrollOrResize)
    window.removeEventListener('scroll', handleScrollOrResize, true)
  }
})

onMounted(() => {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth < 768
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentClick)
  window.removeEventListener('resize', handleScrollOrResize)
  window.removeEventListener('scroll', handleScrollOrResize, true)
})
</script>

<style scoped>
.dp-year-scroll {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%);
}

.dp-year-scroll::-webkit-scrollbar {
  width: 6px;
}

.dp-year-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.dp-year-scroll::-webkit-scrollbar-thumb {
  background-color: var(--scrollbar-thumb, rgba(100, 116, 139, 0.45));
  border-radius: 9999px;
}

.dp-year-scroll::-webkit-scrollbar-thumb:hover {
  background-color: var(--scrollbar-thumb-hover, rgba(100, 116, 139, 0.7));
}
</style>
