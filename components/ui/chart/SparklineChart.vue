<template>
  <div class="relative inline-flex items-center w-full select-none" :style="{ height: `${height}px` }">
    <svg
      v-if="points.length > 1"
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

      <!-- Optional gradient fill -->
      <path v-if="fill" :d="areaPath" :fill="`url(#spark-grad-${uid})`" />

      <!-- Trend line -->
      <path
        :d="linePath"
        fill="none"
        :stroke="resolvedColor"
        :stroke-width="strokeWidth"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />

      <!-- End dot -->
      <circle
        v-if="showEndDot && lastPoint"
        :cx="lastPoint.x"
        :cy="lastPoint.y"
        r="3"
        :fill="resolvedColor"
        class="stroke-white dark:stroke-theme-card stroke-[1.5]"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{
  /** Array of numeric values */
  data: number[]
  /** Height in pixels */
  height?: number
  /** Stroke color (auto-picks emerald for upward trend, rose for downward if omitted) */
  color?: string
  strokeWidth?: number
  smooth?: boolean
  fill?: boolean
  showEndDot?: boolean
  /** Animate sparkline reveal on mount. Defaults to true. */
  animate?: boolean
}>(), {
  height: 36,
  color: '',
  strokeWidth: 2,
  smooth: true,
  fill: true,
  showEndDot: true,
  animate: true
})

const uid = useId()
const viewWidth = 160
const padY = 4

const resolvedColor = computed(() => {
  if (props.color) return props.color
  if (props.data.length >= 2) {
    const first = props.data[0] ?? 0
    const last = props.data[props.data.length - 1] ?? 0
    return last >= first ? '#10b981' : '#f43f5e'
  }
  return '#10b981'
})

const points = computed(() => {
  if (!props.data || props.data.length === 0) return []
  const min = Math.min(...props.data)
  const max = Math.max(...props.data)
  const range = max - min || 1
  const usableH = Math.max(4, props.height - padY * 2)

  return props.data.map((val, idx) => ({
    x: props.data.length === 1 ? viewWidth / 2 : (idx / (props.data.length - 1)) * (viewWidth - 4) + 2,
    y: props.height - padY - ((val - min) / range) * usableH
  }))
})

const lastPoint = computed(() => points.value[points.value.length - 1] ?? null)

const linePath = computed(() => {
  const pts = points.value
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
})

const areaPath = computed(() => {
  const pts = points.value
  if (pts.length < 2) return ''
  return `${linePath.value} L ${pts[pts.length - 1]!.x} ${props.height} L ${pts[0]!.x} ${props.height} Z`
})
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

