<template>
  <!-- 1. Standard CSS Grid Mode -->
  <div
    v-if="variant === 'grid'"
    ref="rootRef"
    class="w-full grid"
    :style="{
      gridTemplateColumns: `repeat(${activeCols}, minmax(0, 1fr))`,
      gap: `${gapPx}px`
    }"
  >
    <template v-if="hasItems">
      <div
        v-for="(item, idx) in items"
        :key="resolveKey(item, idx)"
        class="min-w-0"
      >
        <slot name="item" :item="item" :index="idx" />
      </div>
    </template>
    <slot v-else />
  </div>

  <!-- 2. Balanced JS Masonry Mode (when :items is provided) -->
  <div
    v-else-if="hasItems"
    ref="rootRef"
    class="w-full flex items-start"
    :style="{ gap: `${gapPx}px` }"
  >
    <div
      v-for="(colItems, colIdx) in distributedColumns"
      :key="colIdx"
      class="flex-1 min-w-0 flex flex-col"
      :style="{ gap: `${gapPx}px` }"
    >
      <div
        v-for="entry in colItems"
        :key="entry.key"
        :ref="(el) => setItemRef(entry.index, el as HTMLElement | null)"
        class="min-w-0"
      >
        <slot name="item" :item="entry.item" :index="entry.index" />
      </div>
    </div>
  </div>

  <!-- 3. Slot-only Masonry Fallback (CSS Multi-column, 0 JS) -->
  <div
    v-else
    ref="rootRef"
    class="ui-grid-masonry-css w-full"
    :style="{
      columnCount: activeCols,
      columnGap: `${gapPx}px`,
      '--ui-grid-gap': `${gapPx}px`
    }"
  >
    <slot />
  </div>
</template>

<script setup lang="ts" generic="T = any">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'

export interface GridColsConfig {
  base?: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
}

export type GridGapPreset = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const props = withDefaults(defineProps<{
  variant?: 'grid' | 'masonry'
  items?: T[]
  cols?: number | GridColsConfig
  gap?: GridGapPreset | number
  itemKey?: string | ((item: T, index: number) => string | number)
  /** Distributes masonry items into the shortest column based on actual rendered heights */
  balanced?: boolean
}>(), {
  variant: 'grid',
  items: undefined,
  cols: () => ({ base: 1, sm: 2, lg: 3 }),
  gap: 'md',
  itemKey: 'id',
  balanced: true
})

const GAP_MAP: Record<GridGapPreset, number> = {
  none: 0,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32
}

const gapPx = computed(() => {
  if (typeof props.gap === 'number') return Math.max(0, props.gap)
  return GAP_MAP[props.gap] ?? 16
})

const hasItems = computed(() => Array.isArray(props.items))

const viewportWidth = ref(1280)

const updateViewport = () => {
  if (typeof window !== 'undefined') {
    viewportWidth.value = window.innerWidth
  }
}

const activeCols = computed(() => {
  if (typeof props.cols === 'number') {
    return Math.max(1, Math.floor(props.cols))
  }
  const c = props.cols || {}
  const w = viewportWidth.value
  const base = c.base ?? 1
  const sm = c.sm ?? base
  const md = c.md ?? sm
  const lg = c.lg ?? md
  const xl = c.xl ?? lg

  if (w >= 1280) return Math.max(1, xl)
  if (w >= 1024) return Math.max(1, lg)
  if (w >= 768) return Math.max(1, md)
  if (w >= 640) return Math.max(1, sm)
  return Math.max(1, base)
})

const resolveKey = (item: T, index: number): string | number => {
  if (typeof props.itemKey === 'function') {
    return props.itemKey(item, index)
  }
  if (item && typeof item === 'object' && props.itemKey in (item as Record<string, unknown>)) {
    const val = (item as Record<string, unknown>)[props.itemKey]
    if (typeof val === 'string' || typeof val === 'number') return val
  }
  return index
}

const rootRef = ref<HTMLElement | null>(null)
const itemEls = new Map<number, HTMLElement>()
const columnAssignments = ref<number[]>([])

const setItemRef = (index: number, el: HTMLElement | null) => {
  if (el) {
    itemEls.set(index, el)
  } else {
    itemEls.delete(index)
  }
}

const distributedColumns = computed(() => {
  const colCount = activeCols.value
  const cols: Array<Array<{ item: T; index: number; key: string | number }>> = Array.from(
    { length: colCount },
    () => []
  )
  const list = props.items || []
  const assignments = columnAssignments.value

  list.forEach((item, index) => {
    const assigned = assignments[index]
    const targetCol = assigned !== undefined && assigned < colCount ? assigned : index % colCount
    cols[targetCol]!.push({
      item,
      index,
      key: resolveKey(item, index)
    })
  })

  return cols
})

const rebalanceMasonry = () => {
  if (props.variant !== 'masonry' || !hasItems.value) return
  const list = props.items || []
  const colCount = activeCols.value

  if (colCount <= 1 || !props.balanced) {
    columnAssignments.value = list.map((_, idx) => idx % colCount)
    return
  }

  const colHeights = new Array<number>(colCount).fill(0)
  const nextAssignments: number[] = []

  for (let i = 0; i < list.length; i++) {
    let shortestIdx = 0
    for (let c = 1; c < colCount; c++) {
      if (colHeights[c]! < colHeights[shortestIdx]!) {
        shortestIdx = c
      }
    }
    nextAssignments.push(shortestIdx)
    const el = itemEls.get(i)
    const h = el ? el.getBoundingClientRect().height : 120
    colHeights[shortestIdx]! += h + gapPx.value
  }

  const prev = columnAssignments.value
  const changed =
    prev.length !== nextAssignments.length ||
    nextAssignments.some((val, idx) => prev[idx] !== val)

  if (changed) {
    columnAssignments.value = nextAssignments
  }
}

let resizeObserver: ResizeObserver | null = null
let rebalanceTimer: ReturnType<typeof setTimeout> | null = null

const scheduleRebalance = () => {
  if (rebalanceTimer) clearTimeout(rebalanceTimer)
  rebalanceTimer = setTimeout(() => {
    nextTick(rebalanceMasonry)
  }, 30)
}

watch(
  [() => props.items, () => props.variant, activeCols, gapPx, () => props.balanced],
  () => {
    nextTick(rebalanceMasonry)
  },
  { deep: false, flush: 'post' }
)

onMounted(() => {
  updateViewport()
  nextTick(rebalanceMasonry)

  window.addEventListener('resize', updateViewport)
  if (typeof ResizeObserver !== 'undefined' && rootRef.value) {
    resizeObserver = new ResizeObserver(() => {
      scheduleRebalance()
    })
    resizeObserver.observe(rootRef.value)
  }
  rootRef.value?.addEventListener('load', scheduleRebalance, true)
})

onBeforeUnmount(() => {
  if (rebalanceTimer) clearTimeout(rebalanceTimer)
  window.removeEventListener('resize', updateViewport)
  resizeObserver?.disconnect()
  rootRef.value?.removeEventListener('load', scheduleRebalance, true)
})
</script>

<style scoped>
.ui-grid-masonry-css :deep(> *) {
  break-inside: avoid;
  margin-bottom: var(--ui-grid-gap, 16px);
}
</style>

