<template>
  <div
    role="group"
    class="ui-avatar-group inline-flex items-center"
    :class="spacingClass"
  >
    <!-- Data-driven mode when `items` prop is provided -->
    <template v-if="items && items.length > 0">
      <UiAvatar
        v-for="(item, idx) in visibleItems"
        :key="idx"
        :src="item.src"
        :name="item.name"
        :alt="item.alt"
        :initials="item.initials"
        :bg-color="item.bgColor"
        :size="size"
        :shape="shape"
        class="ui-avatar-group__item ring-2 ring-white dark:ring-theme-card transition-transform duration-150 hover:z-10 hover:-translate-y-0.5"
      />
      <span
        v-if="overflowCount > 0"
        class="ui-avatar-group__overflow relative inline-flex items-center justify-center shrink-0 font-bold bg-slate-100 dark:bg-theme-app text-slate-600 dark:text-slate-300 ring-2 ring-white dark:ring-theme-card select-none"
        :class="[dimensionClass, shapeClass]"
        :title="`+${overflowCount} more`"
      >
        +{{ overflowCount }}
      </span>
    </template>

    <!-- Slot mode when <UiAvatar> children are passed directly -->
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { AvatarShape, AvatarSize } from './Avatar.vue'

export interface AvatarGroupItem {
  src?: string | null
  name?: string | null
  alt?: string
  initials?: string
  bgColor?: string
}

const props = withDefaults(defineProps<{
  /** Optional list of avatar items (enables automatic max & +N overflow pill) */
  items?: AvatarGroupItem[]
  /** Maximum avatars to display before showing +N overflow badge */
  max?: number
  /** Optional total count override (useful when items only contains a sample slice) */
  total?: number
  /** Size applied to items and overflow badge */
  size?: Exclude<AvatarSize, 'custom'>
  /** Shape applied to items and overflow badge */
  shape?: AvatarShape
  /** Overlap density between stacked avatars */
  spacing?: 'tight' | 'normal' | 'loose'
}>(), {
  items: () => [],
  max: 5,
  total: undefined,
  size: 'sm',
  shape: 'circle',
  spacing: 'normal'
})

const visibleItems = computed(() => {
  if (!props.items?.length) return []
  return props.max > 0 ? props.items.slice(0, props.max) : props.items
})

const overflowCount = computed(() => {
  const totalCount = props.total !== undefined ? props.total : (props.items?.length || 0)
  return Math.max(0, totalCount - visibleItems.value.length)
})

const spacingClass = computed(() => {
  if (props.spacing === 'tight') return '-space-x-3'
  if (props.spacing === 'loose') return '-space-x-1.5'
  return '-space-x-2'
})

const dimensionClass = computed(() => {
  const map: Record<Exclude<AvatarSize, 'custom'>, string> = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-[11px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-16 h-16 text-base',
    '2xl': 'w-20 h-20 text-lg'
  }
  return map[props.size] || map.sm
})

const shapeClass = computed(() => {
  if (props.shape === 'square') return 'rounded-none'
  if (props.shape === 'rounded') return 'rounded-xl'
  return 'rounded-full'
})
</script>

<style scoped>
.ui-avatar-group :deep(> *) {
  position: relative;
}

.ui-avatar-group :deep(> *:hover) {
  z-index: 10;
}
</style>

