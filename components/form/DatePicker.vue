<template>
  <div :class="[($slots.default && !label) ? 'inline-flex' : 'flex flex-col gap-1 w-full']">
    <!-- Label -->
    <label v-if="label" :for="triggerId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required && !readonly" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Wrapper -->
    <div ref="rootRef" class="relative" :class="[($slots.default && !label) ? 'inline-flex' : 'w-full']">
      <!-- Custom Trigger Slot -->
      <div v-if="$slots.default" ref="triggerRef" @click="toggleOpen" class="inline-flex cursor-pointer">
        <slot :toggle="toggleOpen" :open="open" :display-text="displayText" />
      </div>

      <!-- Standard Trigger Button -->
      <button v-else :id="triggerId" ref="triggerRef" type="button" :disabled="disabled" :aria-readonly="readonly || undefined"
        :tabindex="readonly ? -1 : undefined" @click="toggleOpen"
        class="flex h-11 sm:h-9 w-full items-center justify-between rounded-lg border px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-white transition-all focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          readonly ? 'cursor-default select-none focus:ring-0 focus:border-theme-input' : '',
          error
            ? 'border-red-500 dark:border-red-500 focus:ring-red-500 focus:border-red-500 bg-red-50/10 dark:bg-red-950/10'
            : 'border-theme-input bg-theme-input focus:ring-theme-primary focus:border-theme-primary'
        ]">
        <span class="truncate" :class="!displayText && 'text-slate-400 dark:text-slate-500'">
          {{ displayText || placeholder }}
        </span>
        <svg v-if="!readonly" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
          class="ml-2 h-[18px] w-[18px] sm:h-4 sm:w-4 shrink-0 text-slate-400 dark:text-slate-500">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>

      <!-- Calendar popover / Mobile Bottom Sheet – teleported to body -->
      <Teleport to="body">
        <!-- Mobile Bottom Sheet Backdrop -->
        <Transition enter-active-class="transition-opacity duration-200 ease-out" enter-from-class="opacity-0"
          enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
          leave-from-class="opacity-100" leave-to-class="opacity-0">
          <div v-if="open && isMobileSheet" @click="closeDropdown" @wheel.prevent @touchmove.prevent
            :style="(isSheetDragging || isSheetDismissing) ? backdropDragStyle : undefined"
            class="fixed inset-0 z-[10040] bg-slate-950/60 dark:bg-black/75"
            :class="isSheetDragging ? '' : 'transition-opacity duration-200 ease-out'" />
        </Transition>

        <Transition
          :enter-active-class="isMobileSheet ? 'transition ease-out duration-250' : 'transition ease-out duration-100'"
          :enter-from-class="isMobileSheet ? 'opacity-0 translate-y-8' : 'opacity-0 scale-95'"
          :enter-to-class="isMobileSheet ? 'opacity-100 translate-y-0' : 'opacity-100 scale-100'"
          :leave-active-class="isMobileSheet ? 'transition ease-in duration-200' : 'transition ease-in duration-75'"
          :leave-from-class="isMobileSheet ? 'opacity-100 translate-y-0' : 'opacity-100 scale-100'"
          :leave-to-class="isMobileSheet ? 'opacity-0 translate-y-8' : 'opacity-0 scale-95'">
          <div v-if="open" ref="popoverRef" @touchstart="handleTouchStart" @touchmove="handleSheetTouchMove" @touchend="handleTouchEnd" @touchcancel="onSheetBodyTouchEnd"
            class="fixed z-[10050] border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card"
            :class="[
              isMobileSheet
                ? 'inset-x-3 bottom-3 mx-auto max-w-md rounded-2xl shadow-2xl p-4 overscroll-contain will-change-transform'
                : 'rounded-lg shadow-lg p-2.5',
              isMobileSheet && !isSheetDragging ? 'transition-transform duration-200 ease-out' : ''
            ]"
            :style="isMobileSheet ? sheetDragStyle : popoverStyle">
            <!-- Draggable Mobile Sheet Handle -->
            <div v-if="isMobileSheet && !showYearSelector"
              class="-mx-4 -mt-4 pt-3 pb-2.5 px-4 flex justify-center touch-none cursor-grab active:cursor-grabbing select-none"
              @touchstart.stop.passive="onSheetHandleTouchStart"
              @touchmove.stop="onSheetBodyTouchMove"
              @touchend.stop="onSheetBodyTouchEnd"
              @touchcancel.stop="onSheetBodyTouchEnd"
              @mousedown.stop="onSheetHandleMouseDown">
              <div class="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>
            <!-- Navigation -->
            <div v-if="!showTimeSelector && !showYearSelector" class="flex items-center justify-between mb-2">
              <button type="button"
                @click="effectiveMode === 'month' ? goToPrevYear() : goToPrevMonth()"
                :disabled="effectiveMode === 'month' ? isPrevYearDisabled : isPrevDisabled"
                :class="isMobileSheet ? 'h-9 w-9' : 'h-6 w-6'"
                class="inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="isMobileSheet ? 'h-5 w-5' : 'h-3.5 w-3.5'">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <button type="button" @click="openYearSelector"
                :class="isMobileSheet ? 'text-sm px-3 py-1' : 'text-xs px-2.5 py-0.5'"
                class="font-semibold text-slate-800 dark:text-slate-100 hover:text-theme-primary transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-theme-hover flex items-center gap-1 cursor-pointer">
                <span>{{ effectiveMode === 'month' ? viewYear : monthLabel }}</span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transition-transform"
                  :class="isMobileSheet ? 'h-4 w-4' : 'h-3 w-3'">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              <button type="button"
                @click="effectiveMode === 'month' ? goToNextYear() : goToNextMonth()"
                :disabled="effectiveMode === 'month' ? isNextYearDisabled : isNextDisabled"
                :class="isMobileSheet ? 'h-9 w-9' : 'h-6 w-6'"
                class="inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="isMobileSheet ? 'h-5 w-5' : 'h-3.5 w-3.5'">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <!-- Unified Calendar Body (Smooth height transition for month switches & Year/Month selector) -->
            <div
              class="overflow-hidden transition-[height] duration-200 ease-out"
              :class="showYearSelector ? (isMobileSheet ? '-mx-4 -mt-4 rounded-t-2xl' : '-mx-2.5 -mt-2.5 rounded-t-lg') : ''"
              :style="calendarBodyHeight !== null ? { height: `${calendarBodyHeight}px` } : undefined"
            >
              <div ref="calendarBodyInnerRef">
                <!-- Lazy Cupertino Time Wheel Selector (mounted only when showTimeSelector is true) -->
                <div v-if="showTimeSelector" class="bg-transparent overflow-hidden">
                  <div class="grid grid-cols-2 divide-x divide-theme-border/60 bg-transparent">
                    <span class="py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">Hour</span>
                    <span class="py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">Min</span>
                  </div>
                  <div class="relative grid grid-cols-2 time-wheel-mask h-[192px]">
                    <div class="pointer-events-none absolute inset-x-1.5 top-[80px] h-[32px] rounded-lg bg-theme-primary/12 /18 border border-theme-primary/30 z-10" />
                    <!-- Hours Wheel -->
                    <div
                      ref="timeHoursRef"
                      @scroll="handleTimeWheelHourScroll"
                      @wheel.prevent="handleTimeWheelHourMouseWheel"
                      class="h-full overflow-y-auto overflow-x-hidden touch-pan-y snap-y snap-mandatory scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-[80px]"
                    >
                      <button
                        v-for="h in 24"
                        :key="h - 1"
                        type="button"
                        @click="selectWheelHour(h - 1)"
                        class="w-full h-[32px] snap-center flex items-center justify-center font-mono cursor-pointer"
                        :class="Math.round(hourScrollIndex) === (h - 1)
                          ? (isMobileSheet ? 'text-xl font-extrabold text-theme-primary ' : 'text-sm font-extrabold text-theme-primary ')
                          : (isMobileSheet ? 'text-lg font-medium text-slate-500 dark:text-slate-400' : 'text-xs font-medium text-slate-500 dark:text-slate-400')"
                      >
                        <span class="inline-block will-change-transform" :style="getTimeWheelItemStyle(h - 1, hourScrollIndex)">
                          {{ pad(h - 1) }}
                        </span>
                      </button>
                    </div>
                    <!-- Minutes Wheel -->
                    <div
                      ref="timeMinutesRef"
                      @scroll="handleTimeWheelMinuteScroll"
                      @wheel.prevent="handleTimeWheelMinuteMouseWheel"
                      class="h-full overflow-y-auto overflow-x-hidden touch-pan-y snap-y snap-mandatory scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-[80px] border-l border-theme-border/60"
                    >
                      <button
                        v-for="m in 60"
                        :key="m - 1"
                        type="button"
                        @click="selectWheelMinute(m - 1)"
                        class="w-full h-[32px] snap-center flex items-center justify-center font-mono cursor-pointer"
                        :class="Math.round(minuteScrollIndex) === (m - 1)
                          ? (isMobileSheet ? 'text-xl font-extrabold text-theme-primary ' : 'text-sm font-extrabold text-theme-primary ')
                          : (isMobileSheet ? 'text-lg font-medium text-slate-500 dark:text-slate-400' : 'text-xs font-medium text-slate-500 dark:text-slate-400')"
                      >
                        <span class="inline-block will-change-transform" :style="getTimeWheelItemStyle(m - 1, minuteScrollIndex)">
                          {{ pad(m - 1) }}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Year Selector Grid (Edge-to-edge full grid with floating top-center toggle) -->
                <div v-else-if="showYearSelector"
                  :style="isMobileSheet && mobileYearHeight ? { height: `${mobileYearHeight}px` } : undefined"
                  class="relative border-b border-theme-border">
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
                    :class="isMobileSheet ? 'pt-11 pb-6 h-full' : 'pt-10 pb-5 max-h-[232px]'"
                  >
                    <div class="grid grid-cols-4 gap-px bg-slate-200 dark:bg-theme-border border-t border-slate-200 dark:border-theme-border">
                      <button v-for="year in yearsList" :key="year" type="button" :data-active-year="year === viewYear ? 'true' : undefined" @click="selectYear(year)"
                        class="text-center transition-colors font-medium cursor-pointer"
                        :class="[
                          isMobileSheet ? 'py-3 text-sm' : 'py-2 text-[13px]',
                          year === viewYear ? 'bg-theme-primary text-white font-semibold dark:text-white' : 'bg-white dark:bg-theme-card text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-theme-hover'
                        ]">
                        {{ year }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Month Selector Grid (mode === 'month') with 1px Grid Border Matrix -->
                <div v-else-if="effectiveMode === 'month'"
                  class="grid grid-cols-3 gap-px bg-slate-200 dark:bg-theme-border rounded-lg border border-slate-200 dark:border-theme-border overflow-hidden">
                  <button v-for="(mName, idx) in monthNames" :key="mName" type="button" :disabled="isMonthDisabled(idx)"
                    @click="handleMonthClick(idx)"
                    class="py-2.5 text-center text-xs transition-colors font-medium flex flex-col items-center justify-center relative disabled:cursor-not-allowed"
                    :class="[
                      isMonthSelected(idx)
                        ? 'bg-theme-primary text-white font-semibold dark:text-white z-10 shadow-xs'
                        : isMonthDisabled(idx)
                          ? 'bg-slate-50 dark:bg-theme-app/50 text-slate-300 dark:text-slate-600'
                          : isCurrentMonth(idx)
                            ? 'bg-theme-primary/10 dark:bg-theme-primary/15 text-theme-primary font-semibold hover:bg-theme-primary/10 dark:hover:bg-emerald-950/50'
                            : 'bg-white dark:bg-theme-card text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-theme-hover'
                    ]">
                    <span>{{ mName }}</span>
                    <span v-if="isCurrentMonth(idx) && !isMonthSelected(idx)"
                      class="absolute bottom-1 w-1 h-1 rounded-full bg-theme-primary"></span>
                  </button>
                </div>

                <!-- Normal Calendar Grid -->
                <div v-else>
                  <!-- Weekday header -->
                  <div class="grid grid-cols-7 mb-0.5">
                    <span v-for="day in weekdayLabels" :key="day"
                      class="flex h-7 items-center justify-center text-[12px] font-medium text-slate-400 dark:text-slate-500">
                      {{ day }}
                    </span>
                  </div>

                  <!-- Day grid -->
                  <div class="grid grid-cols-7" :class="isMobileSheet ? 'gap-y-1' : ''" @mouseleave="hoverDate = null">
                    <button v-for="cell in calendarCells" :key="cell.iso" type="button" :disabled="cell.disabled"
                      @click="handleDayClick(cell)" @mouseenter="handleDayHover(cell)"
                      class="relative flex w-full items-center justify-center rounded transition-colors disabled:cursor-not-allowed disabled:opacity-30"
                      :class="[isMobileSheet ? 'h-10 text-sm rounded-lg' : 'h-7 text-[13px]', dayClasses(cell)]">
                      {{ cell.date.getDate() }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Time Picker (Tap to toggle Cupertino wheel; desktop also supports mouse wheel) -->
            <div v-if="props.showTime && !showYearSelector"
              :class="isMobileSheet ? '-mx-4 px-4' : '-mx-2.5 px-2.5'"
              class="mt-2 rounded-none border-y border-theme-border flex items-center justify-between gap-3 py-2 bg-slate-50/75 dark:bg-theme-app/60">
              <button type="button" @click="toggleTimeSelector"
                class="font-semibold text-slate-500 dark:text-slate-400 hover:text-theme-primary uppercase tracking-wider text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors">
                <svg v-if="showTimeSelector" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 sm:h-3.5 sm:w-3.5">
                  <path d="m15 18-6-6 6-6" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 sm:h-3.5 sm:w-3.5">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{{ showTimeSelector ? 'Back' : 'Time' }}</span>
              </button>
              <div class="flex items-center gap-1 select-none">
                <!-- Hours -->
                <UiTooltip content="Click or scroll to adjust hours" position="top" teleport>
                  <button type="button" @click="toggleTimeSelector" @wheel.prevent="handleHourWheel"
                    :class="[
                      isMobileSheet ? 'w-12 h-9 text-sm' : 'w-10 h-7 text-xs',
                      showTimeSelector ? 'border-theme-primary text-theme-primary ' : 'border-theme-input text-slate-700 dark:text-slate-200'
                    ]"
                    class="flex items-center justify-center bg-theme-input border rounded-lg font-mono font-bold cursor-pointer hover:border-theme-primary dark:hover:border-theme-primary transition-colors">
                    {{ pad(selectedHour) }}
                  </button>
                </UiTooltip>
                <span class="font-bold text-slate-400 dark:text-slate-600">:</span>
                <!-- Minutes -->
                <UiTooltip content="Click or scroll to adjust minutes" position="top" teleport>
                  <button type="button" @click="toggleTimeSelector" @wheel.prevent="handleMinuteWheel"
                    :class="[
                      isMobileSheet ? 'w-12 h-9 text-sm' : 'w-10 h-7 text-xs',
                      showTimeSelector ? 'border-theme-primary text-theme-primary ' : 'border-theme-input text-slate-700 dark:text-slate-200'
                    ]"
                    class="flex items-center justify-center bg-theme-input border rounded-lg font-mono font-bold cursor-pointer hover:border-theme-primary dark:hover:border-theme-primary transition-colors">
                    {{ pad(selectedMinute) }}
                  </button>
                </UiTooltip>
              </div>
            </div>

            <!-- Footer -->
            <div v-if="props.showToday || props.clearable || props.confirm || props.mode === 'multiple'"
              ref="footerRef"
              :class="[
                isMobileSheet ? '-mx-4 px-4' : '-mx-2.5 px-2.5',
                (!showYearSelector && !props.showTime)
                  ? (isMobileSheet ? 'mt-2 pt-4 border-t border-theme-border' : 'mt-2 pt-2 border-t border-theme-border')
                  : (isMobileSheet ? 'pt-4' : 'pt-2')
              ]"
              class="flex gap-2">
              <button v-if="props.showToday" type="button" @click="handleTodayClick"
                :class="isMobileSheet ? 'py-2.5 text-sm' : 'py-1.5 text-xs'"
                class="flex-1 text-center font-semibold text-theme-primary hover:bg-theme-primary/10 dark:hover:bg-theme-hover rounded-lg transition-colors cursor-pointer">
                Today
              </button>
              <button v-if="props.clearable" type="button" @click="clearSelection"
                :class="isMobileSheet ? 'py-2.5 text-sm' : 'py-1.5 text-xs'"
                class="flex-1 text-center font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-theme-hover border border-theme-border rounded-lg transition-colors cursor-pointer">
                Clear
              </button>
              <button v-if="hasApplyButton" type="button" @click="applySelection"
                :class="isMobileSheet ? 'py-2.5 text-sm' : 'py-1.5 text-xs'"
                class="flex-1 text-center font-semibold bg-theme-primary hover:bg-theme-primary-hover text-white rounded-lg transition-colors cursor-pointer">
                Apply
              </button>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>

    <!-- Error message display -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>

    <!-- Hint / Help Text -->
    <span v-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import UiTooltip from '../ui/Tooltip.vue'
import { useBottomSheetDrag } from '../../composables/useBottomSheetDrag'

defineOptions({
  inheritAttrs: false
})

export type DateRangeValue = { start: string | null; end: string | null }
interface Props {
  label?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  placeholder?: string
  /** Earliest selectable date, format 'YYYY-MM-DD' or a Date object */
  min?: string | Date
  /** Latest selectable date, format 'YYYY-MM-DD' or a Date object */
  max?: string | Date
  minDate?: string | Date
  maxDate?: string | Date
  /**
   * 'single' -> pick exactly one date
   * 'range' -> pick a contiguous start/end range
   * 'multiple' -> pick any number of separate, non-contiguous dates (e.g. 1, 5, 8)
   * 'month' -> pick a specific Year & Month ('YYYY-MM')
   */
  mode?: 'single' | 'range' | 'multiple' | 'month'
  range?: boolean
  multiple?: boolean
  confirm?: boolean
  error?: string | boolean
  clearable?: boolean
  showTime?: boolean
  showToday?: boolean
  /**
   * Days of the week to disable (e.g. [0, 6] for Sunday & Saturday, or ['sunday', 'saturday', 'weekend']),
   * or specific date strings / custom predicate function (date: Date, iso: string) => boolean.
   */
  disabledDays?: (number | string)[] | ((date: Date, iso: string) => boolean)
  disabledDaysOfWeek?: number[]
  /** Render as a floating bottom sheet with margin on mobile viewports (< 768px) */
  mobileSheet?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  required: false,
  disabled: false,
  readonly: false,
  placeholder: 'Select date',
  min: undefined,
  max: undefined,
  minDate: undefined,
  maxDate: undefined,
  mode: 'single',
  range: false,
  multiple: false,
  confirm: false,
  error: false,
  clearable: true,
  showTime: false,
  showToday: false,
  disabledDays: () => [],
  disabledDaysOfWeek: () => [],
  mobileSheet: true
})
const emit = defineEmits<{
  (e: 'change', value: string | string[] | DateRangeValue | null): void
}>()

const effectiveMode = computed<'single' | 'range' | 'multiple' | 'month'>(() => {
  if (props.range) return 'range'
  if (props.multiple) return 'multiple'
  return props.mode || 'single'
})

// modelValue shape depends on `mode`:
// - single -> string ('YYYY-MM-DD') | null
// - range -> { start: string | null, end: string | null }
// - multiple -> string[]
const modelValue = defineModel<string | string[] | DateRangeValue | null>({
  default: null
})

const triggerId = useId()
const rootRef = ref<HTMLDivElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const popoverRef = ref<HTMLDivElement | null>(null)
const open = ref(false)
const showYearSelector = ref(false)
const showTimeSelector = ref(false)
const timeHoursRef = ref<HTMLElement | null>(null)
const timeMinutesRef = ref<HTMLElement | null>(null)
const hourScrollIndex = ref(0)
const minuteScrollIndex = ref(0)
const TIME_WHEEL_ROW_HEIGHT = 32
let timeWheelHourTimer: ReturnType<typeof setTimeout> | null = null
let timeWheelMinuteTimer: ReturnType<typeof setTimeout> | null = null
const yearContainerRef = ref<HTMLDivElement | null>(null)
const footerRef = ref<HTMLDivElement | null>(null)
const mobileYearHeight = ref<number | null>(null)
const hoverDate = ref<string | null>(null)

const openYearSelector = () => {
  if (!showYearSelector.value && isMobileSheet.value && popoverRef.value) {
    const popoverRect = popoverRef.value.getBoundingClientRect()
    if (footerRef.value) {
      mobileYearHeight.value = Math.max(220, Math.round(footerRef.value.getBoundingClientRect().top - popoverRect.top))
    } else {
      mobileYearHeight.value = Math.max(220, Math.round(popoverRect.height - 16))
    }
  }
  showYearSelector.value = !showYearSelector.value
}

// ---------- popover positioning ----------
const popoverStyle = ref<Record<string, string>>({})
const isMobileViewport = ref(false)
const isMobileSheet = computed(() => props.mobileSheet && isMobileViewport.value)

const {
  isDragging: isSheetDragging,
  isDismissingByDrag: isSheetDismissing,
  sheetDragStyle,
  backdropDragStyle,
  onHandleTouchStart: onSheetHandleTouchStart,
  onHandleMouseDown: onSheetHandleMouseDown,
  onBodyTouchStart: onSheetBodyTouchStart,
  onBodyTouchMove: onSheetBodyTouchMove,
  onBodyTouchEnd: onSheetBodyTouchEnd,
} = useBottomSheetDrag({
  enabled: () => isMobileSheet.value && open.value,
  panelRef: popoverRef,
  scrollRef: yearContainerRef,
  shouldIgnoreTarget: (target) =>
    Boolean(target && (timeHoursRef.value?.contains(target) || timeMinutesRef.value?.contains(target))),
  onDismiss: () => closeDropdown(),
})

const updatePopoverPosition = () => {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth < 768
  }
  if (!triggerRef.value || isMobileSheet.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const popoverWidth = effectiveMode.value === 'month' ? 240 : 256
  const popoverHeight = props.showTime ? 330 : (effectiveMode.value === 'month' ? 210 : 290)
  const spaceBelow = window.innerHeight - rect.bottom
  const placeAbove = spaceBelow < popoverHeight && rect.top > popoverHeight

  const maxLeft = typeof window !== 'undefined' ? Math.max(16, window.innerWidth - popoverWidth - 16) : rect.left
  const left = typeof window !== 'undefined' ? Math.min(Math.max(16, rect.left), maxLeft) : rect.left

  popoverStyle.value = {
    left: `${left}px`,
    width: `${popoverWidth}px`,
    ...(placeAbove
      ? { bottom: `${window.innerHeight - rect.top + 4}px`, top: 'auto' }
      : { top: `${rect.bottom + 4}px`, bottom: 'auto' })
  }
}

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// ---------- date helpers ----------
const pad = (n: any) => {
  const val = (n && typeof n === 'object' && 'value' in n) ? n.value : n
  return String(val !== undefined && val !== null ? val : '').padStart(2, '0')
}
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toISODateTimeString = (datePart: string, hour: number, minute: number) => {
  const parts = datePart.split('-').map(Number)
  const localDate = new Date(parts[0] ?? 1970, (parts[1] ?? 1) - 1, parts[2] ?? 1, hour, minute, 0)
  return localDate.toISOString()
}
const parseISO = (s: string) => {
  if (!s || typeof s !== 'string' || !s.trim()) return new Date()
  if (s.includes('T') || s.includes('Z') || s.includes('+') || (s.includes('-') && s.length > 10)) {
    const d = new Date(s)
    if (!isNaN(d.getTime())) {
      return new Date(d.getFullYear(), d.getMonth(), d.getDate())
    }
  }
  const parts = s.slice(0, 10).split('-')
  if (parts.length === 2) {
    const [y = 1970, m = 1] = parts.map(Number)
    if (!isNaN(y) && !isNaN(m) && y !== 0) return new Date(y, m - 1, 1)
  }
  if (parts.length < 3) return new Date()
  const [y = 1970, m = 1, d = 1] = parts.map(Number)
  if (isNaN(y) || isNaN(m) || isNaN(d) || y === 0) return new Date()
  return new Date(y, m - 1, d)
}
const toDate = (v?: string | Date): Date | null => {
  if (!v) return null
  return v instanceof Date ? v : parseISO(v)
}
const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const isBefore = (a: Date, b: Date) => a.getTime() < b.getTime()
const isAfter = (a: Date, b: Date) => a.getTime() > b.getTime()
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

// ---------- time picker state & interaction ----------
const now = new Date()
const selectedHour = ref(now.getHours())
const selectedMinute = ref(now.getMinutes())

const parseTimeFromModelValue = (val: any) => {
  if (typeof val === 'string' && val) {
    if (val.includes('T') || val.includes('Z') || val.includes('+') || (val.includes('-') && val.length > 10)) {
      const d = new Date(val)
      if (!isNaN(d.getTime())) {
        selectedHour.value = d.getHours()
        selectedMinute.value = d.getMinutes()
        return
      }
    }
    const matches = val.match(/[\sT](\d{2}):(\d{2})/)
    if (matches) {
      selectedHour.value = parseInt(matches[1] ?? '0')
      selectedMinute.value = parseInt(matches[2] ?? '0')
      return
    }
  }
  const current = new Date()
  selectedHour.value = current.getHours()
  selectedMinute.value = current.getMinutes()
}

type DatePickerValue = string | string[] | DateRangeValue | null

const hasApplyButton = computed(() => props.confirm || effectiveMode.value === 'multiple')

const cloneDateValue = (val: DatePickerValue): DatePickerValue => {
  if (Array.isArray(val)) return [...val]
  if (val && typeof val === 'object') return { ...val }
  return val ?? null
}

const draftValue = ref<DatePickerValue>(cloneDateValue(modelValue.value))

const activeValue = computed<DatePickerValue>(() =>
  hasApplyButton.value ? draftValue.value : modelValue.value
)

const commitValue = (val: DatePickerValue, forceCommit = false) => {
  if (hasApplyButton.value && !forceCommit) {
    draftValue.value = cloneDateValue(val)
    return
  }
  const cloned = cloneDateValue(val)
  draftValue.value = cloneDateValue(cloned)
  modelValue.value = cloned
  emit('change', cloneDateValue(cloned))
}

watch(modelValue, (newVal) => {
  if (!open.value) {
    draftValue.value = cloneDateValue(newVal)
  }
  parseTimeFromModelValue(newVal)
}, { immediate: true })

const getLocalDatePart = (val: any): string => {
  if (typeof val === 'string' && val) {
    if (val.includes('T') || val.includes('Z') || val.includes('+') || (val.includes('-') && val.length > 10)) {
      const d = new Date(val)
      if (!isNaN(d.getTime())) {
        return toISO(d)
      }
    }
    return val.slice(0, 10)
  }
  return toISO(new Date())
}

const updateModelWithTime = () => {
  if (effectiveMode.value === 'single') {
    const datePart = getLocalDatePart(activeValue.value)
    const val = props.showTime
      ? toISODateTimeString(datePart, selectedHour.value, selectedMinute.value)
      : datePart
    commitValue(val)
  }
}

const handleHourWheel = (e: WheelEvent) => {
  e.preventDefault()
  if (e.deltaY < 0) {
    selectedHour.value = (selectedHour.value + 1) % 24
  } else {
    selectedHour.value = (selectedHour.value + 23) % 24
  }
  updateModelWithTime()
}

const handleMinuteWheel = (e: WheelEvent) => {
  e.preventDefault()
  if (e.deltaY < 0) {
    selectedMinute.value = (selectedMinute.value + 1) % 60
  } else {
    selectedMinute.value = (selectedMinute.value + 59) % 60
  }
  updateModelWithTime()
}

const getTimeWheelItemStyle = (idx: number, scrollIdx: number) => {
  const dist = Math.min(Math.abs(idx - scrollIdx), 3)
  let scale: number
  let opacity: number
  if (dist <= 1) {
    scale = 1 - 0.16 * dist
    opacity = 1 - 0.28 * dist
  } else if (dist <= 2) {
    const t = dist - 1
    scale = 0.84 - 0.14 * t
    opacity = 0.72 - 0.24 * t
  } else {
    const t = dist - 2
    scale = 0.70 - 0.12 * t
    opacity = 0.48 - 0.20 * t
  }
  return {
    transform: `scale(${scale.toFixed(3)})`,
    opacity: opacity.toFixed(3),
  }
}

const scrollTimeWheelToActive = (smooth = false) => {
  nextTick(() => {
    const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto'
    if (!smooth) {
      hourScrollIndex.value = selectedHour.value
      minuteScrollIndex.value = selectedMinute.value
    }
    timeHoursRef.value?.scrollTo({ top: selectedHour.value * TIME_WHEEL_ROW_HEIGHT, behavior })
    timeMinutesRef.value?.scrollTo({ top: selectedMinute.value * TIME_WHEEL_ROW_HEIGHT, behavior })
  })
}

const toggleTimeSelector = () => {
  showTimeSelector.value = !showTimeSelector.value
  if (showTimeSelector.value) {
    showYearSelector.value = false
    scrollTimeWheelToActive(false)
  }
}

const handleTimeWheelHourScroll = () => {
  if (!timeHoursRef.value) return
  hourScrollIndex.value = timeHoursRef.value.scrollTop / TIME_WHEEL_ROW_HEIGHT
  if (timeWheelHourTimer) clearTimeout(timeWheelHourTimer)
  timeWheelHourTimer = setTimeout(() => {
    if (!timeHoursRef.value) return
    const idx = Math.max(0, Math.min(23, Math.round(timeHoursRef.value.scrollTop / TIME_WHEEL_ROW_HEIGHT)))
    if (idx !== selectedHour.value) {
      selectedHour.value = idx
      updateModelWithTime()
    }
  }, 60)
}

const handleTimeWheelMinuteScroll = () => {
  if (!timeMinutesRef.value) return
  minuteScrollIndex.value = timeMinutesRef.value.scrollTop / TIME_WHEEL_ROW_HEIGHT
  if (timeWheelMinuteTimer) clearTimeout(timeWheelMinuteTimer)
  timeWheelMinuteTimer = setTimeout(() => {
    if (!timeMinutesRef.value) return
    const idx = Math.max(0, Math.min(59, Math.round(timeMinutesRef.value.scrollTop / TIME_WHEEL_ROW_HEIGHT)))
    if (idx !== selectedMinute.value) {
      selectedMinute.value = idx
      updateModelWithTime()
    }
  }, 60)
}

const selectWheelHour = (h: number) => {
  selectedHour.value = h
  updateModelWithTime()
  timeHoursRef.value?.scrollTo({ top: h * TIME_WHEEL_ROW_HEIGHT, behavior: 'smooth' })
}

const selectWheelMinute = (m: number) => {
  selectedMinute.value = m
  updateModelWithTime()
  timeMinutesRef.value?.scrollTo({ top: m * TIME_WHEEL_ROW_HEIGHT, behavior: 'smooth' })
}

// Step exactly 1 item per mouse wheel notch (prevents Windows 100px wheel jump)
const handleTimeWheelHourMouseWheel = (e: WheelEvent) => {
  if (e.deltaY === 0) return
  const dir = e.deltaY > 0 ? 1 : -1
  const nextHour = Math.max(0, Math.min(23, selectedHour.value + dir))
  if (nextHour !== selectedHour.value) {
    selectWheelHour(nextHour)
  }
}

const handleTimeWheelMinuteMouseWheel = (e: WheelEvent) => {
  if (e.deltaY === 0) return
  const dir = e.deltaY > 0 ? 1 : -1
  const nextMin = Math.max(0, Math.min(59, selectedMinute.value + dir))
  if (nextMin !== selectedMinute.value) {
    selectWheelMinute(nextMin)
  }
}

const minDate = computed(() => {
  const val = props.minDate !== undefined ? props.minDate : props.min
  return toDate(val) ? startOfDay(toDate(val)!) : null
})
const maxDate = computed(() => {
  const val = props.maxDate !== undefined ? props.maxDate : props.max
  return toDate(val) ? startOfDay(toDate(val)!) : null
})

// ---------- selection state, normalised regardless of mode ----------
const singleDate = computed<Date | null>(() =>
  effectiveMode.value === 'single' && typeof activeValue.value === 'string' && activeValue.value ? parseISO(activeValue.value) : null
)
const rangeValue = computed<DateRangeValue>(() => {
  if (effectiveMode.value === 'range' && activeValue.value && typeof activeValue.value === 'object' && !Array.isArray(activeValue.value)) {
    return activeValue.value as DateRangeValue
  }
  return { start: null, end: null }
})
const multipleDates = computed<string[]>(() =>
  effectiveMode.value === 'multiple' && Array.isArray(activeValue.value) ? (activeValue.value as string[]) : []
)

const handleDayHover = (cell: CalendarCell) => {
  if (effectiveMode.value === 'range' && rangeValue.value.start && !rangeValue.value.end) {
    hoverDate.value = cell.iso
  }
}

// ---------- calendar navigation ----------
const initialAnchor = (() => {
  if (effectiveMode.value === 'single' && typeof modelValue.value === 'string' && modelValue.value) return parseISO(modelValue.value)
  if (effectiveMode.value === 'multiple' && Array.isArray(modelValue.value) && modelValue.value.length) {
    return parseISO(modelValue.value[0]!)
  }
  if (
    effectiveMode.value === 'range' &&
    modelValue.value &&
    typeof modelValue.value === 'object' &&
    (modelValue.value as DateRangeValue).start
  ) {
    return parseISO((modelValue.value as DateRangeValue).start as string)
  }
  return new Date()
})()

const viewYear = ref(initialAnchor.getFullYear())
const viewMonth = ref(initialAnchor.getMonth())

const isPrevDisabled = computed(() => {
  if (!minDate.value) return false
  const minYear = minDate.value.getFullYear()
  const minMonth = minDate.value.getMonth()
  return viewYear.value < minYear || (viewYear.value === minYear && viewMonth.value <= minMonth)
})

const isNextDisabled = computed(() => {
  if (!maxDate.value) return false
  const maxYear = maxDate.value.getFullYear()
  const maxMonth = maxDate.value.getMonth()
  return viewYear.value > maxYear || (viewYear.value === maxYear && viewMonth.value >= maxMonth)
})

const isPrevYearDisabled = computed(() => {
  if (!minDate.value) return false
  return viewYear.value <= minDate.value.getFullYear()
})

const isNextYearDisabled = computed(() => {
  if (!maxDate.value) return false
  return viewYear.value >= maxDate.value.getFullYear()
})

const goToPrevYear = () => {
  if (isPrevYearDisabled.value) return
  viewYear.value -= 1
}

const goToNextYear = () => {
  if (isNextYearDisabled.value) return
  viewYear.value += 1
}

const isCurrentMonth = (monthIndex: number) => {
  const now = new Date()
  return now.getFullYear() === viewYear.value && now.getMonth() === monthIndex
}

const isMonthSelected = (monthIndex: number) => {
  if (effectiveMode.value !== 'month' || typeof activeValue.value !== 'string' || !activeValue.value) return false
  const parts = activeValue.value.slice(0, 7).split('-')
  if (parts.length < 2) return false
  return Number(parts[0]) === viewYear.value && Number(parts[1]) === monthIndex + 1
}

const isMonthDisabled = (monthIndex: number) => {
  if (minDate.value) {
    const minYear = minDate.value.getFullYear()
    const minMonth = minDate.value.getMonth()
    if (viewYear.value < minYear || (viewYear.value === minYear && monthIndex < minMonth)) return true
  }
  if (maxDate.value) {
    const maxYear = maxDate.value.getFullYear()
    const maxMonth = maxDate.value.getMonth()
    if (viewYear.value > maxYear || (viewYear.value === maxYear && monthIndex > maxMonth)) return true
  }
  return false
}

const handleMonthClick = (monthIndex: number) => {
  const val = `${viewYear.value}-${pad(monthIndex + 1)}`
  commitValue(val)
  if (!props.confirm) {
    closeDropdown()
  }
}

const touchStartX = ref(0)
const touchStartY = ref(0)
const touchEndX = ref(0)
const touchEndY = ref(0)

const handleTouchStart = (event: TouchEvent) => {
  onSheetBodyTouchStart(event)
  if (showYearSelector.value) return
  const touch = event.changedTouches[0]
  if (!touch) return
  touchStartX.value = touch.screenX
  touchStartY.value = touch.screenY
}

const handleSheetTouchMove = (event: TouchEvent) => {
  if (!isMobileSheet.value) return
  onSheetBodyTouchMove(event)
  if (isSheetDragging.value) return
  const target = event.target as HTMLElement | null
  if (
    target &&
    (yearContainerRef.value?.contains(target) ||
      timeHoursRef.value?.contains(target) ||
      timeMinutesRef.value?.contains(target))
  ) {
    return
  }
  if (event.cancelable) event.preventDefault()
}

const handleTouchEnd = (event: TouchEvent) => {
  const wasDragging = isSheetDragging.value
  onSheetBodyTouchEnd()
  if (wasDragging || isSheetDismissing.value || showYearSelector.value) return
  const touch = event.changedTouches[0]
  if (!touch) return
  touchEndX.value = touch.screenX
  touchEndY.value = touch.screenY

  handleSwipeGesture()
}

const handleSwipeGesture = () => {
  const diffX = touchEndX.value - touchStartX.value
  const diffY = touchEndY.value - touchStartY.value

  const thresholdX = 50
  const thresholdY = 80

  if (Math.abs(diffX) > thresholdX && Math.abs(diffY) < thresholdY) {
    if (diffX < 0) {
      if (!isNextDisabled.value) {
        goToNextMonth()
      }
    } else {
      if (!isPrevDisabled.value) {
        goToPrevMonth()
      }
    }
  }
}

const monthLabel = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
)

const yearsList = computed(() => {
  const currentYear = new Date().getFullYear()
  const startYear = minDate.value ? minDate.value.getFullYear() : 1900
  const endYear = maxDate.value ? maxDate.value.getFullYear() : currentYear + 20

  const years = []
  for (let y = endYear; y >= startYear; y--) {
    years.push(y)
  }
  return years
})

const selectYear = (year: number) => {
  viewYear.value = year
  showYearSelector.value = false
  showTimeSelector.value = false
}

watch(showYearSelector, async (val) => {
  if (val) {
    await nextTick()
    const container = yearContainerRef.value
    const activeEl = container?.querySelector('[data-active-year="true"]') as HTMLElement | null
    if (container && activeEl) {
      container.scrollTop = activeEl.offsetTop - container.clientHeight / 2 + activeEl.offsetHeight / 2
    }
  }
})

const calendarBodyInnerRef = ref<HTMLElement | null>(null)
const calendarBodyHeight = ref<number | null>(null)

const syncCalendarBodyHeight = async () => {
  await nextTick()
  if (calendarBodyInnerRef.value) {
    calendarBodyHeight.value = calendarBodyInnerRef.value.offsetHeight
  }
}

let lockedByDatePicker = false
let savedScrollX = 0
let savedScrollY = 0

const lockMobileScroll = () => {
  if (!import.meta.client || lockedByDatePicker) return
  if (document.documentElement.classList.contains('modal-open')) return
  savedScrollX = window.pageXOffset || document.documentElement.scrollLeft || 0
  savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0
  if (window.innerWidth >= 768) {
    document.documentElement.style.setProperty('--locked-scroll-top', `-${savedScrollY}px`)
  }
  document.documentElement.classList.add('modal-open')
  lockedByDatePicker = true
}

const unlockMobileScroll = () => {
  if (!import.meta.client || !lockedByDatePicker) return
  const hadFixedBody = document.documentElement.style.getPropertyValue('--locked-scroll-top') !== ''
  document.documentElement.classList.remove('modal-open')
  document.documentElement.style.removeProperty('--locked-scroll-top')
  lockedByDatePicker = false
  if (hadFixedBody) {
    window.scrollTo(savedScrollX, savedScrollY)
  }
}

watch(
  () => [open.value, viewMonth.value, viewYear.value, showYearSelector.value, showTimeSelector.value, effectiveMode.value, isMobileSheet.value],
  ([isOpen, , , , , mobileSheet]) => {
    if (isOpen && mobileSheet) {
      lockMobileScroll()
    } else {
      unlockMobileScroll()
    }
    if (isOpen) {
      syncCalendarBodyHeight()
    } else {
      calendarBodyHeight.value = null
    }
  }
)

const goToPrevMonth = () => {
  if (isPrevDisabled.value) return
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value -= 1
  } else {
    viewMonth.value -= 1
  }
}
const goToNextMonth = () => {
  if (isNextDisabled.value) return
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value += 1
  } else {
    viewMonth.value += 1
  }
}

// ---------- calendar grid (42 cells: leading/trailing days included) ----------
interface CalendarCell {
  date: Date
  iso: string
  inCurrentMonth: boolean
  disabled: boolean
}

const isDayDisabledByRule = (date: Date, iso: string): boolean => {
  if (typeof props.disabledDays === 'function') {
    if (props.disabledDays(date, iso)) return true
  }

  const dayOfWeek = date.getDay() // 0=Sunday, 6=Saturday
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const dayShortNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

  if (Array.isArray(props.disabledDaysOfWeek) && props.disabledDaysOfWeek.length > 0) {
    if (props.disabledDaysOfWeek.includes(dayOfWeek)) return true
  }

  if (Array.isArray(props.disabledDays) && props.disabledDays.length > 0) {
    for (const rule of props.disabledDays) {
      if (typeof rule === 'number' && rule === dayOfWeek) return true
      if (typeof rule === 'string') {
        const r = rule.trim().toLowerCase()
        if (r === 'weekend' && (dayOfWeek === 0 || dayOfWeek === 6)) return true
        if (r === 'weekday' && dayOfWeek >= 1 && dayOfWeek <= 5) return true
        if (dayNames[dayOfWeek] === r || dayShortNames[dayOfWeek] === r) return true
        if (iso === r) return true
      }
    }
  }

  return false
}

const calendarCells = computed<CalendarCell[]>(() => {
  const firstOfMonth = new Date(viewYear.value, viewMonth.value, 1)
  const startOffset = firstOfMonth.getDay() // 0 = Sunday
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()

  const totalCellsNeeded = startOffset + daysInMonth
  const numCells = totalCellsNeeded <= 28 ? 28 : (totalCellsNeeded <= 35 ? 35 : 42)

  const gridStart = new Date(viewYear.value, viewMonth.value, 1 - startOffset)

  const cells: CalendarCell[] = []
  for (let i = 0; i < numCells; i++) {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
    const normalised = startOfDay(date)
    const iso = toISO(date)
    const disabled =
      (minDate.value !== null && isBefore(normalised, minDate.value)) ||
      (maxDate.value !== null && isAfter(normalised, maxDate.value)) ||
      isDayDisabledByRule(date, iso)

    cells.push({
      date,
      iso,
      inCurrentMonth: date.getMonth() === viewMonth.value,
      disabled
    })
  }
  return cells
})

// ---------- selection styling ----------
const today = startOfDay(new Date())

const dayClasses = (cell: CalendarCell) => {
  const classes: string[] = []
  const d = startOfDay(cell.date)

  if (!cell.inCurrentMonth) classes.push('text-slate-300 dark:text-slate-600')
  else classes.push('text-slate-900 dark:text-white')

  let isSelected = false
  let isRangeStart = false
  let isRangeEnd = false
  let isInRange = false

  if (effectiveMode.value === 'single' && singleDate.value) {
    isSelected = isSameDay(d, singleDate.value)
  } else if (effectiveMode.value === 'multiple') {
    isSelected = multipleDates.value.includes(cell.iso)
  } else if (effectiveMode.value === 'range') {
    const { start, end } = rangeValue.value
    const activeEnd = end || (hoverDate.value && hoverDate.value !== start ? hoverDate.value : null)
    const startD = start ? parseISO(start) : null
    const endD = activeEnd ? parseISO(activeEnd) : null

    if (startD && endD) {
      const actualStart = isBefore(startD, endD) ? startD : endD
      const actualEnd = isBefore(startD, endD) ? endD : startD
      const sameDay = isSameDay(actualStart, actualEnd)
      isRangeStart = isSameDay(d, actualStart) && !sameDay
      isRangeEnd = isSameDay(d, actualEnd) && !sameDay
      if (sameDay && isSameDay(d, actualStart)) {
        isSelected = true
      } else if (isAfter(d, actualStart) && isBefore(d, actualEnd)) {
        isInRange = true
      }
    } else if (startD && isSameDay(d, startD)) {
      isSelected = true
    }
  }

  if (isSelected || isRangeStart || isRangeEnd) {
    classes.push('!bg-theme-primary !text-white dark:!bg-theme-primary dark:!text-white font-semibold shadow-xs')
    if (isRangeStart) {
      classes.push(isMobileSheet.value ? '!rounded-l-lg !rounded-r-none' : '!rounded-l !rounded-r-none')
    } else if (isRangeEnd) {
      classes.push(isMobileSheet.value ? '!rounded-r-lg !rounded-l-none' : '!rounded-r !rounded-l-none')
    }
  } else if (isInRange) {
    classes.push('bg-theme-primary/20 text-emerald-950 /25 dark:text-emerald-200 !rounded-none font-semibold')
  } else if (!cell.disabled) {
    classes.push('hover:bg-slate-100 dark:hover:bg-theme-hover')
  }

  if (isSameDay(d, today) && !isSelected && !isRangeStart && !isRangeEnd) {
    classes.push('ring-1 ring-inset ring-theme-primary text-theme-primary font-bold')
  }

  return classes.join(' ')
}

// ---------- display text on the trigger ----------
const formatShort = (iso: string) =>
  parseISO(iso).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })

const extractTimeFromValue = (val: unknown): { hour: number; minute: number } | null => {
  if (typeof val !== 'string' || !val) return null
  if (val.includes('T') || val.includes('Z') || val.includes('+') || (val.includes('-') && val.length > 10)) {
    const d = new Date(val)
    if (!isNaN(d.getTime())) {
      return { hour: d.getHours(), minute: d.getMinutes() }
    }
  }
  const matches = val.match(/[\sT](\d{2}):(\d{2})/)
  if (matches) {
    return { hour: parseInt(matches[1] ?? '0'), minute: parseInt(matches[2] ?? '0') }
  }
  return null
}

const displayText = computed(() => {
  if (effectiveMode.value === 'month') {
    if (!modelValue.value || typeof modelValue.value !== 'string') return ''
    const parts = modelValue.value.slice(0, 7).split('-')
    if (parts.length >= 2) {
      const y = Number(parts[0])
      const m = Number(parts[1]) - 1
      if (!isNaN(y) && !isNaN(m) && m >= 0 && m <= 11) {
        return new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      }
    }
    return modelValue.value
  }
  if (effectiveMode.value === 'single') {
    if (typeof modelValue.value !== 'string' || !modelValue.value) return ''
    const committedDate = parseISO(modelValue.value)
    const dateStr = formatShort(toISO(committedDate))
    if (props.showTime) {
      const t = extractTimeFromValue(modelValue.value)
      const h = t ? t.hour : selectedHour.value
      const m = t ? t.minute : selectedMinute.value
      return `${dateStr} ${pad(h)}:${pad(m)}`
    }
    return dateStr
  }
  if (effectiveMode.value === 'range') {
    const committedRange =
      modelValue.value && typeof modelValue.value === 'object' && !Array.isArray(modelValue.value)
        ? (modelValue.value as DateRangeValue)
        : { start: null, end: null }
    const { start, end } = committedRange
    if (start && end) {
      if (start === end) return formatShort(start)
      return `${formatShort(start)} - ${formatShort(end)}`
    }
    if (start) return `${formatShort(start)} - ...`
    return ''
  }
  // multiple
  const dates = Array.isArray(modelValue.value) ? (modelValue.value as string[]) : []
  if (dates.length === 0) return ''
  if (dates.length <= 2) return [...dates].sort().map(formatShort).join(', ')
  return `${dates.length} dates selected`
})

// ---------- interaction ----------
let lastToggleTime = 0
const toggleOpen = () => {
  if (props.disabled || props.readonly) return
  const now = Date.now()
  if (now - lastToggleTime < 150) return
  lastToggleTime = now
  open.value ? closeDropdown() : openDropdown()
}
const openDropdown = () => {
  if (props.disabled || props.readonly) return
  draftValue.value = cloneDateValue(modelValue.value)
  parseTimeFromModelValue(modelValue.value)
  showYearSelector.value = false
  showTimeSelector.value = false
  updatePopoverPosition()

  // Normalise visible month and year on open based on value or constraints
  let anchor = new Date()
  if (effectiveMode.value === 'month' && typeof modelValue.value === 'string' && modelValue.value) {
    const parts = modelValue.value.slice(0, 7).split('-')
    if (parts.length >= 2) {
      const y = Number(parts[0])
      const m = Number(parts[1]) - 1
      if (!isNaN(y) && !isNaN(m)) {
        anchor = new Date(y, m, 1)
      }
    }
  } else if (effectiveMode.value === 'single' && typeof modelValue.value === 'string' && modelValue.value) {
    anchor = parseISO(modelValue.value)
  } else if (effectiveMode.value === 'multiple' && Array.isArray(modelValue.value) && modelValue.value.length) {
    anchor = parseISO(modelValue.value[0]!)
  } else if (
    effectiveMode.value === 'range' &&
    modelValue.value &&
    typeof modelValue.value === 'object' &&
    (modelValue.value as DateRangeValue).start
  ) {
    anchor = parseISO((modelValue.value as DateRangeValue).start as string)
  } else {
    // If no date selected, check max and min date constraints
    const maxVal = toDate(props.max)
    const minVal = toDate(props.min)
    if (maxVal && anchor > maxVal) {
      anchor = maxVal
    } else if (minVal && anchor < minVal) {
      anchor = minVal
    }
  }

  viewYear.value = anchor.getFullYear()
  viewMonth.value = anchor.getMonth()

  open.value = true
}
const closeDropdown = () => {
  open.value = false
  showYearSelector.value = false
  showTimeSelector.value = false
  hoverDate.value = null
  nextTick(() => triggerRef.value?.focus())
}

const applySelection = () => {
  if (hasApplyButton.value) {
    commitValue(draftValue.value, true)
  }
  closeDropdown()
}

const handleDayClick = (cell: CalendarCell) => {
  if (cell.disabled) return

  if (effectiveMode.value === 'single') {
    const val = props.showTime
      ? toISODateTimeString(cell.iso, selectedHour.value, selectedMinute.value)
      : cell.iso
    commitValue(val)
    if (!props.confirm) {
      closeDropdown()
    }
    return
  }

  if (effectiveMode.value === 'multiple') {
    const set = new Set(multipleDates.value)
    if (set.has(cell.iso)) set.delete(cell.iso)
    else set.add(cell.iso)
    const next = Array.from(set).sort()
    commitValue(next)
    return
  }

  // range mode: click 1 sets start, click 2 sets end (auto-swaps if end < start),
  // click 3 starts a new range
  const { start, end } = rangeValue.value
  let next: DateRangeValue

  if (!start || (start && end)) {
    next = { start: cell.iso, end: null }
    hoverDate.value = null
  } else {
    const startD = parseISO(start)
    if (isBefore(cell.date, startD)) {
      next = { start: cell.iso, end: start }
    } else {
      next = { start, end: cell.iso }
    }
    hoverDate.value = null
  }

  commitValue(next)

  if (!props.confirm && next.start && next.end) {
    closeDropdown()
  }
}

const clearSelection = () => {
  hoverDate.value = null
  if (effectiveMode.value === 'month' || effectiveMode.value === 'single') {
    commitValue(null, true)
  } else if (effectiveMode.value === 'multiple') {
    commitValue([], true)
  } else {
    commitValue({ start: null, end: null }, true)
  }
}

const handleTodayClick = () => {
  const t = new Date()
  const normalised = startOfDay(t)
  const iso = toISO(t)
  const disabled =
    (minDate.value !== null && isBefore(normalised, minDate.value)) ||
    (maxDate.value !== null && isAfter(normalised, maxDate.value)) ||
    isDayDisabledByRule(t, iso)

  if (disabled) return

  viewYear.value = t.getFullYear()
  viewMonth.value = t.getMonth()

  if (effectiveMode.value === 'month') {
    handleMonthClick(t.getMonth())
    return
  }

  if (props.showTime && effectiveMode.value === 'single') {
    selectedHour.value = t.getHours()
    selectedMinute.value = t.getMinutes()
    if (showTimeSelector.value) {
      scrollTimeWheelToActive(true)
    }
  }

  handleDayClick({
    date: t,
    iso,
    inCurrentMonth: true,
    disabled: false
  })
}

// ---------- close on outside click ----------
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node
  const inTrigger = rootRef.value?.contains(target)
  const inPopover = popoverRef.value?.contains(target)
  if (!inTrigger && !inPopover) {
    open.value = false
    showYearSelector.value = false
  showTimeSelector.value = false
    hoverDate.value = null
  }
}
const handleScrollUpdate = (event: Event) => {
  if (!open.value || isMobileSheet.value) return
  // Ignore scrolling inside the popover itself (e.g. year selector list)
  if (popoverRef.value && event.target instanceof Node && popoverRef.value.contains(event.target)) return
  updatePopoverPosition()
}

const handleResizeUpdate = () => {
  if (open.value) updatePopoverPosition()
}

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
  window.addEventListener('scroll', handleScrollUpdate, true)
  window.addEventListener('resize', handleResizeUpdate)
})
onBeforeUnmount(() => {
  if (timeWheelHourTimer) clearTimeout(timeWheelHourTimer)
  if (timeWheelMinuteTimer) clearTimeout(timeWheelMinuteTimer)
  unlockMobileScroll()
  document.removeEventListener('mousedown', handleClickOutside)
  window.removeEventListener('scroll', handleScrollUpdate, true)
  window.removeEventListener('resize', handleResizeUpdate)
})

// Reset the view month if the mode changes at runtime
watch(
  () => [props.mode, props.range, props.multiple],
  () => {
    viewYear.value = new Date().getFullYear()
    viewMonth.value = new Date().getMonth()
  }
)

defineExpose({
  open: openDropdown,
  close: closeDropdown,
  toggle: toggleOpen
})
</script>

<style scoped>
.time-wheel-mask {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%);
}

.dp-year-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.45) transparent;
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
  background-color: rgba(100, 116, 139, 0.45);
  border-radius: 9999px;
}

.dp-year-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.7);
}

:global(.dark) .dp-year-scroll {
  scrollbar-color: rgba(148, 163, 184, 0.45) rgba(15, 23, 42, 0.35);
}

:global(.dark) .dp-year-scroll::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.35);
}

:global(.dark) .dp-year-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(148, 163, 184, 0.45);
}

:global(.dark) .dp-year-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(148, 163, 184, 0.7);
}
</style>