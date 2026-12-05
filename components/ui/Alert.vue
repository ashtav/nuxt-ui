<template>
  <Transition
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div
      v-if="visible"
      role="alert"
      class="relative overflow-hidden flex items-start gap-3.5 rounded-2xl border p-3.5 sm:p-4 text-sm transition-all shadow-2xs"
      :class="containerClasses"
    >
      <!-- Left Accent Strip -->
      <span class="absolute inset-y-0 left-0 w-1" :class="accentBarClasses" />

      <!-- Icon Badge -->
      <div
        v-if="resolvedIcon"
        class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
        :class="iconBoxClasses"
      >
        <Icon :name="resolvedIcon" class="text-base" />
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0 py-0.5 space-y-0.5">
        <p v-if="title" class="text-[13px] font-bold leading-snug" :class="titleClasses">
          {{ title }}
        </p>
        <div v-if="description || $slots.default" class="text-xs leading-relaxed" :class="descClasses">
          <slot>{{ description }}</slot>
        </div>
        <div v-if="$slots.actions" class="pt-2 flex items-center gap-2">
          <slot name="actions" />
        </div>
      </div>

      <!-- Closable Button -->
      <button
        v-if="closable"
        type="button"
        class="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        aria-label="Dismiss"
        @click="handleClose"
      >
        <Icon name="cancel-01" class="text-xs" />
      </button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

const props = withDefaults(defineProps<{
  title?: string
  description?: string
  variant?: AlertVariant
  icon?: string
  closable?: boolean
}>(), {
  title: '',
  description: '',
  variant: 'info',
  icon: '',
  closable: false
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const visible = ref(true)
const handleClose = () => {
  visible.value = false
  emit('close')
}

const resolvedIcon = computed(() => {
  if (props.icon) return props.icon
  const icons: Record<AlertVariant, string> = {
    info: 'information-circle',
    success: 'checkmark-circle-02',
    warning: 'alert-02',
    danger: 'cancel-circle'
  }
  return icons[props.variant]
})

const containerClasses = computed(() => {
  const map: Record<AlertVariant, string> = {
    info: 'bg-white dark:bg-theme-card border-blue-200/80 dark:border-blue-500/25',
    success: 'bg-white dark:bg-theme-card border-emerald-200/80 dark:border-emerald-500/25',
    warning: 'bg-white dark:bg-theme-card border-amber-200/80 dark:border-amber-500/25',
    danger: 'bg-white dark:bg-theme-card border-rose-200/80 dark:border-rose-500/25'
  }
  return map[props.variant]
})

const accentBarClasses = computed(() => {
  const map: Record<AlertVariant, string> = {
    info: 'bg-blue-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500'
  }
  return map[props.variant]
})

const iconBoxClasses = computed(() => {
  const map: Record<AlertVariant, string> = {
    info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    danger: 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
  }
  return map[props.variant]
})

const titleClasses = computed(() => 'text-slate-900 dark:text-white')
const descClasses = computed(() => 'text-slate-500 dark:text-slate-400')
</script>

