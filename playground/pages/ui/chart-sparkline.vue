<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">SparklineChart</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiSparklineChart /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Ultra-lightweight inline trend chart designed for KPI cards and table cells. Automatically colors upward trends emerald and downward trends rose when <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">color</code> is omitted.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">KPI Cards with Sparklines</h2>
      </div>

      <DocExampleCard
        title="Sparklines Inside KPI Cards"
        description="Combine UiCounter with UiSparklineChart for Stripe/Linear-style metric cards."
        :code="exampleCode"
      >
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-400 font-medium">New Signups</span>
              <span class="text-emerald-500 font-bold">+18.4%</span>
            </div>
            <p class="text-2xl font-black text-slate-900 dark:text-white">
              <UiCounter :value="2840" separator="," />
            </p>
            <UiSparklineChart :data="[12, 18, 15, 24, 22, 31, 38]" />
          </div>

          <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-400 font-medium">Churn Rate</span>
              <span class="text-rose-500 font-bold">-4.2%</span>
            </div>
            <p class="text-2xl font-black text-slate-900 dark:text-white">
              <UiCounter :value="3.8" :decimals="1" suffix="%" />
            </p>
            <UiSparklineChart :data="[42, 39, 44, 35, 31, 28, 22]" />
          </div>

          <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-400 font-medium">Avg. Session</span>
              <span class="text-blue-500 font-bold">14m 20s</span>
            </div>
            <p class="text-2xl font-black text-slate-900 dark:text-white">
              <UiCounter :value="860" suffix="s" />
            </p>
            <UiSparklineChart :data="[10, 14, 13, 17, 16, 19, 21]" color="#3b82f6" :smooth="false" />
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
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">data</td><td class="px-4 py-3 font-mono text-slate-500">number[]</td><td class="px-4 py-3 font-mono text-slate-500">required</td><td class="px-4 py-3">Sequential numeric values to plot.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">height / color</td><td class="px-4 py-3 font-mono text-slate-500">number / string</td><td class="px-4 py-3 font-mono text-slate-500">36 / auto</td><td class="px-4 py-3">Height in px and optional hex color (auto emerald/rose trend).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">smooth / fill / showEndDot</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Controls curve smoothing, gradient area fill, and trailing dot.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'line' | 'bar'</td><td class="px-4 py-3 font-mono text-slate-500">'line'</td><td class="px-4 py-3">Switches between trend line/area and compact mini bar sparkline.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">interactive</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Enables crosshair indicator and teleported hover tooltip.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">labels / compareData</td><td class="px-4 py-3 font-mono text-slate-500">string[] / number[]</td><td class="px-4 py-3 font-mono text-slate-500">undefined</td><td class="px-4 py-3">Point labels for tooltips and optional dashed comparison series.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">seriesLabel / compareLabel / valuePrefix / valueSuffix</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">'Value' / 'Previous' / ''</td><td class="px-4 py-3">Tooltip series names and numeric value affixes.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ title: 'SparklineChart Showcase' })

const exampleCode = `<UiSparklineChart :data="[12, 18, 15, 24, 22, 31, 38]" />\n<UiSparklineChart :data="[42, 39, 44, 35, 31, 28, 22]" />\n<UiSparklineChart :data="[10, 14, 13, 17, 16, 19, 21]" color="#3b82f6" :smooth="false" />`
</script>

