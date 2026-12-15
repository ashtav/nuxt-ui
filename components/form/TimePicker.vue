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
            : 'border-theme-input bg-theme-input focus:ring-emerald-500 focus:border-emerald-500'
        ]">
        <div class="flex items-center gap-2 truncate flex-1 min-w-0">
          <svg v-if="!readonly" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" class="h-[18px] w-[18px] sm:h-4 sm:w-4 shrink-0 text-slate-400 dark:text-slate-500">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>

          <!-- Range Display -->
          <template v-if="mode === 'range'">
            <span v-if="rangeStart && rangeEnd" class="truncate font-medium flex items-center gap-1.5 text-xs">
              <span>{{ rangeStart }}</span>
              <span class="text-slate-400">–</span>
              <span>{{ rangeEnd }}</span>
              <span v-if="formattedDuration"
                class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1 py-0.2 rounded">
                {{ formattedDuration }}
              </span>
            </span>
            <span v-else class="truncate text-slate-400 dark:text-slate-500">
              {{ placeholder || 'Select time range...' }}
            </span>
          </template>

          <!-- Single Display -->
          <template v-else>
            <span class="truncate" :class="!singleValue && 'text-slate-400 dark:text-slate-500'">
              {{ singleValue || placeholder || 'Select time...' }}
            </span>
          </template>
        </div>

        <!-- Clear or Chevron -->
        <div v-if="!readonly" class="flex items-center gap-1.5 shrink-0 ml-1.5">
          <button v-if="clearable && hasValue && !disabled" type="button" @click.stop="clearTime"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-0.5 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500 flex items-center justify-center">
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
          <div v-if="open && isMobileSheet" @click="cancelTime" @wheel.prevent @touchmove.prevent
            class="fixed inset-0 z-[9990] bg-slate-950/60 dark:bg-black/75" />
        </Transition>

        <Transition
          :enter-active-class="isMobileSheet ? 'transition ease-out duration-250' : 'transition ease-out duration-100'"
          :enter-from-class="isMobileSheet ? 'opacity-0 translate-y-8' : 'opacity-0 scale-95'"
          :enter-to-class="isMobileSheet ? 'opacity-100 translate-y-0' : 'opacity-100 scale-100'"
          :leave-active-class="isMobileSheet ? 'transition ease-in duration-200' : 'transition ease-in duration-75'"
          :leave-from-class="isMobileSheet ? 'opacity-100 translate-y-0' : 'opacity-100 scale-100'"
          :leave-to-class="isMobileSheet ? 'opacity-0 translate-y-8' : 'opacity-0 scale-95'">
          <div v-if="open" ref="popoverRef" :style="isMobileSheet ? undefined : popoverStyle"
            class="fixed z-[9999] rounded-2xl border border-theme-border bg-theme-card shadow-2xl select-none"
            :class="isMobileSheet ? 'inset-x-3 bottom-3 mx-auto max-w-md p-4 pb-5' : 'w-[264px] p-3'">
            <!-- Mobile Sheet Handle -->
            <div v-if="isMobileSheet" class="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-2.5" />
            <!-- 1. Range Mode Header Tabs -->
            <div v-if="mode === 'range'" class="mb-3">
              <div class="grid grid-cols-2 gap-1.5 p-1 bg-slate-100/90 dark:bg-theme-app rounded-xl border border-theme-border/60">
                <button type="button" @click="setTab('start')"
                  class="flex flex-col items-start px-2.5 py-1.5 rounded-lg transition-all cursor-pointer" :class="[
                    activeRangeTab === 'start'
                      ? 'bg-theme-card text-emerald-600 dark:text-emerald-400 shadow-xs ring-1 ring-emerald-500/40'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  ]">
                  <span class="text-[9px] uppercase tracking-wider font-bold text-slate-400">Start</span>
                  <span class="text-sm font-mono font-extrabold tracking-tight">{{ rangeStart || '09:00' }}</span>
                </button>

                <button type="button" @click="setTab('end')"
                  class="flex flex-col items-start px-2.5 py-1.5 rounded-lg transition-all cursor-pointer" :class="[
                    activeRangeTab === 'end'
                      ? 'bg-theme-card text-emerald-600 dark:text-emerald-400 shadow-xs ring-1 ring-emerald-500/40'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  ]">
                  <span class="text-[9px] uppercase tracking-wider font-bold text-slate-400">End</span>
                  <span class="text-sm font-mono font-extrabold tracking-tight">{{ rangeEnd || '10:30' }}</span>
                </button>
              </div>
            </div>

            <!-- Single Mode Hero Digital Display -->
            <div v-else class="mb-3 flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-theme-app border border-theme-border/60">
              <div class="flex items-baseline gap-1 font-mono">
                <span class="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{{ pad(currentEditingHour) }}</span>
                <span class="text-xl font-bold text-emerald-500 animate-pulse">:</span>
                <span class="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{{ pad(currentEditingMinute) }}</span>
              </div>
              <button type="button" @click="setNow"
                class="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 hover:bg-emerald-200/80 dark:hover:bg-emerald-900/60 rounded-lg transition-colors cursor-pointer">
                Now
              </button>
            </div>

            <!-- Unified Cupertino Dual-Wheel Picker (Split by vertical border, fixed center selector) -->
            <div class="relative rounded-xl bg-slate-50/90 dark:bg-theme-app/70 border border-theme-border/70 overflow-hidden">
              <!-- Column Headers -->
              <div class="grid grid-cols-2 divide-x divide-theme-border/60 border-b border-theme-border/50 bg-slate-100/60 dark:bg-theme-card/40">
                <span class="py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">Hour</span>
                <span class="py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">Min</span>
              </div>

              <!-- Wheel Viewport: Desktop 5 rows (160px), Mobile 7 rows (224px) -->
              <div
                class="relative grid grid-cols-2 time-wheel-mask"
                :class="isMobileSheet ? 'h-[224px]' : 'h-[160px]'"
              >
                <!-- Fixed Center Selection Band -->
                <div
                  class="pointer-events-none absolute inset-x-1.5 h-[32px] rounded-lg bg-emerald-500/12 dark:bg-emerald-500/18 border border-emerald-500/30 z-10"
                  :class="isMobileSheet ? 'top-[96px]' : 'top-[64px]'"
                />

                <!-- Hours Wheel -->
                <div
                  ref="hoursContainerRef"
                  @scroll="handleHourWheelScroll"
                  @wheel.prevent="handleHourMouseWheel"
                  class="h-full overflow-y-auto overflow-x-hidden touch-pan-y snap-y snap-mandatory scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  :class="isMobileSheet ? 'py-[96px]' : 'py-[64px]'"
                >
                  <button
                    v-for="(h, idx) in hoursList"
                    :key="h"
                    :data-hour="h"
                    :disabled="isHourDisabled(h)"
                    type="button"
                    @click="selectHourAndCenter(h, idx)"
                    class="w-full h-[32px] snap-center flex items-center justify-center font-mono transition-all duration-150 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
                    :class="[
                      Math.round(hourScrollIndex) === idx
                        ? (isMobileSheet ? 'text-xl font-extrabold text-emerald-600 dark:text-emerald-400' : 'text-sm font-extrabold text-emerald-600 dark:text-emerald-400')
                        : (isMobileSheet ? 'text-lg font-medium text-slate-500 dark:text-slate-400' : 'text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200')
                    ]"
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
                  :class="isMobileSheet ? 'py-[96px]' : 'py-[64px]'"
                >
                  <button
                    v-for="(m, idx) in minutesList"
                    :key="m"
                    :data-minute="m"
                    :disabled="isMinuteDisabled(m)"
                    type="button"
                    @click="selectMinuteAndCenter(m, idx)"
                    class="w-full h-[32px] snap-center flex items-center justify-center font-mono transition-all duration-150 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
                    :class="[
                      Math.round(minuteScrollIndex) === idx
                        ? (isMobileSheet ? 'text-xl font-extrabold text-emerald-600 dark:text-emerald-400' : 'text-sm font-extrabold text-emerald-600 dark:text-emerald-400')
                        : (isMobileSheet ? 'text-lg font-medium text-slate-500 dark:text-slate-400' : 'text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200')
                    ]"
                  >
                    <span class="inline-block will-change-transform" :style="getWheelItemStyle(idx, minuteScrollIndex)">
                      {{ pad(m) }}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Footer Actions -->
            <div class="pt-1 mt-2.5 flex items-center justify-between gap-2">
              <div v-if="!isMobileSheet || (mode === 'range' && formattedDuration)" class="text-[11px] text-slate-400 font-medium truncate">
                <span v-if="mode === 'range' && formattedDuration" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-theme-app text-slate-600 dark:text-slate-300 font-mono text-[10px]">
                  {{ formattedDuration }}
                </span>
              </div>

              <div class="flex items-center gap-2" :class="isMobileSheet ? 'flex-1' : ''">
                <button type="button" @click="cancelTime"
                  :class="isMobileSheet ? 'flex-1 py-2.5 text-sm border border-theme-border text-center' : 'px-2.5 py-1 text-xs'"
                  class="font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-theme-hover rounded-lg transition cursor-pointer">
                  Cancel
                </button>
                <button type="button" @click="confirmTime"
                  :class="isMobileSheet ? 'flex-1 py-2.5 text-sm text-center' : 'px-3 py-1 text-xs'"
                  class="font-semibold text-white bg-theme-primary hover:bg-theme-primary-hover rounded-lg transition shadow-xs cursor-pointer">
                  Done
                </button>
              </div>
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

const hasValue = computed(() => {
  if (props.mode === 'range') {
    return Boolean(rangeStart.value && rangeEnd.value)
  }
  return Boolean(singleValue.value)
})

// Calculate duration in hours & minutes
const formattedDuration = computed(() => {
  if (!rangeStart.value || !rangeEnd.value) return ''
  const [sh = 0, sm = 0] = rangeStart.value.split(':').map(Number)
  const [eh = 0, em = 0] = rangeEnd.value.split(':').map(Number)
  const totalMin = (eh * 60 + em) - (sh * 60 + sm)
  if (totalMin <= 0) return ''
  const hours = Math.floor(totalMin / 60)
  const mins = totalMin % 60
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`
  if (hours > 0) return `${hours}h`
  return `${mins}m`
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
const popoverStyle = ref<{ top: string; left: string }>({ top: '0px', left: '0px' })
const isMobileViewport = ref(false)
const isMobileSheet = computed(() => props.mobileSheet && isMobileViewport.value)

const updatePopoverPosition = () => {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth < 768
  }
  if (!triggerRef.value || isMobileSheet.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const gap = 4
  const popoverHeight = 240
  const popoverWidth = 241

  let top = rect.bottom + gap
  if (top + popoverHeight > window.innerHeight && rect.top - popoverHeight - gap > 0) {
    top = rect.top - popoverHeight - gap
  }

  let left = rect.left
  if (left + popoverWidth > window.innerWidth) {
    left = window.innerWidth - popoverWidth - 12
  }

  popoverStyle.value = {
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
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
.time-wheel-mask {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%);
}
</style>
