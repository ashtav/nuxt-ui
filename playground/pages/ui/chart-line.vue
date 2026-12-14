<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">LineChart</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiLineChart /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Zero-dependency multi-series SVG line chart with smooth cubic curves or straight segments, interactive hover guideline, legend, and floating tooltip.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <DocExampleCard
        title="Multi-Series Growth Trend"
        description="Toggle smooth curves and data point dots below, then hover across the chart."
        :code="exampleCode"
      >
        <div class="w-full space-y-4">
          <div class="flex flex-wrap gap-4">
            <FormSwitch v-model="smooth" label="Smooth Curve" size="sm" />
            <FormSwitch v-model="showDots" label="Show Dots" size="sm" />
            <FormSwitch v-model="rotateXLabels" label="Rotate X Labels (-45°)" size="sm" />
          </div>
          <UiLineChart
            :data="growthData"
            index="month"
            :categories="['organic', 'paid']"
            :colors="['#10b981', '#3b82f6']"
            :category-labels="{ organic: 'Organic', paid: 'Paid Ads' }"
            :smooth="smooth"
            :show-dots="showDots"
            :rotate-x-labels="rotateXLabels"
            @select="e => toast.info(`Selected ${e.item.month} (Organic: ${e.item.organic}, Paid: ${e.item.paid})`)"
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
              <th class="px-4 py-3 font-bold">Prop</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">data / index / categories</td><td class="px-4 py-3 font-mono text-slate-500">any[] / string / string[]</td><td class="px-4 py-3 font-mono text-slate-500">required</td><td class="px-4 py-3">Dataset, X-axis key, and series keys to plot.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">smooth / showDots / showLegend</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Controls curve interpolation, point markers, and legend bar.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">colors / categoryLabels</td><td class="px-4 py-3 font-mono text-slate-500">string[] / Record</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Custom line colors and human-readable legend/tooltip labels.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">rotateXLabels / emptyText</td><td class="px-4 py-3 font-mono text-slate-500">boolean / string</td><td class="px-4 py-3 font-mono text-slate-500">false / 'No data'</td><td class="px-4 py-3">Rotates X-axis labels by -45° and sets empty state message.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">yPrefix / ySuffix / yMax</td><td class="px-4 py-3 font-mono text-slate-500">string / number</td><td class="px-4 py-3 font-mono text-slate-500">'' / auto</td><td class="px-4 py-3">Y-axis tick/tooltip prefix &amp; suffix, plus optional manual Y-axis upper bound.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">animate</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Controls mount entrance clip-reveal animation.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@select</td><td class="px-4 py-3 font-mono text-slate-500">event ({ item, index })</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Emitted when clicking a data point.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'LineChart Showcase' })

const smooth = ref(true)
const showDots = ref(true)
const rotateXLabels = ref(false)

const growthData = [
  { month: 'Jan', organic: 1200, paid: 800 },
  { month: 'Feb', organic: 1900, paid: 1100 },
  { month: 'Mar', organic: 1650, paid: 1450 },
  { month: 'Apr', organic: 2400, paid: 1300 },
  { month: 'May', organic: 3100, paid: 1850 },
  { month: 'Jun', organic: 3850, paid: 2200 }
]

const exampleCode = `<UiLineChart\n  :data="growthData"\n  index="month"\n  :categories="['organic', 'paid']"\n  :colors="['#10b981', '#3b82f6']"\n  :category-labels="{ organic: 'Organic', paid: 'Paid Ads' }"\n  smooth\n/>`
</script>

