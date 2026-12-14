<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiSearchFilterPanel</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiSearchFilterPanel /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        All-in-one table toolbar combining per-page selector, clearable search input, action dropdown menu, pagination summary, inline filter slot, and integrated <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">UiActiveFilters</code>.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <DocExampleCard
        title="Data Table Search & Filter Bar"
        description="Type in the search box, change items per page, open the actions menu, or dismiss active filter badges."
        :code="exampleCode"
      >
        <div class="w-full">
          <UiSearchFilterPanel
            v-model:search-query="search"
            v-model:per-page="perPage"
            search-placeholder="Search members by name or email..."
            :total="128"
            :current-page="1"
            :actions="panelActions"
            :filter-items="activeFilters"
            @clear-filter="removeFilter"
            @clear-all-filters="activeFilters = []"
          />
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
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr v-for="p in apiProps" :key="p.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ p.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ p.type }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ p.default }}</td>
              <td class="px-4 py-3">{{ p.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { ActiveFilterItem } from '../../../components/ui/ActiveFilters.vue'

definePageMeta({ title: 'UiSearchFilterPanel Showcase' })

const search = ref('')
const perPage = ref(10)
const activeFilters = ref<ActiveFilterItem[]>([
  { key: 'status', label: 'Status: Active', variant: 'emerald' },
  { key: 'dept', label: 'Department: Engineering', variant: 'blue' }
])

const removeFilter = (key: string) => {
  activeFilters.value = activeFilters.value.filter(f => f.key !== key)
}

const panelActions = [
  { label: 'Export CSV', icon: 'csv-01', onClick: () => toast.success('Exporting CSV...') },
  { label: 'Refresh Data', icon: 'refresh', onClick: () => toast.info('Refreshed') }
]

const exampleCode = `<UiSearchFilterPanel\n  v-model:search-query="search"\n  v-model:per-page="perPage"\n  :total="128"\n  :current-page="1"\n  :actions="panelActions"\n  :filter-items="activeFilters"\n  @clear-filter="removeFilter"\n  @clear-all-filters="activeFilters = []"\n/>`

const apiProps = [
  { name: 'v-model:searchQuery', type: 'string', default: 'required', description: 'Bound search text with built-in clear button.' },
  { name: 'v-model:perPage', type: 'number', default: '10', description: 'Items per page dropdown selection.' },
  { name: 'actions', type: 'DropdownItem[]', default: '[]', description: 'Options for the menu button next to the search input.' },
  { name: 'total / currentPage', type: 'number', default: '-', description: 'Displays "Showing X - Y of Z Data" summary on desktop.' },
  { name: 'filterItems', type: 'ActiveFilterItem[]', default: '[]', description: 'Renders UiActiveFilters below the search bar when non-empty.' }
]
</script>

