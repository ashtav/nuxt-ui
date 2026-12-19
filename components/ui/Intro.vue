<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen && activeStep"
        class="fixed inset-0 z-[9990] pointer-events-none"
        role="dialog"
        aria-modal="true"
        :aria-label="activeStep.title || 'Guided Tour'"
      >
        <!-- Dimmed Overlay with Smooth Animated SVG Cutout Spotlight -->
        <svg
          class="fixed inset-0 w-full h-full pointer-events-auto"
          :class="effectiveCloseOnOverlay ? 'cursor-pointer' : 'cursor-default'"
          @click="handleOverlayClick"
        >
          <defs>
            <mask :id="maskId">
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              <rect
                v-if="spotlightRect"
                :x="spotlightRect.x"
                :y="spotlightRect.y"
                :width="spotlightRect.width"
                :height="spotlightRect.height"
                :rx="spotlightRect.radius"
                :ry="spotlightRect.radius"
                fill="black"
                class="ui-intro__cutout"
              />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            :fill="`rgba(15, 23, 42, ${effectiveOverlayOpacity})`"
            :mask="`url(#${maskId})`"
          />
        </svg>

        <!-- Glowing Spotlight Border Ring -->
        <div
          v-if="spotlightRect"
          aria-hidden="true"
          class="ui-intro__ring fixed pointer-events-none border-2 border-theme-primary shadow-[0_0_0_4px_rgba(16,185,129,0.18)]"
          :style="{
            left: `${spotlightRect.x}px`,
            top: `${spotlightRect.y}px`,
            width: `${spotlightRect.width}px`,
            height: `${spotlightRect.height}px`,
            borderRadius: `${spotlightRect.radius}px`
          }"
        />

        <!-- Floating Step Popover Card -->
        <div
          ref="popoverRef"
          class="ui-intro__popover pointer-events-auto fixed z-20 w-[calc(100vw-2rem)] max-w-[360px] rounded-theme-card border border-theme-border bg-theme-card text-slate-800 dark:text-slate-100 shadow-2xl"
          :style="popoverStyle"
        >
          <!-- Arrow (only when anchored to a target element) -->
          <div
            v-if="spotlightRect && arrowStyle"
            ref="arrowRef"
            aria-hidden="true"
            class="absolute w-3 h-3 rotate-45 bg-theme-card border-theme-border pointer-events-none"
            :class="arrowBorderClass"
            :style="arrowStyle"
          />

          <div class="p-4 sm:p-5 space-y-3">
            <!-- Header -->
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-2 min-w-0">
                <div
                  v-if="activeStep.icon"
                  class="w-7 h-7 rounded-lg bg-theme-primary/15 text-theme-primary dark:brightness-150 flex items-center justify-center shrink-0"
                >
                  <Icon :name="activeStep.icon" class="text-sm" />
                </div>
                <h3 v-if="activeStep.title" class="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {{ activeStep.title }}
                </h3>
              </div>

              <button
                v-if="effectiveShowSkip"
                type="button"
                aria-label="Close tour"
                class="w-6 h-6 -mt-0.5 -mr-1 rounded-md inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-theme-hover transition-colors cursor-pointer shrink-0"
                @click="handleSkip"
              >
                <Icon name="cancel-01" class="text-xs" />
              </button>
            </div>

            <!-- Body / Custom Step Slot -->
            <slot
              name="step"
              :step="activeStep"
              :index="currentIndex"
              :total="effectiveSteps.length"
              :next="handleNext"
              :prev="handlePrev"
              :skip="handleSkip"
            >
              <p
                v-if="activeStep.description"
                class="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed"
              >
                {{ activeStep.description }}
              </p>
            </slot>

            <!-- Progress Dots & Step Counter -->
            <div v-if="effectiveShowProgress && effectiveSteps.length > 1" class="flex items-center justify-between pt-1">
              <div class="flex items-center gap-1.5">
                <button
                  v-for="(_, idx) in effectiveSteps"
                  :key="idx"
                  type="button"
                  :aria-label="`Go to step ${idx + 1}`"
                  class="h-1.5 rounded-full transition-all duration-200 cursor-pointer"
                  :class="idx === currentIndex
                    ? 'w-5 bg-theme-primary'
                    : 'w-1.5 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400'"
                  @click="goToStep(idx)"
                />
              </div>
              <span class="text-[11px] font-mono font-semibold text-slate-400">
                {{ currentIndex + 1 }} / {{ effectiveSteps.length }}
              </span>
            </div>

            <!-- Footer Navigation -->
            <div class="flex items-center justify-between gap-2 pt-2 border-t border-theme-border">
              <div>
                <UiButton
                  v-if="effectiveShowSkip && !isLastStep"
                  size="xs"
                  variant="ghost"
                  @click="handleSkip"
                >
                  {{ effectiveSkipText }}
                </UiButton>
              </div>

              <div class="flex items-center gap-1.5">
                <UiButton
                  v-if="currentIndex > 0"
                  size="xs"
                  variant="outline"
                  @click="handlePrev"
                >
                  {{ effectivePrevText }}
                </UiButton>

                <UiButton
                  size="xs"
                  variant="primary"
                  @click="handleNext"
                >
                  {{ isLastStep ? effectiveDoneText : effectiveNextText }}
                </UiButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { arrow, autoUpdate, computePosition, flip, offset, shift, type Placement } from '@floating-ui/dom'
import { closeIntro, introState, type IntroStep } from '../../composables/ui'

const props = withDefaults(defineProps<{
  /** Declarative open state (when omitted, binds to global ui.intro()) */
  open?: boolean
  /** Declarative steps list */
  steps?: IntroStep[]
  /** Declarative active step index */
  step?: number
  closeOnOverlay?: boolean
  keyboard?: boolean
  showProgress?: boolean
  showSkip?: boolean
  nextText?: string
  prevText?: string
  doneText?: string
  skipText?: string
  overlayOpacity?: number
}>(), {
  open: undefined,
  steps: undefined,
  step: undefined,
  closeOnOverlay: true,
  keyboard: true,
  showProgress: true,
  showSkip: true,
  nextText: 'Next',
  prevText: 'Back',
  doneText: 'Done',
  skipText: 'Skip',
  overlayOpacity: 0.62
})

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'update:step', value: number): void
  (e: 'complete'): void
  (e: 'skip', index: number): void
}>()

const maskId = `ui-intro-mask-${useId()}`
const isDeclarative = computed(() => props.steps !== undefined)

const localStep = ref(0)

const isOpen = computed(() => (isDeclarative.value ? Boolean(props.open) : introState.open))
const effectiveSteps = computed<IntroStep[]>(() => (isDeclarative.value ? (props.steps || []) : introState.steps))
const currentIndex = computed({
  get: () => (isDeclarative.value ? (props.step ?? localStep.value) : introState.currentStep),
  set: (val: number) => {
    if (isDeclarative.value) {
      localStep.value = val
      emit('update:step', val)
    } else {
      introState.currentStep = val
    }
  }
})

const effectiveCloseOnOverlay = computed(() => (isDeclarative.value ? props.closeOnOverlay : introState.closeOnOverlay))
const effectiveKeyboard = computed(() => (isDeclarative.value ? props.keyboard : introState.keyboard))
const effectiveShowProgress = computed(() => (isDeclarative.value ? props.showProgress : introState.showProgress))
const effectiveShowSkip = computed(() => (isDeclarative.value ? props.showSkip : introState.showSkip))
const effectiveNextText = computed(() => (isDeclarative.value ? props.nextText : introState.nextText))
const effectivePrevText = computed(() => (isDeclarative.value ? props.prevText : introState.prevText))
const effectiveDoneText = computed(() => (isDeclarative.value ? props.doneText : introState.doneText))
const effectiveSkipText = computed(() => (isDeclarative.value ? props.skipText : introState.skipText))
const effectiveOverlayOpacity = computed(() => (isDeclarative.value ? props.overlayOpacity : introState.overlayOpacity))

const activeStep = computed<IntroStep | null>(() => effectiveSteps.value[currentIndex.value] || null)
const isLastStep = computed(() => currentIndex.value >= effectiveSteps.value.length - 1)

const popoverRef = ref<HTMLElement | null>(null)
const arrowRef = ref<HTMLElement | null>(null)

const spotlightRect = ref<{ x: number; y: number; width: number; height: number; radius: number } | null>(null)
const popoverStyle = ref<Record<string, string>>({
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)'
})
const arrowStyle = ref<Record<string, string> | null>(null)
const actualSide = ref<'top' | 'bottom' | 'left' | 'right'>('bottom')

const arrowBorderClass = computed(() => {
  if (actualSide.value === 'top') return 'border-r border-b'
  if (actualSide.value === 'bottom') return 'border-l border-t'
  if (actualSide.value === 'left') return 'border-t border-r'
  return 'border-b border-l'
})

let cleanupAutoUpdate: (() => void) | null = null

const stopAutoUpdate = () => {
  if (cleanupAutoUpdate) {
    cleanupAutoUpdate()
    cleanupAutoUpdate = null
  }
}

const resolveTargetElement = (target?: string | HTMLElement | null): HTMLElement | null => {
  if (!import.meta.client || !target) return null
  if (typeof target === 'string') {
    return document.querySelector<HTMLElement>(target)
  }
  return target
}

const setCenteredPosition = () => {
  spotlightRect.value = null
  arrowStyle.value = null
  popoverStyle.value = {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)'
  }
}

const updatePosition = async () => {
  const step = activeStep.value
  const popoverEl = popoverRef.value
  if (!step || !popoverEl) return

  const targetEl = step.placement === 'center' ? null : resolveTargetElement(step.target)
  if (!targetEl) {
    setCenteredPosition()
    return
  }

  const rect = targetEl.getBoundingClientRect()
  const pad = step.padding ?? 8
  const radius = step.radius ?? 12

  spotlightRect.value = {
    x: Math.max(0, rect.left - pad),
    y: Math.max(0, rect.top - pad),
    width: rect.width + pad * 2,
    height: rect.height + pad * 2,
    radius
  }

  const preferredPlacement: Placement = (step.placement && step.placement !== 'center')
    ? step.placement
    : 'bottom'

  const middleware = [
    offset(pad + 12),
    flip({ padding: 12 }),
    shift({ padding: 12 })
  ]
  if (arrowRef.value) {
    middleware.push(arrow({ element: arrowRef.value, padding: 12 }))
  }

  const { x, y, placement, middlewareData } = await computePosition(targetEl, popoverEl, {
    strategy: 'fixed',
    placement: preferredPlacement,
    middleware
  })

  popoverStyle.value = {
    left: `${Math.round(x)}px`,
    top: `${Math.round(y)}px`,
    transform: 'none'
  }

  const side = placement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right'
  actualSide.value = side

  const staticSideMap: Record<'top' | 'bottom' | 'left' | 'right', string> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left'
  }
  const staticSide = staticSideMap[side]
  const ax = middlewareData.arrow?.x
  const ay = middlewareData.arrow?.y

  arrowStyle.value = {
    left: ax != null ? `${Math.round(ax)}px` : '',
    top: ay != null ? `${Math.round(ay)}px` : '',
    [staticSide]: '-6px'
  }
}

const syncActiveStep = async () => {
  stopAutoUpdate()
  if (!isOpen.value || !activeStep.value || !import.meta.client) return

  const step = activeStep.value
  if (step.onBeforeEnter) {
    await step.onBeforeEnter()
  }

  if (!isDeclarative.value) {
    introState.onStepChange?.(currentIndex.value, step)
  }

  await nextTick()

  const targetEl = step.placement === 'center' ? null : resolveTargetElement(step.target)
  if (targetEl) {
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
  }

  await nextTick()
  await updatePosition()

  if (targetEl && popoverRef.value) {
    cleanupAutoUpdate = autoUpdate(targetEl, popoverRef.value, () => {
      updatePosition()
    })
  }
}

const goToStep = (index: number) => {
  if (index < 0 || index >= effectiveSteps.value.length) return
  currentIndex.value = index
}

const handleNext = () => {
  if (isLastStep.value) {
    if (isDeclarative.value) {
      emit('update:open', false)
      emit('complete')
    } else {
      closeIntro(true)
    }
    return
  }
  currentIndex.value = currentIndex.value + 1
}

const handlePrev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value = currentIndex.value - 1
  }
}

const handleSkip = () => {
  if (isDeclarative.value) {
    emit('update:open', false)
    emit('skip', currentIndex.value)
  } else {
    closeIntro(false)
  }
}

const handleOverlayClick = () => {
  if (effectiveCloseOnOverlay.value) {
    handleSkip()
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if (!isOpen.value || !effectiveKeyboard.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    handleSkip()
  } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
    e.preventDefault()
    handleNext()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    handlePrev()
  }
}

watch([isOpen, currentIndex], ([open]) => {
  if (!import.meta.client) return
  if (open) {
    window.addEventListener('keydown', handleKeydown)
    syncActiveStep()
  } else {
    window.removeEventListener('keydown', handleKeydown)
    stopAutoUpdate()
    spotlightRect.value = null
  }
}, { immediate: true })

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', handleKeydown)
  }
  stopAutoUpdate()
})
</script>

<style scoped>
.ui-intro__cutout,
.ui-intro__ring {
  transition: all 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ui-intro__popover {
  transition: left 240ms cubic-bezier(0.22, 1, 0.36, 1), top 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
</style>

