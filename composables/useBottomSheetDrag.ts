import { ref, computed, onBeforeUnmount, type Ref, type CSSProperties } from 'vue'

export interface UseBottomSheetDragOptions {
  /** Whether bottom-sheet drag behavior is currently enabled */
  enabled: () => boolean
  /** Element ref of the bottom-sheet panel */
  panelRef: Ref<HTMLElement | null>
  /** Optional scrollable container ref inside the sheet (body drag starts only when scrollTop <= 0) */
  scrollRef?: Ref<HTMLElement | null>
  /** Optional predicate returning true if a touch target should handle its own gestures (e.g., picker wheels) */
  shouldIgnoreTarget?: (target: HTMLElement | null) => boolean
  /** Base backdrop opacity used when calculating live fade during drag (default 1) */
  baseBackdropOpacity?: number
  /** Callback invoked to close/dismiss the sheet once drag-dismiss animation finishes */
  onDismiss: () => void
}

/**
 * Provides smooth touch and mouse drag-to-dismiss physics for mobile bottom-sheet modals/popovers.
 */
export function useBottomSheetDrag(options: UseBottomSheetDragOptions) {
  const isDragging = ref(false)
  const isDismissingByDrag = ref(false)
  const dragOffsetY = ref(0)

  let dragStartX = 0
  let dragStartY = 0
  let dragStartTime = 0
  let dragAllowed = false
  let dragFromHandle = false
  let dismissTimer: ReturnType<typeof setTimeout> | null = null

  const clearDismissTimer = () => {
    if (dismissTimer) {
      clearTimeout(dismissTimer)
      dismissTimer = null
    }
  }

  const resetDrag = () => {
    clearDismissTimer()
    isDragging.value = false
    isDismissingByDrag.value = false
    dragOffsetY.value = 0
    dragAllowed = false
    dragFromHandle = false
  }

  const sheetDragStyle = computed<CSSProperties>(() => {
    if (!options.enabled()) return {}
    if (!isDragging.value && !isDismissingByDrag.value && dragOffsetY.value <= 0) return {}
    return {
      transform: `translate3d(0, ${Math.round(dragOffsetY.value)}px, 0)`,
    }
  })

  const backdropDragStyle = computed<CSSProperties>(() => {
    if (!options.enabled()) return {}
    const base = options.baseBackdropOpacity ?? 1
    if (isDismissingByDrag.value) return { opacity: '0' }
    if (dragOffsetY.value <= 0) return {}
    const sheetHeight = options.panelRef.value?.offsetHeight || 420
    const progress = Math.min(1, dragOffsetY.value / sheetHeight)
    return {
      opacity: String(Math.max(0, base * (1 - progress * 0.9))),
    }
  })

  const startDrag = (clientX: number, clientY: number, fromHandle: boolean, target: HTMLElement | null) => {
    if (!options.enabled() || isDismissingByDrag.value) return
    if (!fromHandle && options.shouldIgnoreTarget?.(target)) {
      dragAllowed = false
      return
    }
    const scrollTop = options.scrollRef?.value?.scrollTop ?? 0
    dragFromHandle = fromHandle
    dragAllowed = fromHandle || scrollTop <= 0
    dragStartX = clientX
    dragStartY = clientY
    dragStartTime = Date.now()
    if (fromHandle) {
      isDragging.value = true
    }
  }

  const finishDrag = () => {
    if (!isDragging.value) {
      dragAllowed = false
      dragFromHandle = false
      return
    }

    const sheetHeight = options.panelRef.value?.offsetHeight || 420
    const elapsed = Math.max(1, Date.now() - dragStartTime)
    const velocity = dragOffsetY.value / elapsed
    const shouldDismiss =
      dragOffsetY.value > sheetHeight * 0.45 ||
      (velocity > 0.65 && dragOffsetY.value > 60)

    isDragging.value = false
    dragAllowed = false
    dragFromHandle = false

    if (shouldDismiss) {
      isDismissingByDrag.value = true
      dragOffsetY.value = sheetHeight + 48
      clearDismissTimer()
      dismissTimer = setTimeout(() => {
        options.onDismiss()
        isDismissingByDrag.value = false
        dragOffsetY.value = 0
        dismissTimer = null
      }, 220)
    } else {
      dragOffsetY.value = 0
    }
  }

  const onHandleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0]
    if (!touch) return
    startDrag(touch.clientX, touch.clientY, true, e.target as HTMLElement | null)
  }

  const onBodyTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0]
    if (!touch) return
    startDrag(touch.clientX, touch.clientY, false, e.target as HTMLElement | null)
  }

  const onBodyTouchMove = (e: TouchEvent) => {
    if (!options.enabled() || !dragAllowed || isDismissingByDrag.value) return
    const touch = e.touches[0]
    if (!touch) return
    const deltaX = touch.clientX - dragStartX
    const deltaY = touch.clientY - dragStartY

    if (dragFromHandle || (isDragging.value && deltaY > 0)) {
      if (e.cancelable) e.preventDefault()
    }

    if (!isDragging.value) {
      // Only lock vertical pull-down when downward motion dominates horizontal swipe
      if (deltaY > 6 && (dragFromHandle || deltaY > Math.abs(deltaX))) {
        isDragging.value = true
      } else {
        return
      }
    }

    if (deltaY > 0) {
      dragOffsetY.value = deltaY
      if (e.cancelable) e.preventDefault()
    } else {
      dragOffsetY.value = 0
    }
  }

  const onBodyTouchEnd = () => {
    finishDrag()
  }

  const onMouseMove = (e: MouseEvent) => {
    if (!isDragging.value) return
    dragOffsetY.value = Math.max(0, e.clientY - dragStartY)
  }

  const onMouseUp = () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
    finishDrag()
  }

  const onHandleMouseDown = (e: MouseEvent) => {
    if (!options.enabled() || isDismissingByDrag.value) return
    startDrag(e.clientX, e.clientY, true, e.target as HTMLElement | null)
    if (typeof window !== 'undefined') {
      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    }
  }

  onBeforeUnmount(() => {
    clearDismissTimer()
    if (typeof window !== 'undefined') {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  })

  return {
    isDragging,
    isDismissingByDrag,
    dragOffsetY,
    sheetDragStyle,
    backdropDragStyle,
    onHandleTouchStart,
    onHandleMouseDown,
    onBodyTouchStart,
    onBodyTouchMove,
    onBodyTouchEnd,
    resetDrag,
  }
}

