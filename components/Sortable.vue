<template>
  <TransitionGroup
    tag="div"
    name="sortable-move"
    class="sortable-list"
    :class="[layoutClass, gapClass]"
  >
    <div
      v-for="(item, index) in modelValue"
      :key="getItemKey(item, index)"
      :draggable="!disabled"
      class="sortable-item transition-all duration-150"
      :class="[
        disabled ? 'cursor-default' : (handle ? '' : 'cursor-grab active:cursor-grabbing'),
        dragIndex === index ? 'opacity-40 scale-[0.98]' : '',
        overIndex === index && dragIndex !== null && dragIndex !== index ? 'ring-2 ring-theme-primary/60 rounded-xl' : ''
      ]"
      @mousedown="onMouseDown($event)"
      @dragstart="onDragStart($event, index)"
      @dragover.prevent="onDragOver(index)"
      @dragenter.prevent="onDragEnter(index)"
      @drop.prevent="onDrop(index)"
      @dragend="onDragEnd"
    >
      <slot
        name="item"
        :item="item"
        :index="index"
        :is-dragging="dragIndex === index"
      />
    </div>
  </TransitionGroup>
</template>

<script setup lang="ts" generic="T = any">
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{
  /** Array of items to sort (v-model) */
  modelValue: T[]
  /** Property name for unique :key (falls back to index) */
  itemKey?: keyof T | string
  /** Layout mode */
  direction?: 'vertical' | 'horizontal' | 'grid'
  /** Tailwind gap utility class */
  gapClass?: string
  /** Optional CSS selector for drag handle (e.g. '.drag-handle') */
  handle?: string
  /** Disable drag-and-drop sorting */
  disabled?: boolean
}>(), {
  itemKey: 'id',
  direction: 'vertical',
  gapClass: 'gap-2.5',
  handle: '',
  disabled: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', items: T[]): void
  (e: 'change', payload: { items: T[]; fromIndex: number; toIndex: number }): void
}>()

const dragIndex = ref<number | null>(null)
const overIndex = ref<number | null>(null)
let isHandlePressed = true

const layoutClass = computed(() => {
  if (props.direction === 'horizontal') return 'flex flex-row flex-wrap items-center'
  if (props.direction === 'grid') return 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
  return 'flex flex-col'
})

const getItemKey = (item: any, index: number): string | number => {
  if (item && typeof item === 'object' && props.itemKey && item[props.itemKey] !== undefined) {
    return item[props.itemKey]
  }
  return typeof item === 'string' || typeof item === 'number' ? item : index
}

const onMouseDown = (e: MouseEvent) => {
  if (!props.handle) {
    isHandlePressed = true
    return
  }
  const target = e.target as HTMLElement | null
  isHandlePressed = Boolean(target?.closest(props.handle))
}

const onDragStart = (e: DragEvent, index: number) => {
  if (props.disabled || (props.handle && !isHandlePressed)) {
    e.preventDefault()
    return
  }
  dragIndex.value = index
  overIndex.value = index
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(index))
  }
}

const onDragOver = (index: number) => {
  if (dragIndex.value === null || dragIndex.value === index) return
  overIndex.value = index
}

const onDragEnter = (index: number) => {
  if (dragIndex.value === null || dragIndex.value === index) return
  // Live reorder as user drags over target for smooth FLIP glide
  const from = dragIndex.value
  const next = [...props.modelValue]
  const [moved] = next.splice(from, 1)
  if (moved === undefined) return
  next.splice(index, 0, moved)
  dragIndex.value = index
  overIndex.value = index
  emit('update:modelValue', next)
  emit('change', { items: next, fromIndex: from, toIndex: index })
}

const onDrop = (_index: number) => {
  dragIndex.value = null
  overIndex.value = null
}

const onDragEnd = () => {
  dragIndex.value = null
  overIndex.value = null
  isHandlePressed = true
}
</script>

<style scoped>
.sortable-move-move {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
</style>

