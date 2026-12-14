<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Pie &amp; Donut Chart</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiPieChart /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Zero-dependency SVG Pie &amp; Donut chart with interactive hover slice expansion, synced legend highlighting, and dynamic Donut center total/percentage readout.
      </p>
    </div>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Examples</h2>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. Pie Chart"
          description="Full circular pie chart with interactive hover slice and synced legend."
          :code="exampleCodes.pie"
        >
          <UiPieChart :data="courseData" @select="e => toast.info(`${e.item.label}: ${e.value} (${e.percent}%)`)" />
        </DocExampleCard>

        <DocExampleCard
          title="2. Donut Chart (donut=true)"
          description="Displays total count in the center and switches to the hovered slice percentage."
          :code="exampleCodes.donut"
        >
          <UiPieChart :data="courseData" donut center-label="Students" @select="e => toast.info(`${e.item.label}: ${e.value} (${e.percent}%)`)" />
        </DocExampleCard>
      </div>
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
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">data</td><td class="px-4 py-3 font-mono text-slate-500">{ label, value, color? }[]</td><td class="px-4 py-3 font-mono text-slate-500">required</td><td class="px-4 py-3">Slices to render with optional custom hex colors.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">donut / donutThickness</td><td class="px-4 py-3 font-mono text-slate-500">boolean / number</td><td class="px-4 py-3 font-mono text-slate-500">false / 34</td><td class="px-4 py-3">Switches to Donut ring mode and sets ring thickness in px.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">size / centerLabel / showLegend</td><td class="px-4 py-3 font-mono text-slate-500">number / string / boolean</td><td class="px-4 py-3 font-mono text-slate-500">200 / 'Total' / true</td><td class="px-4 py-3">Chart diameter, donut center label, and legend visibility.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">emptyText / @select</td><td class="px-4 py-3 font-mono text-slate-500">string / event ({ item, index })</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Empty state message and click event emitted when selecting a slice.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'

definePageMeta({ title: 'Pie & Donut Chart Showcase' })

const courseData = [
  { label: 'IELTS Prep', value: 420, color: '#10b981' },
  { label: 'General English', value: 310, color: '#3b82f6' },
  { label: 'TOEFL iBT', value: 185, color: '#f59e0b' },
  { label: 'Business English', value: 125, color: '#8b5cf6' }
]

const exampleCodes = {
  pie: `<UiPieChart :data="[\n  { label: 'IELTS Prep', value: 420, color: '#10b981' },\n  { label: 'General English', value: 310, color: '#3b82f6' }\n]" />`,
  donut: `<UiPieChart :data="courseData" donut center-label="Students" />`
}
</script>

