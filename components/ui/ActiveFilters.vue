<template>
  <div v-if="items.length > 0"
    class="flex flex-nowrap md:flex-wrap gap-1.5 md:gap-2 items-center overflow-x-auto md:overflow-visible scrollbar-none bg-transparent md:bg-theme-app border-0 md:border border-theme-border rounded-none md:rounded-xl p-0 md:p-3 shadow-none md:shadow-2xs animate-fade-in">
    <span class="hidden md:inline text-xs font-semibold text-slate-500 dark:text-slate-400 select-none">Active Filters:</span>

    <!-- Filter Badges -->
    <span v-for="item in items" :key="item.key"
      :class="[
        'shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full md:rounded-lg text-xs font-medium border capitalize select-none transition-all whitespace-nowrap',
        getVariantClasses(item.variant || 'slate')
      ]">
      <span>{{ item.label }}</span>
      <button type="button" @click="emit('clear', item.key)"
        :class="[
          'transition-colors cursor-pointer flex items-center justify-center p-0.5 rounded-full md:rounded-md hover:bg-black/5 dark:hover:bg-theme-hover',
          getButtonClasses(item.variant || 'slate')
        ]"
        title="Remove filter">
        <Icon name="cancel-01" class="w-3 h-3" />
      </button>
    </span>

    <!-- Clear All Button (on mobile only shown when 2+ filters active) -->
    <button type="button" @click="emit('clearAll')"
      :class="items.length > 1 ? 'inline-flex' : 'hidden md:inline-flex'"
      class="shrink-0 items-center text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-transparent md:bg-theme-card hover:bg-theme-hover border-0 md:border border-theme-border px-2 md:px-2.5 py-1 rounded-lg transition-all md:ml-auto cursor-pointer md:shadow-2xs select-none whitespace-nowrap">
      Clear All
    </button>
  </div>
</template>

<script setup lang="ts">
export interface ActiveFilterItem {
  key: string
  label: string
  variant?: 'emerald' | 'blue' | 'purple' | 'slate' | 'amber' | 'red'
}

defineProps<{
  items: ActiveFilterItem[]
}>()

const emit = defineEmits<{
  (e: 'clear', key: string): void
  (e: 'clearAll'): void
}>()

const getVariantClasses = (variant: string) => {
  const styles: Record<string, string> = {
    emerald: 'bg-theme-primary/10 text-theme-primary border-theme-primary/30 dark:bg-theme-card dark:border-theme-border shadow-2xs',
    blue: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-theme-card dark:text-blue-400 dark:border-theme-border shadow-2xs',
    purple: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-theme-card dark:text-purple-400 dark:border-theme-border shadow-2xs',
    slate: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-theme-card dark:text-slate-300 dark:border-theme-border shadow-2xs',
    amber: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-theme-card dark:text-amber-400 dark:border-theme-border shadow-2xs',
    red: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-theme-card dark:text-rose-400 dark:border-theme-border shadow-2xs'
  }
  return styles[variant] || styles.slate
}

const getButtonClasses = (variant: string) => {
  const styles: Record<string, string> = {
    emerald: 'text-theme-primary hover:text-theme-primary dark:hover:text-emerald-200',
    blue: 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200',
    purple: 'text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200',
    slate: 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
    amber: 'text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-200',
    red: 'text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-200'
  }
  return styles[variant] || styles.slate
}
</script>
