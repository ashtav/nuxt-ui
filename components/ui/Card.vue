<template>
  <div class="relative group flex flex-col" :class="variant === 'stacked' ? 'mb-2.5' : ''">
    <!-- Stacked background layers -->
    <template v-if="variant === 'stacked'">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-3 -bottom-2.5 h-6 rounded-b-theme-card border border-theme-border bg-theme-card/60 transition-transform duration-200"
        :class="hoverable ? 'group-hover:translate-y-0.5' : ''"
      />
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-1.5 -bottom-1.5 h-6 rounded-b-theme-card border border-theme-border bg-theme-card/85 transition-transform duration-200"
        :class="hoverable ? 'group-hover:translate-y-px' : ''"
      />
    </template>

    <!-- Floating Top / Edge Ribbon (sits outside overflow-hidden so folded ear & overhang render cleanly) -->
    <div
      v-if="hasRibbon && resolvedRibbonVariant !== 'corner'"
      aria-hidden="true"
      class="pointer-events-none absolute z-20 select-none"
      :class="[
        resolvedRibbonVariant === 'top'
          ? (ribbonPosition === 'top-left' ? '-top-[6px] left-4' : '-top-[6px] right-4')
          : (ribbonPosition === 'top-left' ? 'top-4 -left-[6px]' : 'top-4 -right-[6px]')
      ]"
    >
      <!-- 3D Folded Ear -->
      <span
        class="absolute w-[6px] h-[6px] brightness-75"
        :class="[
          ribbonColorClass,
          resolvedRibbonVariant === 'top'
            ? (ribbonPosition === 'top-left'
              ? 'top-0 -right-[6px] [clip-path:polygon(0_0,0_100%,100%_100%)]'
              : 'top-0 -left-[6px] [clip-path:polygon(100%_0,100%_100%,0_100%)]')
            : (ribbonPosition === 'top-left'
              ? '-top-[6px] left-0 [clip-path:polygon(100%_0,0_100%,100%_100%)]'
              : '-top-[6px] right-0 [clip-path:polygon(0_0,0_100%,100%_100%)]')
        ]"
      />
      <!-- Ribbon Pill -->
      <div
        class="relative shadow-sm flex items-center justify-center gap-1 font-bold uppercase tracking-wider"
        :class="[
          ribbonColorClass,
          resolvedRibbonVariant === 'top'
            ? 'px-2.5 py-2 rounded-b-md min-w-[34px] text-[10px]'
            : (ribbonPosition === 'top-left'
              ? 'px-2.5 py-1.5 rounded-r-md text-[10px] leading-none'
              : 'px-2.5 py-1.5 rounded-l-md text-[10px] leading-none')
        ]"
      >
        <slot name="ribbon">
          <Icon v-if="ribbonIcon" :name="ribbonIcon" :size="resolvedRibbonVariant === 'top' ? 'sm' : 'xs'" />
          <span v-if="resolvedRibbonText">{{ resolvedRibbonText }}</span>
        </slot>
      </div>
    </div>

    <!-- Main Card Surface -->
    <div
      class="relative z-10 flex-1 flex flex-col rounded-theme-card border border-theme-border bg-theme-card overflow-hidden transition-colors"
      :class="hoverable ? 'hover:border-theme-primary/40' : ''"
    >
      <!-- Corner Diagonal Ribbon -->
      <div
        v-if="hasRibbon && resolvedRibbonVariant === 'corner'"
        aria-hidden="true"
        class="pointer-events-none absolute top-0 w-24 h-24 overflow-hidden z-20"
        :class="ribbonPosition === 'top-left' ? 'left-0' : 'right-0'"
      >
        <span
          class="absolute top-[18px] w-[124px] py-1 text-center text-[10px] font-bold uppercase tracking-wider shadow-sm select-none flex items-center justify-center gap-1"
          :class="[
            ribbonPosition === 'top-left' ? '-left-[30px] -rotate-45' : '-right-[30px] rotate-45',
            ribbonColorClass
          ]"
        >
          <slot name="ribbon">
            <Icon v-if="ribbonIcon" :name="ribbonIcon" size="xs" />
            <span v-if="resolvedRibbonText">{{ resolvedRibbonText }}</span>
          </slot>
        </span>
      </div>

      <!-- Header -->
      <div
        v-if="title || subtitle || $slots.header || $slots.actions || visibleActions.length"
        class="flex items-start justify-between gap-3 px-5 py-4 border-b border-theme-border"
        :class="[
          hasRibbon && ribbonPosition === 'top-left' ? 'pl-14' : '',
          hasRibbon && ribbonPosition === 'top-right' && (resolvedRibbonVariant !== 'corner' || visibleActions.length || $slots.actions) ? 'pr-16' : ''
        ]"
      >
        <div class="min-w-0 flex-1">
          <slot name="header">
            <h3 v-if="title" class="text-sm font-bold text-slate-900 dark:text-white truncate">{{ title }}</h3>
            <p v-if="subtitle" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ subtitle }}</p>
          </slot>
        </div>

        <!-- Header Actions (UiModal-compatible actions prop + #actions slot) -->
        <div v-if="visibleActions.length || $slots.actions" class="flex items-center gap-2 shrink-0">
          <template v-for="(action, index) in visibleActions" :key="index">
            <!-- Action with Dropdown Menu -->
            <UiDropdownMenu
              v-if="(action.children && action.children.length > 0) || (action.options && action.options.length > 0)"
              :options="action.children || action.options || []"
              align="right"
              teleport
            >
              <UiTooltip :content="action.tooltip || (!action.label ? action.label : undefined)" position="top">
                <button
                  type="button"
                  :disabled="action.disabled"
                  class="inline-flex h-7 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
                  :class="getActionButtonClass(action)"
                >
                  <Icon v-if="action.icon" :name="action.icon" class="text-[14px]" />
                  <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
                </button>
              </UiTooltip>
            </UiDropdownMenu>

            <!-- Standard Action Button -->
            <UiTooltip
              v-else
              :content="action.tooltip || (!action.label ? action.label : undefined)"
              position="top"
            >
              <button
                type="button"
                :disabled="action.disabled"
                @click="action.onclick ? action.onclick($event) : (action.onClick ? action.onClick($event) : undefined)"
                class="inline-flex h-7 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:cursor-not-allowed disabled:opacity-50"
                :class="getActionButtonClass(action)"
              >
                <Icon v-if="action.icon" :name="action.icon" class="text-[14px]" />
                <span v-if="action.label" class="leading-none text-xs">{{ action.label }}</span>
              </button>
            </UiTooltip>
          </template>

          <slot name="actions" />
        </div>
      </div>

      <!-- Body -->
      <div :class="[bodyClass || (noPadding ? '' : 'p-5'), 'flex-1']">
        <slot />
      </div>

      <!-- Footer -->
      <div
        v-if="visibleFooterActions.length"
        :class="footerClass || 'border-t border-theme-border bg-theme-card flex items-stretch divide-x divide-theme-border'"
      >
        <template v-for="(action, index) in visibleFooterActions" :key="index">
          <NuxtLink
            v-if="action.to && !action.disabled"
            :to="action.to"
            :target="action.target"
            class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-theme-primary select-none"
            :class="getFooterActionClass(action)"
            @click="action.onclick ? action.onclick($event) : (action.onClick ? action.onClick($event) : undefined)"
          >
            <Icon
              v-if="action.icon"
              :name="action.icon"
              class="text-[16px] shrink-0"
              :class="getFooterActionIconClass(action)"
            />
            <span>{{ action.label }}</span>
          </NuxtLink>

          <a
            v-else-if="action.href && !action.disabled"
            :href="action.href"
            :target="action.target"
            :rel="action.rel || (action.target === '_blank' ? 'noopener noreferrer' : undefined)"
            class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-theme-primary select-none"
            :class="getFooterActionClass(action)"
            @click="action.onclick ? action.onclick($event) : (action.onClick ? action.onClick($event) : undefined)"
          >
            <Icon
              v-if="action.icon"
              :name="action.icon"
              class="text-[16px] shrink-0"
              :class="getFooterActionIconClass(action)"
            />
            <span>{{ action.label }}</span>
          </a>

          <button
            v-else
            type="button"
            :disabled="action.disabled"
            class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-theme-primary disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none"
            :class="getFooterActionClass(action)"
            @click="action.onclick ? action.onclick($event) : (action.onClick ? action.onClick($event) : undefined)"
          >
            <Icon
              v-if="action.icon"
              :name="action.icon"
              class="text-[16px] shrink-0"
              :class="getFooterActionIconClass(action)"
            />
            <span>{{ action.label }}</span>
          </button>
        </template>
      </div>

      <div
        v-else-if="$slots.footer"
        :class="[
          footerVariant === 'split'
            ? (footerClass || 'ui-card-footer-split border-t border-theme-border bg-theme-card flex items-stretch divide-x divide-theme-border')
            : (footerClass || 'px-5 py-3.5 border-t border-theme-border bg-theme-app/60 flex items-center justify-end gap-2')
        ]"
      >
        <slot name="footer" />
      </div>

      <!-- Bottom Progress Bar -->
      <div
        v-if="hasProgress"
        role="progressbar"
        :aria-valuenow="clampedProgress"
        aria-valuemin="0"
        aria-valuemax="100"
        class="w-full h-1 bg-theme-border/60 overflow-hidden"
      >
        <div
          class="h-full transition-all duration-300 ease-out"
          :class="progressColorClass"
          :style="{ width: `${clampedProgress}%` }"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import type { DropdownItem } from './DropdownMenu.vue'
import UiDropdownMenu from './DropdownMenu.vue'
import UiTooltip from './Tooltip.vue'

export interface CardAction {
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

export interface CardFooterAction {
  label: string
  icon?: string
  href?: string
  to?: string
  target?: string
  rel?: string
  variant?: 'default' | 'primary' | 'danger'
  onclick?: (event: MouseEvent) => void
  onClick?: (event: MouseEvent) => void
  disabled?: boolean
  show?: boolean
}

export type CardVariant = 'default' | 'stacked' | 'ribbon'
export type CardRibbonVariant = 'top' | 'end' | 'corner'
export type CardFooterVariant = 'default' | 'split'
export type CardAccentColor = 'primary' | 'emerald' | 'blue' | 'amber' | 'rose' | 'violet' | 'slate'

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  variant?: CardVariant
  actions?: CardAction[]
  footerActions?: CardFooterAction[]
  footerVariant?: CardFooterVariant
  hoverable?: boolean
  noPadding?: boolean
  ribbonText?: string
  ribbonIcon?: string
  ribbonVariant?: CardRibbonVariant
  ribbonColor?: CardAccentColor
  ribbonPosition?: 'top-right' | 'top-left'
  progress?: number | null
  progressColor?: CardAccentColor
  bodyClass?: string
  footerClass?: string
}>(), {
  title: '',
  subtitle: '',
  variant: 'default',
  actions: () => [],
  footerActions: () => [],
  footerVariant: 'default',
  hoverable: false,
  noPadding: false,
  ribbonText: '',
  ribbonIcon: '',
  ribbonVariant: undefined,
  ribbonColor: 'primary',
  ribbonPosition: 'top-right',
  progress: null,
  progressColor: 'primary',
  bodyClass: '',
  footerClass: ''
})

const slots = useSlots()

const visibleActions = computed(() => props.actions.filter((action) => action.show !== false))
const visibleFooterActions = computed(() => props.footerActions.filter((action) => action.show !== false))

const hasRibbon = computed(() => props.variant === 'ribbon' || Boolean(props.ribbonText) || Boolean(props.ribbonIcon) || Boolean(slots.ribbon))

const resolvedRibbonVariant = computed<CardRibbonVariant>(() => {
  if (props.ribbonVariant) return props.ribbonVariant
  if (props.ribbonIcon && !props.ribbonText) return 'top'
  return 'end'
})

const resolvedRibbonText = computed(() => {
  if (props.ribbonText) return props.ribbonText
  if (props.ribbonIcon) return ''
  return 'Featured'
})

const accentColorMap: Record<CardAccentColor, string> = {
  primary: 'bg-theme-primary text-white',
  emerald: 'bg-emerald-600 text-white',
  blue: 'bg-blue-600 text-white',
  amber: 'bg-amber-500 text-white',
  rose: 'bg-rose-600 text-white',
  violet: 'bg-violet-600 text-white',
  slate: 'bg-slate-700 text-white dark:bg-slate-600'
}

const ribbonColorClass = computed(() => accentColorMap[props.ribbonColor] || accentColorMap.primary)

const hasProgress = computed(() => props.progress !== null && props.progress !== undefined && !Number.isNaN(Number(props.progress)))

const clampedProgress = computed(() => {
  const n = Number(props.progress ?? 0)
  return Math.min(100, Math.max(0, n))
})

const progressColorClass = computed(() => accentColorMap[props.progressColor] || accentColorMap.primary)

function getActionButtonClass(action: CardAction) {
  if (action.variant === 'primary') {
    return 'px-3 gap-1.5 rounded-theme-btn text-xs font-semibold bg-theme-primary hover:bg-theme-primary-hover text-white cursor-pointer shadow-xs'
  }
  if (action.label) {
    return 'px-2.5 gap-1.5 rounded-theme-btn text-xs font-semibold bg-theme-app hover:bg-theme-hover text-slate-700 dark:text-slate-200 border border-theme-border cursor-pointer'
  }
  if (action.variant === 'danger') {
    return 'w-7 rounded-theme-btn text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer'
  }
  return 'w-7 rounded-theme-btn text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-theme-hover cursor-pointer'
}

function getFooterActionClass(action: CardFooterAction) {
  if (action.variant === 'primary') {
    return 'text-theme-primary hover:bg-theme-primary/10'
  }
  if (action.variant === 'danger') {
    return 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30'
  }
  return 'text-slate-700 dark:text-slate-200 hover:bg-theme-hover'
}

function getFooterActionIconClass(action: CardFooterAction) {
  if (action.variant === 'primary' || action.variant === 'danger') {
    return 'text-current'
  }
  return 'text-slate-400 dark:text-slate-400'
}
</script>

<style scoped>
.ui-card-footer-split :deep(> a),
.ui-card-footer-split :deep(> button) {
  flex: 1 1 0%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 0;
  border-top: 0;
  border-right: 0;
  border-bottom: 0;
  background-color: transparent;
  transition: background-color 150ms ease, color 150ms ease;
  cursor: pointer;
}

.ui-card-footer-split :deep(> a:hover),
.ui-card-footer-split :deep(> button:hover:not(:disabled)) {
  background-color: var(--theme-hover, rgba(148, 163, 184, 0.12));
}
</style>
