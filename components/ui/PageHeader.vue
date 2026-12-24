<template>
  <div
    v-if="!(hideHeaderRowOnMobile && isMobileViewport)"
    class="flex flex-col md:flex-row md:items-center justify-between gap-4"
  >
    <!-- Left side: Icon, Title & Subtitle -->
    <div :class="hideTitleOnMobile ? 'hidden md:block' : ''">
      <h1 class="text-xl tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
        <span v-if="icon" class="hidden md:inline-flex items-center shrink-0">
          <Icon :name="`hgi-${icon}`" />
        </span>
        <slot name="title">
          <span class="font-semibold">
            {{ title }}
          </span>
        </slot>
      </h1>
      <p v-if="subtitle" class="hidden sm:block text-sm text-slate-500 dark:text-slate-400 mt-1">
        <slot name="subtitle">
          {{ subtitle }}
        </slot>
      </p>
    </div>

    <!-- Right side: Actions (FAB items hidden on mobile, shown via teleported FAB) -->
    <div class="flex items-center gap-3">
      <slot name="actions">
        <template v-for="(action, index) in actions" :key="index">
          <template v-if="action.show !== false">
            <!-- Dropdown Menu Action (if children exist) -->
            <UiDropdownMenu v-if="action.children && action.children.length > 0" :options="action.children"
              align="right" width="w-48" teleport v-slot="{ open }">
              <button type="button" :disabled="action.disabled || action.loading" :class="[
                'h-9 rounded-lg transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2',
                getPaddingClasses(action),
                getVariantClasses(action.variant),
                action.class || ''
              ]">
                <svg v-if="action.loading" class="animate-spin h-3.5 w-3.5 text-current flex-shrink-0" fill="none"
                  viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <Icon v-else-if="action.icon" :name="action.icon"
                  :class="['flex-shrink-0', action.variant === 'secondary' ? 'text-slate-500 dark:text-slate-455' : '']" />
                <span :class="[getLabelClasses(action), 'truncate max-w-[120px] py-1']">{{ action.label }}</span>
                <span v-if="action.badge !== undefined && Number(action.badge) > 0"
                  class="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-extrabold text-white animate-pulse flex-shrink-0">
                  {{ action.badge }}
                </span>
                <Icon name="arrow-down-01" class="text-xs transition-transform duration-200 shrink-0"
                  :class="open ? 'rotate-180' : ''" />
              </button>
            </UiDropdownMenu>

            <!-- Standard Single Button Action -->
            <!-- fab: hidden on mobile (rendered as FAB via Teleport), shown on md+ -->
            <button v-else type="button" :disabled="action.disabled || action.loading" @click="action.onClick" :class="[
              'h-9 rounded-lg transition-all items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2',
              isActionFab(action) ? 'hidden md:flex' : 'flex',
              getPaddingClasses(action),
              getVariantClasses(action.variant),
              action.class || ''
            ]">
              <svg v-if="action.loading" class="animate-spin h-3.5 w-3.5 text-current flex-shrink-0" fill="none"
                viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <Icon v-else-if="action.icon" :name="action.icon"
                :class="['flex-shrink-0', action.variant === 'secondary' ? 'text-slate-500 dark:text-slate-455' : '']" />
              <span :class="[getLabelClasses(action), 'truncate max-w-[120px] py-1']">{{ action.label }}</span>
              <span v-if="action.badge !== undefined && Number(action.badge) > 0"
                class="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-extrabold text-white animate-pulse flex-shrink-0">
                {{ action.badge }}
              </span>
            </button>
          </template>
        </template>
      </slot>
    </div>
  </div>

  <!-- FAB: Teleported to body, fixed bottom-right, mobile only (hidden md+), KeepAlive-aware -->
  <Teleport to="body" v-if="isMounted && isActive && fabActions.length > 0">
    <!-- Single FAB -->
    <template v-if="fabActions.length === 1">
      <button
        type="button"
        :disabled="fabActions[0]!.disabled || fabActions[0]!.loading"
        @click="fabActions[0]!.onClick"
        :title="fabActions[0]!.label"
        :aria-label="fabActions[0]!.label"
        :style="getFabPositionStyle(fabActions[0]!.safeArea !== false)"
        :class="[
          'md:hidden fixed right-5 z-30 w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2',
          getVariantClasses(fabActions[0]!.variant),
          fabActions[0]!.class || ''
        ]"
      >
        <svg v-if="fabActions[0]!.loading" class="animate-spin h-5 w-5 text-current flex-shrink-0" fill="none"
          viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <Icon v-else-if="fabActions[0]!.icon" :name="fabActions[0]!.icon" class="text-xl flex-shrink-0" />
      </button>
    </template>

    <!-- Multi-Action Speed Dial FAB (radial spread) -->
    <template v-else>
      <!-- Subtle Backdrop when expanded -->
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="fabExpanded"
          class="md:hidden fixed inset-0 z-30 bg-slate-950/60 dark:bg-black/75"
          @click="fabExpanded = false"
        />
      </Transition>

      <!-- Speed Dial Anchor Container -->
      <div
        class="md:hidden fixed right-5 z-40"
        :style="getFabPositionStyle(fabSafeArea)"
      >
        <!-- Radial Circular Action Buttons -->
        <button
          v-for="(action, idx) in fabActions"
          :key="`fab-dial-${idx}`"
          type="button"
          :disabled="action.disabled || action.loading"
          :title="action.label"
          :aria-label="action.label"
          @click="handleDialAction(action, $event)"
          :style="getDialButtonStyle(idx, fabActions.length)"
          class="absolute right-1 bottom-1 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2"
          :class="[
            fabExpanded ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-50 pointer-events-none',
            getVariantClasses(action.variant),
            action.class || ''
          ]"
        >
          <svg v-if="action.loading" class="animate-spin h-4 w-4 text-current flex-shrink-0" fill="none"
            viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <Icon v-else-if="action.icon" :name="action.icon" class="text-lg flex-shrink-0" />
          <span
            v-if="action.badge !== undefined && Number(action.badge) > 0"
            class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-extrabold text-white"
          >
            {{ action.badge }}
          </span>
        </button>

        <!-- Main Speed Dial Trigger FAB -->
        <button
          type="button"
          :aria-expanded="fabExpanded"
          aria-label="Toggle actions"
          @click="fabExpanded = !fabExpanded"
          class="relative z-10 w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-transform duration-200 active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 bg-theme-primary hover:bg-theme-primary-hover focus:ring-theme-primary text-white"
        >
          <Icon
            :name="fabExpanded ? 'cancel-01' : fabIcon"
            class="text-xl flex-shrink-0 transition-transform duration-200"
            :class="fabExpanded ? 'rotate-90' : 'rotate-0'"
          />
        </button>
      </div>
    </template>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, inject, watch, onMounted, onActivated, onDeactivated, onBeforeUnmount } from 'vue'
import type { PropType } from 'vue'

const isMounted = ref(false)
const isActive = ref(true)
const fabExpanded = ref(false)
const isMobileViewport = ref(false)
let mobileMq: MediaQueryList | null = null
const onMobileMqChange = (e: MediaQueryListEvent) => {
  isMobileViewport.value = e.matches
}
onMounted(() => {
  isMounted.value = true
  if (typeof window !== 'undefined') {
    mobileMq = window.matchMedia('(max-width: 767px)')
    isMobileViewport.value = mobileMq.matches
    mobileMq.addEventListener('change', onMobileMqChange)
  }
})
onBeforeUnmount(() => {
  mobileMq?.removeEventListener('change', onMobileMqChange)
  registerFab?.(false)
})
onActivated(() => {
  isActive.value = true
})
onDeactivated(() => {
  isActive.value = false
  fabExpanded.value = false
})

export interface HeaderAction {
  label: string
  icon?: string
  variant?: 'primary' | 'secondary' | 'danger' | 'warning' | 'success'
  class?: string
  onClick?: (event?: MouseEvent) => void
  show?: boolean
  disabled?: boolean
  loading?: boolean
  badge?: number | string
  iconOnly?: boolean
  responsive?: boolean
  children?: any[]
  fab?: boolean
  safeArea?: boolean
}

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
  actions: {
    type: Array as PropType<HeaderAction[]>,
    default: () => []
  },
  fab: {
    type: Boolean,
    default: false
  },
  fabIcon: {
    type: String,
    default: 'menu-09'
  },
  /** Extra bottom offset added on top of default 1.5rem + env(safe-area-inset-bottom) (e.g. 64 or '4rem' when a bottom nav exists) */
  fabBottom: {
    type: [String, Number] as PropType<string | number>,
    default: 0
  },
  hideTitleOnMobile: {
    type: Boolean,
    default: false
  }
})

const isActionFab = (action: HeaderAction) => action.fab ?? props.fab

const fabActions = computed(() =>
  props.actions.filter(a => a.show !== false && isActionFab(a))
)

const hasInlineMobileActions = computed(() =>
  props.actions.some(a => a.show !== false && ((a.children && a.children.length > 0) || !isActionFab(a)))
)

const hideHeaderRowOnMobile = computed(() =>
  props.hideTitleOnMobile && !hasInlineMobileActions.value
)

const fabSafeArea = computed(() =>
  fabActions.value.every(a => a.safeArea !== false)
)

const getFabPositionStyle = (withSafeArea: boolean) => {
  const extra = typeof props.fabBottom === 'number'
    ? `${props.fabBottom}px`
    : (props.fabBottom || '0px')
  const safeAreaPart = withSafeArea ? ' + env(safe-area-inset-bottom, 0px)' : ''
  return {
    bottom: `calc(1.5rem${safeAreaPart} + ${extra})`
  }
}

const handleDialAction = (action: HeaderAction, event: MouseEvent) => {
  fabExpanded.value = false
  action.onClick?.(event)
}

// Quarter-circle radial spread from bottom-right (-90 deg straight up to -180 deg straight left)
const getDialButtonStyle = (idx: number, total: number) => {
  if (!fabExpanded.value) {
    return {
      transform: 'translate3d(0px, 0px, 0px)',
      transitionDelay: `${(total - 1 - idx) * 25}ms`
    }
  }
  const startAngle = total === 2 ? -95 : -90
  const endAngle = total === 2 ? -165 : -180
  const step = total > 1 ? (endAngle - startAngle) / (total - 1) : 0
  const angleRad = ((startAngle + step * idx) * Math.PI) / 180
  const radius = total <= 3 ? 78 : 88 + (total - 3) * 10
  const x = Math.round(Math.cos(angleRad) * radius)
  const y = Math.round(Math.sin(angleRad) * radius)
  return {
    transform: `translate3d(${x}px, ${y}px, 0px)`,
    transitionDelay: `${idx * 35}ms`
  }
}

// Notify parent UiPageContainer so it adds extra mobile bottom padding above the FAB
const registerFab = inject<((active: boolean) => void) | null>('uiPageContainerRegisterFab', null)
watch(
  () => fabActions.value.length > 0 && isActive.value,
  (active) => {
    registerFab?.(active)
  },
  { immediate: true }
)

const getPaddingClasses = (action: HeaderAction) => {
  const hasIcon = action.icon || action.loading
  if (!hasIcon) return 'px-4'
  if (action.iconOnly) return 'px-2.5'
  if (action.responsive === true) return 'px-2.5 md:px-4'
  return 'px-4'
}

const getLabelClasses = (action: HeaderAction) => {
  if (action.iconOnly) return 'hidden'
  if (action.responsive === true && (action.icon || action.loading)) return 'hidden md:inline-block'
  return 'inline-block'
}

const getVariantClasses = (variant?: 'primary' | 'secondary' | 'danger' | 'warning' | 'success') => {
  const styles: Record<string, string> = {
    primary: 'bg-theme-primary hover:bg-theme-primary-hover focus:ring-theme-primary text-white shadow-sm',
    secondary: 'bg-white hover:bg-slate-50 dark:bg-theme-card dark:hover:bg-theme-hover border border-slate-200 dark:border-theme-border text-slate-700 dark:text-slate-200 shadow-sm',
    danger: 'bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 focus:ring-red-500 text-white shadow-sm',
    warning: 'bg-amber-500 hover:bg-amber-600 dark:bg-amber-500 dark:hover:bg-amber-600 focus:ring-amber-500 text-white shadow-sm',
    success: 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 focus:ring-emerald-500 text-white shadow-sm'
  }
  return styles[variant || 'primary'] || styles.primary
}
</script>
