<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiTabs</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiTabs /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Adaptive tab bar that automatically moves overflowing tabs into a <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">More</code> dropdown on desktop and switches to a smooth horizontal scroll strip on mobile.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <div class="grid grid-cols-1 gap-6">
        <DocExampleCard
          title="1. Full-Width Animated Tabs (Pill vs Underline)"
          description="Switch between the default segmented pill style and the clean bottom-bar underline variant."
          :code="exampleCode"
        >
          <div class="w-full space-y-4">
            <FormRadio
              v-model="selectedVariant"
              variant="segmented"
              :options="[
                { label: 'Pill (Default)', value: 'pill' },
                { label: 'Underline (Bar Bottom)', value: 'underline' }
              ]"
            />
            <UiTabs v-model="activeTab" :options="tabOptions" :variant="selectedVariant" />
            <div class="text-xs text-slate-500 dark:text-slate-400">
              Selected tab: <code class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ activeTab }}</code>
            </div>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="2. Overflow Mode: Truncate Dropdown vs Scrollable Centering"
          description="Toggle truncate off to switch to a scrollbar-free horizontal strip that automatically centers the clicked tab."
          :code="exampleCode"
        >
          <div class="w-full space-y-4">
            <div class="flex flex-wrap items-end gap-6">
              <div class="w-64">
                <FormSlider v-model="containerWidth" label="Container Width (px)" :min="280" :max="720" :step="10" show-tooltip />
              </div>
              <FormSwitch v-model="isTruncated" label="Truncate (More dropdown)" size="sm" />
            </div>
            <div
              class="p-2 rounded-xl border border-dashed border-emerald-500/40 bg-white dark:bg-theme-card transition-all duration-150"
              :style="{ width: `${containerWidth}px`, maxWidth: '100%' }"
            >
              <UiTabs v-model="overflowTab" :options="manyTabOptions" :truncate="isTruncated" />
            </div>
            <div class="text-xs text-slate-500 dark:text-slate-400">
              Selected tab: <code class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ overflowTab }}</code>
            </div>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="3. Expanded Equal-Width Tabs (Mobile vs Always)"
          description="Use expanded='mobile' for 3–4 tabs so they share equal width on mobile (< 640px) while staying compact on desktop, or expanded=true to always fill the container."
          :code="expandedCode"
        >
          <div class="w-full space-y-4">
            <FormRadio
              v-model="expandedMode"
              label="Expanded Mode"
              variant="segmented"
              :options="[
                { label: 'false (Default)', value: 'false' },
                { label: '\'mobile\' (< 640px)', value: 'mobile' },
                { label: 'true (Always)', value: 'true' }
              ]"
            />
            <UiTabs
              v-model="expandedTab"
              :options="expandedTabOptions"
              variant="underline"
              :expanded="expandedMode === 'true' ? true : (expandedMode === 'mobile' ? 'mobile' : false)"
            />
          </div>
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
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">v-model</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3">Currently active tab value.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">options</td><td class="px-4 py-3 font-mono text-slate-500">{ label?: string, value: string, icon?: string, tooltip?: string, badge?: boolean | number | string, count?: number | string }[]</td><td class="px-4 py-3">List of tabs (supports text-only, icon-only, or icon + text); badge: true renders a pulsing red dot, while count (or number/string badge) renders a count pill.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'pill' | 'underline' (default: 'pill')</td><td class="px-4 py-3">Visual style: segmented sliding background pill or bottom emerald indicator bar.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">truncate</td><td class="px-4 py-3 font-mono text-slate-500">boolean (default: true)</td><td class="px-4 py-3">When true, overflowing tabs collapse into a More dropdown. When false, tabs scroll horizontally without scrollbar and auto-center on click.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">bordered</td><td class="px-4 py-3 font-mono text-slate-500">boolean (default: true)</td><td class="px-4 py-3">Renders the bottom hairline border when variant is 'underline'.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">expanded</td><td class="px-4 py-3 font-mono text-slate-500">boolean | 'mobile' (default: false)</td><td class="px-4 py-3">Expands tabs to equal widths. Use 'mobile' to equalize widths only on mobile (&lt; 640px) without stretching on wide desktop screens.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ title: 'UiTabs Showcase' })

const activeTab = ref('overview')
const selectedVariant = ref<'pill' | 'underline'>('pill')
const overflowTab = ref('security')
const containerWidth = ref(420)
const isTruncated = ref(true)
const expandedTab = ref('all')
const expandedMode = ref<'false' | 'mobile' | 'true'>('mobile')

const expandedTabOptions = [
  { label: 'All Orders', value: 'all', count: 24 },
  { label: 'Pending', value: 'pending', count: 5 },
  { label: 'Completed', value: 'completed', count: 19 }
]

const tabOptions = [
  { label: 'Overview', value: 'overview' },
  { label: 'Analytics', value: 'analytics', count: 12 },
  { label: 'Notifications', value: 'notifications', badge: true },
  { label: 'Members', value: 'members', count: 4 },
  { label: 'Billing', value: 'billing' }
]

const manyTabOptions = [
  { label: 'Overview', value: 'overview' },
  { label: 'Analytics', value: 'analytics', count: 12 },
  { label: 'Notifications', value: 'notifications', badge: true },
  { label: 'Members', value: 'members', count: 4 },
  { label: 'Billing', value: 'billing' },
  { label: 'Integrations', value: 'integrations' },
  { label: 'Security', value: 'security' },
  { label: 'API Keys', value: 'api-keys' },
  { label: 'Webhooks', value: 'webhooks', count: 2 },
  { label: 'Audit Logs', value: 'audit' }
]

const exampleCode = `<UiTabs\n  v-model="activeTab"\n  :options="[\n    { label: 'Overview', value: 'overview' },\n    { label: 'Notifications', value: 'notifications', badge: true },\n    { label: 'Members', value: 'members' },\n    { label: 'Billing', value: 'billing' }\n  ]"\n/>`

const expandedCode = `<UiTabs\n  v-model="activeTab"\n  variant="underline"\n  expanded="mobile"\n  :options="[\n    { label: 'All Orders', value: 'all', count: 24 },\n    { label: 'Pending', value: 'pending', count: 5 },\n    { label: 'Completed', value: 'completed', count: 19 }\n  ]"\n/>`
</script>

