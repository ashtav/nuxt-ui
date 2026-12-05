<template>
  <div class="flex flex-col gap-2 w-full select-none">
    <!-- Header: Label & Active Value Badge -->
    <div
      v-if="label || $slots.label || showValueBadge || $slots.badge"
      class="flex items-center justify-between gap-2"
    >
      <slot name="label">
        <Label
          v-if="label"
          :icon="icon"
          :text="label"
          :required="required"
          size="sm"
          weight="semibold"
          class="text-slate-900 dark:text-white"
        />
      </slot>

      <!-- Active Value Display Badge (Shadcn style) -->
      <slot name="badge" :value="numericValue">
        <span
          v-if="showValueBadge"
          class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-2xs shrink-0"
        >
          <span>{{ formattedValue }}</span>
          <span v-if="unit" class="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{{ unit }}</span>
        </span>
      </slot>
    </div>

    <!-- Optional description / helper -->
    <slot name="description">
      <p v-if="description" class="text-xs text-slate-500 dark:text-slate-400">
        {{ description }}
      </p>
    </slot>

    <!-- Slider Container -->
    <div
      ref="trackRef"
      class="relative py-2 flex items-center group"
      :class="isRangeMode && !disabled ? 'cursor-pointer' : ''"
      @click="handleTrackClick"
    >
      <!-- Range Mode: Dual Native Inputs -->
      <template v-if="isRangeMode">
        <input
          type="range"
          :min="inputMin"
          :max="inputMax"
          :step="inputStep"
          :value="rangeInputStart"
          :disabled="disabled"
          class="range-thumb-input absolute inset-0 w-full h-full opacity-0 pointer-events-none z-20"
          :class="rangeStartPct > 90 ? 'z-30' : 'z-20'"
          @pointerdown="activeThumb = 'start'"
          @pointerup="activeThumb = null"
          @pointercancel="activeThumb = null"
          @blur="activeThumb = null"
          @input="handleRangeInput('start', $event)"
        />
        <input
          type="range"
          :min="inputMin"
          :max="inputMax"
          :step="inputStep"
          :value="rangeInputEnd"
          :disabled="disabled"
          class="range-thumb-input absolute inset-0 w-full h-full opacity-0 pointer-events-none z-20"
          @pointerdown="activeThumb = 'end'"
          @pointerup="activeThumb = null"
          @pointercancel="activeThumb = null"
          @blur="activeThumb = null"
          @input="handleRangeInput('end', $event)"
        />
      </template>

      <!-- Single Mode: Hidden Native Range Input -->
      <input
        v-else
        type="range"
        :min="inputMin"
        :max="inputMax"
        :step="inputStep"
        :value="inputValue"
        :disabled="disabled"
        class="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
        @pointerdown="activeThumb = 'single'"
        @pointerup="activeThumb = null"
        @pointercancel="activeThumb = null"
        @blur="activeThumb = null"
        @input="handleInput"
      />

      <!-- Custom Visual Track (Compact 4px track) -->
      <div class="relative w-full h-1 rounded-full bg-slate-200 dark:bg-theme-input overflow-hidden pointer-events-none">
        <!-- Active Progress Fill -->
        <div
          class="absolute top-0 bottom-0 bg-emerald-500 dark:bg-emerald-500 rounded-full"
          :style="isRangeMode
            ? { left: `${rangeStartPct}%`, width: `${Math.max(0, rangeEndPct - rangeStartPct)}%` }
            : { left: '0%', width: `${progressPercentage}%` }"
        ></div>
      </div>

      <!-- Custom Visual Thumb(s) with Halo Glow & Floating Tooltip -->
      <template v-if="isRangeMode">
        <div
          class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white dark:bg-theme-card border-2 border-emerald-500 dark:border-emerald-400 transition-[transform,box-shadow] duration-150 pointer-events-none"
          :class="activeThumb === 'start' ? 'scale-125 ring-4 ring-emerald-500/25 shadow-md shadow-emerald-500/30 z-30' : 'shadow-xs'"
          :style="{ left: getThumbLeft(rangeStartPct) }"
        >
          <span
            v-if="showTooltip"
            class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-900 dark:bg-slate-800 text-white shadow-lg whitespace-nowrap border border-slate-700/60 transition-all duration-150"
            :class="activeThumb === 'start' ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-1'"
          >
            {{ formatSingle(rangeValues[0]) }}
            <span class="absolute top-full left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-slate-900 dark:bg-slate-800 border-r border-b border-slate-700/60" />
          </span>
        </div>
        <div
          class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white dark:bg-theme-card border-2 border-emerald-500 dark:border-emerald-400 transition-[transform,box-shadow] duration-150 pointer-events-none"
          :class="activeThumb === 'end' ? 'scale-125 ring-4 ring-emerald-500/25 shadow-md shadow-emerald-500/30 z-30' : 'shadow-xs'"
          :style="{ left: getThumbLeft(rangeEndPct) }"
        >
          <span
            v-if="showTooltip"
            class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-900 dark:bg-slate-800 text-white shadow-lg whitespace-nowrap border border-slate-700/60 transition-all duration-150"
            :class="activeThumb === 'end' ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-1'"
          >
            {{ formatSingle(rangeValues[1]) }}
            <span class="absolute top-full left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-slate-900 dark:bg-slate-800 border-r border-b border-slate-700/60" />
          </span>
        </div>
      </template>
      <div
        v-else
        class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white dark:bg-theme-card border-2 border-emerald-500 dark:border-emerald-400 transition-[transform,box-shadow] duration-150 pointer-events-none"
        :class="activeThumb === 'single' ? 'scale-125 ring-4 ring-emerald-500/25 shadow-md shadow-emerald-500/30 z-30' : 'shadow-xs group-hover:scale-110'"
        :style="{ left: getThumbLeft(progressPercentage) }"
      >
        <span
          v-if="showTooltip"
          class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-900 dark:bg-slate-800 text-white shadow-lg whitespace-nowrap border border-slate-700/60 transition-all duration-150"
          :class="activeThumb === 'single' ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-1'"
        >
          {{ formatSingle(numericValue) }}
          <span class="absolute top-full left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-slate-900 dark:bg-slate-800 border-r border-b border-slate-700/60" />
        </span>
      </div>
    </div>

    <!-- Ticks & Step Markers (Mathematically aligned to thumb) -->
    <div
      v-if="showTicks && tickItems.length > 0"
      class="relative w-full h-4 mt-1 text-[11px] font-medium text-slate-400 dark:text-slate-500"
    >
      <button
        v-for="(tick, idx) in tickItems"
        :key="tick.value"
        type="button"
        class="absolute top-0 cursor-pointer transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 text-center whitespace-nowrap select-none"
        :style="getTickStyle(tick, idx)"
        :class="isTickActive(tick.value) ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''"
        @click="setValue(tick.value)"
      >
        <span>{{ tick.label ?? tick.value }}</span>
        <span v-if="tickUnit" class="text-[9px] ml-0.5">{{ tickUnit }}</span>
      </button>
    </div>

    <!-- Error message -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>

    <!-- Hint -->
    <span v-else-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Label from '../Label.vue'

const trackRef = ref<HTMLDivElement | null>(null)
const activeThumb = ref<'single' | 'start' | 'end' | null>(null)

export interface SliderTick {
  value: number
  label?: string
}

const modelValue = defineModel<number | string | [number, number]>({ default: 1 })

interface Props {
  label?: string
  icon?: string
  description?: string
  range?: boolean
  min?: number
  max?: number
  step?: number
  steps?: number[]
  ticks?: (number | SliderTick)[]
  unit?: string
  tickUnit?: string
  showTicks?: boolean
  showValueBadge?: boolean
  showTooltip?: boolean
  formatValue?: (val: number) => string | number
  required?: boolean
  disabled?: boolean
  error?: string | boolean
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  icon: '',
  description: '',
  range: false,
  min: 1,
  max: 7,
  step: 1,
  steps: undefined,
  ticks: undefined,
  unit: '',
  tickUnit: '',
  showTicks: true,
  showValueBadge: true,
  showTooltip: false,
  formatValue: undefined,
  required: false,
  disabled: false,
  error: false,
  hint: '',
})

const hasCustomSteps = computed(() => Array.isArray(props.steps) && props.steps.length > 0)

const numericValue = computed<number>(() => {
  const val = Number(modelValue.value)
  if (hasCustomSteps.value && props.steps && props.steps.length > 0) {
    return isNaN(val) ? (props.steps[0] ?? props.min) : val
  }
  return isNaN(val) ? props.min : val
})

const isRangeMode = computed(() => props.range || Array.isArray(modelValue.value))

const valueToInput = (val: number): number => {
  if (hasCustomSteps.value && props.steps) {
    const idx = props.steps.indexOf(val)
    if (idx !== -1) return idx
    let closestIdx = 0
    let minDiff = Infinity
    props.steps.forEach((s, i) => {
      const diff = Math.abs(s - val)
      if (diff < minDiff) {
        minDiff = diff
        closestIdx = i
      }
    })
    return closestIdx
  }
  return val
}

const valueToPct = (val: number): number => {
  if (hasCustomSteps.value && props.steps) {
    const totalSteps = props.steps.length - 1
    if (totalSteps <= 0) return 0
    return (valueToInput(val) / totalSteps) * 100
  }
  const span = props.max - props.min
  if (span <= 0) return 0
  const clamped = Math.min(Math.max(val, props.min), props.max)
  return ((clamped - props.min) / span) * 100
}

const rangeValues = computed<[number, number]>(() => {
  const defaultMin = hasCustomSteps.value && props.steps?.length ? (props.steps[0] ?? props.min) : props.min
  const defaultMax = hasCustomSteps.value && props.steps?.length ? (props.steps[props.steps.length - 1] ?? props.max) : props.max
  if (Array.isArray(modelValue.value) && modelValue.value.length >= 2) {
    const a = Number(modelValue.value[0])
    const b = Number(modelValue.value[1])
    const lo = isNaN(a) ? defaultMin : a
    const hi = isNaN(b) ? defaultMax : b
    return lo <= hi ? [lo, hi] : [hi, lo]
  }
  return [defaultMin, defaultMax]
})

const rangeInputStart = computed(() => valueToInput(rangeValues.value[0]))
const rangeInputEnd = computed(() => valueToInput(rangeValues.value[1]))
const rangeStartPct = computed(() => valueToPct(rangeValues.value[0]))
const rangeEndPct = computed(() => valueToPct(rangeValues.value[1]))

// Keep 14px thumb flush inside the left (0%) and right (100%) edges of the bar
const getThumbLeft = (pct: number) => {
  const offset = (7 - (pct / 100) * 14).toFixed(2)
  return `calc(${pct}% + ${offset}px)`
}

const isTickActive = (val: number) => {
  if (isRangeMode.value) {
    return val === rangeValues.value[0] || val === rangeValues.value[1]
  }
  return numericValue.value === val
}

const formatSingle = (val: number) => {
  return props.formatValue ? props.formatValue(val) : (props.unit ? `${val} ${props.unit}` : val)
}

const formattedValue = computed(() => {
  if (isRangeMode.value) {
    const [start, end] = rangeValues.value
    const s = props.formatValue ? props.formatValue(start) : start
    const e = props.formatValue ? props.formatValue(end) : end
    return `${s} – ${e}`
  }
  if (props.formatValue) {
    return props.formatValue(numericValue.value)
  }
  return numericValue.value
})

const inputMin = computed(() => {
  return hasCustomSteps.value ? 0 : props.min
})

const inputMax = computed(() => {
  if (hasCustomSteps.value && props.steps) {
    return props.steps.length - 1
  }
  return props.max
})

const inputStep = computed(() => {
  return hasCustomSteps.value ? 1 : props.step
})

const inputValue = computed<number>(() => {
  if (hasCustomSteps.value && props.steps) {
    const idx = props.steps.indexOf(numericValue.value)
    if (idx !== -1) return idx
    // Find closest index
    let closestIdx = 0
    let minDiff = Infinity
    props.steps.forEach((s, i) => {
      const diff = Math.abs(s - numericValue.value)
      if (diff < minDiff) {
        minDiff = diff
        closestIdx = i
      }
    })
    return closestIdx
  }
  return numericValue.value
})

const progressPercentage = computed(() => {
  if (hasCustomSteps.value && props.steps) {
    const totalSteps = props.steps.length - 1
    if (totalSteps <= 0) return 0
    return (inputValue.value / totalSteps) * 100
  }
  const range = props.max - props.min
  if (range <= 0) return 0
  const clamped = Math.min(Math.max(numericValue.value, props.min), props.max)
  return ((clamped - props.min) / range) * 100
})

const tickItems = computed<SliderTick[]>(() => {
  if (props.ticks && props.ticks.length > 0) {
    return props.ticks.map((t) => (typeof t === 'number' ? { value: t, label: String(t) } : t))
  }
  if (hasCustomSteps.value && props.steps) {
    return props.steps.map((s) => ({ value: s, label: String(s) }))
  }
  if (!props.showTicks) return []
  const range = props.max - props.min
  const count = props.step > 0 ? Math.floor(range / props.step) : 0
  if (count > 15) {
    return [
      { value: props.min, label: String(props.min) },
      { value: props.max, label: String(props.max) },
    ]
  }
  const items: SliderTick[] = []
  for (let i = props.min; i <= props.max; i += props.step) {
    items.push({ value: i, label: String(i) })
  }
  return items
})

const getTickPercentage = (tick: SliderTick, idx: number) => {
  if (hasCustomSteps.value && props.steps) {
    const totalSteps = props.steps.length - 1
    if (totalSteps <= 0) return 0
    const stepIdx = props.steps.indexOf(tick.value)
    return ((stepIdx !== -1 ? stepIdx : idx) / totalSteps) * 100
  }
  const range = props.max - props.min
  if (range <= 0) return 0
  return ((tick.value - props.min) / range) * 100
}

const getTickStyle = (tick: SliderTick, idx: number) => {
  const pct = getTickPercentage(tick, idx)
  if (pct <= 2) {
    return { left: '0%', transform: 'translateX(0%)' }
  }
  if (pct >= 98) {
    return { left: '100%', transform: 'translateX(-100%)' }
  }
  return { left: `${pct}%`, transform: 'translateX(-50%)' }
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const raw = Number(target.value)
  if (hasCustomSteps.value && props.steps && props.steps.length > 0) {
    const selectedVal = props.steps[raw] ?? props.steps[0] ?? props.min
    modelValue.value = selectedVal
  } else {
    modelValue.value = raw
  }
}

const handleRangeInput = (bound: 'start' | 'end', event: Event) => {
  const target = event.target as HTMLInputElement
  const raw = Number(target.value)
  const resolved = hasCustomSteps.value && props.steps && props.steps.length > 0
    ? (props.steps[raw] ?? props.steps[0] ?? props.min)
    : raw
  const [start, end] = rangeValues.value
  if (bound === 'start') {
    modelValue.value = [Math.min(resolved, end), end]
  } else {
    modelValue.value = [start, Math.max(resolved, start)]
  }
}

const handleTrackClick = (event: MouseEvent) => {
  if (!isRangeMode.value || props.disabled || !trackRef.value) return
  const rect = trackRef.value.getBoundingClientRect()
  if (rect.width <= 0) return
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))

  if (hasCustomSteps.value && props.steps && props.steps.length > 0) {
    const idx = Math.round(ratio * (props.steps.length - 1))
    const val = props.steps[idx] ?? props.steps[0] ?? props.min
    setValue(val)
    return
  }

  const raw = props.min + ratio * (props.max - props.min)
  const step = props.step > 0 ? props.step : 1
  const snapped = Math.round((raw - props.min) / step) * step + props.min
  const clamped = Math.min(props.max, Math.max(props.min, Number(snapped.toFixed(6))))
  setValue(clamped)
}

const setValue = (val: number) => {
  if (props.disabled) return
  if (isRangeMode.value) {
    const [start, end] = rangeValues.value
    if (val < start) {
      modelValue.value = [val, end]
    } else if (val > end) {
      modelValue.value = [start, val]
    } else if (Math.abs(val - start) <= Math.abs(val - end)) {
      modelValue.value = [val, end]
    } else {
      modelValue.value = [start, val]
    }
    return
  }
  modelValue.value = val
}
</script>

<style scoped>
.range-thumb-input::-webkit-slider-thumb {
  pointer-events: auto;
  cursor: pointer;
  width: 18px;
  height: 18px;
  -webkit-appearance: none;
  appearance: none;
}

.range-thumb-input::-moz-range-thumb {
  pointer-events: auto;
  cursor: pointer;
  width: 18px;
  height: 18px;
  border: 0;
}
</style>
