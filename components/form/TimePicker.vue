<template>
  <div class="flex flex-col gap-1 w-full" :class="[disabled && 'opacity-60 pointer-events-none']">
    <!-- Label -->
    <label v-if="label" :for="triggerId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required && !readonly" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Trigger Wrapper -->
    <div ref="rootRef" class="relative w-full">
      <button :id="triggerId" ref="triggerRef" type="button" :disabled="disabled" :aria-readonly="readonly || undefined" :tabindex="readonly ? -1 : undefined" @click="toggleOpen"
        class="flex h-11 sm:h-9 w-full items-center justify-between rounded-lg border px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-white transition-all focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          readonly ? 'cursor-default select-none focus:ring-0 focus:border-theme-input' : '',
          error
            ? 'border-red-500 dark:border-red-500 focus:ring-red-500 focus:border-red-500 bg-red-50/10 dark:bg-red-950/10'
            : 'border-theme-input bg-theme-input focus:ring-theme-primary focus:border-theme-primary'
        ]">
        <div class="flex items-center gap-2 truncate flex-1 min-w-0">
          <svg v-if="!readonly" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" class="h-[18px] w-[18px] sm:h-4 sm:w-4 shrink-0 text-slate-400 dark:text-slate-500">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>

          <!-- Range Display -->
          <template v-if="mode === 'range'">
            <span v-if="committedValues.start && committedValues.end" class="truncate font-medium flex items-center gap-1.5 text-xs">
              <span>{{ committedValues.start }}</span>
              <span class="text-slate-400">–</span>
              <span>{{ committedValues.end }}</span>
              <span v-if="committedValues.duration"
                class="text-[10px] font-bold text-theme-primary bg-theme-primary/10 dark:bg-theme-primary/15 px-1 py-0.2 rounded">
                {{ committedValues.duration }}
              </span>
            </span>
            <span v-else class="truncate text-slate-400 dark:text-slate-500">
              {{ placeholder || 'Select time range...' }}
            </span>
          </template>

          <!-- Single Display -->
          <template v-else>
            <span class="truncate" :class="!committedValues.single && 'text-slate-400 dark:text-slate-500'">
              {{ committedValues.single || placeholder || 'Select time...' }}
            </span>
          </template>
        </div>

        <!-- Clear or Chevron -->
        <div v-if="!readonly" class="flex items-center gap-1.5 shrink-0 ml-1.5">
          <button v-if="clearable && hasValue && !disabled" type="button" @click.stop="clearTime"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-0.5 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-theme-primary flex items-center justify-center">
            <Icon name="cancel-01" class="text-xs" />
          </button>
          <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="h-4 w-4 sm:h-3.5 sm:w-3.5 text-slate-400 dark:text-slate-500 transition-transform" :class="open && 'rotate-180'">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </button>

      <!-- Teleported Popover / Mobile Bottom Sheet -->
      <Teleport to="body">
        <!-- Mobile Bottom Sheet Backdrop -->
        <Transition enter-active-class="transition-opacity duration-200 ease-out" enter-from-class="opacity-0"
          enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
          leave-from-class="opacity-100" leave-to-class="opacity-0">
          <div v-if="open && isMobileSheet" data-no-pull-refresh @click="cancelTime" @wheel.prevent @touchmove.prevent
            :style="(isSheetDragging || isSheetDismissing) ? backdropDragStyle : undefined"
            class="fixed inset-0 z-[9990] bg-slate-950/60 dark:bg-black/75"
            :class="isSheetDragging ? '' : 'transition-opacity duration-200 ease-out'" />
        </Transition>

        <Transition
          :enter-active-class="isMobileSheet ? 'transition-transform duration-300 ease-out' : 'transition ease-out duration-100'"
          :enter-from-class="isMobileSheet ? 'translate-y-full' : 'opacity-0 scale-95'"
          :enter-to-class="isMobileSheet ? 'translate-y-0' : 'opacity-100 scale-100'"
          :leave-active-class="isMobileSheet ? 'transition-transform duration-200 ease-in pointer-events-none' : 'transition ease-in duration-75'"
          :leave-from-class="isMobileSheet ? 'translate-y-0' : 'opacity-100 scale-100'"
          :leave-to-class="isMobileSheet ? 'translate-y-full' : 'opacity-0 scale-95'">
          <div v-if="open" ref="popoverRef"
            :data-no-pull-refresh="isMobileSheet ? '' : undefined"
            :style="isMobileSheet ? [mobileSheetStyle, sheetDragStyle] : popoverStyle"
            @touchstart.passive="onSheetBodyTouchStart"
            @touchmove="onSheetBodyTouchMove"
            @touchend="onSheetBodyTouchEnd"
            @touchcancel="onSheetBodyTouchEnd"
            class="fixed z-[9999] border border-theme-border bg-theme-card shadow-2xl select-none"
            :class="[
              isMobileSheet ? 'rounded-2xl inset-x-3 mx-auto max-w-md p-4 overscroll-none will-change-transform' : 'rounded-lg w-[264px] p-3',
              isMobileSheet && isSheetDragging ? 'touch-none' : ''
            ]">
            <!-- Draggable Mobile Sheet Handle -->
            <div v-if="isMobileSheet"
              class="-mx-4 -mt-4 pt-3 pb-2.5 px-4 flex justify-center touch-none cursor-grab active:cursor-grabbing select-none"
              @touchstart.stop.passive="onSheetHandleTouchStart"
              @touchmove.stop="onSheetBodyTouchMove"
              @touchend.stop="onSheetBodyTouchEnd"
              @touchcancel.stop="onSheetBodyTouchEnd"
              @mousedown.stop="onSheetHandleMouseDown">
              <div class="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>

            <!-- Unified Cupertino Dual-Wheel Picker (Matched to DatePicker time wheel) -->
            <div class="bg-transparent overflow-hidden">
              <!-- Column Headers -->
              <div class="grid grid-cols-2 divide-x divide-theme-border/60 bg-transparent">
                <span class="py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">Hour</span>
                <span class="py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">Min</span>
              </div>

              <!-- Wheel Viewport: Desktop 6 rows (192px), Mobile 7 rows (224px) -->
              <div
                class="relative grid grid-cols-2 time-wheel-mask"
                :class="isMobileSheet ? 'h-[224px]' : 'h-[192px]'"
              >
                <!-- Fixed Center Selection Band -->
                <div
                  class="pointer-events-none absolute inset-x-1.5 h-[32px] rounded-lg bg-theme-primary/12 /18 border border-theme-primary/30 z-10"
                  :class="isMobileSheet ? 'top-[96px]' : 'top-[80px]'"
                />

                <!-- Hours Wheel -->
                <div
                  ref="hoursContainerRef"
                  @scroll="handleHourWheelScroll"
                  @wheel.prevent="handleHourMouseWheel"
                  class="h-full overflow-y-auto overflow-x-hidden touch-pan-y snap-y snap-mandatory scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  :class="isMobileSheet ? 'py-[96px]' : 'py-[80px]'"
                >
                  <button
                    v-for="(h, idx) in hoursList"
                    :key="h"
                    :data-hour="h"
                    :disabled="isHourDisabled(h)"
                    type="button"
                    @click="selectHourAndCenter(h, idx)"
                    class="w-full h-[32px] snap-center flex items-center justify-center font-mono cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
                    :class="Math.round(hourScrollIndex) === idx
                      ? (isMobileSheet ? 'text-xl font-extrabold text-theme-primary ' : 'text-sm font-extrabold text-theme-primary ')
                      : (isMobileSheet ? 'text-lg font-medium text-slate-500 dark:text-slate-400' : 'text-xs font-medium text-slate-500 dark:text-slate-400')"
                  >
                    <span class="inline-block will-change-transform" :style="getWheelItemStyle(idx, hourScrollIndex)">
                      {{ pad(h) }}
                    </span>
                  </button>
                </div>

                <!-- Minutes Wheel -->
                <div
                  ref="minutesContainerRef"
                  @scroll="handleMinuteWheelScroll"
                  @wheel.prevent="handleMinuteMouseWheel"
                  class="h-full overflow-y-auto overflow-x-hidden touch-pan-y snap-y snap-mandatory scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-l border-theme-border/60"
                  :class="isMobileSheet ? 'py-[96px]' : 'py-[80px]'"
                >
                  <button
                    v-for="(m, idx) in minutesList"
                    :key="m"
                    :data-minute="m"
                    :disabled="isMinuteDisabled(m)"
                    type="button"
                    @click="selectMinuteAndCenter(m, idx)"
                    class="w-full h-[32px] snap-center flex items-center justify-center font-mono cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
                    :class="Math.round(minuteScrollIndex) === idx
                      ? (isMobileSheet ? 'text-xl font-extrabold text-theme-primary ' : 'text-sm font-extrabold text-theme-primary ')
                      : (isMobileSheet ? 'text-lg font-medium text-slate-500 dark:text-slate-400' : 'text-xs font-medium text-slate-500 dark:text-slate-400')"
                  >
                    <span class="inline-block will-change-transform" :style="getWheelItemStyle(idx, minuteScrollIndex)">
                      {{ pad(m) }}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Range Mode Switch Tabs (placed above footer like DatePicker) -->
            <div v-if="mode === 'range'" class="mt-2">
              <div class="relative grid grid-cols-2 gap-1.5 p-1 bg-slate-100/90 dark:bg-theme-app rounded-xl border border-theme-border/60">
                <!-- Elastic rubber sliding indicator -->
                <span
                  aria-hidden="true"
                  class="timepicker-range-pill pointer-events-none absolute top-1 bottom-1 rounded-lg bg-theme-card shadow-xs ring-1 ring-theme-primary/40"
                  :class="activeRangeTab === 'end' ? 'is-end' : 'is-start'"
                />

                <button type="button" @click="setTab('start')"
                  class="relative z-10 flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors duration-200 cursor-pointer" :class="[
                    activeRangeTab === 'start'
                      ? 'text-theme-primary'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  ]">
                  <span class="text-[10px] uppercase tracking-wider font-bold text-slate-400">Start</span>
                  <span class="text-xs font-mono font-extrabold tracking-tight">{{ rangeStart || '09:00' }}</span>
                </button>

                <button type="button" @click="setTab('end')"
                  class="relative z-10 flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors duration-200 cursor-pointer" :class="[
                    activeRangeTab === 'end'
                      ? 'text-theme-primary'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  ]">
                  <span class="text-[10px] uppercase tracking-wider font-bold text-slate-400">End</span>
                  <span class="text-xs font-mono font-extrabold tracking-tight">{{ rangeEnd || '10:30' }}</span>
                </button>
              </div>
            </div>

            <!-- Selected Time Bar (Single mode, placed above footer like DatePicker) -->
            <div v-if="mode !== 'range'"
              :class="isMobileSheet ? '-mx-4 px-4' : '-mx-3 px-3'"
              class="mt-2 rounded-none border-y border-theme-border flex items-center justify-between gap-3 py-2 bg-slate-50/75 dark:bg-theme-app/60">
              <button type="button" @click="setNow"
                class="px-2.5 py-1 text-[11px] font-semibold text-theme-primary bg-theme-primary/10 dark:bg-theme-primary/15 hover:bg-theme-primary/20 dark:hover:bg-theme-primary/25 rounded-lg transition-colors cursor-pointer">
                Now
              </button>
              <div class="flex items-center gap-1 select-none">
                <span
                  :class="isMobileSheet ? 'w-12 h-9 text-sm' : 'w-10 h-7 text-xs'"
                  class="flex items-center justify-center bg-theme-input border border-theme-input rounded-lg font-mono font-bold text-slate-700 dark:text-slate-200">
                  {{ pad(currentEditingHour) }}
                </span>
                <span class="font-bold text-slate-400 dark:text-slate-600">:</span>
                <span
                  :class="isMobileSheet ? 'w-12 h-9 text-sm' : 'w-10 h-7 text-xs'"
                  class="flex items-center justify-center bg-theme-input border border-theme-input rounded-lg font-mono font-bold text-slate-700 dark:text-slate-200">
                  {{ pad(currentEditingMinute) }}
                </span>
              </div>
            </div>

            <!-- Footer Actions (Matched to DatePicker footer) -->
            <div
              :class="[
                isMobileSheet ? '-mx-4 px-4' : '-mx-3 px-3',
                mode === 'range'
                  ? (isMobileSheet ? 'mt-2 pt-4 border-t border-theme-border' : 'mt-2 pt-2 border-t border-theme-border')
                  : (isMobileSheet ? 'pt-4' : 'pt-2')
              ]"
              class="flex gap-2"
            >
              <button type="button" @click="cancelTime"
                :class="isMobileSheet ? 'py-2.5 text-sm' : 'py-1.5 text-xs'"
                class="flex-1 text-center font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-theme-hover border border-theme-border rounded-lg transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="button" @click="confirmTime"
                :class="isMobileSheet ? 'py-2.5 text-sm' : 'py-1.5 text-xs'"
                class="flex-1 text-center font-semibold bg-theme-primary hover:bg-theme-primary-hover text-white rounded-lg transition-colors cursor-pointer">
                Done
              </button>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>

    <!-- Error message display -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5">
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick, useId } from 'vue'
import { useBottomSheetDrag } from '../../composables/useBottomSheetDrag'

export type TimeRangeValue = { start: string; end: string }

const props = withDefaults(
  defineProps<{
    mode?: 'single' | 'range'
    modelValue?: string | TimeRangeValue | [string, string]
    label?: string
    placeholder?: string
    required?: boolean
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
    error?: string | string[] | boolean
    minHour?: number
    maxHour?: number
    minTime?: string
    maxTime?: string
    min?: string
    max?: string
    minuteStep?: number
    step?: number
    /** Render as a floating bottom sheet with margin on mobile viewports (< 768px) */
    mobileSheet?: boolean
  }>(),
  {
    mode: 'single',
    modelValue: '',
    required: false,
    disabled: false,
    readonly: false,
    clearable: true,
    minHour: 0,
    maxHour: 23,
    minuteStep: 1,
    mobileSheet: true,
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void
  (e: 'change', value: any): void
}>()

const triggerId = useId()
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const popoverRef = ref<HTMLElement | null>(null)
const hoursContainerRef = ref<HTMLElement | null>(null)
const minutesContainerRef = ref<HTMLElement | null>(null)
const open = ref(false)

// Range state
const activeRangeTab = ref<'start' | 'end'>('start')
const rangeStart = ref('09:00')
const rangeEnd = ref('10:30')

// Single state
const singleValue = ref('09:00')

const pad = (n: number) => n.toString().padStart(2, '0')

const actualMinuteStep = computed(() => {
  return props.step ?? props.minuteStep ?? 5
})

const effectiveMaxTime = computed(() => props.maxTime || props.max || '')
const effectiveMinTime = computed(() => props.minTime || props.min || '')

const maxTimeParts = computed(() => {
  if (!effectiveMaxTime.value) return null
  const parts = effectiveMaxTime.value.split(':').map(Number)
  const h = parts[0]
  const m = parts[1]
  if (h === undefined || m === undefined || isNaN(h) || isNaN(m)) return null
  return { h, m }
})

const minTimeParts = computed(() => {
  if (!effectiveMinTime.value) return null
  const parts = effectiveMinTime.value.split(':').map(Number)
  const h = parts[0]
  const m = parts[1]
  if (h === undefined || m === undefined || isNaN(h) || isNaN(m)) return null
  return { h, m }
})

const timeToMinutes = (t: string) => {
  const [h = 0, m = 0] = t.split(':').map(Number)
  return h * 60 + m
}

const minutesToTime = (mins: number) => {
  const clamped = Math.min(Math.max(mins, 0), 23 * 60 + 55)
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  return `${pad(h)}:${pad(m)}`
}

// Hours & Minutes list
const hoursList = computed(() => {
  const list: number[] = []
  for (let i = props.minHour; i <= props.maxHour; i++) {
    list.push(i)
  }
  return list
})

const minutesList = computed(() => {
  const list: number[] = []
  const step = Math.max(actualMinuteStep.value, 1)
  for (let i = 0; i < 60; i += step) {
    list.push(i)
  }
  return list
})

// Validation: Disabled hours/minutes
const isHourDisabled = (h: number) => {
  if (maxTimeParts.value && h > maxTimeParts.value.h) {
    return true
  }
  if (minTimeParts.value && h < minTimeParts.value.h) {
    return true
  }
  if (props.mode === 'range' && activeRangeTab.value === 'end') {
    const parts = (rangeStart.value || '09:00').split(':').map(Number)
    const sh = parts[0] ?? 0
    return h < sh
  }
  return false
}

const isMinuteDisabled = (m: number) => {
  if (maxTimeParts.value) {
    if (currentEditingHour.value > maxTimeParts.value.h) {
      return true
    }
    if (currentEditingHour.value === maxTimeParts.value.h && m > maxTimeParts.value.m) {
      return true
    }
  }
  if (minTimeParts.value) {
    if (currentEditingHour.value < minTimeParts.value.h) {
      return true
    }
    if (currentEditingHour.value === minTimeParts.value.h && m < minTimeParts.value.m) {
      return true
    }
  }
  if (props.mode === 'range' && activeRangeTab.value === 'end') {
    const parts = (rangeStart.value || '09:00').split(':').map(Number)
    const sh = parts[0] ?? 0
    const sm = parts[1] ?? 0
    if (currentEditingHour.value < sh) return true
    if (currentEditingHour.value === sh) return m <= sm
  }
  return false
}

// Parse modelValue
const parseModelValue = (val: any) => {
  if (props.mode === 'range') {
    if (typeof val === 'object' && val !== null) {
      if (Array.isArray(val)) {
        rangeStart.value = val[0] || '09:00'
        rangeEnd.value = val[1] || '10:30'
      } else {
        rangeStart.value = val.start || '09:00'
        rangeEnd.value = val.end || '10:30'
      }
    } else if (typeof val === 'string' && val.includes('-')) {
      const parts = val.split('-').map((s) => s.trim())
      rangeStart.value = parts[0] || '09:00'
      rangeEnd.value = parts[1] || '10:30'
    }
  } else {
    singleValue.value = typeof val === 'string' ? val : ''
  }
}

watch(
  () => props.modelValue,
  (newVal) => {
    parseModelValue(newVal)
  },
  { immediate: true }
)

const defaultHour = computed(() => {
  const nowH = new Date().getHours()
  if (maxTimeParts.value && nowH > maxTimeParts.value.h) {
    return maxTimeParts.value.h
  }
  if (minTimeParts.value && nowH < minTimeParts.value.h) {
    return minTimeParts.value.h
  }
  return nowH
})

const defaultMinute = computed(() => {
  const nowM = new Date().getMinutes()
  if (maxTimeParts.value && defaultHour.value === maxTimeParts.value.h && nowM > maxTimeParts.value.m) {
    return maxTimeParts.value.m
  }
  if (minTimeParts.value && defaultHour.value === minTimeParts.value.h && nowM < minTimeParts.value.m) {
    return minTimeParts.value.m
  }
  return nowM
})

// Active hour and minute being edited
const currentEditingHour = computed(() => {
  const activeTime = props.mode === 'range'
    ? (activeRangeTab.value === 'start' ? rangeStart.value : rangeEnd.value)
    : singleValue.value

  if (!activeTime) {
    return defaultHour.value
  }
  const parts = activeTime.split(':').map(Number)
  const h = parts[0]
  return h === undefined || isNaN(h) ? defaultHour.value : h
})

const currentEditingMinute = computed(() => {
  const activeTime = props.mode === 'range'
    ? (activeRangeTab.value === 'start' ? rangeStart.value : rangeEnd.value)
    : singleValue.value

  if (!activeTime) {
    return defaultMinute.value
  }
  const parts = activeTime.split(':').map(Number)
  const m = parts[1]
  return m === undefined || isNaN(m) ? defaultMinute.value : m
})

const hourScrollIndex = ref(0)
const minuteScrollIndex = ref(0)

const getWheelItemStyle = (idx: number, scrollIdx: number) => {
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

const formatSelectedDisplay = computed(() => {
  return `${pad(currentEditingHour.value)}:${pad(currentEditingMinute.value)}`
})

const formatDurationBetween = (startStr: string, endStr: string) => {
  if (!startStr || !endStr) return ''
  const [sh = 0, sm = 0] = startStr.split(':').map(Number)
  const [eh = 0, em = 0] = endStr.split(':').map(Number)
  const totalMin = (eh * 60 + em) - (sh * 60 + sm)
  if (totalMin <= 0) return ''
  const hours = Math.floor(totalMin / 60)
  const mins = totalMin % 60
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`
  if (hours > 0) return `${hours}h`
  return `${mins}m`
}

// Committed values from modelValue (input display only updates after clicking Done or Clear)
const committedValues = computed(() => {
  const val = props.modelValue
  if (props.mode === 'range') {
    let start = ''
    let end = ''
    if (typeof val === 'object' && val !== null) {
      if (Array.isArray(val)) {
        start = val[0] || ''
        end = val[1] || ''
      } else {
        start = val.start || ''
        end = val.end || ''
      }
    } else if (typeof val === 'string' && val.includes('-')) {
      const parts = val.split('-').map((s) => s.trim())
      start = parts[0] || ''
      end = parts[1] || ''
    }
    return { single: '', start, end, duration: formatDurationBetween(start, end) }
  }
  return { single: typeof val === 'string' ? val : '', start: '', end: '', duration: '' }
})

const hasValue = computed(() => {
  if (props.mode === 'range') {
    return Boolean(committedValues.value.start && committedValues.value.end)
  }
  return Boolean(committedValues.value.single)
})

// Draft duration in hours & minutes (shown inside popover while editing)
const formattedDuration = computed(() => {
  return formatDurationBetween(rangeStart.value, rangeEnd.value)
})

const scrollToActive = (smooth = false) => {
  nextTick(() => {
    const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto'
    if (hoursContainerRef.value) {
      const hIdx = hoursList.value.indexOf(currentEditingHour.value)
      if (hIdx >= 0) {
        if (!smooth) hourScrollIndex.value = hIdx
        hoursContainerRef.value.scrollTo({ top: hIdx * WHEEL_ROW_HEIGHT, behavior })
      }
    }
    if (minutesContainerRef.value) {
      const mIdx = minutesList.value.indexOf(currentEditingMinute.value)
      if (mIdx >= 0) {
        if (!smooth) minuteScrollIndex.value = mIdx
        minutesContainerRef.value.scrollTo({ top: mIdx * WHEEL_ROW_HEIGHT, behavior })
      }
    }
  })
}

const setTab = (tab: 'start' | 'end') => {
  activeRangeTab.value = tab
  scrollToActive()
}

const selectHour = (h: number) => {
  if (isHourDisabled(h)) return
  let m = currentEditingMinute.value
  if (maxTimeParts.value && h === maxTimeParts.value.h && m > maxTimeParts.value.m) {
    m = maxTimeParts.value.m
  }
  if (minTimeParts.value && h === minTimeParts.value.h && m < minTimeParts.value.m) {
    m = minTimeParts.value.m
  }
  if (props.mode === 'range' && activeRangeTab.value === 'end') {
    const parts = (rangeStart.value || '09:00').split(':').map(Number)
    const sh = parts[0] ?? 0
    const sm = parts[1] ?? 0
    if (h === sh && m <= sm) {
      m = Math.min(sm + props.minuteStep, 55)
    }
  }
  const formatted = `${pad(h)}:${pad(m)}`
  updateActiveTime(formatted)
  scrollToActive(true)
}

const selectMinute = (m: number) => {
  if (isMinuteDisabled(m)) return
  const h = currentEditingHour.value
  const formatted = `${pad(h)}:${pad(m)}`
  updateActiveTime(formatted)
  scrollToActive(true)
}

const updateActiveTime = (formatted: string) => {
  if (props.mode === 'range') {
    if (activeRangeTab.value === 'start') {
      rangeStart.value = formatted
      // Auto-push end time if start >= end
      const startMins = timeToMinutes(formatted)
      const endMins = timeToMinutes(rangeEnd.value || '10:30')
      if (startMins >= endMins) {
        rangeEnd.value = minutesToTime(Math.min(startMins + 60, 23 * 60 + 55))
      }
    } else {
      rangeEnd.value = formatted
      // Ensure start < end
      const startMins = timeToMinutes(rangeStart.value || '09:00')
      const endMins = timeToMinutes(formatted)
      if (endMins <= startMins) {
        rangeStart.value = minutesToTime(Math.max(endMins - 60, 0))
      }
    }
  } else {
    singleValue.value = formatted
  }
}

const emitRange = () => {
  const val = { start: rangeStart.value, end: rangeEnd.value }
  emit('update:modelValue', val)
  emit('change', val)
}

const confirmTime = () => {
  if (hourScrollTimer) {
    clearTimeout(hourScrollTimer)
    hourScrollTimer = null
  }
  if (minuteScrollTimer) {
    clearTimeout(minuteScrollTimer)
    minuteScrollTimer = null
  }
  if (props.mode === 'range') {
    emitRange()
  } else {
    let h = currentEditingHour.value
    let m = currentEditingMinute.value
    if (isHourDisabled(h)) {
      h = defaultHour.value
    }
    if (isMinuteDisabled(m)) {
      m = defaultMinute.value
    }
    const val = `${pad(h)}:${pad(m)}`
    singleValue.value = val
    emit('update:modelValue', val)
    emit('change', val)
  }
  open.value = false
}

const clearTime = () => {
  if (props.mode === 'range') {
    rangeStart.value = ''
    rangeEnd.value = ''
    emit('update:modelValue', { start: '', end: '' })
    emit('change', { start: '', end: '' })
  } else {
    singleValue.value = ''
    emit('update:modelValue', '')
    emit('change', '')
  }
}

const setNow = () => {
  const now = new Date()
  let h = now.getHours()
  const rawMin = now.getMinutes()
  let m = Math.floor(rawMin / actualMinuteStep.value) * actualMinuteStep.value
  if (m >= 60) {
    m = 55
  }
  if (maxTimeParts.value) {
    if (h > maxTimeParts.value.h) {
      h = maxTimeParts.value.h
      m = maxTimeParts.value.m
    } else if (h === maxTimeParts.value.h && m > maxTimeParts.value.m) {
      m = maxTimeParts.value.m
    }
  }
  if (minTimeParts.value) {
    if (h < minTimeParts.value.h) {
      h = minTimeParts.value.h
      m = minTimeParts.value.m
    } else if (h === minTimeParts.value.h && m < minTimeParts.value.m) {
      m = minTimeParts.value.m
    }
  }
  const formatted = `${pad(h)}:${pad(m)}`
  updateActiveTime(formatted)
  scrollToActive(true)
}

// Popover positioning
const popoverStyle = ref<{ top?: string; bottom?: string; left: string }>({ top: '0px', left: '0px' })
const isMobileViewport = ref(false)
const isMobileSheet = computed(() => props.mobileSheet && isMobileViewport.value)
const mobileSheetStyle = computed(() => ({
  bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))'
}))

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
  shouldIgnoreTarget: (target) =>
    Boolean(target && (hoursContainerRef.value?.contains(target) || minutesContainerRef.value?.contains(target))),
  onDismiss: () => cancelTime(),
})

const updatePopoverPosition = () => {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth < 768
  }
  if (!triggerRef.value || isMobileSheet.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const gap = 4
  const margin = 12
  const popoverWidth = popoverRef.value?.offsetWidth || 264
  const popoverHeight = popoverRef.value?.offsetHeight || (props.mode === 'range' ? 350 : 320)

  const spaceBelow = window.innerHeight - rect.bottom - margin
  const spaceAbove = rect.top - margin
  const placeAbove = spaceBelow < popoverHeight && spaceAbove >= spaceBelow

  const maxLeft = Math.max(margin, window.innerWidth - popoverWidth - margin)
  const left = Math.min(Math.max(margin, rect.left), maxLeft)

  if (placeAbove) {
    const bottom = Math.min(
      window.innerHeight - rect.top + gap,
      Math.max(margin, window.innerHeight - popoverHeight - margin)
    )
    popoverStyle.value = {
      left: `${Math.round(left)}px`,
      bottom: `${Math.round(bottom)}px`,
      top: 'auto',
    }
  } else {
    const maxTop = Math.max(margin, window.innerHeight - popoverHeight - margin)
    const top = Math.min(rect.bottom + gap, maxTop)
    popoverStyle.value = {
      left: `${Math.round(left)}px`,
      top: `${Math.round(top)}px`,
      bottom: 'auto',
    }
  }
}

const savedSnapshot = ref<{ single: string; start: string; end: string }>({
  single: '',
  start: '09:00',
  end: '10:30',
})

const cancelTime = () => {
  if (hourScrollTimer) {
    clearTimeout(hourScrollTimer)
    hourScrollTimer = null
  }
  if (minuteScrollTimer) {
    clearTimeout(minuteScrollTimer)
    minuteScrollTimer = null
  }
  singleValue.value = savedSnapshot.value.single
  rangeStart.value = savedSnapshot.value.start
  rangeEnd.value = savedSnapshot.value.end
  open.value = false
}

const toggleOpen = () => {
  if (props.disabled || props.readonly) return
  if (open.value) {
    cancelTime()
    return
  }
  savedSnapshot.value = {
    single: singleValue.value,
    start: rangeStart.value,
    end: rangeEnd.value,
  }
  open.value = true
  activeRangeTab.value = 'start'
  nextTick(() => {
    updatePopoverPosition()
    scrollToActive()
  })
}

const handleClickOutside = (e: MouseEvent) => {
  if (!open.value) return
  const target = e.target as Node
  if (
    !rootRef.value?.contains(target) &&
    !popoverRef.value?.contains(target)
  ) {
    cancelTime()
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
  window.addEventListener('resize', updatePopoverPosition)
  window.addEventListener('scroll', updatePopoverPosition, true)
})

const WHEEL_ROW_HEIGHT = 32
let hourScrollTimer: ReturnType<typeof setTimeout> | null = null
let minuteScrollTimer: ReturnType<typeof setTimeout> | null = null

const handleHourWheelScroll = () => {
  if (!hoursContainerRef.value) return
  hourScrollIndex.value = hoursContainerRef.value.scrollTop / WHEEL_ROW_HEIGHT
  if (hourScrollTimer) clearTimeout(hourScrollTimer)
  hourScrollTimer = setTimeout(() => {
    if (!hoursContainerRef.value) return
    const idx = Math.round(hoursContainerRef.value.scrollTop / WHEEL_ROW_HEIGHT)
    const hour = hoursList.value[Math.max(0, Math.min(idx, hoursList.value.length - 1))]
    if (hour !== undefined && !isHourDisabled(hour) && hour !== currentEditingHour.value) {
      selectHour(hour)
    }
  }, 60)
}

const handleMinuteWheelScroll = () => {
  if (!minutesContainerRef.value) return
  minuteScrollIndex.value = minutesContainerRef.value.scrollTop / WHEEL_ROW_HEIGHT
  if (minuteScrollTimer) clearTimeout(minuteScrollTimer)
  minuteScrollTimer = setTimeout(() => {
    if (!minutesContainerRef.value) return
    const idx = Math.round(minutesContainerRef.value.scrollTop / WHEEL_ROW_HEIGHT)
    const minute = minutesList.value[Math.max(0, Math.min(idx, minutesList.value.length - 1))]
    if (minute !== undefined && !isMinuteDisabled(minute) && minute !== currentEditingMinute.value) {
      selectMinute(minute)
    }
  }, 60)
}

const selectHourAndCenter = (h: number, idx: number) => {
  selectHour(h)
  hoursContainerRef.value?.scrollTo({ top: idx * WHEEL_ROW_HEIGHT, behavior: 'smooth' })
}

const selectMinuteAndCenter = (m: number, idx: number) => {
  selectMinute(m)
  minutesContainerRef.value?.scrollTo({ top: idx * WHEEL_ROW_HEIGHT, behavior: 'smooth' })
}

// Step exactly 1 item per mouse wheel notch (prevents Windows 100px wheel jump)
const handleHourMouseWheel = (e: WheelEvent) => {
  const dir = e.deltaY > 0 ? 1 : -1
  const currentIdx = Math.max(0, hoursList.value.indexOf(currentEditingHour.value))
  const nextIdx = Math.max(0, Math.min(hoursList.value.length - 1, currentIdx + dir))
  const nextHour = hoursList.value[nextIdx]
  if (nextHour !== undefined && !isHourDisabled(nextHour)) {
    selectHourAndCenter(nextHour, nextIdx)
  }
}

const handleMinuteMouseWheel = (e: WheelEvent) => {
  const dir = e.deltaY > 0 ? 1 : -1
  const currentIdx = Math.max(0, minutesList.value.indexOf(currentEditingMinute.value))
  const nextIdx = Math.max(0, Math.min(minutesList.value.length - 1, currentIdx + dir))
  const nextMin = minutesList.value[nextIdx]
  if (nextMin !== undefined && !isMinuteDisabled(nextMin)) {
    selectMinuteAndCenter(nextMin, nextIdx)
  }
}

onBeforeUnmount(() => {
  if (hourScrollTimer) clearTimeout(hourScrollTimer)
  if (minuteScrollTimer) clearTimeout(minuteScrollTimer)
  document.removeEventListener('mousedown', handleClickOutside)
  window.removeEventListener('resize', updatePopoverPosition)
  window.removeEventListener('scroll', updatePopoverPosition, true)
})
</script>

<style scoped>
.timepicker-range-pill.is-start {
  left: 4px;
  right: calc(50% + 3px);
  transition:
    left 0.28s cubic-bezier(0.34, 1.35, 0.64, 1),
    right 0.38s cubic-bezier(0.22, 1, 0.36, 1) 0.06s;
}

.timepicker-range-pill.is-end {
  left: calc(50% + 3px);
  right: 4px;
  transition:
    right 0.28s cubic-bezier(0.34, 1.35, 0.64, 1),
    left 0.38s cubic-bezier(0.22, 1, 0.36, 1) 0.06s;
}

@media (prefers-reduced-motion: reduce) {
  .timepicker-range-pill.is-start,
  .timepicker-range-pill.is-end {
    transition: none;
  }
}
</style>

<style scoped>
.time-wheel-mask {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%);
}
</style>
