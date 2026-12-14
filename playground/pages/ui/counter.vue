<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiCounter</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiCounter /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Animated numeric counter with <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">tabular-nums</code>, built-in thousands <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">separator</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">decimals</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">prefix</code>/<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">suffix</code>, easing curves, and <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">prefers-reduced-motion</code> support.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive KPI Cards</h2>
      </div>

      <DocExampleCard
        title="Animated KPI Metrics (Prefix, Suffix, Separator & Decimals)"
        description="No custom formatter needed for common formats — just pass prefix, suffix, separator, and decimals."
        :code="exampleCode"
      >
        <div class="w-full space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card">
              <p class="text-xs text-slate-400 font-medium mb-1">Active Students</p>
              <p class="text-2xl font-black text-slate-900 dark:text-white">
                <UiCounter :value="metrics.users" separator="." suffix="+" />
              </p>
            </div>
            <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card">
              <p class="text-xs text-slate-400 font-medium mb-1">Monthly Revenue</p>
              <p class="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                <UiCounter :value="metrics.revenue" :duration="1200" prefix="Rp " separator="." />
              </p>
            </div>
            <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card">
              <p class="text-xs text-slate-400 font-medium mb-1">Completion Rate</p>
              <p class="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                <UiCounter :value="metrics.rate" :decimals="1" decimal-separator="," suffix="%" />
              </p>
            </div>
          </div>

          <div class="flex gap-2">
            <UiButton size="sm" variant="primary" icon="refresh" @click="randomize">Randomize Metrics</UiButton>
            <UiButton size="sm" variant="secondary" @click="resetMetrics">Reset</UiButton>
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
import { reactive } from 'vue'

definePageMeta({ title: 'UiCounter Showcase' })

const metrics = reactive({ users: 1428, revenue: 48500000, rate: 94.6 })

const randomize = () => {
  metrics.users = Math.floor(500 + Math.random() * 4500)
  metrics.revenue = Math.floor(15000000 + Math.random() * 95000000)
  metrics.rate = Number((70 + Math.random() * 29.9).toFixed(1))
}

const resetMetrics = () => {
  metrics.users = 1428
  metrics.revenue = 48500000
  metrics.rate = 94.6
}

const exampleCode = `<UiCounter :value="1428" separator="." suffix="+" />\n<UiCounter :value="48500000" :duration="1200" prefix="Rp " separator="." />\n<UiCounter :value="94.6" :decimals="1" decimal-separator="," suffix="%" />`

const apiProps = [
  { name: 'value / startValue', type: 'number', default: 'required / 0', description: 'Target numeric value and initial starting value on mount.' },
  { name: 'duration', type: 'number', default: '900', description: 'Animation duration in milliseconds (0 disables animation).' },
  { name: 'decimals', type: 'number', default: '0', description: 'Number of decimal places to display.' },
  { name: 'separator / decimalSeparator', type: 'string', default: "',' / '.'", description: 'Thousands separator (use "" to disable) and decimal separator.' },
  { name: 'prefix / suffix', type: 'string', default: "''", description: 'Text prepended or appended to the number (e.g. "Rp ", "%", "+").' },
  { name: 'easing', type: "'easeOutExpo' | 'easeOutCubic' | 'linear'", default: "'easeOutExpo'", description: 'Animation easing curve (respects prefers-reduced-motion).' },
  { name: 'formatter', type: '(val: number) => string', default: 'undefined', description: 'Optional custom formatter overriding built-in formatting.' }
]
</script>
