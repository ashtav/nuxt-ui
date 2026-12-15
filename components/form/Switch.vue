<template>
  <div
    class="inline-flex flex-col gap-1 shrink-0"
    :class="position === 'right' ? 'w-full' : 'w-fit'"
  >
    <label
      class="switch-root relative inline-flex items-center select-none group"
      :class="[
        position === 'right' ? 'w-full justify-between gap-6' : 'w-fit self-start gap-2.5',
        (disabled || loading) ? 'pointer-events-none' : 'cursor-pointer',
        disabled ? 'opacity-50' : (loading ? 'opacity-80' : ''),
        isPressed ? 'is-pressed' : ''
      ]"
      @pointerdown="handlePressStart"
      @pointerup="handlePressEnd"
      @pointercancel="handlePressCancel"
      @pointerleave="handlePressCancel"
      @touchstart.passive="handlePressStart"
      @touchend="handlePressEnd"
      @touchcancel="handlePressCancel"
    >
      <!-- Text / Icon Block (rendered before switch when position === 'right') -->
      <div
        v-if="position === 'right' && (label || subtitle || icon || $slots.default || $slots.icon)"
        class="flex items-center gap-3 min-w-0 flex-1"
      >
        <slot name="icon">
          <Icon
            v-if="icon"
            :name="icon"
            class="text-lg text-slate-400 dark:text-slate-500 shrink-0"
          />
        </slot>
        <div class="flex flex-col min-w-0">
          <span
            v-if="label || $slots.default"
            class="select-none leading-snug break-words"
            :class="subtitle ? 'text-sm font-semibold text-slate-900 dark:text-white' : 'text-xs font-medium text-slate-700 dark:text-slate-300'"
          >
            <slot>{{ label }}</slot>
          </span>
          <span
            v-if="subtitle"
            class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed select-none break-words"
          >
            {{ subtitle }}
          </span>
        </div>
      </div>

      <div class="relative shrink-0 flex items-center">
        <input
          type="checkbox"
          v-model="modelValue"
          :disabled="disabled || loading"
          class="sr-only peer"
        />
        <!-- Track -->
        <div
          class="switch-track relative w-10 h-5.5 rounded-full bg-slate-200 dark:bg-theme-hover border peer-checked:bg-theme-primary peer-checked:border-theme-primary peer-focus-visible:ring-2 peer-focus-visible:ring-theme-primary/35 peer-focus-visible:ring-offset-1 dark:peer-focus-visible:ring-offset-theme-app"
          :class="error ? 'border-red-500 dark:border-red-500 ring-1 ring-red-500/30' : 'border-slate-300/60 dark:border-theme-border'"
        >
        <!-- Single Persistent Thumb Wrapper (preserves spring slide animation) -->
        <span
          class="switch-thumb absolute top-0.5 left-0.5 h-4 w-4 rounded-full flex items-center justify-center"
          :class="[
            modelValue ? 'is-checked' : '',
            showSpinner ? 'is-loading' : 'bg-white shadow-sm'
          ]"
        >
          <svg
            v-if="showSpinner"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            class="h-3.5 w-3.5 animate-spin"
            :class="modelValue ? 'text-white' : 'text-theme-primary'"
          >
            <circle class="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" />
            <path class="opacity-95" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V1C5.925 1 1 5.925 1 12h3Z" />
          </svg>
        </span>
      </div>
    </div>
      <!-- Text / Icon Block (rendered after switch when position === 'left') -->
      <div
        v-if="position !== 'right' && (label || subtitle || icon || $slots.default || $slots.icon)"
        class="flex items-center gap-2.5 min-w-0"
      >
        <slot name="icon">
          <Icon
            v-if="icon"
            :name="icon"
            class="text-base text-slate-400 dark:text-slate-500 shrink-0"
          />
        </slot>
        <div class="flex flex-col min-w-0">
          <span
            v-if="label || $slots.default"
            class="select-none leading-snug break-words"
            :class="subtitle ? 'text-sm font-semibold text-slate-900 dark:text-white' : 'text-xs font-medium text-slate-700 dark:text-slate-300'"
          >
            <slot>{{ label }}</slot>
          </span>
          <span
            v-if="subtitle"
            class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed select-none break-words"
          >
            {{ subtitle }}
          </span>
        </div>
      </div>
    </label>
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 font-normal">
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'

interface Props {
  disabled?: boolean
  loading?: boolean
  label?: string
  subtitle?: string
  icon?: string
  position?: 'left' | 'right'
  error?: string | boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false,
  label: '',
  subtitle: '',
  icon: '',
  position: 'left',
  error: false
})

const modelValue = defineModel<boolean>({ default: false })

const isPressed = ref(false)
let pressStartedAt = 0
let pressReleaseTimer: ReturnType<typeof setTimeout> | null = null

const clearPressTimer = () => {
  if (pressReleaseTimer) {
    clearTimeout(pressReleaseTimer)
    pressReleaseTimer = null
  }
}

const handlePressStart = () => {
  if (props.disabled || props.loading) return
  clearPressTimer()
  pressStartedAt = Date.now()
  isPressed.value = true
}

const handlePressEnd = () => {
  if (!isPressed.value) return
  clearPressTimer()
  const elapsed = Date.now() - pressStartedAt
  const minHoldMs = 90
  if (elapsed < minHoldMs) {
    pressReleaseTimer = setTimeout(() => {
      isPressed.value = false
    }, minHoldMs - elapsed)
  } else {
    isPressed.value = false
  }
}

const handlePressCancel = () => {
  clearPressTimer()
  isPressed.value = false
}

// Delay spinner slightly when loading starts so the thumb finishes sliding first
const showSpinner = ref(props.loading)
let spinnerTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => props.loading,
  (isLoading) => {
    if (spinnerTimer) {
      clearTimeout(spinnerTimer)
      spinnerTimer = null
    }
    if (isLoading) {
      spinnerTimer = setTimeout(() => {
        showSpinner.value = true
      }, 240)
    } else {
      showSpinner.value = false
    }
  }
)

onBeforeUnmount(() => {
  if (spinnerTimer) clearTimeout(spinnerTimer)
  clearPressTimer()
})
</script>

<style scoped>
.switch-root {
  -webkit-tap-highlight-color: transparent;
}
.switch-track {
  height: 1.375rem; /* 22px */
  transition:
    background-color 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease;
}

.switch-thumb {
  will-change: transform, width;
  box-shadow:
    0 1px 3px rgb(15 23 42 / 0.22),
    0 1px 1px rgb(15 23 42 / 0.12);
  transition:
    transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
    width 0.22s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.25s ease;
}

.switch-thumb.is-loading {
  background-color: transparent;
  box-shadow: none;
}

/* Checked position with spring bounce overshoot */
.switch-thumb.is-checked {
  transform: translateX(1.125rem); /* 18px */
}

/* Liquid stretch when pressed (unchecked -> stretches right) */
.switch-root:active .switch-thumb:not(.is-checked),
.switch-root.is-pressed .switch-thumb:not(.is-checked) {
  width: 1.375rem; /* 22px */
}

/* Liquid stretch when pressed (checked -> anchors right & stretches left) */
.switch-root:active .switch-thumb.is-checked,
.switch-root.is-pressed .switch-thumb.is-checked {
  width: 1.375rem; /* 22px */
  transform: translateX(0.75rem); /* 12px */
}

/* Subtle hover lift */
.switch-root:hover .switch-thumb {
  box-shadow:
    0 2px 5px rgb(15 23 42 / 0.26),
    0 1px 2px rgb(15 23 42 / 0.14);
}

@media (prefers-reduced-motion: reduce) {
  .switch-track,
  .switch-thumb {
    transition-duration: 0.01ms !important;
  }
}
</style>
