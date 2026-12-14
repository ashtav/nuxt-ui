<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiEmptyState</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiEmptyState /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Consistent empty state placeholder for tables, search results, and lists with icon badge, heading, description, and primary CTA button or custom slot.
      </p>
    </div>

    <DocExampleCard title="Empty List with CTA" description="Pass action-label and listen to @action, or use the default slot for custom buttons." :code="code">
      <div class="w-full rounded-xl border border-dashed border-theme-border bg-white dark:bg-theme-card">
        <UiEmptyState
          icon="folder-01"
          title="No projects yet"
          description="Create your first project to start tracking tasks, analytics, and team activity."
          action-label="Create Project"
          action-icon="plus-sign"
          @action="toast.success('Create Project clicked!')"
        />
      </div>
    </DocExampleCard>

    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Event / Slot</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">title / description / icon</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">'No data found' / '' / 'inbox'</td><td class="px-4 py-3">Empty state heading, helper text, and Hugeicons name.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">actionLabel / actionIcon / @action</td><td class="px-4 py-3 font-mono text-slate-500">string / string / event</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Renders a primary CTA button and emits @action on click.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">compact / #icon / default slot</td><td class="px-4 py-3 font-mono text-slate-500">boolean / slots</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Compact vertical padding and custom icon/action slots.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
definePageMeta({ title: 'UiEmptyState Showcase' })
const code = `<UiEmptyState\n  icon="folder-01"\n  title="No projects yet"\n  description="Create your first project to get started."\n  action-label="Create Project"\n  action-icon="plus-sign"\n  @action="openCreateModal"\n/>`
</script>

