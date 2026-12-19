<template>
  <div
    class="relative group select-none focus:outline-none"
    tabindex="0"
    role="region"
    aria-roledescription="carousel"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
  >
    <!-- Viewport -->
    <div
      ref="viewportRef"
      class="overflow-hidden rounded-xl touch-pan-y"
      :class="isDragging ? 'cursor-grabbing' : 'cursor-grab'"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @click.capture="onCaptureClick"
    >
      <div
        class="flex will-change-transform"
        :class="isDragging ? 'transition-none' : 'transition-transform duration-500 ease-out'"
        :style="{
          transform: `translate3d(calc(-${(activeIndex * 100) / effectivePerView}% + ${dragOffsetPx}px), 0, 0)`,
          marginLeft: gap > 0 ? `-${gap / 2}px` : undefined,
          marginRight: gap > 0 ? `-${gap / 2}px` : undefined
        }"
      >
        <div
          v-for="(item, index) in items"
          :key="index"
          class="shrink-0 box-border"
          :style="{
            width: `${100 / effectivePerView}%`,
            paddingLeft: gap > 0 ? `${gap / 2}px` : undefined,
            paddingRight: gap > 0 ? `${gap / 2}px` : undefined
          }"
          role="group"
          aria-roledescription="slide"
        >
          <slot name="item" :item="item" :index="index" :is-active="index === activeIndex" />
        </div>
      </div>
    </div>

    <!-- Prev / Next Arrows -->
    <template v-if="arrows && maxIndex > 0">
      <button
        type="button"
        aria-label="Previous slide"
        :disabled="!loop && activeIndex <= 0"
        class="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-theme-card/90 border border-slate-200/80 dark:border-theme-border shadow-md backdrop-blur-xs flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-theme-card hover:scale-105 disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer"
        @click="prev"
      >
        <Icon name="arrow-left-01" class="text-sm" />
      </button>

      <button
        type="button"
        aria-label="Next slide"
        :disabled="!loop && activeIndex >= maxIndex"
        class="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-theme-card/90 border border-slate-200/80 dark:border-theme-border shadow-md backdrop-blur-xs flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-theme-card hover:scale-105 disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer"
        @click="next"
      >
        <Icon name="arrow-right-01" class="text-sm" />
      </button>
    </template>

    <!-- Dot / Pill Indicators -->
    <div v-if="indicators && maxIndex > 0" class="flex items-center justify-center gap-1.5 mt-3">
      <button
        v-for="idx in maxIndex + 1"
        :key="idx"
        type="button"
        :aria-label="`Go to slide ${idx}`"
        class="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
        :class="activeIndex === idx - 1
          ? 'w-6 bg-theme-primary'
          : 'w-1.5 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500'"
        @click="goTo(idx - 1)"
      />
    </div>
  </div>
</template>

<script setup lang="ts" generic="T = any">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = withDefaults(defineProps<{
  items: T[]
  modelValue?: number
  /** Slides visible at once */
  perView?: number
  /** Horizontal gap between slides in pixels (useful when perView > 1) */
  gap?: number
  /** Enable infinite loop wrapping */
  loop?: boolean
  /** Auto-advance slides (true = 4000ms, or custom milliseconds) */
  autoplay?: boolean | number
  /** Show Prev / Next floating arrow buttons */
  arrows?: boolean
  /** Show bottom pill/dot indicators */
  indicators?: boolean
}>(), {
  modelValue: 0,
  perView: 1,
  gap: 0,
  loop: true,
  autoplay: false,
  arrows: true,
  indicators: true
})

const emit = defineEmits<{
  (e: 'update:modelValue', index: number): void
  (e: 'change', index: number): void
}>()

const activeIndex = ref(props.modelValue)
const isHovered = ref(false)
const viewportRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const dragOffsetPx = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let pointerStartX: number | null = null
let activePointerId: number | null = null
let didDrag = false

const effectivePerView = computed(() => Math.max(1, Math.min(props.perView, props.items.length || 1)))
const maxIndex = computed(() => Math.max(0, props.items.length - effectivePerView.value))

watch(() => props.modelValue, (v) => {
  if (typeof v === 'number' && v !== activeIndex.value) {
    activeIndex.value = Math.max(0, Math.min(v, maxIndex.value))
  }
})

const goTo = (idx: number) => {
  let target = idx
  if (props.loop) {
    if (target < 0) target = maxIndex.value
    else if (target > maxIndex.value) target = 0
  } else {
    target = Math.max(0, Math.min(target, maxIndex.value))
  }
  activeIndex.value = target
  emit('update:modelValue', target)
  emit('change', target)
}

const next = () => goTo(activeIndex.value + 1)
const prev = () => goTo(activeIndex.value - 1)

// Live Pointer / Touch drag-to-move
const onPointerDown = (e: PointerEvent) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  const target = e.target as HTMLElement | null
  if (target?.closest('button, a, input, select, textarea')) return
  pointerStartX = e.clientX
  activePointerId = e.pointerId
  isDragging.value = true
  dragOffsetPx.value = 0
  didDrag = false
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}

const onPointerMove = (e: PointerEvent) => {
  if (!isDragging.value || pointerStartX === null) return
  const dx = e.clientX - pointerStartX
  if (Math.abs(dx) > 5) didDrag = true
  // Add subtle rubber-band resistance at edges when loop is disabled
  if (!props.loop && ((activeIndex.value === 0 && dx > 0) || (activeIndex.value === maxIndex.value && dx < 0))) {
    dragOffsetPx.value = dx * 0.3
  } else {
    dragOffsetPx.value = dx
  }
}

const finishDrag = (e?: PointerEvent) => {
  if (!isDragging.value || pointerStartX === null) return
  const dx = dragOffsetPx.value
  const threshold = Math.min(80, (viewportRef.value?.offsetWidth || 300) * 0.15)
  if (activePointerId !== null && e) {
    ;(e.currentTarget as HTMLElement)?.releasePointerCapture?.(activePointerId)
  }
  isDragging.value = false
  pointerStartX = null
  activePointerId = null
  dragOffsetPx.value = 0

  if (Math.abs(dx) > threshold) {
    if (dx < 0) next()
    else prev()
  }
}

const onPointerUp = (e: PointerEvent) => finishDrag(e)
const onPointerCancel = (e: PointerEvent) => finishDrag(e)

const onCaptureClick = (e: MouseEvent) => {
  if (didDrag) {
    e.preventDefault()
    e.stopPropagation()
    didDrag = false
  }
}

// Autoplay with pause-on-hover
const startAutoplay = () => {
  stopAutoplay()
  if (!props.autoplay) return
  const interval = typeof props.autoplay === 'number' ? props.autoplay : 4000
  timer = setInterval(() => {
    if (!isHovered.value) next()
  }, interval)
}

const stopAutoplay = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

watch(() => props.autoplay, () => startAutoplay())
onMounted(() => startAutoplay())
onBeforeUnmount(() => stopAutoplay())
</script>

