<template>
  <div
    class="rounded-2xl border border-slate-200/90 dark:border-theme-border bg-white dark:bg-theme-card overflow-hidden transition-all"
    :class="hoverable ? 'hover:border-theme-primary/40 hover:shadow-md' : 'shadow-2xs'"
  >
    <!-- Header -->
    <div
      v-if="title || subtitle || $slots.header || $slots.actions"
      class="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200/80 dark:border-theme-border"
    >
      <div class="min-w-0">
        <slot name="header">
          <h3 v-if="title" class="text-sm font-bold text-slate-900 dark:text-white truncate">{{ title }}</h3>
          <p v-if="subtitle" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ subtitle }}</p>
        </slot>
      </div>
      <div v-if="$slots.actions" class="flex items-center gap-2 shrink-0">
        <slot name="actions" />
      </div>
    </div>

    <!-- Body -->
    <div :class="noPadding ? '' : 'p-5'">
      <slot />
    </div>

    <!-- Footer -->
    <div
      v-if="$slots.footer"
      class="px-5 py-3.5 border-t border-slate-200/80 dark:border-theme-border bg-slate-50/60 dark:bg-theme-app/40 flex items-center justify-end gap-2"
    >
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  subtitle?: string
  hoverable?: boolean
  noPadding?: boolean
}>(), {
  title: '',
  subtitle: '',
  hoverable: false,
  noPadding: false
})
</script>

