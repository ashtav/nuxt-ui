<template>
  <div class="w-full flex flex-col items-center gap-4 select-none">
    <!-- Optional Legend -->
    <div v-if="showLegend && series.length > 1" class="flex flex-wrap items-center justify-center gap-3 text-xs">
      <div v-for="(s, idx) in series" :key="s.name" class="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
        <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: s.color || defaultColors[idx % defaultColors.length] }" />
        <span class="font-medium">{{ s.name }}</span>
      </div>
    </div>

    <div v-if="!labels || labels.length < 3" class="w-full min-h-[220px] flex items-center justify-center text-xs text-slate-400">
      {{ emptyText }}
    </div>

    <div v-else class="relative" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" class="overflow-visible" :class="{ 'radar-animate': animate }">
        <g :transform="`translate(${center}, ${center})`">
          <!-- Concentric Grid Polygons -->
          <polygon
            v-for="level in levels"
            :key="'grid-' + level"
            :points="getGridPolygon(level)"
            fill="none"
            class="stroke-slate-200 dark:stroke-theme-border"
            stroke-width="1"
            stroke-dasharray="3 3"
          />

          <!-- Axis Spokes -->
          <line
            v-for="(_, idx) in labels"
            :key="'axis-' + idx"
            x1="0"
            y1="0"
            :x2="axisPoint(idx, radius).x"
            :y2="axisPoint(idx, radius).y"
            class="stroke-slate-200 dark:stroke-theme-border"
            stroke-width="1"
          />

          <!-- Series Polygons -->
          <g v-for="(s, sIdx) in series" :key="'series-' + s.name">
            <polygon
              :points="getSeriesPolygon(s.values)"
              :fill="s.color || defaultColors[sIdx % defaultColors.length]"
              fill-opacity="0.2"
              :stroke="s.color || defaultColors[sIdx % defaultColors.length]"
              stroke-width="2"
              stroke-linejoin="round"
              class="transition-all duration-300"
            />
            <circle
              v-for="(val, i) in s.values"
              :key="i"
              :cx="valuePoint(i, val).x"
              :cy="valuePoint(i, val).y"
              :r="hoveredAxis === i ? 5 : 3.5"
              :fill="s.color || defaultColors[sIdx % defaultColors.length]"
              class="stroke-white dark:stroke-theme-card stroke-2 cursor-pointer transition-all duration-150"
              @mouseenter="hoveredAxis = i"
              @mouseleave="hoveredAxis = null"
              @click="emit('select', { label: labels[i] || '', index: i, series: s.name, value: val })"
            />
          </g>

          <!-- Axis Labels -->
          <text
            v-for="(label, idx) in labels"
            :key="'lbl-' + idx"
            :x="axisPoint(idx, radius + 18).x"
            :y="axisPoint(idx, radius + 18).y + 3"
            text-anchor="middle"
            class="fill-slate-500 dark:fill-slate-400 font-semibold text-[11px] cursor-pointer"
            :class="hoveredAxis === idx ? 'fill-emerald-600 dark:fill-emerald-400' : ''"
            @mouseenter="hoveredAxis = idx"
            @mouseleave="hoveredAxis = null"
          >
            {{ label }}
          </text>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

export interface RadarSeries {
  name: string
  values: number[]
  color?: string
}

const defaultColors = ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6']

const props = withDefaults(defineProps<{
  labels: string[]
  series: RadarSeries[]
  max?: number
  size?: number
  levels?: number
  showLegend?: boolean
  emptyText?: string
  /** Animate radar polygon entrance on mount. Defaults to true. */
  animate?: boolean
}>(), {
  max: 100,
  size: 260,
  levels: 4,
  showLegend: true,
  emptyText: 'At least 3 axes required',
  animate: true
})

const emit = defineEmits<{
  (e: 'select', payload: { label: string; index: number; series: string; value: number }): void
}>()

const hoveredAxis = ref<number | null>(null)
const center = computed(() => props.size / 2)
const radius = computed(() => props.size / 2 - 36)

const axisPoint = (idx: number, r: number) => {
  const angle = (Math.PI * 2 * idx) / props.labels.length - Math.PI / 2
  return { x: r * Math.cos(angle), y: r * Math.sin(angle) }
}

const valuePoint = (idx: number, val: number) => {
  const ratio = Math.max(0, Math.min(1, val / (props.max || 100)))
  return axisPoint(idx, radius.value * ratio)
}

const getGridPolygon = (level: number) => {
  const r = (radius.value * level) / props.levels
  return props.labels.map((_, idx) => {
    const pt = axisPoint(idx, r)
    return `${pt.x},${pt.y}`
  }).join(' ')
}

const getSeriesPolygon = (values: number[]) => {
  return props.labels.map((_, idx) => {
    const pt = valuePoint(idx, values[idx] ?? 0)
    return `${pt.x},${pt.y}`
  }).join(' ')
}
</script>

<style scoped>
.radar-animate polygon {
  transform-box: fill-box;
  transform-origin: center;
  animation: radar-bloom 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes radar-bloom {
  from { transform: scale(0.2); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .radar-animate polygon { animation: none; }
}
</style>

