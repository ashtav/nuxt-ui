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
        <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: colors[idx] || defaultColors[idx % defaultColors.length] }" />
        <span class="font-medium">{{ categoryLabels[cat] || cat }}</span>
      </button>
    </div>

    <!-- Horizontal Ranking Bar Mode -->
    <div v-if="horizontal" class="w-full space-y-3">
      <div v-if="!data || data.length === 0" class="w-full py-12 flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
        {{ emptyText }}
      </div>
      <div v-else v-for="(item, idx) in data" :key="'h-' + idx" class="space-y-1.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-slate-700 dark:text-slate-200 truncate pr-2">{{ item[index] }}</span>
          <span class="font-mono font-semibold text-slate-900 dark:text-white shrink-0 tabular-nums">
            {{ yPrefix }}{{ Number(item[visibleCategories[0] || categories[0] || ''] || 0).toLocaleString('id-ID') }}{{ ySuffix }}
          </span>
        </div>
        <div class="space-y-1">
          <div
            v-for="cat in visibleCategories"
            :key="cat"
            class="w-full h-2.5 rounded-r-md bg-slate-100 dark:bg-theme-input overflow-hidden cursor-pointer"
            @click="emit('select', { item, index: idx, category: cat, value: Number(item[cat] || 0) })"
          >
            <div
              class="h-full rounded-r-md transition-all duration-300 box-border"
              :class="{ 'bar-grow-x': animate, 'bar-striped-bg': striped && !outline }"
              :style="getHorizontalBarStyle(item, cat)"
            />
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      ref="containerRef"
      class="relative w-full h-56 sm:h-72 select-none"
      @mousemove="handleMouseMove"
      @touchstart.passive="handleMouseMove"
      @touchmove.passive="handleMouseMove"
      @mouseleave="clearHovered"
      @touchend="clearHovered"
    >
      <ClientOnly>
        <div v-if="!data || data.length === 0" class="w-full h-full flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
          {{ emptyText }}
        </div>
        <svg v-else class="w-full h-full overflow-visible" :class="{ 'bar-chart-animate': animate }">
        <!-- Optional Diagonal Stripe Overlay Pattern -->
        <defs v-if="striped">
          <pattern
            v-if="!outline"
            :id="`bar-stripe-${uid}`"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="6" height="12" fill="rgba(255,255,255,0.22)" />
          </pattern>
          <template v-else>
            <pattern
              v-for="cat in visibleCategories"
              :key="`pat-${cat}`"
              :id="`bar-stripe-${uid}-${cat}`"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="4" height="10" :fill="getCategoryColor(cat)" fill-opacity="0.24" />
            </pattern>
          </template>
        </defs>
        <!-- Horizontal Grid Lines -->
        <line
          v-for="yVal in yGridLines"
          :key="yVal"
          :x1="padding.left"
          :y1="yScale(yVal)"
          :x2="width - padding.right"
          :y2="yScale(yVal)"
          class="stroke-slate-200 dark:stroke-theme-border"
          stroke-dasharray="4 4"
        />

        <!-- Active Column Highlight Band (r r 0 0: rounded top, flat baseline) -->
        <path
          v-if="hoveredIndex !== null && groupWidth > 0"
          :d="hoverBandPath"
          class="fill-slate-200/50 dark:fill-theme-hover transition-colors pointer-events-none"
        />

        <!-- Grouped Bars -->
        <g v-for="(item, groupIdx) in data" :key="'group-' + groupIdx">
          <g v-for="(cat, catIdx) in visibleCategories" :key="cat">
            <path
              :d="barPath(groupIdx, catIdx, item[cat] || 0)"
              :fill="getCategoryColor(cat)"
              :fill-opacity="outline ? 0.12 : 1"
              :stroke="outline ? getCategoryColor(cat) : 'none'"
              :stroke-width="outline ? 1.5 : 0"
              class="transition-all duration-200 cursor-pointer"
              :class="[
                hoveredIndex !== null && hoveredIndex !== groupIdx ? 'opacity-35' : 'opacity-100'
              ]"
              @click="emit('select', { item, index: groupIdx, category: cat, value: Number(item[cat] || 0) })"
            />
            <path
              v-if="striped"
              :d="barPath(groupIdx, catIdx, item[cat] || 0)"
              :fill="outline ? `url(#bar-stripe-${uid}-${cat})` : `url(#bar-stripe-${uid})`"
              class="pointer-events-none transition-opacity duration-200"
              :class="hoveredIndex !== null && hoveredIndex !== groupIdx ? 'opacity-35' : 'opacity-100'"
            />
          </g>
        </g>

        <!-- X Axis Labels -->
        <template v-for="(item, idx) in data" :key="'x-' + idx">
          <text
            v-if="shouldShowXLabel(idx)"
            :x="groupX(idx) + groupWidth / 2"
            :y="shouldRotateXLabels ? height - padding.bottom + 14 : height - padding.bottom + 18"
            :text-anchor="shouldRotateXLabels ? 'end' : 'middle'"
            :transform="shouldRotateXLabels ? `rotate(-45 ${groupX(idx) + groupWidth / 2} ${height - padding.bottom + 14})` : undefined"
            class="fill-slate-500 dark:fill-slate-400 font-medium text-[9px] sm:text-[10px]"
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
          class="fill-slate-500 dark:fill-slate-400 font-medium text-[10px]"
        >
          {{ yPrefix }}{{ formatYLabel(yVal) }}{{ ySuffix }}
        </text>
      </svg>

      <!-- Tooltip -->
      <div
        v-if="hoveredIndex !== null && hoveredData"
        class="absolute z-20 pointer-events-none p-3 bg-white dark:bg-theme-card border border-slate-200 dark:border-theme-border rounded-xl shadow-xl flex flex-col text-left transition-all duration-150 animate-tooltip-in min-w-[170px]"
        :style="tooltipStyle"
      >
        <div class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-1.5 border-b border-slate-200 dark:border-theme-border flex items-center justify-between">
          <span>{{ hoveredData[index] }}</span>
        </div>
        <div class="mt-2 space-y-1.5 text-xs">
          <div
            v-for="cat in visibleCategories"
            :key="cat"
            class="flex items-center justify-between gap-3"
          >
            <div class="flex items-center gap-1.5">
              <span
                class="w-2 h-2 rounded-full shrink-0"
                :style="{ backgroundColor: getCategoryColor(cat) }"
              ></span>
              <span class="text-slate-600 dark:text-slate-300 capitalize text-[11px]">{{ categoryLabels[cat] || cat }}:</span>
            </div>
            <span class="font-mono font-semibold text-slate-900 dark:text-white text-[11px]">
              {{ yPrefix }}{{ Number(hoveredData[cat] || 0).toLocaleString('id-ID') }}{{ ySuffix }}
            </span>
          </div>

          <!-- Calculated Total when stacked -->
          <div
            v-if="stacked && visibleCategories.length > 1"
            class="pt-1.5 border-t border-slate-200 dark:border-theme-border flex items-center justify-between font-semibold text-[11px] text-slate-900 dark:text-white"
          >
            <span>Total:</span>
            <span class="font-mono">
              {{ yPrefix }}{{ getItemTotal(hoveredData).toLocaleString('id-ID') }}{{ ySuffix }}
            </span>
          </div>

          <!-- Calculated Net if both revenue & expenses exist -->
          <div
            v-else-if="hoveredData.revenue !== undefined && hoveredData.expenses !== undefined"
            class="pt-1.5 border-t border-slate-200 dark:border-theme-border flex items-center justify-between font-semibold text-[11px]"
            :class="(Number(hoveredData.revenue) - Number(hoveredData.expenses)) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
          >
            <span>Net Profit:</span>
            <span class="font-mono">
              {{ yPrefix }}{{ (Number(hoveredData.revenue) - Number(hoveredData.expenses)).toLocaleString('id-ID') }}{{ ySuffix }}
            </span>
          </div>
        </div>
      </div>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, useId } from 'vue'
import { shouldShowChartXLabel, getPointerClientX } from '../../../utils/chart'

const props = withDefaults(
  defineProps<{
    data: any[]
    index: string
    categories: string[]
    colors?: string[]
    categoryLabels?: Record<string, string>
    rotateMobileXLabels?: boolean
    rotateXLabels?: boolean
    horizontal?: boolean
    stacked?: boolean
    showLegend?: boolean
    yPrefix?: string
    ySuffix?: string
    /** Optional manual upper bound for the Y-axis */
    yMax?: number
    /** Optional maximum width (in px) for each individual bar */
    barWidth?: number
    /** Alias for barWidth */
    maxBarWidth?: number
    emptyText?: string
    /** Animate bars on mount. Defaults to true. */
    animate?: boolean
    /** Overlay diagonal stripes on bars. Defaults to false. */
    striped?: boolean
    /** Render bars with soft tinted fill and crisp colored outline. Can be combined with striped. Defaults to false. */
    outline?: boolean
  }>(),
  {
    colors: () => ['#3b82f6', '#f43f5e', '#10b981'],
    categoryLabels: () => ({}),
    rotateMobileXLabels: true,
    rotateXLabels: false,
    horizontal: false,
    stacked: false,
    showLegend: true,
    yPrefix: '',
    ySuffix: '',
    emptyText: 'No data available',
    animate: true,
    striped: false,
    outline: false
  }
)

const uid = useId()

const emit = defineEmits<{
  (e: 'select', payload: { item: any; index: number; category: string; value: number }): void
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
const getCategoryColor = (cat: string) => {
  const idx = props.categories.indexOf(cat)
  return props.colors[idx] || defaultColors[idx % defaultColors.length]
}

const getHorizontalBarStyle = (item: any, cat: string) => {
  const color = getCategoryColor(cat)
  const widthPct = `${Math.min(100, Math.max(2, (Number(item[cat] || 0) / (maxVal.value || 1)) * 100))}%`
  if (!props.outline) {
    return { width: widthPct, backgroundColor: color }
  }
  const baseBg = `color-mix(in srgb, ${color} 14%, transparent)`
  if (!props.striped) {
    return {
      width: widthPct,
      backgroundColor: baseBg,
      border: `1.5px solid ${color}`
    }
  }
  const stripeColor = `color-mix(in srgb, ${color} 26%, transparent)`
  return {
    width: widthPct,
    backgroundColor: baseBg,
    border: `1.5px solid ${color}`,
    backgroundImage: `linear-gradient(-45deg, ${stripeColor} 25%, transparent 25%, transparent 50%, ${stripeColor} 50%, ${stripeColor} 75%, transparent 75%, transparent)`,
    backgroundSize: '12px 12px'
  }
}

const defaultColors = ['#3b82f6', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6']

const containerRef = ref<HTMLElement | null>(null)
const width = ref(600)
const height = ref(280)
const hoveredIndex = ref<number | null>(null)
const isMobile = ref(false)

const shouldRotateXLabels = computed(() => props.rotateXLabels || (isMobile.value && props.rotateMobileXLabels))

const padding = computed(() => ({
  top: 25,
  right: 20,
  bottom: shouldRotateXLabels.value ? 48 : 30,
  left: 55
}))

const chartWidth = computed(() => Math.max(width.value - padding.value.left - padding.value.right, 50))
const chartHeight = computed(() => Math.max(height.value - padding.value.top - padding.value.bottom, 50))

const getItemTotal = (item: any) => {
  return visibleCategories.value.reduce((sum, cat) => sum + Number(item?.[cat] || 0), 0)
}

const maxVal = computed(() => {
  if (props.yMax !== undefined && props.yMax > 0) return props.yMax

  let highest = 0
  props.data.forEach(item => {
    if (props.stacked && !props.horizontal) {
      const total = getItemTotal(item)
      if (total > highest) highest = total
    } else {
      visibleCategories.value.forEach(cat => {
        const v = Number(item[cat] || 0)
        if (v > highest) highest = v
      })
    }
  })
  if (highest <= 0) return 100

  // Smooth, clean upper-bound rounding so bars fill the chart proportionally
  const magnitude = Math.pow(10, Math.floor(Math.log10(highest)))
  const ratio = highest / magnitude
  const step = ratio <= 2 ? magnitude * 0.2 : ratio <= 5 ? magnitude * 0.4 : magnitude
  return Math.ceil(highest / step) * step
})

const yScale = (val: number) => {
  const percent = Math.min(Math.max(val / maxVal.value, 0), 1)
  return height.value - padding.value.bottom - percent * chartHeight.value
}

const yGridLines = computed(() => {
  const steps = 4
  const lines = []
  for (let i = 0; i <= steps; i++) {
    lines.push((maxVal.value / steps) * i)
  }
  return lines
})

const formatYLabel = (val: number) => {
  const fmt = (n: number) => Number(n.toFixed(1)).toString()
  if (val >= 1_000_000_000) return fmt(val / 1_000_000_000) + 'B'
  if (val >= 1_000_000) return fmt(val / 1_000_000) + 'M'
  if (val >= 1_000) return fmt(val / 1_000) + 'k'
  return Math.round(val).toString()
}

// Group & Bar layout calculations
const barGap = 3
const barWidth = computed(() => {
  if (!props.data.length) return 0
  const count = props.stacked ? 1 : visibleCategories.value.length
  if (count === 0) return 0
  const available = chartWidth.value / props.data.length
  const maxGroupW = Math.min(available * (props.stacked ? 0.62 : 0.72), 60)
  const totalGap = (count - 1) * barGap
  const autoWidth = Math.max((maxGroupW - totalGap) / count, 4)
  const cap = props.barWidth ?? props.maxBarWidth
  return cap && cap > 0 ? Math.min(autoWidth, cap) : autoWidth
})

const groupWidth = computed(() => {
  if (!props.data.length || visibleCategories.value.length === 0) return 0
  if (props.stacked) return barWidth.value
  const count = visibleCategories.value.length
  return count * barWidth.value + (count - 1) * barGap
})

const groupX = (groupIdx: number) => {
  const step = chartWidth.value / Math.max(props.data.length, 1)
  const groupCenter = padding.value.left + groupIdx * step + step / 2
  return groupCenter - groupWidth.value / 2
}

const barX = (groupIdx: number, catIdx: number) => {
  if (props.stacked) return groupX(groupIdx)
  return groupX(groupIdx) + catIdx * (barWidth.value + barGap)
}

const barHeight = (val: number) => {
  const percent = Math.min(Math.max(val / maxVal.value, 0), 1)
  return percent * chartHeight.value
}

const barY = (val: number) => {
  return yScale(val)
}

const shouldShowXLabel = (idx: number) => {
  return shouldShowChartXLabel(idx, props.data.length, chartWidth.value, shouldRotateXLabels.value)
}

const barPath = (groupIdx: number, catIdx: number, val: number) => {
  const w = barWidth.value
  if (w <= 0) return ''

  if (props.stacked) {
    const item = props.data[groupIdx] || {}
    const cats = visibleCategories.value
    const curVal = Math.max(0, Number(val || 0))
    if (curVal <= 0) return ''

    let prevSum = 0
    for (let i = 0; i < catIdx; i++) {
      prevSum += Math.max(0, Number(item[cats[i]!] || 0))
    }

    const yBottom = yScale(prevSum)
    const yTop = yScale(prevSum + curVal)
    const h = yBottom - yTop
    if (h <= 0) return ''

    // Round only the topmost non-zero segment in the stack
    let isTopSegment = true
    for (let i = catIdx + 1; i < cats.length; i++) {
      if (Number(item[cats[i]!] || 0) > 0) {
        isTopSegment = false
        break
      }
    }

    const x = groupX(groupIdx)
    if (!isTopSegment) {
      return `M ${x} ${yTop} L ${x + w} ${yTop} L ${x + w} ${yBottom} L ${x} ${yBottom} Z`
    }
    const r = Math.min(4, w / 2, h)
    return `M ${x} ${yTop + r} Q ${x} ${yTop} ${x + r} ${yTop} L ${x + w - r} ${yTop} Q ${x + w} ${yTop} ${x + w} ${yTop + r} L ${x + w} ${yBottom} L ${x} ${yBottom} Z`
  }

  const x = barX(groupIdx, catIdx)
  const y = barY(val)
  const h = barHeight(val)
  if (h <= 0) return ''
  const r = Math.min(6, w / 2, h)
  return `M ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h} L ${x} ${y + h} Z`
}

const hoverBandPath = computed(() => {
  if (hoveredIndex.value === null || groupWidth.value <= 0) return ''
  const x = groupX(hoveredIndex.value) - 4
  const y = padding.value.top
  const w = groupWidth.value + 8
  const h = chartHeight.value
  const r = Math.min(6, w / 2, h)
  return `M ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h} L ${x} ${y + h} Z`
})

const hoveredData = computed(() => {
  if (hoveredIndex.value === null) return null
  return props.data[hoveredIndex.value] || null
})

const tooltipStyle = computed(() => {
  if (hoveredIndex.value === null) return {}
  const gx = groupX(hoveredIndex.value) + groupWidth.value / 2

  let left = gx - 90
  if (left < 10) left = 10
  if (left + 190 > width.value) left = width.value - 200

  return {
    left: `${left}px`,
    top: `10px`
  }
})

const handleMouseMove = (event: MouseEvent | TouchEvent) => {
  const clientX = getPointerClientX(event)
  if (clientX === null || !containerRef.value || !props.data.length) return
  const rect = containerRef.value.getBoundingClientRect()
  const mouseX = clientX - rect.left

  const step = chartWidth.value / props.data.length
  const relativeX = mouseX - padding.value.left

  if (relativeX < 0 || mouseX > width.value - padding.value.right) {
    hoveredIndex.value = null
    return
  }

  const idx = Math.floor(relativeX / step)
  if (idx >= 0 && idx < props.data.length) {
    hoveredIndex.value = idx
  } else {
    hoveredIndex.value = null
  }
}

const clearHovered = () => {
  hoveredIndex.value = null
}

const handleResize = () => {
  if (containerRef.value) {
    width.value = containerRef.value.clientWidth || 600
    height.value = containerRef.value.clientHeight || 280
  }
  if (typeof window !== 'undefined') {
    isMobile.value = window.innerWidth < 640 || width.value < 540
  }
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  if (typeof ResizeObserver !== 'undefined' && containerRef.value) {
    resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(containerRef.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (resizeObserver) {
    resizeObserver.disconnect()
  }
})
</script>

<style scoped>
.bar-chart-animate path {
  transform-box: fill-box;
  transform-origin: bottom;
  animation: bar-grow-y 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.bar-grow-x {
  transform-origin: left;
  animation: bar-grow-x 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.bar-striped-bg {
  background-image: linear-gradient(
    -45deg,
    rgba(255, 255, 255, 0.22) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.22) 50%,
    rgba(255, 255, 255, 0.22) 75%,
    transparent 75%,
    transparent
  );
  background-size: 16px 16px;
}

@keyframes bar-grow-y {
  from { transform: scaleY(0); opacity: 0.4; }
  to { transform: scaleY(1); opacity: 1; }
}

@keyframes bar-grow-x {
  from { transform: scaleX(0); opacity: 0.4; }
  to { transform: scaleX(1); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .bar-chart-animate path,
  .bar-grow-x {
    animation: none;
  }
}
</style>
