<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">RadarChart</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiRadarChart /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Pure SVG multi-series spider/radar chart ideal for skill assessments (e.g. IELTS Listening, Reading, Writing, Speaking) and competency comparisons.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <DocExampleCard
        title="IELTS Skill Assessment Comparison"
        description="Click any vertex dot to inspect the score via @select."
        :code="exampleCode"
      >
        <UiRadarChart
          :labels="['Listening', 'Reading', 'Writing', 'Speaking', 'Grammar']"
          :series="skillSeries"
          :max="9"
          @select="e => toast.info(`${e.series} · ${e.label}: ${e.value} / 9`)"
        />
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">labels / series</td><td class="px-4 py-3 font-mono text-slate-500">string[] / RadarSeries[]</td><td class="px-4 py-3 font-mono text-slate-500">required</td><td class="px-4 py-3">Axis names (min 3) and series { name, values, color? }.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">max / size / levels</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono text-slate-500">100 / 260 / 4</td><td class="px-4 py-3">Maximum scale value, SVG diameter, and concentric grid rings.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@select</td><td class="px-4 py-3 font-mono text-slate-500">{ label, index, series, value }</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Emitted when a vertex point is clicked.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'

definePageMeta({ title: 'RadarChart Showcase' })

const skillSeries = [
  { name: 'Current Score', values: [8.0, 7.5, 6.5, 7.0, 7.5], color: '#10b981' },
  { name: 'Target Band', values: [8.5, 8.0, 7.5, 8.0, 8.0], color: '#3b82f6' }
]

const exampleCode = `<UiRadarChart\n  :labels="['Listening', 'Reading', 'Writing', 'Speaking', 'Grammar']"\n  :series="[\n    { name: 'Current Score', values: [8.0, 7.5, 6.5, 7.0, 7.5], color: '#10b981' },\n    { name: 'Target Band', values: [8.5, 8.0, 7.5, 8.0, 8.0], color: '#3b82f6' }\n  ]"\n  :max="9"\n/>`
</script>

