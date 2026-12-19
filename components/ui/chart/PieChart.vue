<template>
  <div v-if="!data || data.length === 0" class="w-full min-h-[200px] flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
    {{ emptyText }}
  </div>
  <div v-else class="w-full flex flex-col sm:flex-row items-center justify-center gap-6 select-none">
    <!-- SVG Pie / Donut -->
    <div class="relative shrink-0" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" class="overflow-visible" :class="{ 'pie-animate': animate }">
        <g :transform="`translate(${size / 2}, ${size / 2})`">
          <path
            v-for="(slice, idx) in slices"
            :key="slice.label"
            :d="slice.path"
            :fill="slice.color"
            class="transition-all duration-200 cursor-pointer stroke-white dark:stroke-theme-card stroke-2"
            :class="hoveredIndex !== null && hoveredIndex !== idx ? 'opacity-45' : 'opacity-100'"
            :style="{
              transform: hoveredIndex === idx ? 'scale(1.04)' : 'scale(1)',
              transformOrigin: '0px 0px'
            }"
            @mouseenter="hoveredIndex = idx"
            @mouseleave="hoveredIndex = null"
            @click="emit('select', { item: data[idx]!, index: idx, value: slice.value, percent: slice.percent })"
          />
        </g>
      </svg>

      <!-- Donut Center Label -->
      <div
        v-if="donut && showCenterLabel"
        class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
        :class="size <= 72 ? 'px-1' : 'px-4'"
      >
        <span
          v-if="(hoveredSlice ? hoveredSlice.label : centerLabel) && size > 72"
          class="text-[11px] font-medium text-slate-400 truncate max-w-[110px]"
        >
          {{ hoveredSlice ? hoveredSlice.label : centerLabel }}
        </span>
        <span
          class="font-black text-slate-900 dark:text-white tabular-nums leading-tight"
          :class="size <= 72 ? 'text-[10px] font-bold' : (size <= 130 ? 'text-sm' : 'text-lg')"
        >
          {{ hoveredSlice ? `${hoveredSlice.percent}%` : (centerValue ?? formattedTotal) }}
        </span>
      </div>
    </div>

    <!-- Interactive Legend -->
    <div v-if="showLegend" class="flex flex-col gap-2 min-w-[160px] w-full sm:w-auto">
      <div
        v-for="(slice, idx) in slices"
        :key="slice.label"
        class="flex items-center justify-between gap-4 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer"
        :class="hoveredIndex === idx ? 'bg-slate-100 dark:bg-theme-hover' : ''"
        @mouseenter="hoveredIndex = idx"
        @mouseleave="hoveredIndex = null"
        @click="emit('select', { item: data[idx]!, index: idx, value: slice.value, percent: slice.percent })"
      >
        <span class="flex items-center gap-2 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: slice.color }" />
          <span class="font-medium text-slate-700 dark:text-slate-200 truncate">{{ slice.label }}</span>
        </span>
        <span class="font-mono font-semibold text-slate-900 dark:text-white shrink-0 tabular-nums">
          {{ valuePrefix }}{{ slice.value.toLocaleString('id-ID') }}{{ valueSuffix }}
          <span class="text-slate-400 font-normal ml-1">({{ slice.percent }}%)</span>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

export interface PieChartItem {
  label: string
  value: number
  color?: string
}

const defaultColors = ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4']

const props = withDefaults(defineProps<{
  data: PieChartItem[]
  /** Render as a Donut chart instead of a full Pie */
  donut?: boolean
  /** Diameter in pixels */
  size?: number
  /** Ring thickness in pixels (only used when donut=true) */
  donutThickness?: number
  centerLabel?: string
  centerValue?: string
  showCenterLabel?: boolean
  showLegend?: boolean
  valuePrefix?: string
  valueSuffix?: string
  emptyText?: string
  /** Animate pie/donut entrance on mount. Defaults to true. */
  animate?: boolean
}>(), {
  donut: false,
  size: 200,
  donutThickness: 34,
  centerLabel: 'Total',
  centerValue: undefined,
  showCenterLabel: true,
  showLegend: true,
  valuePrefix: '',
  valueSuffix: '',
  emptyText: 'No data available',
  animate: true
})

const emit = defineEmits<{
  (e: 'select', payload: { item: PieChartItem; index: number; value: number; percent: number }): void
}>()

const hoveredIndex = ref<number | null>(null)

const total = computed(() => props.data.reduce((sum, item) => sum + Math.max(0, Number(item.value) || 0), 0))
const formattedTotal = computed(() => `${props.valuePrefix}${total.value.toLocaleString('id-ID')}${props.valueSuffix}`)

const polarToCartesian = (r: number, angleInDegrees: number) => {
  const rad = ((angleInDegrees - 90) * Math.PI) / 180
  return { x: r * Math.cos(rad), y: r * Math.sin(rad) }
}

const createArcPath = (outerR: number, innerR: number, startAngle: number, endAngle: number) => {
  const sweep = Math.min(endAngle - startAngle, 359.99)
  const end = startAngle + sweep
  const startOuter = polarToCartesian(outerR, end)
  const endOuter = polarToCartesian(outerR, startAngle)
  const largeArc = sweep > 180 ? 1 : 0

  if (innerR <= 0) {
    return `M 0 0 L ${endOuter.x} ${endOuter.y} A ${outerR} ${outerR} 0 ${largeArc} 1 ${startOuter.x} ${startOuter.y} Z`
  }

  const startInner = polarToCartesian(innerR, end)
  const endInner = polarToCartesian(innerR, startAngle)
  return [
    `M ${endOuter.x} ${endOuter.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${startOuter.x} ${startOuter.y}`,
    `L ${startInner.x} ${startInner.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${endInner.x} ${endInner.y}`,
    'Z'
  ].join(' ')
}

const slices = computed(() => {
  const sum = total.value || 1
  const outerR = props.size / 2 - 6
  const innerR = props.donut ? Math.max(12, outerR - props.donutThickness) : 0
  let currentAngle = 0

  return props.data.map((item, idx) => {
    const val = Math.max(0, Number(item.value) || 0)
    const angle = (val / sum) * 360
    const path = createArcPath(outerR, innerR, currentAngle, currentAngle + angle)
    currentAngle += angle
    return {
      label: item.label,
      value: val,
      percent: Math.round((val / sum) * 100),
      color: item.color || defaultColors[idx % defaultColors.length]!,
      path
    }
  })
})

const hoveredSlice = computed(() => (hoveredIndex.value !== null ? slices.value[hoveredIndex.value] ?? null : null))
</script>

<style scoped>
.pie-animate {
  transform-origin: center;
  animation: pie-pop-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes pie-pop-in {
  from { transform: scale(0.84) rotate(-14deg); opacity: 0; }
  to { transform: scale(1) rotate(0deg); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .pie-animate { animation: none; }
}
</style>

