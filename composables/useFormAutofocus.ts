import { onMounted, onBeforeUnmount, useAttrs, type Ref } from 'vue'

let lastAutofocusAt = 0

/**
 * Coordinates `autofocus` across multiple form fields mounted together
 * so at most one visible, enabled field claims focus per mount batch.
 */
export const useFormAutofocus = (
  targetRef: Ref<HTMLElement | null>,
  propEnabled: () => boolean,
  delayMs = 150
) => {
  const attrs = useAttrs()
  let timer: ReturnType<typeof setTimeout> | null = null

  const isAttrEnabled = () => {
    const raw = attrs.autofocus ?? attrs.autoFocus
    return raw === '' || raw === true || raw === 'true'
  }

  onMounted(() => {
    if (!import.meta.client) return
    if (!propEnabled() && !isAttrEnabled()) return

    timer = setTimeout(() => {
      timer = null
      const el = targetRef.value
      if (!el || el.offsetParent === null) return
      if ('disabled' in el && (el as HTMLInputElement).disabled) return

      const now = Date.now()
      // Only allow one autofocus field to claim focus within the same mount/render batch
      if (now - lastAutofocusAt < 400) return

      const active = document.activeElement
      if (
        active &&
        active !== document.body &&
        active !== document.documentElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)
      ) {
        return
      }

      lastAutofocusAt = now
      el.focus()
    }, delayMs)
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  })
}

