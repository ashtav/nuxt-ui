<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiActiveFilters</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiActiveFilters /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Dismissible filter summary bar displaying active filter chips with semantic color variants and a one-click <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">Clear All</code> button.
      </p>
    </div>

    <!-- Interactive Example -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <DocExampleCard
        title="Active Filter Badges"
        description="Click the X button on any badge to remove it, or click Clear All. Use Restore Demo Filters to bring them back."
        :code="exampleCode"
      >
        <div class="space-y-3 w-full">
          <UiActiveFilters :items="filters" @clear="removeFilter" @clear-all="filters = []" />
          <div v-if="filters.length === 0" class="flex items-center justify-between p-3 rounded-xl border border-dashed border-theme-border text-xs text-slate-400">
            <span>All filters cleared.</span>
            <UiButton size="xs" variant="secondary" @click="resetFilters">Restore Demo Filters</UiButton>
          </div>
        </div>
      </DocExampleCard>
    </section>

    <!-- API Reference -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">items</td><td class="px-4 py-3 font-mono text-slate-500">ActiveFilterItem[]</td><td class="px-4 py-3">Array of { key, label, variant?: 'emerald' | 'blue' | 'purple' | 'slate' | 'amber' | 'red' }.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@clear</td><td class="px-4 py-3 font-mono text-slate-500">(key: string) =&gt; void</td><td class="px-4 py-3">Emitted when a single filter chip is dismissed.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@clearAll</td><td class="px-4 py-3 font-mono text-slate-500">() =&gt; void</td><td class="px-4 py-3">Emitted when the Clear All button is clicked.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ActiveFilterItem } from '../../../components/ui/ActiveFilters.vue'

definePageMeta({ title: 'UiActiveFilters Showcase' })

const initialFilters = (): ActiveFilterItem[] => [
  { key: 'status', label: 'Status: Active', variant: 'emerald' },
  { key: 'role', label: 'Role: Admin', variant: 'blue' },
  { key: 'plan', label: 'Plan: Enterprise', variant: 'purple' },
  { key: 'region', label: 'Region: APAC', variant: 'amber' },
  { key: 'overdue', label: 'Overdue Only', variant: 'red' }
]

const filters = ref<ActiveFilterItem[]>(initialFilters())
const removeFilter = (key: string) => {
  filters.value = filters.value.filter(f => f.key !== key)
}
const resetFilters = () => {
  filters.value = initialFilters()
}

const exampleCode = `<UiActiveFilters\n  :items="[\n    { key: 'status', label: 'Status: Active', variant: 'emerald' },\n    { key: 'role', label: 'Role: Admin', variant: 'blue' }\n  ]"\n  @clear="removeFilter"\n  @clear-all="clearAll"\n/>`
</script>

