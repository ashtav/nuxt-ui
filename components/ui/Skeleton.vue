<template>
  <div v-if="variant === 'text' && lines > 1" class="space-y-2 w-full">
    <div
      v-for="n in lines"
      :key="n"
      class="bg-slate-200/80 dark:bg-theme-input rounded-md"
      :class="[animated ? 'animate-pulse' : '', n === lines ? 'w-3/4' : 'w-full']"
      :style="{ height: height || '12px' }"
    />
  </div>

  <div
    v-else
    class="bg-slate-200/80 dark:bg-theme-input shrink-0"
    :class="[shapeClass, animated ? 'animate-pulse' : '']"
    :style="dimensionStyle"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  variant?: 'text' | 'circle' | 'rect' | 'rounded'
  width?: string
  height?: string
  lines?: number
  animated?: boolean
}>(), {
  variant: 'rounded',
  width: '',
  height: '',
  lines: 1,
  animated: true
})

const shapeClass = computed(() => {
  if (props.variant === 'circle') return 'rounded-full'
  if (props.variant === 'rect') return 'rounded-none'
  if (props.variant === 'text') return 'rounded-md'
  return 'rounded-xl'
})

const dimensionStyle = computed(() => {
  const defaultW = props.variant === 'circle' ? '40px' : '100%'
  const defaultH = props.variant === 'circle' ? '40px' : props.variant === 'text' ? '12px' : '80px'
  return {
    width: props.width || defaultW,
    height: props.height || defaultH
  }
})
</script>

