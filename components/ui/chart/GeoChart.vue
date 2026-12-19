<template>
  <div class="w-full space-y-3 select-none" :class="isFullHeight ? 'h-full flex flex-col' : ''">
    <div
      ref="containerRef"
      class="relative w-full overflow-hidden touch-none"
      :class="[
        canPan ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : '',
        isFullHeight ? 'flex-1 min-h-[260px]' : ''
      ]"
      :style="isFullHeight ? undefined : { height: `${numericHeight}px` }"
      @pointerdown="handlePointerDown"
      @pointermove="handlePointerMove"
      @pointerup="handlePointerUp"
      @pointercancel="handlePointerUp"
      @mouseleave="handlePointerLeave"
      @wheel="handleWheel"
    >
      <ClientOnly>
        <div
          v-if="renderedEntries.length === 0"
          class="w-full h-full flex items-center justify-center text-xs text-slate-400 dark:text-slate-500"
        >
          {{ emptyText }}
        </div>

        <svg
          v-else
          ref="svgRef"
          :viewBox="activeViewBox"
          preserveAspectRatio="xMidYMid meet"
          class="w-full h-full"
        >
          <path
            v-for="entry in renderedEntries"
            :key="entry.iso"
            :data-iso="entry.iso"
            :d="entry.d"
            :fill="getCountryFill(entry.iso)"
            :fill-opacity="getCountryOpacity(entry.iso)"
            :style="{ strokeWidth: dynamicStrokeWidth }"
            class="stroke-white dark:stroke-theme-card transition-colors duration-150 cursor-pointer"
            :class="[
              !getCountryCustomFill(entry.iso) ? 'fill-slate-200 dark:fill-slate-800/90' : '',
              hoveredIso === entry.iso ? 'brightness-90 dark:brightness-110' : ''
            ]"
            @mouseenter="hoveredIso = entry.iso"
            @click="handleCountryClick(entry.iso, entry.name)"
          />
        </svg>

        <!-- Zoom & Reset Controls -->
        <div
          v-if="zoomable && renderedEntries.length > 0"
          class="absolute bottom-2.5 right-2.5 z-10 flex flex-col gap-1 bg-white/90 dark:bg-theme-card/90 backdrop-blur-xs border border-theme-border rounded-lg p-1 shadow-sm"
          @pointerdown.stop
        >
          <button
            type="button"
            title="Zoom in"
            aria-label="Zoom in"
            :disabled="zoomLevel >= maxZoom"
            class="w-6 h-6 rounded flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-theme-hover disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            @click="zoomIn"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            title="Zoom out"
            aria-label="Zoom out"
            :disabled="zoomLevel <= 1"
            class="w-6 h-6 rounded flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-theme-hover disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            @click="zoomOut"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5">
              <path d="M5 12h14" />
            </svg>
          </button>
          <button
            v-if="zoomLevel > 1"
            type="button"
            title="Reset zoom"
            aria-label="Reset zoom"
            class="w-6 h-6 rounded flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-theme-hover cursor-pointer transition-colors border-t border-theme-border pt-0.5"
            @click="resetZoom()"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>

        <!-- Floating Tooltip -->
        <div
          v-if="hoveredIso && hoveredCountry && !isDragging"
          class="absolute z-20 pointer-events-none px-3 py-2 bg-white dark:bg-theme-card border border-slate-200 dark:border-theme-border rounded-xl shadow-lg text-xs whitespace-nowrap transition-opacity duration-100"
          :style="tooltipStyle"
        >
          <div class="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <span>{{ hoveredCountry.label }}</span>
            <span class="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-theme-input text-slate-500 dark:text-slate-400">
              {{ hoveredIso }}
            </span>
          </div>
          <div class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            <template v-if="hoveredCountry.value !== undefined">
              <span class="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {{ valuePrefix }}{{ hoveredCountry.value.toLocaleString('id-ID') }}{{ valueSuffix }}
              </span>
            </template>
            <template v-else>
              <span>No recorded data</span>
            </template>
          </div>
        </div>
      </ClientOnly>
    </div>

    <!-- Optional Choropleth Gradient Legend -->
    <div
      v-if="showLegend && valueRange.hasValues"
      class="flex items-center justify-between gap-3 px-1 text-[11px] text-slate-500 dark:text-slate-400"
    >
      <span class="font-mono tabular-nums">{{ valuePrefix }}{{ valueRange.min.toLocaleString('id-ID') }}{{ valueSuffix }}</span>
      <div
        class="flex-1 h-1.5 rounded-full max-w-[180px]"
        :style="{ background: `linear-gradient(to right, color-mix(in srgb, ${color} 22%, #cbd5e1), ${color})` }"
      />
      <span class="font-mono tabular-nums">{{ valuePrefix }}{{ valueRange.max.toLocaleString('id-ID') }}{{ valueSuffix }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import {
  WORLD_MAP_PATHS,
  WORLD_MAP_WIDTH,
  WORLD_MAP_HEIGHT
} from '../../../shared/utils/worldMap'

export interface GeoChartItem {
  /** ISO 3166-1 alpha-2 country code (e.g. 'ID', 'US', 'DE') */
  code: string
  value?: number
  label?: string
  color?: string
}

const props = withDefaults(defineProps<{
  data?: GeoChartItem[]
  /** Optional list of ISO codes to render (e.g. ['ID'] or ['ID', 'SG', 'MY']) */
  countries?: string[]
  /** When true, only renders countries present in `data` */
  onlyMatched?: boolean
  /** Optional list of ISO codes to zoom the camera onto while keeping surrounding countries visible */
  focus?: string[]
  /** Automatically zooms viewBox when filtering by `countries`, `onlyMatched`, or `focus` */
  autoZoom?: boolean
  /** Enables interactive zoom buttons, wheel zoom, and drag-to-pan */
  zoomable?: boolean
  /** Enables direct mouse-wheel zooming without holding Ctrl/Meta (requires zoomable) */
  wheelZoom?: boolean
  /** Maximum interactive zoom multiplier */
  maxZoom?: number
  /** Primary choropleth accent color */
  color?: string
  /** SVG container height in pixels, or 'full' to fill parent flex height */
  height?: number | 'full'
  valuePrefix?: string
  valueSuffix?: string
  showLegend?: boolean
  emptyText?: string
}>(), {
  data: () => [],
  countries: undefined,
  onlyMatched: false,
  focus: undefined,
  autoZoom: true,
  zoomable: true,
  wheelZoom: false,
  maxZoom: 8,
  color: '#2563eb',
  height: 280,
  valuePrefix: '',
  valueSuffix: '',
  showLegend: false,
  emptyText: 'No map regions available'
})

const emit = defineEmits<{
  (e: 'select', payload: { code: string; name: string; value?: number; item?: GeoChartItem }): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)
const hoveredIso = ref<string | null>(null)
const pointerPos = ref({ x: 0, y: 0 })

const isFullHeight = computed(() => props.height === 'full')
const numericHeight = computed(() => (typeof props.height === 'number' ? props.height : 280))

const defaultBox = { x: 0, y: 0, w: WORLD_MAP_WIDTH, h: WORLD_MAP_HEIGHT }
const baseBox = ref({ ...defaultBox })
const zoomLevel = ref(1)
const panOffset = ref({ x: 0, y: 0 })
const isDragging = ref(false)
let dragStart = { clientX: 0, clientY: 0, panX: 0, panY: 0 }
let didDragMove = false

const canPan = computed(() => props.zoomable && zoomLevel.value > 1)

const clampPan = (px: number, py: number, z: number) => {
  const b = baseBox.value
  const vw = b.w / z
  const vh = b.h / z
  const maxX = Math.max(0, b.w - vw)
  const maxY = Math.max(0, b.h - vh)
  return {
    x: Math.min(maxX, Math.max(0, px)),
    y: Math.min(maxY, Math.max(0, py))
  }
}

const currentBox = computed(() => {
  const b = baseBox.value
  const vw = b.w / zoomLevel.value
  const vh = b.h / zoomLevel.value
  return {
    x: b.x + panOffset.value.x,
    y: b.y + panOffset.value.y,
    w: vw,
    h: vh
  }
})

const activeViewBox = computed(() => {
  const c = currentBox.value
  return `${c.x.toFixed(2)} ${c.y.toFixed(2)} ${c.w.toFixed(2)} ${c.h.toFixed(2)}`
})

const dynamicStrokeWidth = computed(() => {
  const ratio = currentBox.value.w / WORLD_MAP_WIDTH
  return Math.max(0.12, Math.min(0.85, 0.65 * ratio))
})

const dataMap = computed(() => {
  const map = new Map<string, GeoChartItem>()
  for (const item of props.data) {
    const code = item.code.trim().toUpperCase()
    if (code) map.set(code, { ...item, code })
  }
  return map
})

const renderedEntries = computed(() => {
  const filterSet = props.countries?.length
    ? new Set(props.countries.map((c) => c.trim().toUpperCase()))
    : null

  return Object.entries(WORLD_MAP_PATHS)
    .filter(([iso]) => {
      if (filterSet && !filterSet.has(iso)) return false
      if (props.onlyMatched && !dataMap.value.has(iso)) return false
      return true
    })
    .map(([iso, meta]) => ({
      iso,
      name: meta.name,
      d: meta.d
    }))
})

const valueRange = computed(() => {
  const vals = props.data
    .map((d) => d.value)
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v))

  if (vals.length === 0) {
    return { hasValues: false, min: 0, max: 0 }
  }
  return {
    hasValues: true,
    min: Math.min(...vals),
    max: Math.max(...vals)
  }
})

const getCountryCustomFill = (iso: string): string | null => {
  const item = dataMap.value.get(iso)
  if (!item) return null
  if (item.color) return item.color
  return props.color
}

const getCountryFill = (iso: string): string | undefined => {
  return getCountryCustomFill(iso) ?? undefined
}

const getCountryOpacity = (iso: string): number => {
  const item = dataMap.value.get(iso)
  if (!item) return 1
  if (item.color || item.value === undefined || !valueRange.value.hasValues) return 0.92
  const { min, max } = valueRange.value
  if (max === min) return 0.85
  const ratio = (item.value - min) / (max - min)
  return Number((0.28 + ratio * 0.72).toFixed(2))
}

const hoveredCountry = computed(() => {
  if (!hoveredIso.value) return null
  const meta = WORLD_MAP_PATHS[hoveredIso.value]
  if (!meta) return null
  const item = dataMap.value.get(hoveredIso.value)
  return {
    label: item?.label || meta.name,
    value: item?.value
  }
})

const tooltipStyle = computed(() => {
  const el = containerRef.value
  const w = el?.clientWidth || 400
  const x = pointerPos.value.x
  const y = pointerPos.value.y
  const flipX = x > w * 0.68
  return {
    left: flipX ? undefined : `${Math.min(w - 140, Math.max(8, x + 12))}px`,
    right: flipX ? `${Math.max(8, w - x + 12)}px` : undefined,
    top: `${Math.max(8, y - 44)}px`
  }
})

let zoomAnimFrame: number | null = null

const cancelZoomAnim = () => {
  if (zoomAnimFrame !== null) {
    cancelAnimationFrame(zoomAnimFrame)
    zoomAnimFrame = null
  }
}

const animateToZoom = (targetZoom: number, targetPan: { x: number; y: number }, duration = 220) => {
  cancelZoomAnim()
  const startZoom = zoomLevel.value
  const startPan = { ...panOffset.value }
  const startTime = performance.now()

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration)
    // Cubic ease-out
    const eased = 1 - Math.pow(1 - t, 3)
    zoomLevel.value = startZoom + (targetZoom - startZoom) * eased
    panOffset.value = {
      x: startPan.x + (targetPan.x - startPan.x) * eased,
      y: startPan.y + (targetPan.y - startPan.y) * eased
    }
    if (t < 1) {
      zoomAnimFrame = requestAnimationFrame(step)
    } else {
      zoomLevel.value = targetZoom
      panOffset.value = targetPan
      zoomAnimFrame = null
    }
  }

  zoomAnimFrame = requestAnimationFrame(step)
}

const setZoom = (nextZoom: number, anchorRatioX = 0.5, anchorRatioY = 0.5, smooth = true) => {
  const clampedZoom = Math.min(props.maxZoom, Math.max(1, Number(nextZoom.toFixed(2))))
  const prevZoom = zoomLevel.value
  if (Math.abs(clampedZoom - prevZoom) < 0.001) return

  const b = baseBox.value
  const prevW = b.w / prevZoom
  const prevH = b.h / prevZoom
  const nextW = b.w / clampedZoom
  const nextH = b.h / clampedZoom

  const anchorX = panOffset.value.x + prevW * anchorRatioX
  const anchorY = panOffset.value.y + prevH * anchorRatioY

  const nextPan = clampPan(
    anchorX - nextW * anchorRatioX,
    anchorY - nextH * anchorRatioY,
    clampedZoom
  )

  if (smooth && typeof requestAnimationFrame !== 'undefined') {
    animateToZoom(clampedZoom, nextPan)
  } else {
    zoomLevel.value = clampedZoom
    panOffset.value = nextPan
  }
}

const zoomIn = () => setZoom(zoomLevel.value * 1.5)
const zoomOut = () => setZoom(zoomLevel.value / 1.5)
const resetZoom = (smooth = true) => {
  if (smooth && zoomLevel.value !== 1 && typeof requestAnimationFrame !== 'undefined') {
    animateToZoom(1, { x: 0, y: 0 })
  } else {
    cancelZoomAnim()
    zoomLevel.value = 1
    panOffset.value = { x: 0, y: 0 }
  }
}

const handlePointerDown = (e: PointerEvent) => {
  if (!canPan.value || e.button !== 0) return
  cancelZoomAnim()
  isDragging.value = true
  didDragMove = false
  dragStart = {
    clientX: e.clientX,
    clientY: e.clientY,
    panX: panOffset.value.x,
    panY: panOffset.value.y
  }
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}

const handlePointerMove = (e: PointerEvent) => {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  pointerPos.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }

  if (!isDragging.value || !canPan.value) return
  const dx = e.clientX - dragStart.clientX
  const dy = e.clientY - dragStart.clientY
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
    didDragMove = true
  }

  const c = currentBox.value
  const scaleX = c.w / Math.max(1, rect.width)
  const scaleY = c.h / Math.max(1, rect.height)
  const scale = Math.max(scaleX, scaleY)

  panOffset.value = clampPan(
    dragStart.panX - dx * scale,
    dragStart.panY - dy * scale,
    zoomLevel.value
  )
}

const handlePointerUp = (e: PointerEvent) => {
  if (!isDragging.value) return
  isDragging.value = false
  ;(e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId)
}

const handlePointerLeave = () => {
  hoveredIso.value = null
  isDragging.value = false
}

const handleWheel = (e: WheelEvent) => {
  if (!props.zoomable) return
  if (!props.wheelZoom && !e.ctrlKey && !e.metaKey) return
  e.preventDefault()
  const rect = containerRef.value?.getBoundingClientRect()
  const rx = rect ? Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) : 0.5
  const ry = rect ? Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)) : 0.5
  const factor = e.deltaY < 0 ? 1.25 : 0.8
  setZoom(zoomLevel.value * factor, rx, ry)
}

const handleCountryClick = (iso: string, name: string) => {
  if (didDragMove) {
    didDragMove = false
    return
  }
  const item = dataMap.value.get(iso)
  emit('select', {
    code: iso,
    name: item?.label || name,
    value: item?.value,
    item
  })
}

const recomputeViewBox = () => {
  if (!props.autoZoom || !svgRef.value) {
    baseBox.value = { ...defaultBox }
    resetZoom()
    return
  }

  const targetCodes = props.focus?.length
    ? new Set(props.focus.map((c) => c.trim().toUpperCase()))
    : (props.countries?.length || props.onlyMatched)
      ? new Set(renderedEntries.value.map((e) => e.iso))
      : null

  if (!targetCodes || targetCodes.size === 0) {
    baseBox.value = { ...defaultBox }
    resetZoom()
    return
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  const paths = svgRef.value.querySelectorAll<SVGPathElement>('path[data-iso]')
  paths.forEach((p) => {
    const iso = p.getAttribute('data-iso')
    if (!iso || !targetCodes.has(iso)) return
    const box = p.getBBox()
    if (box.width === 0 && box.height === 0) return
    minX = Math.min(minX, box.x)
    minY = Math.min(minY, box.y)
    maxX = Math.max(maxX, box.x + box.width)
    maxY = Math.max(maxY, box.y + box.height)
  })

  if (!Number.isFinite(minX)) {
    baseBox.value = { ...defaultBox }
    resetZoom()
    return
  }

  const rawW = Math.max(10, maxX - minX)
  const rawH = Math.max(10, maxY - minY)
  const pad = Math.max(rawW, rawH) * 0.06
  const vx = Math.max(0, minX - pad)
  const vy = Math.max(0, minY - pad)
  const vw = Math.min(WORLD_MAP_WIDTH - vx, rawW + pad * 2)
  const vh = Math.min(WORLD_MAP_HEIGHT - vy, rawH + pad * 2)

  baseBox.value = { x: vx, y: vy, w: vw, h: vh }
  resetZoom()
}

watch(
  [renderedEntries, () => props.focus, () => props.autoZoom],
  () => {
    nextTick(recomputeViewBox)
  },
  { flush: 'post' }
)

onMounted(() => {
  nextTick(recomputeViewBox)
  window.addEventListener('resize', recomputeViewBox)
})

onUnmounted(() => {
  cancelZoomAnim()
  window.removeEventListener('resize', recomputeViewBox)
})
</script>

