<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiPageContainer</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiPageContainer /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Responsive page layout wrapper with built-in mobile <strong>Pull &amp; Release to Refresh</strong> (iOS rubber-band physics, radial progress ring, haptic feedback, and completion checkmark) plus automatic FAB bottom clearance.
      </p>
    </div>

    <section class="space-y-4">
      <DocExampleCard
        title="Standard Layout & Mobile Pull-to-Refresh"
        description="Pass an async :on-refresh handler to automatically enable pull-to-refresh on touch/mobile screens. Resize to mobile (< 768px) or test with touch emulation."
        :code="exampleCode"
      >
        <div class="w-full rounded-xl border border-dashed border-emerald-500/40 bg-emerald-500/5">
          <UiPageContainer :on-refresh="handleRefresh">
            <div class="p-4 rounded-xl bg-white dark:bg-theme-card border border-theme-border text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <span>Section 1 (Page Header)</span>
              <UiBadge color="emerald" size="xs">Refreshed {{ refreshCount }}x</UiBadge>
            </div>
            <div class="p-4 rounded-xl bg-white dark:bg-theme-card border border-theme-border text-xs font-semibold text-slate-600 dark:text-slate-300">
              Section 2 (Main Content / Table)
            </div>
          </UiPageContainer>
        </div>
      </DocExampleCard>
    </section>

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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">onRefresh</td><td class="px-4 py-3 font-mono text-slate-500">() =&gt; Promise&lt;any&gt; | any</td><td class="px-4 py-3 font-mono text-slate-500">undefined</td><td class="px-4 py-3">Async handler that automatically enables mobile pull-to-refresh.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">pullToRefresh / refreshing</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true / false</td><td class="px-4 py-3">Toggle pull-to-refresh or bind external refreshing state.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">maxWidth</td><td class="px-4 py-3 font-mono text-slate-500">'1600' | '7xl' | 'full'</td><td class="px-4 py-3 font-mono text-slate-500">'1600'</td><td class="px-4 py-3">Maximum container width preset.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">pullLabel / releaseLabel / refreshingLabel / doneLabel</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">English defaults</td><td class="px-4 py-3">Customizable status labels for localization.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiPageContainer Showcase' })

const refreshCount = ref(0)
const handleRefresh = async () => {
  await new Promise(resolve => setTimeout(resolve, 900))
  refreshCount.value++
  toast.success('Page refreshed!')
}

const exampleCode = `<UiPageContainer :on-refresh="fetchData">\n  <UiPageHeader title="Members" subtitle="Manage workspace access" />\n  <UiSearchFilterPanel v-model:search-query="search" />\n</UiPageContainer>`
</script>
