<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">BarChart</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiBarChart /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Lightweight zero-dependency SVG grouped bar chart with hover column highlight, multi-series comparison, automatic Net Profit calculation, and responsive mobile label rotation.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <DocExampleCard
        title="Revenue vs Expenses Comparison"
        description="Hover any month column, click bars for @select, click legend items to toggle series, or rotate X-axis labels."
        :code="exampleCode"
      >
        <div class="w-full space-y-4">
          <div class="flex flex-wrap gap-4">
            <FormSwitch v-model="rotateXLabels" label="Rotate X Labels (-45°)" size="sm" />
            <FormSwitch v-model="stacked" label="Stacked Mode" size="sm" />
            <FormSwitch v-model="horizontal" label="Horizontal Mode" size="sm" />
            <FormSwitch v-model="striped" label="Striped Effect" size="sm" />
            <FormSwitch v-model="outline" label="Outline Mode" size="sm" />
          </div>
          <UiBarChart
            :data="financeData"
            index="month"
            :categories="['revenue', 'expenses']"
            :colors="['#10b981', '#f43f5e']"
            :category-labels="{ revenue: 'Revenue', expenses: 'Expenses' }"
            y-prefix="Rp "
            :rotate-x-labels="rotateXLabels"
            :stacked="stacked"
            :horizontal="horizontal"
            :striped="striped"
            :outline="outline"
            @select="e => toast.info(`${e.item.month} (${e.category}): Rp ${e.value.toLocaleString('id-ID')}`)"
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
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">data</td><td class="px-4 py-3 font-mono text-slate-500">Record&lt;string, any&gt;[]</td><td class="px-4 py-3">Array of grouped bar data items.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">index / categories</td><td class="px-4 py-3 font-mono text-slate-500">string / string[]</td><td class="px-4 py-3">X-axis label key and series keys to compare side-by-side.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">colors / categoryLabels</td><td class="px-4 py-3 font-mono text-slate-500">string[] / Record&lt;string, string&gt;</td><td class="px-4 py-3">Bar colors and human-readable tooltip/legend labels per series.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">stacked</td><td class="px-4 py-3 font-mono text-slate-500">boolean (default: false)</td><td class="px-4 py-3">Stacks series vertically within each column with cumulative Y-axis scaling and total tooltip.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">horizontal</td><td class="px-4 py-3 font-mono text-slate-500">boolean (default: false)</td><td class="px-4 py-3">Renders bars horizontally instead of vertically.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">outline / striped / animate</td><td class="px-4 py-3 font-mono text-slate-500">boolean (default: false / false / true)</td><td class="px-4 py-3">Renders soft-tinted outlined bars, diagonal stripes (combinable as outline + striped), and mount entrance animation.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">rotateXLabels</td><td class="px-4 py-3 font-mono text-slate-500">boolean (default: false)</td><td class="px-4 py-3">Rotates X-axis labels by -45° for long category names.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">yPrefix / ySuffix</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3">Prefix/suffix appended to Y-axis ticks and tooltip values (e.g. <code class="font-mono">'Rp '</code>, <code class="font-mono">'%'</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">yMax</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3">Optional manual upper bound for the Y-axis scale.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">barWidth / maxBarWidth</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3">Optional maximum pixel width for each individual bar while keeping groups centered.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">height / emptyText</td><td class="px-4 py-3 font-mono text-slate-500">number / string</td><td class="px-4 py-3">Chart SVG height in pixels and fallback message when <code class="font-mono">data</code> is empty.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@select</td><td class="px-4 py-3 font-mono text-slate-500">event ({ item, index })</td><td class="px-4 py-3">Emitted when clicking a bar group.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'BarChart Showcase' })

const rotateXLabels = ref(false)
const stacked = ref(false)
const horizontal = ref(false)
const striped = ref(false)
const outline = ref(false)

const financeData = [
  { month: 'Jan', revenue: 32000000, expenses: 19500000 },
  { month: 'Feb', revenue: 38500000, expenses: 21000000 },
  { month: 'Mar', revenue: 35000000, expenses: 24500000 },
  { month: 'Apr', revenue: 44000000, expenses: 23000000 },
  { month: 'May', revenue: 51000000, expenses: 26500000 },
  { month: 'Jun', revenue: 58000000, expenses: 28000000 }
]

const exampleCode = `<UiBarChart
  :data="financeData"
  index="month"
  :categories="['revenue', 'expenses']"
  :colors="['#10b981', '#f43f5e']"
  :category-labels="{ revenue: 'Revenue', expenses: 'Expenses' }"
  :horizontal="horizontal"
  :striped="striped"
  :bar-width="18"
  :y-max="60000000"
  :rotate-x-labels="rotateXLabels"
  y-prefix="Rp "
  @select="({ item }) => console.log(item)"
/>`
</script>

