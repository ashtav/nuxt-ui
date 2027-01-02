<template>
  <span
    class="inline-flex items-center font-semibold select-none transition-colors"
    :class="[sizeClasses, radiusClasses, variantClasses]"
  >
    <!-- Optional Status Dot -->
    <span v-if="dot" class="relative flex h-1.5 w-1.5 shrink-0">
      <span
        v-if="pulse"
        class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
        :class="dotColorClass"
      />
      <span class="relative inline-flex rounded-full h-1.5 w-1.5" :class="dotColorClass" />
    </span>

    <!-- Optional Leading Icon -->
    <Icon v-if="icon" :name="icon" class="shrink-0" :style="iconSizeStyle" />

    <!-- Label / Slot -->
    <span v-if="$slots.default || label" class="leading-none">
      <slot>{{ label }}</slot>
    </span>

    <!-- Optional Trailing Icon -->
    <Icon v-if="trailingIcon" :name="trailingIcon" class="shrink-0" :style="iconSizeStyle" />

    <!-- Optional Closable X Button -->
    <button
      v-if="closable"
      type="button"
      class="inline-flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity cursor-pointer -mr-0.5 shrink-0"
      aria-label="Remove"
      @click.stop="emit('close')"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" :class="closeIconSizeClass">
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </button>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export type BadgeColor = 'emerald' | 'blue' | 'amber' | 'rose' | 'purple' | 'slate'
export type BadgeVariant = 'soft' | 'solid' | 'outline'
export type BadgeSize = 'xs' | 'sm' | 'md'

const props = withDefaults(defineProps<{
  label?: string
  color?: BadgeColor
  variant?: BadgeVariant
  size?: BadgeSize
  icon?: string
  trailingIcon?: string
  dot?: boolean
  pulse?: boolean
  pill?: boolean
  closable?: boolean
}>(), {
  label: '',
  color: 'emerald',
  variant: 'soft',
  size: 'sm',
  icon: '',
  trailingIcon: '',
  dot: false,
  pulse: false,
  pill: true,
  closable: false
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const radiusClasses = computed(() => (props.pill ? 'rounded-full' : 'rounded-md'))

const sizeClasses = computed(() => {
  if (props.size === 'xs') return 'h-5 px-2 text-[10px] gap-1'
  if (props.size === 'md') return 'h-7 px-3 text-xs gap-1.5'
  return 'h-6 px-2.5 text-[11px] gap-1.5'
})

// Match icon optical size to badge font size (xs: 10px, sm: 11px, md: 12px) by overriding Icon.vue's --tblr-icon-size
const iconSizeStyle = computed(() => {
  if (props.size === 'xs') return { '--tblr-icon-size': '11px' }
  if (props.size === 'md') return { '--tblr-icon-size': '14px' }
  return { '--tblr-icon-size': '12px' }
})

const closeIconSizeClass = computed(() => {
  if (props.size === 'xs') return 'h-2.5 w-2.5'
  if (props.size === 'md') return 'h-3.5 w-3.5'
  return 'h-3 w-3'
})

const dotColorClass = computed(() => {
  const map: Record<BadgeColor, string> = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
    purple: 'bg-purple-500',
    slate: 'bg-slate-400'
  }
  return map[props.color]
})

const variantClasses = computed(() => {
  const soft: Record<BadgeColor, string> = {
    emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20',
    blue: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20',
    amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20',
    purple: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-500/20',
    slate: 'bg-slate-100 dark:bg-theme-input text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-theme-border'
  }
  const solid: Record<BadgeColor, string> = {
    emerald: 'bg-emerald-600 text-white border border-transparent',
    blue: 'bg-blue-600 text-white border border-transparent',
    amber: 'bg-amber-500 text-white border border-transparent',
    rose: 'bg-rose-600 text-white border border-transparent',
    purple: 'bg-purple-600 text-white border border-transparent',
    slate: 'bg-slate-700 text-white border border-transparent'
  }
  const outline: Record<BadgeColor, string> = {
    emerald: 'bg-transparent text-emerald-600 dark:text-emerald-400 border border-emerald-500/50',
    blue: 'bg-transparent text-blue-600 dark:text-blue-400 border border-blue-500/50',
    amber: 'bg-transparent text-amber-600 dark:text-amber-400 border border-amber-500/50',
    rose: 'bg-transparent text-rose-600 dark:text-rose-400 border border-rose-500/50',
    purple: 'bg-transparent text-purple-600 dark:text-purple-400 border border-purple-500/50',
    slate: 'bg-transparent text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-theme-border'
  }

  if (props.variant === 'solid') return solid[props.color]
  if (props.variant === 'outline') return outline[props.color]
  return soft[props.color]
})
</script>

