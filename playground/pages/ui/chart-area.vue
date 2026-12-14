<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">AreaChart</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiAreaChart /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Lightweight zero-dependency SVG area chart with smooth gradient fill, interactive hover guideline &amp; halo dots, custom formatters, and automatic dark mode styling.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <DocExampleCard
        title="Monthly Revenue Trend"
        description="Hover over any point to inspect values, click to trigger @select, or toggle rotated X-axis labels."
        :code="exampleCode"
      >
        <div class="w-full space-y-4">
          <FormSwitch v-model="rotateXLabels" label="Rotate X Labels (-45°)" size="sm" />
          <div class="w-full h-72">
            <UiAreaChart
              :data="revenueData"
              index="month"
              :categories="['revenue']"
              :colors="['#10b981']"
              :rotate-x-labels="rotateXLabels"
              @select="e => toast.info(`${e.item.month}: Rp ${e.value.toLocaleString('id-ID')}`)"
            />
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
              <th class="px-4 py-3 font-bold">Prop</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">data</td><td class="px-4 py-3 font-mono text-slate-500">Record&lt;string, any&gt;[]</td><td class="px-4 py-3">Array of data points to plot.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">index / categories</td><td class="px-4 py-3 font-mono text-slate-500">string / string[]</td><td class="px-4 py-3">X-axis key name and plotted series keys.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">colors</td><td class="px-4 py-3 font-mono text-slate-500">string[]</td><td class="px-4 py-3">Hex colors for stroke, gradient fill, and halo dots.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">yPrefix / ySuffix / xFormatter</td><td class="px-4 py-3 font-mono text-slate-500">string / Function</td><td class="px-4 py-3">Custom axis and tooltip label formatting.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">rotateXLabels / emptyText</td><td class="px-4 py-3 font-mono text-slate-500">boolean / string</td><td class="px-4 py-3">Rotates X-axis labels by -45° and sets fallback text when <code class="font-mono">data</code> is empty.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@select</td><td class="px-4 py-3 font-mono text-slate-500">event ({ item, index })</td><td class="px-4 py-3">Emitted when clicking a data point on the chart.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'AreaChart Showcase' })

const rotateXLabels = ref(false)

const revenueData = [
  { month: 'Jan', revenue: 18500000 },
  { month: 'Feb', revenue: 24200000 },
  { month: 'Mar', revenue: 21800000 },
  { month: 'Apr', revenue: 31500000 },
  { month: 'May', revenue: 39400000 },
  { month: 'Jun', revenue: 46800000 }
]

const exampleCode = `<UiAreaChart\n  :data="[\n    { month: 'Jan', revenue: 18500000 },\n    { month: 'Feb', revenue: 24200000 },\n    { month: 'Mar', revenue: 21800000 }\n  ]"\n  index="month"\n  :categories="['revenue']"\n  :colors="['#10b981']"\n/>`
</script>

