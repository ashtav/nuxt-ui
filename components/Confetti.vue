<template>
  <div ref="wrapperRef" class="relative overflow-hidden">
    <!-- Slot Content -->
    <div class="relative z-[1]">
      <slot />
    </div>

    <!-- Confetti Canvas Overlay -->
    <canvas
      ref="canvasRef"
      class="pointer-events-none absolute top-0 bottom-0 h-full"
      :class="placementClass"
      :style="{ zIndex: zIndex, opacity: opacity }"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

export type ConfettiShape = 'rect' | 'circle' | 'strip'

interface ConfettiParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  vRot: number
  wobble: number
  wobbleSpeed: number
  color: string
  shape: ConfettiShape
  alpha: number
}

const props = withDefaults(defineProps<{
  /** Toggle confetti animation on/off */
  active?: boolean
  /** Number of confetti particles */
  count?: number
  /** Falling speed multiplier (0.5 = slow, 1 = normal, 2 = fast) */
  speed?: number
  /** Array of hex/CSS colors */
  colors?: string[]
  /** Particle shapes to render */
  shapes?: ConfettiShape[]
  /** Where confetti renders inside the wrapper */
  placement?: 'full' | 'right' | 'left'
  /** Continuous gentle drift or one-shot burst */
  mode?: 'continuous' | 'burst'
  /** Overall canvas opacity (0 to 1) */
  opacity?: number
  /** Canvas z-index (10 = above content, 0 = behind content) */
  zIndex?: number
}>(), {
  active: true,
  count: 45,
  speed: 1,
  colors: () => ['#10b981', '#34d399', '#f59e0b', '#38bdf8', '#a78bfa', '#fb7185'],
  shapes: () => ['rect', 'circle', 'strip'],
  placement: 'full',
  mode: 'continuous',
  opacity: 0.85,
  zIndex: 10
})

const wrapperRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const placementClass = computed(() => {
  if (props.placement === 'right') return 'right-0 w-full sm:w-2/3 lg:w-1/2'
  if (props.placement === 'left') return 'left-0 w-full sm:w-2/3 lg:w-1/2'
  return 'inset-x-0 w-full'
})

let animId: number | null = null
let resizeObserver: ResizeObserver | null = null
let particles: ConfettiParticle[] = []
let width = 0
let height = 0

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]!

const spawnParticle = (initial = false): ConfettiParticle => {
  const isBurst = props.mode === 'burst'
  const palette = props.colors.length > 0 ? props.colors : ['#10b981']
  const shapeList: ConfettiShape[] = props.shapes.length > 0 ? props.shapes : ['rect']

  if (isBurst) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4
    const power = (3.5 + Math.random() * 5.5) * props.speed
    return {
      x: width * (0.25 + Math.random() * 0.5),
      y: height * 0.65,
      vx: Math.cos(angle) * power,
      vy: Math.sin(angle) * power,
      size: 5 + Math.random() * 5,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.05 + Math.random() * 0.06,
      color: pick(palette),
      shape: pick(shapeList),
      alpha: 1
    }
  }

  return {
    x: Math.random() * width,
    y: initial ? Math.random() * height : -12 - Math.random() * 24,
    vx: (Math.random() - 0.5) * 0.45 * props.speed,
    vy: (0.65 + Math.random() * 0.95) * props.speed,
    size: 4.5 + Math.random() * 4.5,
    rotation: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.08,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.03 + Math.random() * 0.04,
    color: pick(palette),
    shape: pick(shapeList),
    alpha: 0.75 + Math.random() * 0.25
  }
}

const syncCanvasSize = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  width = canvas.offsetWidth || 360
  height = canvas.offsetHeight || 220
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

const clearCanvas = () => {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (ctx) ctx.clearRect(0, 0, width, height)
}

const pause = () => {
  if (animId !== null) {
    cancelAnimationFrame(animId)
    animId = null
  }
}

const stop = () => {
  pause()
  particles = []
  clearCanvas()
}

const renderFrame = (advance = true): number => {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return 0

  ctx.clearRect(0, 0, width, height)

  let aliveCount = 0
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!
    if (advance) {
      p.wobble += p.wobbleSpeed
      p.rotation += p.vRot

      if (props.mode === 'burst') {
        p.vy += 0.14 * props.speed // gravity
        p.vx *= 0.99
        p.x += p.vx + Math.sin(p.wobble) * 0.4
        p.y += p.vy
        if (p.y > height * 0.85) p.alpha = Math.max(0, p.alpha - 0.025)
      } else {
        p.x += p.vx + Math.sin(p.wobble) * 0.45
        p.y += p.vy
        if (p.y > height + 16) {
          particles[i] = spawnParticle(false)
          continue
        }
        if (p.x < -16) p.x = width + 12
        if (p.x > width + 16) p.x = -12
      }
    }

    if (p.alpha <= 0.01) continue
    aliveCount++

    ctx.save()
    ctx.globalAlpha = p.alpha
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rotation)
    ctx.fillStyle = p.color

    if (p.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2)
      ctx.fill()
    } else if (p.shape === 'strip') {
      ctx.fillRect(-p.size * 0.25, -p.size * 0.85, p.size * 0.5, p.size * 1.7)
    } else {
      ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7)
    }
    ctx.restore()
  }

  return aliveCount
}

const draw = () => {
  const aliveCount = renderFrame(true)

  if (props.mode === 'burst' && aliveCount === 0) {
    animId = null
    return
  }

  animId = requestAnimationFrame(draw)
}

const start = () => {
  if (!import.meta.client) return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  pause()
  syncCanvasSize()
  particles = Array.from({ length: Math.max(1, props.count) }, () =>
    spawnParticle(props.mode === 'continuous')
  )
  draw()
}

const resume = () => {
  if (!import.meta.client) return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  if (animId !== null) return
  if (particles.length === 0) {
    start()
    return
  }
  draw()
}

/** Public method to fire a new burst or restart animation */
const trigger = () => start()
defineExpose({ trigger, pause, resume, stop })

watch(() => props.active, (isActive) => {
  if (isActive) resume()
  else pause()
})

watch(() => [props.count, props.speed, props.mode, props.placement, props.colors, props.shapes], () => {
  if (props.active) start()
  else stop()
})

onMounted(() => {
  if (!import.meta.client) return
  if (wrapperRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      syncCanvasSize()
      if (!props.active && particles.length > 0) {
        renderFrame(false)
      }
    })
    resizeObserver.observe(wrapperRef.value)
  }
  if (props.active) start()
})

onBeforeUnmount(() => {
  stop()
  resizeObserver?.disconnect()
})
</script>

