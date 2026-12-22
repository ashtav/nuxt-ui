<template>
  <div class="w-full space-y-3 select-none">
    <!-- Interactive Legend (click to toggle series) -->
    <div v-if="showLegend && categories.length > 1" class="flex flex-wrap items-center gap-2 text-xs">
      <button
        v-for="(cat, idx) in categories"
        :key="cat"
        type="button"
        @click="toggleCategory(cat)"
        class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md transition-all cursor-pointer"
        :class="hiddenCategories.has(cat) ? 'opacity-40 line-through text-slate-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover'"
      >
        <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: getColor(idx) }" />
        <span class="font-medium">{{ categoryLabels[cat] || cat }}</span>
      </button>
    </div>

    <div
      ref="containerRef"
      class="relative w-full h-56 sm:h-72"
      @mousemove="handleMouseMove"
      @touchstart.passive="handleMouseMove"
      @touchmove.passive="handleMouseMove"
      @mouseleave="hoveredIndex = null"
      @touchend="hoveredIndex = null"
      @click="handleChartClick"
    >
      <ClientOnly>
        <div v-if="!data || data.length === 0" class="w-full h-full flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
          {{ emptyText }}
        </div>
        <svg v-else-if="width > 0" class="w-full h-full overflow-visible cursor-pointer" :class="{ 'chart-reveal': animate }">
          <!-- Horizontal Grid Lines -->
          <line
            v-for="yVal in yGridLines"
            :key="yVal"
            :x1="padding.left"
            :y1="yScale(yVal)"
            :x2="width - padding.right"
            :y2="yScale(yVal)"
            class="stroke-slate-100 dark:stroke-theme-border"
            stroke-dasharray="4 4"
          />

          <!-- Hover Vertical Guideline -->
          <line
            v-if="hoveredIndex !== null"
            :x1="xScale(hoveredIndex)"
            :y1="padding.top"
            :x2="xScale(hoveredIndex)"
            :y2="height - padding.bottom"
            class="stroke-slate-200 dark:stroke-theme-border"
            stroke-width="1.5"
            stroke-dasharray="4 4"
          />

          <!-- Series Lines -->
          <path
            v-for="cat in visibleCategories"
            :key="'line-' + cat"
            :d="buildLinePath(cat)"
            fill="none"
            :stroke="getCategoryColor(cat)"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="transition-all duration-300"
          />

          <!-- Series Points -->
          <g v-for="cat in visibleCategories" :key="'pts-' + cat">
            <g v-for="(item, idx) in data" :key="idx">
              <circle
                v-if="hoveredIndex === idx"
                :cx="xScale(idx)"
                :cy="yScale(Number(item[cat] || 0))"
                r="8"
                :fill="getCategoryColor(cat)"
                class="opacity-20"
              />
              <circle
                v-if="showDots || hoveredIndex === idx"
                :cx="xScale(idx)"
                :cy="yScale(Number(item[cat] || 0))"
                :r="hoveredIndex === idx ? 5 : 3.5"
                :fill="getCategoryColor(cat)"
                class="stroke-white dark:stroke-theme-card stroke-2 transition-all duration-150"
              />
            </g>
          </g>

          <!-- X Axis Labels -->
          <template v-for="(item, idx) in data" :key="'x-' + idx">
            <text
              v-if="shouldShowXLabel(idx)"
              :x="xScale(idx)"
              :y="rotateXLabels ? height - padding.bottom + 14 : height - padding.bottom + 20"
              :text-anchor="rotateXLabels ? 'end' : (idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle')"
              :transform="rotateXLabels ? `rotate(-45 ${xScale(idx)} ${height - padding.bottom + 14})` : undefined"
              class="fill-slate-400 dark:fill-slate-500 font-medium text-[10px] sm:text-[11px]"
            >
              {{ item[index] }}
            </text>
          </template>

          <!-- Y Axis Labels -->
          <text
            v-for="yVal in yGridLines"
            :key="'y-' + yVal"
            :x="padding.left - 10"
            :y="yScale(yVal) + 3"
            text-anchor="end"
            class="fill-slate-400 dark:fill-slate-500 font-medium text-[10px]"
          >
            {{ formatY(yVal) }}
          </text>
        </svg>

        <!-- Tooltip -->
        <div
          v-if="hoveredData"
          class="absolute z-20 pointer-events-none p-3 bg-white dark:bg-theme-card border border-slate-200 dark:border-theme-border rounded-xl shadow-xl min-w-[150px] text-xs"
          :style="tooltipStyle"
        >
          <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 pb-1.5 mb-1.5 border-b border-theme-border">
            {{ hoveredData[index] }}
          </div>
          <div class="space-y-1">
            <div v-for="(cat, idx) in visibleCategories" :key="cat" class="flex items-center justify-between gap-4">
              <span class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: getCategoryColor(cat) }" />
                {{ categoryLabels[cat] || cat }}
              </span>
              <span class="font-mono font-semibold text-slate-900 dark:text-white">
                {{ formatValue(Number(hoveredData[cat] || 0)) }}
              </span>
            </div>
          </div>
        </div>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { shouldShowChartXLabel, getPointerClientX } from '../../../utils/chart'

const defaultColors = ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6']

const props = withDefaults(defineProps<{
  data: Record<string, any>[]
  index: string
  categories: string[]
  colors?: string[]
  categoryLabels?: Record<string, string>
  smooth?: boolean
  showDots?: boolean
  showLegend?: boolean
  yPrefix?: string
  ySuffix?: string
  /** Optional manual upper bound for the Y-axis */
  yMax?: number
  rotateXLabels?: boolean
  emptyText?: string
  /** Animate line reveal on mount. Defaults to true. */
  animate?: boolean
}>(), {
  colors: () => ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6'],
  categoryLabels: () => ({}),
  smooth: true,
  showDots: true,
  showLegend: true,
  yPrefix: '',
  ySuffix: '',
  rotateXLabels: false,
  emptyText: 'No data available',
  animate: true
})

const emit = defineEmits<{
  (e: 'select', payload: { item: any; index: number }): void
}>()

const hiddenCategories = ref<Set<string>>(new Set())
const visibleCategories = computed(() => props.categories.filter(c => !hiddenCategories.value.has(c)))
const toggleCategory = (cat: string) => {
  const next = new Set(hiddenCategories.value)
  if (next.has(cat)) {
    next.delete(cat)
  } else if (visibleCategories.value.length > 1) {
    next.add(cat)
  }
  hiddenCategories.value = next
}
const getCategoryColor = (cat: string) => getColor(props.categories.indexOf(cat))

const handleChartClick = () => {
  if (hoveredIndex.value === null || !props.data[hoveredIndex.value]) return
  emit('select', { item: props.data[hoveredIndex.value], index: hoveredIndex.value })
}

const containerRef = ref<HTMLDivElement | null>(null)
const width = ref(600)
const height = ref(288)
const hoveredIndex = ref<number | null>(null)
const hoveredData = computed(() => (hoveredIndex.value !== null ? (props.data[hoveredIndex.value] ?? null) : null))
const padding = computed(() => ({
  top: 16,
  right: 16,
  bottom: props.rotateXLabels ? 52 : 32,
  left: 48
}))

const getColor = (idx: number) => props.colors[idx] || defaultColors[idx % defaultColors.length]

const maxVal = computed(() => {
  if (props.yMax !== undefined && props.yMax > 0) return props.yMax

  let highest = 0
  for (const row of props.data) {
    for (const cat of visibleCategories.value) {
      const v = Number(row[cat] || 0)
      if (v > highest) highest = v
    }
  }
  if (highest <= 0) return 100

  // Smooth, clean upper-bound rounding so lines fill the chart proportionally
  const magnitude = Math.pow(10, Math.floor(Math.log10(highest)))
  const ratio = highest / magnitude
  const step = ratio <= 2 ? magnitude * 0.2 : ratio <= 5 ? magnitude * 0.4 : magnitude
  return Math.ceil(highest / step) * step
})

const yGridLines = computed(() => {
  const step = maxVal.value / 4
  return [0, step, step * 2, step * 3, maxVal.value]
})

const xScale = (idx: number) => {
  const chartW = Math.max(1, width.value - padding.value.left - padding.value.right)
  if (props.data.length <= 1) return padding.value.left + chartW / 2
  return padding.value.left + (idx / (props.data.length - 1)) * chartW
}

const yScale = (val: number) => {
  const chartH = Math.max(1, height.value - padding.value.top - padding.value.bottom)
  return height.value - padding.value.bottom - (val / (maxVal.value || 1)) * chartH
}

const buildLinePath = (cat: string) => {
  if (props.data.length === 0) return ''
  const pts = props.data.map((row, idx) => ({
    x: xScale(idx),
    y: yScale(Number(row[cat] || 0))
  }))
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

const formatY = (val: number) => {
  const formatted = val >= 1_000_000 ? `${(val / 1_000_000).toFixed(1)}M` : val >= 1_000 ? `${(val / 1_000).toFixed(0)}k` : String(Math.round(val))
  return `${props.yPrefix}${formatted}${props.ySuffix}`
}

const formatValue = (val: number) => `${props.yPrefix}${val.toLocaleString('id-ID')}${props.ySuffix}`

const shouldShowXLabel = (idx: number) => {
  const chartW = Math.max(1, width.value - padding.value.left - padding.value.right)
  return shouldShowChartXLabel(idx, props.data.length, chartW, props.rotateXLabels)
}

const handleMouseMove = (e: MouseEvent | TouchEvent) => {
  const clientX = getPointerClientX(e)
  if (clientX === null || !containerRef.value || props.data.length === 0) return
  const rect = containerRef.value.getBoundingClientRect()
  const relX = clientX - rect.left
  let nearest = 0
  let minDist = Infinity
  for (let i = 0; i < props.data.length; i++) {
    const dist = Math.abs(xScale(i) - relX)
    if (dist < minDist) {
      minDist = dist
      nearest = i
    }
  }
  hoveredIndex.value = nearest
}

const tooltipStyle = computed(() => {
  if (hoveredIndex.value === null) return {}
  const x = xScale(hoveredIndex.value)
  const flipLeft = x > width.value * 0.65
  return {
    top: '12px',
    left: flipLeft ? `${Math.max(8, x - 170)}px` : `${Math.min(width.value - 170, x + 14)}px`
  }
})

let ro: ResizeObserver | null = null
onMounted(() => {
  const updateSize = () => {
    if (!containerRef.value) return
    width.value = containerRef.value.clientWidth || 600
    height.value = containerRef.value.clientHeight || 288
  }
  updateSize()
  ro = new ResizeObserver(updateSize)
  if (containerRef.value) ro.observe(containerRef.value)
})
onUnmounted(() => ro?.disconnect())
</script>

<style scoped>
.chart-reveal {
  animation: chart-clip-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes chart-clip-in {
  from { clip-path: inset(0 100% 0 0); opacity: 0.3; }
  to { clip-path: inset(0 0 0 0); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .chart-reveal { animation: none; }
}
</style>

