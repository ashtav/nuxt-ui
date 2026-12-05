<template>
  <div
    class="w-full flex flex-col items-center justify-center text-center"
    :class="compact ? 'py-8 px-4' : 'py-12 px-6'"
  >
    <!-- Icon Badge -->
    <div
      class="rounded-2xl bg-slate-100 dark:bg-theme-input border border-slate-200/80 dark:border-theme-border flex items-center justify-center text-slate-400 dark:text-slate-500 mb-4"
      :class="compact ? 'w-11 h-11' : 'w-14 h-14'"
    >
      <slot name="icon">
        <Icon :name="icon" :class="compact ? 'text-xl' : 'text-2xl'" />
      </slot>
    </div>

    <!-- Title & Description -->
    <h3 class="font-bold text-slate-900 dark:text-white" :class="compact ? 'text-sm' : 'text-base'">
      {{ title }}
    </h3>
    <p v-if="description" class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1 leading-relaxed">
      {{ description }}
    </p>

    <!-- Action Slot or Default CTA Button -->
    <div v-if="$slots.default || actionLabel" class="mt-5 flex flex-wrap items-center justify-center gap-2">
      <slot>
        <UiButton
          v-if="actionLabel"
          size="sm"
          variant="primary"
          :icon="actionIcon || undefined"
          @click="emit('action')"
        >
          {{ actionLabel }}
        </UiButton>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
  icon?: string
  actionLabel?: string
  actionIcon?: string
  compact?: boolean
}>(), {
  title: 'No data found',
  description: '',
  icon: 'inbox',
  actionLabel: '',
  actionIcon: '',
  compact: false
})

const emit = defineEmits<{
  (e: 'action'): void
}>()
</script>

