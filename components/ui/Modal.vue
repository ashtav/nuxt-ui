<template>
  <Teleport :to="teleportTarget" :disabled="!isMounted || (isStackedChild && !parentModal?.panelRef.value)">
    <!-- Backdrop (separate Transition so it fades independently; omitted for inner stacked modals) -->
    <Transition v-if="!isStackedChild" enter-active-class="transition ease-out duration-300" enter-from-class="opacity-0"
      enter-to-class="opacity-100" leave-active-class="transition ease-in duration-300" leave-from-class="opacity-100"
      leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-0"
        :class="isSheetDragging ? '!transition-none' : ''"
        :style="{ backgroundColor: 'rgba(0, 0, 0, 0.7)', zIndex: effectiveBackdropZIndex, ...((isSheetDragging || isSheetDismissing) ? backdropDragStyle : {}) }"
        @click="handleBackdropClick" @wheel.prevent @touchmove.prevent />
    </Transition>

    <!-- Panel container: always in DOM so its child Transition can animate freely -->
    <div class="pointer-events-none"
      :class="[isStackedChild ? 'absolute inset-0' : 'fixed inset-0', wrapperPositionClasses, expandable ? 'transition-all duration-300 ease-in-out' : '']"
      :style="{ zIndex: isStackedChild ? (30 + stackLevel * 10) : effectivePanelZIndex }">
      <Transition appear :enter-active-class="panelTransition.enterActive" :enter-from-class="panelTransition.enterFrom"
        :enter-to-class="panelTransition.enterTo" :leave-active-class="panelTransition.leaveActive"
        :leave-from-class="panelTransition.leaveFrom" :leave-to-class="panelTransition.leaveTo"
        @after-leave="handleAfterLeave">
        <div v-if="open" ref="panelRef" tabindex="-1" role="dialog" aria-modal="true"
          :aria-labelledby="title ? titleId : undefined" :aria-describedby="description ? descId : undefined"
          :style="(!isStackedChild && variant === 'bottom' && !isExpanded) ? sheetDragStyle : undefined"
          class="pointer-events-auto z-10 w-full bg-white dark:bg-theme-card shadow-xl flex flex-col overflow-hidden overscroll-contain focus:outline-none will-change-transform"
          :class="[
            isStackedChild ? 'border-l border-theme-border' : 'border border-theme-border',
            isMobileFullscreen ? 'fixed inset-0 sm:relative sm:inset-auto' : 'relative',
            panelClasses,
            sizeClasses,
            (!isStackedChild && variant === 'bottom' && !isExpanded && !isSheetDragging) ? 'transition-transform duration-200 ease-out' : '',
            expandable ? 'transition-all duration-300 ease-in-out' : '',
            isShaking ? 'modal-shake' : ''
          ]"
          v-bind="$attrs">
          <!-- Base Content Layer (Cupertino depth: steps back to the left and dims when a child stack layer is active) -->
          <div class="flex-1 flex flex-col min-h-0 w-full transition-all duration-300 ease-out origin-left" :class="{
            '-translate-x-8 scale-[0.98] opacity-50 pointer-events-none filter brightness-90 transform': !!$slots.stack || activeChildStacks.length > 0
          }">
            <!-- Draggable Mobile bottom-sheet grabber pill -->
            <div v-if="variant === 'bottom' && !isExpanded"
              class="sm:hidden flex justify-center pt-2.5 pb-1.5 shrink-0 touch-none cursor-grab active:cursor-grabbing select-none"
              @touchstart.passive="onSheetHandleTouchStart"
              @touchmove="onSheetBodyTouchMove"
              @touchend="onSheetBodyTouchEnd"
              @touchcancel="onSheetBodyTouchEnd"
              @mousedown="onSheetHandleMouseDown">
              <span class="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>

            <!-- Header (Symmetrical Title, Actions, and Controls) -->
            <div v-if="title || description || $slots.header || showCloseButton || visibleActions.length || expandable"
              class="flex flex-col gap-1 px-4 sm:px-6 pb-2 shrink-0"
              :class="isMobileFullscreen ? 'pt-[calc(1.25rem+env(safe-area-inset-top,0px))] sm:pt-6' : variant === 'bottom' && !isExpanded ? 'pt-2 sm:pt-6' : 'pt-5 sm:pt-6'">
              <!-- Row 1: Title (or custom #header slot) + Right Actions -->
              <div v-if="title || $slots.header || showCloseButton || visibleActions.length || expandable"
                class="flex items-center justify-between gap-3">
                <div v-if="title || $slots.header" class="flex-1 min-w-0">
                  <slot name="header">
                    <h2 v-if="title" :id="titleId"
                      class="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate leading-7">
                      {{ title }}
                    </h2>
                  </slot>
                </div>
                <div v-else class="flex-1" />

              <!-- Right: Actions, Expand & Close buttons -->
              <div v-if="visibleActions.length || expandable || showCloseButton"
                class="flex items-center gap-3 sm:gap-2 shrink-0">
                <!-- Actions -->
                <template v-for="(action, index) in visibleActions" :key="index">
                  <!-- Action with Dropdown Menu (children or options) -->
                  <UiDropdownMenu
                    v-if="(action.children && action.children.length > 0) || (action.options && action.options.length > 0)"
                    :options="action.children || action.options || []" align="right" teleport>
                    <UiTooltip :content="action.tooltip || (!action.label ? action.label : undefined)" position="top">
                      <button type="button" :disabled="action.disabled"
                        class="inline-flex h-7 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
                        :class="[
                          action.variant === 'primary'
                            ? 'px-3 gap-1.5 rounded-lg text-xs font-semibold bg-theme-primary hover:bg-theme-primary-hover text-white cursor-pointer shadow-xs active:bg-theme-primary-hover'
                            : action.label
                              ? 'px-2.5 gap-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-theme-input dark:hover:bg-theme-hover dark:text-slate-200 border border-slate-200/80 dark:border-theme-border cursor-pointer'
                              : action.variant === 'danger'
                                ? 'w-7 rounded-md text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer'
                                : 'w-7 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-theme-hover cursor-pointer'
                        ]">
                        <Icon v-if="action.icon" :name="action.icon" class="text-[14px]" />
                        <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
                      </button>
                    </UiTooltip>
                  </UiDropdownMenu>

                  <!-- Standard Action Button -->
                  <UiTooltip v-else :content="action.tooltip || (!action.label ? action.label : undefined)"
                    position="top">
                    <button type="button" :disabled="action.disabled"
                      @click="action.onclick ? action.onclick($event) : (action.onClick ? action.onClick($event) : undefined)"
                      class="inline-flex h-7 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
                      :class="[
                        action.variant === 'primary'
                          ? 'px-3 gap-1.5 rounded-lg text-xs font-semibold bg-theme-primary hover:bg-theme-primary-hover text-white cursor-pointer shadow-xs active:bg-theme-primary-hover'
                          : action.label
                            ? 'px-2.5 gap-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-theme-input dark:hover:bg-theme-hover dark:text-slate-200 border border-slate-200/80 dark:border-theme-border cursor-pointer'
                            : action.variant === 'danger'
                              ? 'w-7 rounded-md text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer'
                              : 'w-7 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-theme-hover cursor-pointer'
                      ]">
                      <Icon v-if="action.icon" :name="action.icon" class="text-[14px]" />
                      <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
                    </button>
                  </UiTooltip>
                </template>

                <!-- Expand/Collapse button (hidden on mobile when modal is already fullscreen) -->
                <UiTooltip v-if="expandable" :content="isExpanded ? 'Minimize' : 'Maximize'" position="top"
                  :class="isMobileFullscreen ? 'hidden sm:inline-flex' : ''">
                  <button type="button" @click="toggleExpand"
                    class="h-7 w-7 items-center justify-center rounded-md text-gray-400 hover:text-gray-650 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-theme-hover transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary cursor-pointer"
                    :class="isMobileFullscreen ? 'hidden sm:inline-flex' : 'inline-flex'">
                    <Icon :name="isExpanded ? 'minimize-screen' : 'maximize-screen'" class="text-[14px]" />
                  </button>
                </UiTooltip>

                <!-- Close button -->
                <button v-if="showCloseButton" type="button" :disabled="loading" @click="close"
                  class="inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-400 hover:text-gray-650 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-theme-hover transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                  <Icon name="cancel-01" class="text-[14px]" />
                </button>
              </div>
              </div>

              <!-- Row 2: Full-width Description (wraps only at modal edge) -->
              <p v-if="description && !$slots.header" :id="descId" class="text-sm text-gray-500 dark:text-gray-400">
                {{ description }}
              </p>
            </div>

            <!-- Tabs (Sticky & Full-width) -->
            <div v-if="tabs && tabs.length > 0" ref="tabsContainerRef" @wheel="handleTabsWheel"
              class="flex border-b border-theme-border bg-white dark:bg-theme-card sticky top-0 z-10 shrink-0 overflow-x-auto overflow-y-hidden scrollbar-none">
              <button v-for="(tab, index) in tabs" :key="tab.id" :data-tab-id="tab.id" type="button"
                :disabled="tab.disabled"
                class="py-3 text-xs transition-colors relative shrink-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-gray-400"
                :class="[
                  index === 0 ? 'pl-4 sm:pl-6 pr-4 sm:pr-5' : 'px-4 sm:px-5',
                  activeTab === tab.id
                    ? 'text-theme-primary font-bold'
                    : 'text-gray-400 hover:text-gray-650 dark:hover:text-gray-300'
                ]" @click="!tab.disabled && handleTabClick(tab.id, $event)">
                <span class="flex items-center gap-1.5">
                  <Icon v-if="tab.icon" :name="tab.icon" class="text-[14px]" />
                  <span class="font-semibold">{{ tab.label }}</span>
                  <span v-if="tab.count !== undefined && tab.count !== null"
                    class="px-1.5 py-0.5 rounded-full text-[10px] font-bold transition-colors" :class="activeTab === tab.id
                      ? 'bg-theme-primary/10 dark:bg-theme-primary/15 text-theme-primary '
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'">
                    {{ tab.count }}
                  </span>
                </span>
                <!-- Red circle badge with wave animation -->
                <span v-if="tab.badge" class="absolute top-2.5 right-2 flex h-2.5 w-2.5">
                  <span
                    class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>
              </button>

              <!-- Animated Sliding Active Indicator Bar -->
              <span aria-hidden="true"
                class="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-theme-primary rounded-t-sm z-10"
                :class="tabIndicatorReady ? 'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''"
                :style="tabIndicatorStyle" />
            </div>

            <!-- Body -->
            <div ref="bodyRef"
              :class="[bodyClass || 'px-4 sm:px-6 py-4 overflow-y-auto flex-1 min-h-0 overscroll-contain', !bodyClass && !$slots.footer && variant === 'bottom' ? 'pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4' : '']"
              @touchstart.passive="onSheetBodyTouchStart"
              @touchmove="onSheetBodyTouchMove"
              @touchend="onSheetBodyTouchEnd"
              @touchcancel="onSheetBodyTouchEnd">
              <slot :close="close" />
            </div>

            <!-- Footer -->
            <div v-if="$slots.footer"
              :class="[footerClass || 'flex items-center justify-end gap-2 px-4 sm:px-6 py-4 shrink-0', expandFooterMobile ? 'ui-modal-footer' : '', (isMobileFullscreen || variant === 'bottom') ? 'pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4' : '']">
              <slot name="footer" :close="close" />
            </div>
          </div>

          <!-- Stacked Layer (Slide-in Cupertino sheet over base content) -->
          <Transition enter-active-class="transition-all ease-out duration-300 transform"
            enter-from-class="translate-x-full opacity-0 shadow-2xl"
            enter-to-class="translate-x-0 opacity-100 shadow-2xl"
            leave-active-class="transition-all ease-in duration-200 transform"
            leave-from-class="translate-x-0 opacity-100 shadow-2xl"
            leave-to-class="translate-x-full opacity-0 shadow-2xl">
            <div v-if="$slots.stack"
              class="absolute inset-0 z-30 bg-white dark:bg-theme-card flex flex-col overflow-hidden shadow-2xl border-l border-theme-border rounded-none sm:rounded-l-xl">
              <!-- Blank mode: full custom control -->
              <template v-if="stackBlank">
                <slot name="stack" :close="() => emit('close-stack')" />
              </template>

              <!-- Structured mode (default): mirrors UiModal header, body, and footer -->
              <template v-else>
                <!-- Stack Header -->
                <div
                  v-if="stackTitle || stackDescription || $slots['stack-header'] || stackShowCloseButton || visibleStackActions.length"
                  class="flex items-start justify-between gap-4 px-4 sm:px-6 pt-5 sm:pt-6 pb-2 shrink-0"
                  :class="isMobileFullscreen ? 'pt-[calc(1.25rem+env(safe-area-inset-top,0px))] sm:pt-6' : ''">
                  <!-- Left: Title & Description (or custom #stack-header slot) -->
                  <div v-if="stackTitle || stackDescription || $slots['stack-header']"
                    class="flex flex-col gap-1 flex-1 min-w-0">
                    <slot name="stack-header">
                      <h2 v-if="stackTitle"
                        class="text-base sm:text-lg font-bold text-gray-900 dark:text-white leading-tight truncate">
                        {{ stackTitle }}
                      </h2>
                      <p v-if="stackDescription" class="text-xs text-gray-500 dark:text-gray-400">
                        {{ stackDescription }}
                      </p>
                    </slot>
                  </div>

                  <!-- Right: Stack Actions & Close Button -->
                  <div v-if="visibleStackActions.length || stackShowCloseButton"
                    class="flex items-center gap-3 sm:gap-2 shrink-0 ml-auto">
                    <template v-for="(action, index) in visibleStackActions" :key="index">
                      <!-- Stack Action with Dropdown Menu -->
                      <UiDropdownMenu
                        v-if="(action.children && action.children.length > 0) || (action.options && action.options.length > 0)"
                        :options="action.children || action.options || []" align="right" teleport>
                        <UiTooltip :content="action.tooltip || (!action.label ? action.label : undefined)"
                          position="top">
                          <button type="button" :disabled="action.disabled"
                            class="inline-flex h-7 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
                            :class="getActionButtonClass(action)">
                            <Icon v-if="action.icon" :name="action.icon" />
                            <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
                          </button>
                        </UiTooltip>
                      </UiDropdownMenu>

                      <!-- Standard Stack Action Button -->
                      <UiTooltip v-else :content="action.tooltip || (!action.label ? action.label : undefined)"
                        position="top">
                        <button type="button" :disabled="action.disabled"
                          @click="action.onclick ? action.onclick($event) : (action.onClick ? action.onClick($event) : undefined)"
                          class="inline-flex h-7 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
                          :class="getActionButtonClass(action)">
                          <Icon v-if="action.icon" :name="action.icon" />
                          <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
                        </button>
                      </UiTooltip>
                    </template>

                    <!-- Close Stack button -->
                    <button v-if="stackShowCloseButton" type="button" @click="emit('close-stack')"
                      class="inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-400 hover:text-gray-650 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-theme-hover transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary">
                      <Icon name="cancel-01" />
                    </button>
                  </div>
                </div>

                <!-- Stack Body -->
                <div :class="stackBodyClass || 'px-4 sm:px-6 py-4 overflow-y-auto flex-1 min-h-0 overscroll-contain'">
                  <slot name="stack" :close="() => emit('close-stack')" />
                </div>

                <!-- Stack Footer -->
                <div v-if="$slots['stack-footer']"
                  :class="[stackFooterClass || 'flex items-center justify-end gap-2 px-4 sm:px-6 py-4 shrink-0', expandFooterMobile ? 'ui-modal-footer' : '', (isMobileFullscreen || variant === 'bottom') ? 'pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4' : '']">
                  <slot name="stack-footer" :close="() => emit('close-stack')" />
                </div>
              </template>
            </div>
          </Transition>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, ref, useId, useSlots, watch, type InjectionKey, type Ref } from 'vue'
import UiTooltip from './Tooltip.vue'
import { useBottomSheetDrag } from '../../composables/useBottomSheetDrag'

defineOptions({
  inheritAttrs: false
})

const slots = useSlots()

const isMounted = ref(false)

onMounted(() => {
  isMounted.value = true
})

import type { DropdownItem } from './DropdownMenu.vue'

export interface ModalAction {
  icon?: string
  tooltip?: string
  label?: string
  variant?: 'primary' | 'secondary' | 'danger'
  onclick?: (event: MouseEvent) => void
  onClick?: (event: MouseEvent) => void
  disabled?: boolean
  show?: boolean
  children?: DropdownItem[]
  options?: DropdownItem[]
}

export interface ModalTab {
  id: string
  label: string
  icon?: string
  badge?: boolean
  count?: number | string
  disabled?: boolean
}

interface Props {
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Click on the backdrop to close the modal */
  closeOnBackdrop?: boolean
  /** Press the Esc key to close the modal */
  closeOnEsc?: boolean
  showCloseButton?: boolean
  variant?: 'center' | 'right' | 'bottom'
  actions?: ModalAction[]
  tabs?: ModalTab[]
  backdropZIndex?: number
  panelZIndex?: number
  fullscreenOnMobile?: boolean
  expandable?: boolean
  bodyClass?: string
  footerClass?: string
  /** Expand buttons inside #footer / #stack-footer to fill width on mobile (< 640px). Defaults to true. */
  expandFooterMobile?: boolean
  /** Lock closing (backdrop, Esc, X button) while async work is in progress */
  loading?: boolean
  /** Stacked sheet props (when #stack slot is used) */
  stackTitle?: string
  stackDescription?: string
  stackActions?: ModalAction[]
  stackShowCloseButton?: boolean
  /** Render #stack as a raw blank container without built-in header/body/footer */
  stackBlank?: boolean
  stackBodyClass?: string
  stackFooterClass?: string
  /** Render this UiModal as an inner slide-in stack layer inside an ancestor UiModal (supports unlimited nesting) */
  stacked?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  description: '',
  size: 'md',
  closeOnBackdrop: true,
  closeOnEsc: true,
  showCloseButton: true,
  variant: 'center',
  actions: () => [],
  tabs: () => [],
  backdropZIndex: 200,
  panelZIndex: 210,
  fullscreenOnMobile: true,
  expandFooterMobile: true,
  expandable: false,
  loading: false,
  stackTitle: '',
  stackDescription: '',
  stackActions: () => [],
  stackShowCloseButton: true,
  stackBlank: false,
  stacked: false
})

const emit = defineEmits<{
  (e: 'close', payload?: { preventDefault: () => void }): void
  (e: 'close-stack'): void
}>()

// v-model:open
const open = defineModel<boolean>('open', { default: false })

// v-model:activeTab
const activeTab = defineModel<string>('activeTab', { default: '' })

const tabsContainerRef = ref<HTMLDivElement | null>(null)
const bodyRef = ref<HTMLDivElement | null>(null)
const tabIndicatorReady = ref(false)
const tabIndicatorStyle = ref<Record<string, string>>({ opacity: '0', width: '0px', transform: 'translateX(0px)' })

function updateTabIndicator(animate = true) {
  const container = tabsContainerRef.value
  if (!container || !activeTab.value) {
    tabIndicatorStyle.value = { opacity: '0', width: '0px', transform: 'translateX(0px)' }
    return
  }
  const activeEl = container.querySelector<HTMLElement>(`[data-tab-id="${CSS.escape(activeTab.value)}"]`)
  if (!activeEl) {
    tabIndicatorStyle.value = { opacity: '0', width: '0px', transform: 'translateX(0px)' }
    return
  }
  if (!animate) {
    tabIndicatorReady.value = false
  }
  tabIndicatorStyle.value = {
    opacity: '1',
    width: `${activeEl.offsetWidth}px`,
    transform: `translateX(${activeEl.offsetLeft}px)`
  }
  if (!animate) {
    requestAnimationFrame(() => {
      tabIndicatorReady.value = true
    })
  }
}

watch(activeTab, () => {
  nextTick(() => updateTabIndicator(true))
})

watch(() => props.tabs, () => {
  nextTick(() => updateTabIndicator(true))
}, { deep: true })

watch(open, (isOpen) => {
  if (isOpen && props.tabs.length > 0) {
    tabIndicatorReady.value = false
    nextTick(() => {
      requestAnimationFrame(() => updateTabIndicator(false))
    })
  }
})

function scrollToTop(behavior: ScrollBehavior = 'smooth') {
  if (bodyRef.value) {
    bodyRef.value.scrollTo({ top: 0, behavior })
  }
}

function handleTabClick(tabId: string, event: MouseEvent) {
  const isAlreadyActive = activeTab.value === tabId
  activeTab.value = tabId

  if (bodyRef.value) {
    if (isAlreadyActive) {
      bodyRef.value.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      bodyRef.value.scrollTo({ top: 0, behavior: 'instant' })
    }
  }

  const target = event.currentTarget as HTMLElement
  const container = tabsContainerRef.value || target?.parentElement
  if (target && container) {
    const scrollLeft = target.offsetLeft - (container.clientWidth / 2) + (target.offsetWidth / 2)
    container.scrollTo({ left: scrollLeft, behavior: 'smooth' })
  }
}

function handleTabsWheel(e: WheelEvent) {
  const container = tabsContainerRef.value
  if (!container || container.scrollWidth <= container.clientWidth) return
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    container.scrollLeft += e.deltaY
    e.preventDefault()
  }
}

const visibleActions = computed(() => {
  return props.actions.filter(action => action.show !== false)
})

const visibleStackActions = computed(() => {
  return props.stackActions.filter(action => action.show !== false)
})

function getActionButtonClass(action: ModalAction) {
  if (action.variant === 'primary') {
    return 'px-3 gap-1.5 rounded-lg text-xs font-semibold bg-theme-primary hover:bg-theme-primary-hover text-white cursor-pointer shadow-xs active:bg-theme-primary-hover'
  }
  if (action.label) {
    return 'px-2.5 gap-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-theme-input dark:hover:bg-theme-hover dark:text-slate-200 border border-slate-200/80 dark:border-theme-border cursor-pointer'
  }
  if (action.variant === 'danger') {
    return 'w-7 rounded-md text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer'
  }
  return 'w-7 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-theme-hover cursor-pointer'
}

interface ModalStackContext {
  panelRef: Ref<HTMLDivElement | null>
  registerChildStack: (id: string, closeFn: () => void) => void
  unregisterChildStack: (id: string) => void
  level: number
}

const MODAL_STACK_KEY: InjectionKey<ModalStackContext> = Symbol.for('ui-modal-stack')

const panelRef = ref<HTMLDivElement | null>(null)
const titleId = useId()
const descId = useId()

const parentModal = inject(MODAL_STACK_KEY, null)
const isStackedChild = computed(() => props.stacked && !!parentModal)
const stackLevel = computed(() => (isStackedChild.value ? parentModal!.level + 1 : 0))
const teleportTarget = computed(() => (isStackedChild.value ? parentModal!.panelRef.value : 'body'))

const activeChildStacks = ref<string[]>([])
const childStackClosers = new Map<string, () => void>()

const registerChildStack = (id: string, closeFn: () => void) => {
  if (!activeChildStacks.value.includes(id)) {
    activeChildStacks.value.push(id)
  }
  childStackClosers.set(id, closeFn)
}

const unregisterChildStack = (id: string) => {
  const idx = activeChildStacks.value.indexOf(id)
  if (idx !== -1) {
    activeChildStacks.value.splice(idx, 1)
  }
  childStackClosers.delete(id)
}

provide(MODAL_STACK_KEY, {
  panelRef: isStackedChild.value ? parentModal!.panelRef : panelRef,
  registerChildStack,
  unregisterChildStack,
  level: isStackedChild.value ? parentModal!.level + 1 : 0,
})

const modalStackOrder = ref(0)
const effectiveBackdropZIndex = computed(() => props.backdropZIndex + modalStackOrder.value * 20)
const effectivePanelZIndex = computed(() => props.panelZIndex + modalStackOrder.value * 20)

const isExpanded = ref(false)
const isMobileFullscreen = computed(() => !isStackedChild.value && props.fullscreenOnMobile && props.variant !== 'bottom')

const {
  isDragging: isSheetDragging,
  isDismissingByDrag: isSheetDismissing,
  sheetDragStyle,
  backdropDragStyle,
  onHandleTouchStart: onSheetHandleTouchStart,
  onHandleMouseDown: onSheetHandleMouseDown,
  onBodyTouchStart: onSheetBodyTouchStart,
  onBodyTouchMove: onSheetBodyTouchMove,
  onBodyTouchEnd: onSheetBodyTouchEnd,
} = useBottomSheetDrag({
  enabled: () => !isStackedChild.value && props.variant === 'bottom' && !isExpanded.value && open.value && props.closeOnBackdrop,
  panelRef,
  scrollRef: bodyRef,
  onDismiss: () => handleBackdropClick(),
})

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}


const wrapperPositionClasses = computed(() => {
  if (isStackedChild.value) {
    return ''
  }
  if (props.variant === 'right') {
    return isExpanded.value ? 'flex justify-end p-0' : 'flex justify-end xl:p-[10px]'
  }
  if (props.variant === 'bottom') {
    return isExpanded.value ? 'flex items-end justify-center p-0' : 'flex items-end justify-center p-0 sm:p-4'
  }
  if (isExpanded.value) {
    return 'flex items-center justify-center p-0'
  }
  if (!isMobileFullscreen.value) {
    return 'flex items-center justify-center p-4'
  }
  return 'flex items-center justify-center p-0 sm:p-4'
})

const panelClasses = computed(() => {
  if (isStackedChild.value) {
    return 'h-full max-h-full rounded-none sm:rounded-l-xl shadow-2xl'
  }
  if (props.variant === 'right') {
    if (isExpanded.value) {
      return 'h-full max-h-full sm:max-h-screen rounded-none border-0'
    }
    const borderClass = isMobileFullscreen.value
      ? 'border-0 sm:border-l sm:border-y-0 sm:border-r-0 xl:border border-slate-200 dark:border-theme-border'
      : 'border-l border-y-0 border-r-0 xl:border border-slate-200 dark:border-theme-border'
    return `h-full max-h-full sm:max-h-screen xl:max-h-[calc(100vh-20px)] rounded-none xl:rounded-xl ${borderClass}`
  }
  if (props.variant === 'bottom') {
    if (isExpanded.value) {
      return 'h-full max-h-screen rounded-none border-0'
    }
    return 'h-auto max-h-[85dvh] sm:max-h-[85vh] rounded-t-2xl sm:rounded-xl border-t sm:border border-slate-200 dark:border-theme-border'
  }
  if (isExpanded.value) {
    return 'h-full max-h-screen rounded-none border-0'
  }
  if (!isMobileFullscreen.value) {
    return 'h-auto max-h-[85vh] rounded-xl border border-slate-200 dark:border-theme-border'
  }
  return 'h-full sm:h-auto max-h-full sm:max-h-[85vh] rounded-none sm:rounded-xl border-0 sm:border border-slate-200 dark:border-theme-border'
})

const panelTransition = computed(() => {
  if (isStackedChild.value) {
    return {
      enterActive: 'transition-all ease-out duration-300 transform',
      enterFrom: 'translate-x-full opacity-0 shadow-2xl',
      enterTo: 'translate-x-0 opacity-100 shadow-2xl',
      leaveActive: 'transition-all ease-in duration-200 transform',
      leaveFrom: 'translate-x-0 opacity-100 shadow-2xl',
      leaveTo: 'translate-x-full opacity-0 shadow-2xl'
    }
  }
  if (props.variant === 'right') {
    return {
      enterActive: 'transform transition ease-out duration-300',
      enterFrom: 'translate-x-full',
      enterTo: 'translate-x-0',
      leaveActive: 'transform transition ease-in duration-300',
      leaveFrom: 'translate-x-0',
      leaveTo: 'translate-x-full'
    }
  }
  if (props.variant === 'bottom') {
    return {
      enterActive: 'transform transition ease-out duration-300',
      enterFrom: 'translate-y-full',
      enterTo: 'translate-y-0',
      leaveActive: 'transform transition ease-in duration-200',
      leaveFrom: 'translate-y-0',
      leaveTo: 'translate-y-full'
    }
  }
  return {
    enterActive: 'transition ease-out duration-150',
    enterFrom: 'opacity-0 scale-95',
    enterTo: 'opacity-100 scale-100',
    leaveActive: 'transition ease-in duration-150',
    leaveFrom: 'opacity-100 scale-100',
    leaveTo: 'opacity-0 scale-95'
  }
})

const sizeClasses = computed(() => {
  if (isStackedChild.value) {
    return ''
  }
  if (isExpanded.value) {
    return 'max-w-[100vw] rounded-none'
  }
  const fullWidthMobile = isMobileFullscreen.value || props.variant === 'bottom'
  const sizeMap: Record<NonNullable<Props['size']>, string> = {
    sm: fullWidthMobile ? 'max-w-none sm:max-w-sm' : 'max-w-sm',
    lg: fullWidthMobile ? 'max-w-none sm:max-w-2xl' : 'max-w-2xl',
    xl: fullWidthMobile ? 'max-w-none sm:max-w-4xl' : 'max-w-4xl',
    full: fullWidthMobile ? 'max-w-none sm:max-w-[95vw]' : 'max-w-[95vw]',
    md: fullWidthMobile ? 'max-w-none sm:max-w-md' : 'max-w-md'
  }
  return sizeMap[props.size || 'md'] || sizeMap.md
})

const isShaking = ref(false)
let shakeTimeout: ReturnType<typeof setTimeout> | null = null
let previouslyFocusedEl: HTMLElement | null = null

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ')

const triggerShake = () => {
  isShaking.value = false
  if (shakeTimeout) clearTimeout(shakeTimeout)
  requestAnimationFrame(() => {
    isShaking.value = true
    shakeTimeout = setTimeout(() => {
      isShaking.value = false
    }, 300)
  })
}

const getActiveModalStack = (): string[] => {
  if (typeof window === 'undefined') return []
  if (!Array.isArray((window as any).__activeModalStack)) {
    (window as any).__activeModalStack = []
  }
  return (window as any).__activeModalStack
}

const pushModalStack = () => {
  const stack = getActiveModalStack()
  if (!stack.includes(titleId)) {
    stack.push(titleId)
  }
  modalStackOrder.value = Math.max(0, stack.indexOf(titleId))
}

const removeModalStack = () => {
  const stack = getActiveModalStack()
  const idx = stack.indexOf(titleId)
  if (idx !== -1) {
    stack.splice(idx, 1)
  }
}

const isTopMostModal = () => {
  const stack = getActiveModalStack()
  return stack.length === 0 || stack[stack.length - 1] === titleId
}

const getFocusableElements = (): HTMLElement[] => {
  if (!panelRef.value) return []
  return Array.from(panelRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    el => el.offsetParent !== null && !el.closest('.pointer-events-none')
  )
}

const close = () => {
  if (props.loading) {
    triggerShake()
    return
  }
  let defaultPrevented = false
  const eventPayload = {
    preventDefault: () => {
      defaultPrevented = true
    }
  }
  emit('close', eventPayload)
  if (!defaultPrevented) {
    open.value = false
  }
}

const closeTopmostOrSelf = () => {
  if (activeChildStacks.value.length > 0) {
    const topId = activeChildStacks.value[activeChildStacks.value.length - 1]
    if (topId) {
      childStackClosers.get(topId)?.()
      return
    }
  }
  if (slots.stack) {
    emit('close-stack')
    return
  }
  close()
}

const handleBackdropClick = () => {
  if (props.loading || !props.closeOnBackdrop) {
    triggerShake()
    return
  }
  closeTopmostOrSelf()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (!open.value || !isTopMostModal()) return

  if (event.key === 'Escape') {
    if (props.loading || !props.closeOnEsc) {
      triggerShake()
      return
    }
    if (slots.stack) {
      event.stopPropagation()
      emit('close-stack')
      return
    }
    close()
    return
  }

  // Focus trap (Tab / Shift+Tab)
  if (event.key === 'Tab') {
    const focusables = getFocusableElements()
    if (focusables.length === 0) {
      event.preventDefault()
      panelRef.value?.focus()
      return
    }
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement as HTMLElement | null

    if (event.shiftKey) {
      if (!active || active === first || !panelRef.value?.contains(active)) {
        event.preventDefault()
        last?.focus()
      }
    } else {
      if (!active || active === last || !panelRef.value?.contains(active)) {
        event.preventDefault()
        first?.focus()
      }
    }
  }
}
const getActiveModalsCount = () => {
  if (typeof window === 'undefined') return 0
  if ((window as any).__activeModalsCount === undefined) {
    (window as any).__activeModalsCount = 0
  }
  return (window as any).__activeModalsCount
}

const incrementActiveModals = () => {
  if (typeof window !== 'undefined') {
    (window as any).__activeModalsCount = getActiveModalsCount() + 1
  }
}

const decrementActiveModals = () => {
  if (typeof window !== 'undefined') {
    (window as any).__activeModalsCount = Math.max(0, getActiveModalsCount() - 1)
  }
}

const lockScroll = () => {
  if (typeof window === 'undefined') return
  const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0
  const scrollX = window.pageXOffset || document.documentElement.scrollLeft || 0
    ; (window as any).__modalSavedScrollX = scrollX
    ; (window as any).__modalSavedScrollY = scrollY
  if (window.innerWidth >= 768) {
    document.documentElement.style.setProperty('--locked-scroll-top', `-${scrollY}px`)
  }
  document.documentElement.classList.add('modal-open')
}

const unlockScroll = () => {
  if (typeof window === 'undefined') return
  const hadFixedBody = document.documentElement.style.getPropertyValue('--locked-scroll-top') !== ''
  document.documentElement.classList.remove('modal-open')
  document.documentElement.style.removeProperty('--locked-scroll-top')
  if (hadFixedBody) {
    const scrollX = (window as any).__modalSavedScrollX ?? 0
    const scrollY = (window as any).__modalSavedScrollY ?? 0
    window.scrollTo(scrollX, scrollY)
  }
}

// Freeze body scroll while the modal is open without hiding scrollbar or breaking sticky elements, and manage Esc/Tab listeners
watch(
  open,
  (isOpen, oldVal) => {
    if (typeof document === 'undefined') return

    if (isOpen) {
      previouslyFocusedEl = document.activeElement as HTMLElement | null
      isExpanded.value = false
      pushModalStack()
      if (isStackedChild.value) {
        parentModal!.registerChildStack(titleId, closeTopmostOrSelf)
      }
      document.addEventListener('keydown', handleKeydown)

      if (!isStackedChild.value) {
        const activeCount = getActiveModalsCount()
        if (activeCount === 0) {
          lockScroll()
        }
        incrementActiveModals()
      }

      nextTick(() => {
        if (window.innerWidth < 768 || isStackedChild.value) {
          panelRef.value?.focus({ preventScroll: true })
          return
        }
        const focusables = getFocusableElements()
        if (focusables.length > 0) {
          focusables[0]?.focus({ preventScroll: true })
        } else {
          panelRef.value?.focus({ preventScroll: true })
        }
      })
    } else if (oldVal) {
      removeModalStack()
      if (isStackedChild.value) {
        parentModal!.unregisterChildStack(titleId)
      }
      document.removeEventListener('keydown', handleKeydown)
      // unlockScroll & focus restore are deferred to handleAfterLeave so page scrollbar doesn't pop in while modal is animating out
    }
  }
)

const handleAfterLeave = () => {
  if (!open.value) {
    if (!isStackedChild.value) {
      decrementActiveModals()
      if (getActiveModalsCount() === 0) {
        unlockScroll()
      }
    }
    if (previouslyFocusedEl && typeof previouslyFocusedEl.focus === 'function') {
      previouslyFocusedEl.focus({ preventScroll: true })
      previouslyFocusedEl = null
    }
  }
}

onMounted(() => {
  if (open.value && typeof document !== 'undefined') {
    previouslyFocusedEl = document.activeElement as HTMLElement | null
    isExpanded.value = false
    pushModalStack()
    if (isStackedChild.value) {
      parentModal!.registerChildStack(titleId, closeTopmostOrSelf)
    }
    document.addEventListener('keydown', handleKeydown)
    if (!isStackedChild.value) {
      const activeCount = getActiveModalsCount()
      if (activeCount === 0) {
        lockScroll()
      }
      incrementActiveModals()
    }
  }
})

onBeforeUnmount(() => {
  if (shakeTimeout) clearTimeout(shakeTimeout)
  removeModalStack()
  if (isStackedChild.value) {
    parentModal!.unregisterChildStack(titleId)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', handleKeydown)
  }
  if (open.value && !isStackedChild.value) {
    decrementActiveModals()
    if (getActiveModalsCount() === 0) {
      unlockScroll()
    }
  }
})

defineExpose({
  bodyRef,
  scrollToTop
})
</script>

<style scoped>
@keyframes modal-shake {

  0%,
  100% {
    transform: scale(1);
  }

  25% {
    transform: scale(1.015);
  }

  60% {
    transform: scale(0.992);
  }
}

.modal-shake {
  animation: modal-shake 260ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

@media (max-width: 639px) {
  .ui-modal-footer > :deep(button),
  .ui-modal-footer > :deep(a),
  .ui-modal-footer > :deep(.flex) > button,
  .ui-modal-footer > :deep(.flex) > a {
    flex: 1 1 0%;
  }

  .ui-modal-footer > :deep(.flex) {
    width: 100%;
  }
}
</style>