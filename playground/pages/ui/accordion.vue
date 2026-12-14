<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiAccordion</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiAccordion /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Smooth collapsible accordion supporting single or <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">multiple</code> open panels, initial open by <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">value</code> or 0-based <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">index</code> array, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">v-model</code>, and <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">default</code> / <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">separated</code> layouts.
      </p>
    </div>

    <div class="space-y-6">
      <DocExampleCard
        title="1. Interactive Accordion (Single vs Multiple)"
        description="Toggle Multiple Open and Separated Cards below. Supports initial open by index array like :default-open=&quot;[0, 2]&quot;."
        :code="code"
      >
        <div class="w-full space-y-4">
          <div class="flex flex-wrap items-center gap-4">
            <FormSwitch v-model="allowMultiple" label="Multiple Open" size="sm" />
            <FormSwitch v-model="separated" label="Separated Cards" size="sm" />
          </div>
          <UiAccordion
            :items="faqItems"
            :multiple="allowMultiple"
            :variant="separated ? 'separated' : 'default'"
            :default-open="[0]"
          />
        </div>
      </DocExampleCard>
    </div>

    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Event / Method</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">items</td><td class="px-4 py-3 font-mono text-slate-500">{ value?, title, content?, icon?, disabled? }[]</td><td class="px-4 py-3 font-mono text-slate-500">required</td><td class="px-4 py-3">Array of collapsible accordion sections.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">multiple / collapsible</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false / true</td><td class="px-4 py-3">Allow multiple open panels simultaneously, or prevent closing the last open panel in single mode.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">defaultOpen / v-model</td><td class="px-4 py-3 font-mono text-slate-500">string | number | (string | number)[]</td><td class="px-4 py-3 font-mono text-slate-500">[]</td><td class="px-4 py-3">Initial or controlled open panel(s) by item `value` or 0-based `index`.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'default' | 'separated'</td><td class="px-4 py-3 font-mono text-slate-500">'default'</td><td class="px-4 py-3">Grouped divided container or individual floating cards.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">openAll() / closeAll()</td><td class="px-4 py-3 font-mono text-slate-500">exposed methods</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Programmatically expand all (in multiple mode) or collapse all panels via template ref.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ title: 'UiAccordion Showcase' })

const allowMultiple = ref(false)
const separated = ref(false)

const faqItems = [
  { value: 'q1', icon: 'sparkles', title: 'How do I install this Nuxt UI Layer?', content: 'Add extends: ["nuxt-ui"] to your nuxt.config.ts and all components, composables, and theme tokens are auto-imported.' },
  { value: 'q2', icon: 'moon-02', title: 'Does it support Dark Mode automatically?', content: 'Yes! Every component uses semantic theme tokens and Tailwind dark: variants synchronized via useTheme().' },
  { value: 'q3', icon: 'chart-line-data-01', title: 'Are the charts really zero-dependency?', content: '100% pure SVG and Vue reactivity — no Chart.js, ApexCharts, or ECharts required.' }
]

const code = `<!-- Single open, initial index 0 -->\n<UiAccordion :items="items" :default-open="0" />\n\n<!-- Multiple open, initial indices 0 & 2 -->\n<UiAccordion :items="items" multiple :default-open="[0, 2]" variant="separated" />`
</script>
