<template>
  <!-- 1 & 4. Step / Milestone Progress Bar -->
  <div v-if="variant === 'steps' || variant === 'milestone'" class="w-full select-none">
    <div class="relative flex items-center justify-between">
      <!-- Connecting Background Line (mathematically centered through the 28px h-7 circles) -->
      <div
        class="absolute left-4 right-4 h-0.5 bg-slate-200 dark:bg-theme-input z-0 -translate-y-1/2"
        :class="variant === 'steps' ? 'bottom-[13px] translate-y-1/2' : 'top-[14px]'"
      >
        <div
          class="h-full transition-all duration-300 ease-out"
          :class="solidBgClass"
          :style="{ width: `${stepLinePercent}%` }"
        />
      </div>

      <!-- Step Nodes -->
      <div
        v-for="(stepLabel, idx) in steps"
        :key="idx"
        class="relative z-10 flex flex-col items-center"
      >
        <!-- Label ABOVE for 'steps' variant -->
        <span
          v-if="variant === 'steps'"
          class="text-[11px] font-medium mb-2 whitespace-nowrap transition-colors"
          :class="idx <= currentStep ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-400 dark:text-slate-500'"
        >
          {{ stepLabel }}
        </span>

        <!-- Circle Node -->
        <button
          type="button"
          class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 border-2"
          :class="[
            clickable ? 'cursor-pointer' : 'cursor-default',
            idx < currentStep
              ? `${solidBgClass} border-transparent text-white shadow-xs`
              : idx === currentStep
                ? `bg-white dark:bg-theme-card ${activeBorderClass} ${activeTextClass}`
                : 'bg-white dark:bg-theme-card border-slate-200 dark:border-theme-border text-slate-400 dark:text-slate-500'
          ]"
          @click="clickable && emit('step-click', idx)"
        >
          <!-- Completed: Checkmark -->
          <svg v-if="idx < currentStep" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <!-- Numbered mode (default for 'steps', optional for 'milestone' via showNumbers) -->
          <span v-else-if="useNumbers">{{ idx + 1 }}</span>
          <!-- Dot mode active: Center Dot -->
          <span v-else-if="idx === currentStep" class="w-2.5 h-2.5 rounded-full" :class="solidBgClass" />
        </button>

        <!-- Label BELOW for 'milestone' variant -->
        <span
          v-if="variant === 'milestone'"
          class="text-[11px] font-medium mt-2 whitespace-nowrap transition-colors"
          :class="idx <= currentStep ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-400 dark:text-slate-500'"
        >
          {{ stepLabel }}
        </span>
      </div>
    </div>
  </div>

  <!-- 2, 3, 5. Linear Bar (Determinate, Indeterminate Striped, Progress + Time) -->
  <div v-else class="w-full space-y-2">
    <!-- Optional Header Row -->
    <div v-if="label || showValue" class="flex items-center justify-between gap-2 text-xs">
      <div class="flex items-center gap-2 min-w-0">
        <span v-if="label" class="font-semibold text-slate-800 dark:text-slate-200 truncate">{{ label }}</span>
        <span v-if="hint" class="text-[11px] text-slate-400 dark:text-slate-500 truncate">{{ hint }}</span>
      </div>
      <span
        v-if="showValue && !indeterminate"
        class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold tabular-nums shrink-0"
        :class="badgeClass"
      >
        {{ Math.round(percent) }}%
      </span>
    </div>

    <!-- Track -->
    <div
      v-if="hasSegments"
      role="progressbar"
      :aria-valuenow="totalSegmentsValue"
      :aria-valuemin="0"
      :aria-valuemax="max"
      class="w-full rounded-full bg-slate-200/80 dark:bg-theme-input overflow-hidden flex gap-0.5 shadow-inner"
      :class="heightClass"
    >
      <div
        v-for="(seg, idx) in segments"
        :key="seg.label + '-' + idx"
        class="h-full relative overflow-hidden first:rounded-l-full last:rounded-r-full transition-all duration-300"
        :class="getSegmentBgClass(seg.color, idx)"
        :style="{ width: `${getSegmentPercent(seg.value)}%`, ...getSegmentBgStyle(seg.color) }"
        :title="`${seg.label}: ${seg.displayValue ?? seg.value}`"
      >
        <span
          v-if="(seg.striped ?? striped) && getSegmentPercent(seg.value) > 0"
          class="absolute inset-0 progress-striped"
          :class="(seg.animated ?? animated) ? 'progress-striped-animated' : ''"
        />
      </div>
    </div>

    <div
      v-else
      role="progressbar"
      :aria-valuenow="indeterminate ? undefined : value"
      :aria-valuemin="0"
      :aria-valuemax="max"
      class="w-full rounded-full bg-slate-200/80 dark:bg-theme-input overflow-hidden relative shadow-inner"
      :class="heightClass"
    >
      <div
        class="h-full rounded-full relative overflow-hidden"
        :class="[
          gradientClass,
          indeterminate ? 'progress-indeterminate w-3/5 absolute inset-y-0' : 'transition-[width] duration-150 ease-out'
        ]"
        :style="indeterminate ? undefined : { width: `${percent}%` }"
      >
        <!-- Diagonal Stripes (controlled by striped prop on both determinate & indeterminate bars) -->
        <span
          v-if="striped && (indeterminate || percent > 0)"
          class="absolute inset-0 progress-striped"
          :class="animated ? 'progress-striped-animated' : ''"
        />

        <!-- Shimmer Sheen -->
        <span
          v-if="shimmer && !striped && !indeterminate && percent > 0"
          class="absolute inset-0 progress-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
      </div>
    </div>

    <!-- Optional Stacked Segments Legend -->
    <div v-if="hasSegments && showLegend" class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs pt-1">
      <div v-for="(seg, idx) in segments" :key="'leg-' + seg.label + '-' + idx" class="flex items-center gap-1.5">
        <span
          class="w-2 h-2 rounded-full shrink-0"
          :class="getSegmentBgClass(seg.color, idx)"
          :style="getSegmentBgStyle(seg.color)"
        />
        <span class="font-medium text-slate-700 dark:text-slate-200">{{ seg.label }}</span>
        <span class="text-slate-400 dark:text-slate-500 tabular-nums">{{ seg.displayValue ?? seg.value }}</span>
      </div>
      <div v-if="showRemaining && remainingValue > 0" class="flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full shrink-0 bg-slate-200 dark:bg-slate-600" />
        <span class="font-medium text-slate-700 dark:text-slate-200">{{ remainingLabel }}</span>
        <span class="text-slate-400 dark:text-slate-500 tabular-nums">{{ remainingDisplay ?? remainingValue }}</span>
      </div>
    </div>

    <!-- Optional Time Remaining Row (Progress + Time) -->
    <div v-if="timeRemaining" class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
      <Icon name="clock-01" class="text-xs shrink-0" />
      <span>{{ timeRemaining }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export type ProgressVariant = 'bar' | 'steps' | 'milestone'
export type ProgressColor = 'emerald' | 'blue' | 'amber' | 'rose' | 'purple' | 'sky'
export type ProgressSize = 'xs' | 'sm' | 'md' | 'lg'

export interface ProgressSegment {
  label: string
  value: number
  color?: ProgressColor | string
  displayValue?: string
  striped?: boolean
  animated?: boolean
}

const props = withDefaults(defineProps<{
  variant?: ProgressVariant
  value?: number
  max?: number
  label?: string
  hint?: string
  timeRemaining?: string
  showValue?: boolean
  color?: ProgressColor
  size?: ProgressSize
  shimmer?: boolean
  striped?: boolean
  animated?: boolean
  indeterminate?: boolean
  /** Stacked multi-segment bars (overrides single bar when non-empty) */
  segments?: ProgressSegment[]
  showLegend?: boolean
  showRemaining?: boolean
  remainingLabel?: string
  remainingDisplay?: string
  /** Step labels for variant="steps" or variant="milestone" */
  steps?: string[]
  /** 0-based active step index for variant="steps" or variant="milestone" */
  currentStep?: number
  /** Allow clicking step circles to emit step-click */
  clickable?: boolean
  /** Override whether step/milestone nodes show numbers (default: true for steps, false for milestone) */
  showNumbers?: boolean
}>(), {
  variant: 'bar',
  value: 0,
  max: 100,
  label: '',
  hint: '',
  timeRemaining: '',
  showValue: false,
  color: 'emerald',
  size: 'sm',
  shimmer: true,
  striped: false,
  animated: false,
  indeterminate: false,
  segments: () => [],
  showLegend: true,
  showRemaining: false,
  remainingLabel: 'Free',
  remainingDisplay: undefined,
  steps: () => [],
  currentStep: 0,
  clickable: false,
  showNumbers: undefined
})

const emit = defineEmits<{
  (e: 'step-click', index: number): void
}>()

const useNumbers = computed(() => (props.showNumbers !== undefined ? props.showNumbers : props.variant === 'steps'))

const percent = computed(() => {
  if (!props.max || props.max <= 0) return 0
  return Math.min(100, Math.max(0, (props.value / props.max) * 100))
})

const stepLinePercent = computed(() => {
  if (props.steps.length <= 1) return 0
  const clamped = Math.max(0, Math.min(props.currentStep, props.steps.length - 1))
  return (clamped / (props.steps.length - 1)) * 100
})

const heightClass = computed(() => {
  const map: Record<ProgressSize, string> = {
    xs: 'h-1.5',
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  }
  return map[props.size]
})

const hasSegments = computed(() => Array.isArray(props.segments) && props.segments.length > 0)

const totalSegmentsValue = computed(() =>
  (props.segments || []).reduce((sum, seg) => sum + Math.max(0, Number(seg.value) || 0), 0)
)

const remainingValue = computed(() => Math.max(0, (props.max || 0) - totalSegmentsValue.value))

const getSegmentPercent = (val: number) => {
  if (!props.max || props.max <= 0) return 0
  return Math.min(100, Math.max(0, ((Number(val) || 0) / props.max) * 100))
}

const segmentFallbackColors: ProgressColor[] = ['blue', 'sky', 'emerald', 'amber', 'purple', 'rose']

const segmentColorMap: Record<ProgressColor, string> = {
  emerald: 'bg-emerald-500',
  blue: 'bg-blue-600',
  sky: 'bg-sky-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-600',
  purple: 'bg-purple-600',
}

const isPresetColor = (c?: string): c is ProgressColor => Boolean(c && c in segmentColorMap)

const getSegmentBgClass = (color: string | undefined, idx: number) => {
  if (isPresetColor(color)) return segmentColorMap[color]
  if (color) return ''
  const fallback = segmentFallbackColors[idx % segmentFallbackColors.length] ?? 'blue'
  return segmentColorMap[fallback]
}

const getSegmentBgStyle = (color?: string) => {
  if (!color || isPresetColor(color)) return {}
  return { backgroundColor: color }
}

const solidBgClass = computed(() => {
  const map: Record<ProgressColor, string> = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-600',
    sky: 'bg-sky-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-600',
    purple: 'bg-purple-600'
  }
  return map[props.color]
})

const activeBorderClass = computed(() => {
  const map: Record<ProgressColor, string> = {
    emerald: 'border-emerald-500',
    blue: 'border-blue-600',
    sky: 'border-sky-500',
    amber: 'border-amber-500',
    rose: 'border-rose-600',
    purple: 'border-purple-600'
  }
  return map[props.color]
})

const activeTextClass = computed(() => {
  const map: Record<ProgressColor, string> = {
    emerald: 'text-emerald-600 dark:text-emerald-400',
    blue: 'text-blue-600 dark:text-blue-400',
    sky: 'text-sky-600 dark:text-sky-400',
    amber: 'text-amber-600 dark:text-amber-400',
    rose: 'text-rose-600 dark:text-rose-400',
    purple: 'text-purple-600 dark:text-purple-400'
  }
  return map[props.color]
})

const gradientClass = computed(() => {
  const map: Record<ProgressColor, string> = {
    emerald: 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-xs shadow-emerald-500/30',
    blue: 'bg-gradient-to-r from-blue-600 to-cyan-400 shadow-xs shadow-blue-500/30',
    sky: 'bg-gradient-to-r from-sky-500 to-cyan-400 shadow-xs shadow-sky-500/30',
    amber: 'bg-gradient-to-r from-amber-500 to-yellow-400 shadow-xs shadow-amber-500/30',
    rose: 'bg-gradient-to-r from-rose-600 to-pink-400 shadow-xs shadow-rose-500/30',
    purple: 'bg-gradient-to-r from-purple-600 to-indigo-400 shadow-xs shadow-purple-500/30'
  }
  return map[props.color]
})

const badgeClass = computed(() => {
  const map: Record<ProgressColor, string> = {
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
  }
  return map[props.color]
})
</script>

<style scoped>
@keyframes progress-slide {
  0% { left: -60%; }
  100% { left: 100%; }
}
@keyframes progress-sheen {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}
@keyframes progress-stripes {
  0% { background-position: 0 0; }
  100% { background-position: 16px 0; }
}
.progress-indeterminate {
  animation: progress-slide 1.5s ease-in-out infinite;
}
.progress-shimmer {
  animation: progress-sheen 2.2s ease-in-out infinite;
}
.progress-striped {
  background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.25) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.25) 50%,
    rgba(255, 255, 255, 0.25) 75%,
    transparent 75%,
    transparent
  );
  background-size: 16px 16px;
}
.progress-striped-animated {
  animation: progress-stripes 0.7s linear infinite;
}
</style>
