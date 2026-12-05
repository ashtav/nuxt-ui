<template>
  <span class="tabular-nums">{{ displayValue }}</span>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'

export type CounterEasing = 'easeOutExpo' | 'easeOutCubic' | 'linear'

const props = withDefaults(defineProps<{
  /** Target numeric value to animate toward */
  value: number
  /** Starting value on initial mount */
  startValue?: number
  /** Duration of the animation in milliseconds (0 = instant) */
  duration?: number
  /** Number of decimal places to display */
  decimals?: number
  /** Thousands separator (e.g. ',' or '.' or '' to disable) */
  separator?: string
  /** Decimal point separator (e.g. '.' or ',') */
  decimalSeparator?: string
  /** Prefix string prepended to the formatted value (e.g. 'Rp ', '$') */
  prefix?: string
  /** Suffix string appended to the formatted value (e.g. '%', '+') */
  suffix?: string
  /** Animation easing curve */
  easing?: CounterEasing
  /** Optional custom formatter; overrides built-in prefix/separator/decimals/suffix formatting */
  formatter?: (val: number) => string
}>(), {
  startValue: 0,
  duration: 900,
  decimals: 0,
  separator: ',',
  decimalSeparator: '.',
  prefix: '',
  suffix: '',
  easing: 'easeOutExpo',
  formatter: undefined
})

const formatNumber = (val: number): string => {
  if (props.formatter) {
    return props.formatter(val)
  }

  const isNegative = val < 0
  const fixed = Math.abs(val).toFixed(Math.max(0, props.decimals))
  const [intPart = '0', decPart] = fixed.split('.')
  const formattedInt = props.separator
    ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, props.separator)
    : intPart
  const formattedDec = decPart !== undefined ? `${props.decimalSeparator}${decPart}` : ''

  return `${isNegative ? '-' : ''}${props.prefix}${formattedInt}${formattedDec}${props.suffix}`
}

const displayValue = ref(formatNumber(props.startValue))
let animationFrame: number | null = null
let startTime: number | null = null
let fromValue = props.startValue
let toValue = props.value
let currentNumericValue = props.startValue

const applyEasing = (t: number): number => {
  if (props.easing === 'linear') return t
  if (props.easing === 'easeOutCubic') return 1 - Math.pow(1 - t, 3)
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t) // easeOutExpo
}

const prefersReducedMotion = (): boolean => {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

const animate = (timestamp: number) => {
  if (!startTime) startTime = timestamp
  const elapsed = timestamp - startTime
  const progress = props.duration <= 0 ? 1 : Math.min(elapsed / props.duration, 1)
  const eased = applyEasing(progress)
  currentNumericValue = fromValue + (toValue - fromValue) * eased

  displayValue.value = formatNumber(currentNumericValue)

  if (progress < 1) {
    animationFrame = requestAnimationFrame(animate)
  } else {
    currentNumericValue = toValue
    displayValue.value = formatNumber(toValue)
    animationFrame = null
  }
}

const startAnimation = (from: number, to: number) => {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame)
    animationFrame = null
  }

  if (props.duration <= 0 || prefersReducedMotion() || from === to) {
    currentNumericValue = to
    displayValue.value = formatNumber(to)
    return
  }

  startTime = null
  fromValue = from
  toValue = to
  animationFrame = requestAnimationFrame(animate)
}

onMounted(() => {
  startAnimation(props.startValue, props.value)
})

watch(() => props.value, (newVal) => {
  startAnimation(currentNumericValue, newVal)
})

watch(
  [() => props.decimals, () => props.separator, () => props.decimalSeparator, () => props.prefix, () => props.suffix, () => props.formatter],
  () => {
    displayValue.value = formatNumber(currentNumericValue)
  }
)

onBeforeUnmount(() => {
  if (animationFrame !== null) cancelAnimationFrame(animationFrame)
})
</script>
