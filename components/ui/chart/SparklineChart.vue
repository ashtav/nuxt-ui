<template>
  <div
    ref="containerRef"
    class="relative inline-flex items-center w-full select-none"
    :class="interactive ? 'cursor-crosshair' : ''"
    :style="{ height: `${height}px` }"
    @mousemove="handleMouseMove"
    @mouseleave="hoveredIndex = null"
  >
    <svg
      v-if="points.length > 0"
      class="w-full h-full overflow-visible"
      :class="{ 'chart-reveal': animate }"
      :viewBox="`0 0 ${viewWidth} ${height}`"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient :id="`spark-grad-${uid}`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="resolvedColor" stop-opacity="0.28" />
          <stop offset="100%" :stop-color="resolvedColor" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- Bar Variant -->
      <template v-if="variant === 'bar'">
        <rect
          v-for="(bar, idx) in barRects"
          :key="idx"
          :x="bar.x"
          :y="bar.y"
          :width="bar.w"
          :height="bar.h"
          rx="1"
          :fill="resolvedColor"
          class="transition-opacity duration-150"
          :class="hoveredIndex !== null && hoveredIndex !== idx ? 'opacity-35' : 'opacity-90'"
        />
      </template>

      <!-- Line / Area Variant -->
      <template v-else-if="points.length > 1">
        <!-- Optional comparison dashed line (e.g. last month) -->
        <path
          v-if="compareLinePath"
          :d="compareLinePath"
          fill="none"
          stroke="currentColor"
          class="text-slate-300 dark:text-slate-600"
          stroke-width="1.25"
          stroke-dasharray="3 3"
          vector-effect="non-scaling-stroke"
        />

        <!-- Optional gradient fill -->
        <path v-if="fill" :d="areaPath" :fill="`url(#spark-grad-${uid})`" />

        <!-- Primary trend line -->
        <path
          :d="linePath"
          fill="none"
          :stroke="resolvedColor"
          :stroke-width="strokeWidth"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />

      </template>
    </svg>

    <!-- Crisp non-stretched HTML end dot (hidden while hovering another point) -->
    <span
      v-if="variant === 'line' && showEndDot && lastPoint && hoveredIndex === null"
      class="pointer-events-none absolute w-2 h-2 rounded-full ring-[1.5px] ring-white dark:ring-theme-card -translate-x-1/2 -translate-y-1/2"
      :style="{
        left: `${(lastPoint.x / viewWidth) * 100}%`,
        top: `${(lastPoint.y / height) * 100}%`,
        backgroundColor: resolvedColor
      }"
    />

    <!-- Crisp non-stretched HTML crosshair + active dots overlay -->
    <template v-if="interactive && hoveredIndex !== null && hoveredPointPx">
      <div
        class="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-slate-300 dark:border-slate-600"
        :style="{ left: `${hoveredPointPx.xPx}px` }"
      />
      <span
        v-if="variant === 'line' && hoveredComparePx"
        class="pointer-events-none absolute w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 ring-2 ring-white dark:ring-theme-card -translate-x-1/2 -translate-y-1/2"
        :style="{ left: `${hoveredComparePx.xPx}px`, top: `${hoveredComparePx.yPx}px` }"
      />
      <span
        v-if="variant === 'line'"
        class="pointer-events-none absolute w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-theme-card -translate-x-1/2 -translate-y-1/2"
        :style="{ left: `${hoveredPointPx.xPx}px`, top: `${hoveredPointPx.yPx}px`, backgroundColor: resolvedColor }"
      />
    </template>

    <!-- Teleported Floating Tooltip (never clipped by UiCard overflow-hidden) -->
    <Teleport to="body">
      <div
        v-if="interactive && hoveredIndex !== null && tooltipPos"
        class="fixed z-[9999] pointer-events-none px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white shadow-xl border border-slate-700/60 text-xs min-w-[140px] -translate-x-1/2 -translate-y-full"
        :style="{ left: `${tooltipPos.left}px`, top: `${tooltipPos.top}px` }"
      >
        <div v-if="hoveredLabel" class="text-[11px] font-bold text-slate-200 pb-1 mb-1 border-b border-slate-700/70">
          {{ hoveredLabel }}
        </div>
        <div class="flex items-center justify-between gap-3">
          <span class="flex items-center gap-1.5 text-slate-300">
            <span class="w-2 h-2 rounded-full shrink-0" :style="{ backgroundColor: resolvedColor }" />
            <span>{{ seriesLabel }}:</span>
          </span>
          <span class="font-mono font-bold text-white tabular-nums">
            {{ valuePrefix }}{{ Number(data[hoveredIndex] ?? 0).toLocaleString('id-ID') }}{{ valueSuffix }}
          </span>
        </div>
        <div
          v-if="compareData && compareData[hoveredIndex] !== undefined"
          class="flex items-center justify-between gap-3 mt-1"
        >
          <span class="flex items-center gap-1.5 text-slate-400">
            <span class="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
            <span>{{ compareLabel }}:</span>
          </span>
          <span class="font-mono font-semibold text-slate-200 tabular-nums">
            {{ valuePrefix }}{{ Number(compareData[hoveredIndex] ?? 0).toLocaleString('id-ID') }}{{ valueSuffix }}
          </span>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, useId } from 'vue'

const props = withDefaults(defineProps<{
  /** Array of numeric values */
  data: number[]
  /** Optional comparison series rendered as a subtle dashed line */
  compareData?: number[]
  /** Optional labels per data point shown in tooltip */
  labels?: string[]
  /** Visual variant: smooth/linear line or mini bar chart */
  variant?: 'line' | 'bar'
  /** Height in pixels */
  height?: number
  /** Stroke color (auto-picks emerald for upward trend, rose for downward if omitted) */
  color?: string
  strokeWidth?: number
  smooth?: boolean
  fill?: boolean
  showEndDot?: boolean
  /** Enable interactive crosshair & hover tooltip. Defaults to true. */
  interactive?: boolean
  seriesLabel?: string
  compareLabel?: string
  valuePrefix?: string
  valueSuffix?: string
  /** Animate sparkline reveal on mount. Defaults to true. */
  animate?: boolean
}>(), {
  compareData: undefined,
  labels: undefined,
  variant: 'line',
  height: 36,
  color: '',
  strokeWidth: 2,
  smooth: true,
  fill: true,
  showEndDot: true,
  interactive: true,
  seriesLabel: 'Value',
  compareLabel: 'Previous',
  valuePrefix: '',
  valueSuffix: '',
  animate: true
})

const uid = useId()
const viewWidth = 160
const padY = 4

const containerRef = ref<HTMLElement | null>(null)
const hoveredIndex = ref<number | null>(null)
const containerBox = ref({ left: 0, top: 0, width: 160, height: 36 })

const resolvedColor = computed(() => {
  if (props.color) return props.color
  if (props.data.length >= 2) {
    const first = props.data[0] ?? 0
    const last = props.data[props.data.length - 1] ?? 0
    return last >= first ? '#10b981' : '#f43f5e'
  }
  return '#10b981'
})

const scaleBounds = computed(() => {
  const allVals = [...(props.data || []), ...(props.compareData || [])]
  if (allVals.length === 0) return { min: 0, max: 1, range: 1 }
  const min = props.variant === 'bar' ? 0 : Math.min(...allVals)
  const max = Math.max(...allVals)
  const range = max - min || 1
  return { min, max, range }
})

const mapPoints = (arr: number[]) => {
  if (!arr || arr.length === 0) return []
  const { min, range } = scaleBounds.value
  const usableH = Math.max(4, props.height - padY * 2)

  return arr.map((val, idx) => ({
    x: arr.length === 1 ? viewWidth / 2 : (idx / (arr.length - 1)) * (viewWidth - 4) + 2,
    y: props.height - padY - ((val - min) / range) * usableH
  }))
}

const points = computed(() => mapPoints(props.data))
const comparePoints = computed(() => (props.compareData?.length ? mapPoints(props.compareData) : []))

const lastPoint = computed(() => points.value[points.value.length - 1] ?? null)

const buildPath = (pts: { x: number; y: number }[]) => {
  if (pts.length === 0) return ''
  if (!props.smooth || pts.length < 3) {
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  }
  let d = `M ${pts[0]!.x} ${pts[0]!.y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i]!
    const p1 = pts[i + 1]!
    const cpX = (p0.x + p1.x) / 2
    d += ` C ${cpX} ${p0.y}, ${cpX} ${p1.y}, ${p1.x} ${p1.y}`
  }
  return d
}

const linePath = computed(() => buildPath(points.value))
const compareLinePath = computed(() => buildPath(comparePoints.value))

const areaPath = computed(() => {
  const pts = points.value
  if (pts.length < 2) return ''
  return `${linePath.value} L ${pts[pts.length - 1]!.x} ${props.height} L ${pts[0]!.x} ${props.height} Z`
})

const barRects = computed(() => {
  const arr = props.data || []
  const n = arr.length
  if (n === 0) return []
  const { max } = scaleBounds.value
  const safeMax = max || 1
  const usableH = Math.max(4, props.height - padY * 2)
  const slot = viewWidth / n
  const w = Math.max(1.2, slot * 0.58)

  return arr.map((val, idx) => {
    const h = Math.max(2, (Math.max(0, val) / safeMax) * usableH)
    return {
      x: idx * slot + (slot - w) / 2,
      y: props.height - padY - h,
      w,
      h
    }
  })
})

const hoveredLabel = computed(() => {
  if (hoveredIndex.value === null) return ''
  return props.labels?.[hoveredIndex.value] || ''
})

const hoveredPointPx = computed(() => {
  if (hoveredIndex.value === null) return null
  const { width, height } = containerBox.value
  if (props.variant === 'bar') {
    const bar = barRects.value[hoveredIndex.value]
    if (!bar) return null
    return {
      xPx: ((bar.x + bar.w / 2) / viewWidth) * width,
      yPx: (bar.y / props.height) * height
    }
  }
  const pt = points.value[hoveredIndex.value]
  if (!pt) return null
  return {
    xPx: (pt.x / viewWidth) * width,
    yPx: (pt.y / props.height) * height
  }
})

const hoveredComparePx = computed(() => {
  if (hoveredIndex.value === null) return null
  const pt = comparePoints.value[hoveredIndex.value]
  if (!pt) return null
  const { width, height } = containerBox.value
  return {
    xPx: (pt.x / viewWidth) * width,
    yPx: (pt.y / props.height) * height
  }
})

const tooltipPos = computed(() => {
  if (!hoveredPointPx.value) return null
  const box = containerBox.value
  const rawLeft = box.left + hoveredPointPx.value.xPx
  const clampedLeft = typeof window !== 'undefined'
    ? Math.min(window.innerWidth - 90, Math.max(90, rawLeft))
    : rawLeft
  const top = Math.max(12, box.top + hoveredPointPx.value.yPx - 10)
  return { left: clampedLeft, top }
})

const handleMouseMove = (e: MouseEvent) => {
  if (!props.interactive || !containerRef.value || props.data.length === 0) return
  const rect = containerRef.value.getBoundingClientRect()
  containerBox.value = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height
  }
  const relX = Math.min(Math.max(0, e.clientX - rect.left), rect.width)
  const ratio = rect.width > 0 ? relX / rect.width : 0
  const idx = Math.min(props.data.length - 1, Math.max(0, Math.round(ratio * (props.data.length - 1))))
  hoveredIndex.value = idx
}
</script>

<style scoped>
.chart-reveal {
  animation: chart-clip-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes chart-clip-in {
  from { clip-path: inset(0 100% 0 0); opacity: 0.3; }
  to { clip-path: inset(0 0 0 0); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .chart-reveal { animation: none; }
}
</style>
