<template>
  <div ref="rootRef" class="inline-flex">
    <!-- Trigger -->
    <div
      ref="triggerRef"
      class="inline-flex"
      @click="handleTriggerClick"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <slot :open="isOpen" :toggle="toggle" :close="close" />
    </div>

    <!-- Teleported Floating Panel -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="isOpen"
          ref="panelRef"
          role="dialog"
          :style="floatingStyles"
          class="z-[9990] rounded-xl border border-theme-border bg-theme-card text-slate-900 dark:text-white shadow-xl outline-none"
          :class="width"
          @mouseenter="handleMouseEnter"
          @mouseleave="handleMouseLeave"
        >
          <!-- Optional Arrow -->
          <div
            v-if="arrow"
            ref="arrowRef"
            :style="arrowStyles"
            class="absolute w-2.5 h-2.5 rotate-45 bg-theme-card border-theme-border pointer-events-none"
            :class="arrowBorderClass"
          />

          <!-- Optional Header -->
          <div v-if="title || description" class="px-4 pt-3.5 pb-2.5 border-b border-theme-border">
            <h4 v-if="title" class="text-sm font-bold text-slate-900 dark:text-white leading-snug">
              {{ title }}
            </h4>
            <p v-if="description" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {{ description }}
            </p>
          </div>

          <!-- Content -->
          <div class="relative z-10 p-4">
            <slot name="content" :close="close" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount, type CSSProperties } from 'vue'
import { computePosition, offset, flip, shift, arrow as arrowMiddleware, autoUpdate, type Placement } from '@floating-ui/dom'

const props = withDefaults(defineProps<{
  placement?: Placement
  trigger?: 'click' | 'hover'
  offset?: number
  arrow?: boolean
  width?: string
  title?: string
  description?: string
  closeOnClickOutside?: boolean
  closeOnEsc?: boolean
  disabled?: boolean
}>(), {
  placement: 'bottom',
  trigger: 'click',
  offset: 10,
  arrow: true,
  width: 'w-72',
  title: '',
  description: '',
  closeOnClickOutside: true,
  closeOnEsc: true,
  disabled: false
})

const openModel = defineModel<boolean>('open', { default: undefined })
const internalOpen = ref(false)

const isOpen = computed({
  get: () => (openModel.value !== undefined ? openModel.value : internalOpen.value),
  set: (val: boolean) => {
    internalOpen.value = val
    if (openModel.value !== undefined) {
      openModel.value = val
    }
  }
})

const emit = defineEmits<{
  (e: 'open'): void
  (e: 'close'): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const arrowRef = ref<HTMLElement | null>(null)

const floatingX = ref(0)
const floatingY = ref(0)
const resolvedPlacement = ref<Placement>(props.placement)
const arrowPos = ref<{ x?: number; y?: number }>({})

let cleanupAutoUpdate: (() => void) | null = null
let hoverTimer: ReturnType<typeof setTimeout> | null = null

const floatingStyles = computed<CSSProperties>(() => ({
  position: 'fixed',
  left: `${floatingX.value}px`,
  top: `${floatingY.value}px`
}))

const staticSide = computed(() => {
  const base = resolvedPlacement.value.split('-')[0] || 'bottom'
  const map: Record<string, string> = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }
  return map[base] || 'top'
})

const arrowBorderClass = computed(() => {
  switch (staticSide.value) {
    case 'top':
      return 'border-t border-l'
    case 'bottom':
      return 'border-b border-r'
    case 'left':
      return 'border-b border-l'
    case 'right':
      return 'border-t border-r'
    default:
      return 'border-t border-l'
  }
})

const arrowStyles = computed<CSSProperties>(() => ({
  left: arrowPos.value.x !== undefined ? `${arrowPos.value.x}px` : '',
  top: arrowPos.value.y !== undefined ? `${arrowPos.value.y}px` : '',
  [staticSide.value]: '-5px'
}))

const updatePosition = async () => {
  if (!triggerRef.value || !panelRef.value) return
  const middleware = [
    offset(props.offset),
    flip({ padding: 12 }),
    shift({ padding: 12 })
  ]
  if (props.arrow && arrowRef.value) {
    middleware.push(arrowMiddleware({ element: arrowRef.value, padding: 10 }))
  }

  const { x, y, placement, middlewareData } = await computePosition(
    triggerRef.value,
    panelRef.value,
    {
      strategy: 'fixed',
      placement: props.placement,
      middleware
    }
  )

  floatingX.value = x
  floatingY.value = y
  resolvedPlacement.value = placement

  if (middlewareData.arrow) {
    arrowPos.value = {
      x: middlewareData.arrow.x,
      y: middlewareData.arrow.y
    }
  }
}

const startAutoUpdate = () => {
  cleanupAutoUpdate?.()
  if (triggerRef.value && panelRef.value) {
    cleanupAutoUpdate = autoUpdate(triggerRef.value, panelRef.value, updatePosition)
  }
}

const stopAutoUpdate = () => {
  cleanupAutoUpdate?.()
  cleanupAutoUpdate = null
}

const open = () => {
  if (props.disabled || isOpen.value) return
  isOpen.value = true
  emit('open')
}

const close = () => {
  if (!isOpen.value) return
  isOpen.value = false
  emit('close')
}

const toggle = () => {
  if (props.disabled) return
  isOpen.value ? close() : open()
}

const handleTriggerClick = () => {
  if (props.trigger === 'click') {
    toggle()
  }
}

const handleMouseEnter = () => {
  if (props.trigger !== 'hover' || props.disabled) return
  if (hoverTimer) clearTimeout(hoverTimer)
  hoverTimer = setTimeout(open, 80)
}

const handleMouseLeave = () => {
  if (props.trigger !== 'hover') return
  if (hoverTimer) clearTimeout(hoverTimer)
  hoverTimer = setTimeout(close, 120)
}

const handleDocumentClick = (e: MouseEvent) => {
  if (!isOpen.value || !props.closeOnClickOutside) return
  const target = e.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  close()
}

const handleKeydown = (e: KeyboardEvent) => {
  if (isOpen.value && props.closeOnEsc && e.key === 'Escape') {
    close()
  }
}

watch(isOpen, (val) => {
  if (val) {
    nextTick(() => {
      updatePosition()
      startAutoUpdate()
    })
  } else {
    stopAutoUpdate()
  }
})

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentClick)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  if (hoverTimer) clearTimeout(hoverTimer)
  stopAutoUpdate()
  document.removeEventListener('mousedown', handleDocumentClick)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

