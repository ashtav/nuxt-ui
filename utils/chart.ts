/**
 * Determine whether an X-axis label at `idx` should be rendered based on available plot width.
 * Prevents label collisions on narrow containers (both mobile screens and compact desktop cards).
 */
export function shouldShowChartXLabel(
  idx: number,
  total: number,
  chartWidth: number,
  rotated = false,
  minLabelSpacing = 56
): boolean {
  if (total <= 1) return true
  const spacing = rotated ? 24 : minLabelSpacing
  const maxTicks = Math.max(2, Math.floor(chartWidth / spacing))
  if (total <= maxTicks) return true
  const step = Math.ceil(total / maxTicks)
  return idx % step === 0
}

/**
 * Extract horizontal viewport coordinate (`clientX`) from either MouseEvent or TouchEvent.
 */
export function getPointerClientX(event: MouseEvent | TouchEvent): number | null {
  if ('touches' in event) {
    const touch = event.touches[0] || event.changedTouches[0]
    return touch ? touch.clientX : null
  }
  return event.clientX
}

