<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Sortable</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;Sortable v-model="items" /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Zero-dependency drag-and-drop list sorter with smooth FLIP glide animations. Supports vertical lists, horizontal pills/tags, 2D grids, and optional drag handles.
      </p>
    </div>

    <!-- 1. Vertical List with Drag Handle -->
    <section class="space-y-4">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <Icon name="drag-drop-vertical" class="text-emerald-500 text-lg" />
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">1. Vertical List (with Drag Handle)</h2>
        </div>
        <FormSwitch v-model="disabled" label="Disabled" size="sm" />
      </div>

      <Sortable
        v-model="tasks"
        item-key="id"
        direction="vertical"
        handle=".drag-handle"
        :disabled="disabled"
      >
        <template #item="{ item, index }">
          <div class="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-theme-border bg-white dark:bg-theme-card hover:border-emerald-500/40 transition-colors">
            <div class="flex items-center gap-3 min-w-0">
              <span class="drag-handle cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1">
                <Icon name="drag-drop-vertical" class="text-base" />
              </span>
              <span class="text-xs font-mono text-slate-400 w-5">#{{ index + 1 }}</span>
              <div class="min-w-0">
                <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">{{ item.title }}</p>
                <p class="text-xs text-slate-400 truncate">{{ item.team }}</p>
              </div>
            </div>
            <UiBadge :color="item.priority === 'High' ? 'rose' : item.priority === 'Medium' ? 'amber' : 'slate'" size="xs">
              {{ item.priority }}
            </UiBadge>
          </div>
        </template>
      </Sortable>

      <DocCodeBlock :code="verticalCode" title="Vertical Sortable with Handle" />
    </section>

    <!-- 2. Horizontal Sortable Tags -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="drag-drop-horizontal" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">2. Horizontal Sortable (<code class="text-base font-mono">direction="horizontal"</code>)</h2>
      </div>

      <div class="p-5 rounded-xl border border-theme-border bg-white dark:bg-theme-card">
        <Sortable v-model="tags" item-key="id" direction="horizontal" gap-class="gap-2">
          <template #item="{ item }">
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-theme-border bg-slate-50 dark:bg-theme-app text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 select-none">
              <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: item.color }" />
              <span>{{ item.label }}</span>
            </div>
          </template>
        </Sortable>
      </div>
    </section>

    <!-- 3. 2D Grid Sortable Cards -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="layout-grid" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">3. 2D Grid Cards (<code class="text-base font-mono">direction="grid"</code>)</h2>
      </div>

      <Sortable v-model="widgets" item-key="id" direction="grid" gap-class="gap-3">
        <template #item="{ item, index }">
          <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-2 hover:border-emerald-500/50 select-none">
            <div class="flex items-center justify-between">
              <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <Icon :name="item.icon" class="text-base" />
              </div>
              <span class="text-[11px] font-mono text-slate-400">#{{ index + 1 }}</span>
            </div>
            <p class="text-xs font-bold text-slate-900 dark:text-white">{{ item.title }}</p>
            <p class="text-[11px] text-slate-400">{{ item.metric }}</p>
          </div>
        </template>
      </Sortable>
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
              <th class="px-4 py-3 font-bold">Prop / Slot / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">modelValue (v-model)</td><td class="px-4 py-2.5 font-mono text-slate-500">T[]</td><td class="px-4 py-2.5 font-mono">required</td><td class="px-4 py-2.5">Reactive array of items updated live during drag-and-drop.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">itemKey</td><td class="px-4 py-2.5 font-mono text-slate-500">string</td><td class="px-4 py-2.5 font-mono">'id'</td><td class="px-4 py-2.5">Unique identifier key for smooth FLIP transitions.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">direction</td><td class="px-4 py-2.5 font-mono text-slate-500">'vertical' | 'horizontal' | 'grid'</td><td class="px-4 py-2.5 font-mono">'vertical'</td><td class="px-4 py-2.5">Built-in flex/grid layout preset.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">handle / disabled</td><td class="px-4 py-2.5 font-mono text-slate-500">string / boolean</td><td class="px-4 py-2.5 font-mono">'' / false</td><td class="px-4 py-2.5">Optional CSS selector for drag handle and disabled toggle.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#item / @change</td><td class="px-4 py-2.5 font-mono text-slate-500">slot / event</td><td class="px-4 py-2.5 font-mono">—</td><td class="px-4 py-2.5">Slot receives <code class="font-mono">{ item, index, isDragging }</code>; <code class="font-mono">@change</code> emits <code class="font-mono">{ items, fromIndex, toIndex }</code>.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ title: 'Sortable Showcase' })

const disabled = ref(false)

const tasks = ref([
  { id: 1, title: 'Design Product Management Template', team: 'Design Systems', priority: 'High' },
  { id: 2, title: 'Implement Pure-SVG Charts', team: 'Frontend Core', priority: 'High' },
  { id: 3, title: 'Add Command Search Modal (Ctrl+K)', team: 'DX & Tooling', priority: 'Medium' },
  { id: 4, title: 'Write Getting Started Documentation', team: 'DevRel', priority: 'Low' }
])

const tags = ref([
  { id: 't1', label: 'Vue 3', color: '#10b981' },
  { id: 't2', label: 'Nuxt 4', color: '#0ea5e9' },
  { id: 't3', label: 'Tailwind CSS', color: '#38bdf8' },
  { id: 't4', label: 'TypeScript', color: '#6366f1' },
  { id: 't5', label: 'Zero Deps', color: '#f59e0b' }
])

const widgets = ref([
  { id: 'w1', title: 'Revenue', metric: 'Rp 702M', icon: 'wallet-02' },
  { id: 'w2', title: 'Active Users', metric: '12,480', icon: 'user-group' },
  { id: 'w3', title: 'Orders', metric: '1,294', icon: 'package' },
  { id: 'w4', title: 'Conversion', metric: '4.8%', icon: 'chart-increase' }
])

const verticalCode = `<Sortable v-model="tasks" item-key="id" direction="vertical" handle=".drag-handle">
  <template #item="{ item, index }">
    <div class="flex items-center gap-3 p-3 rounded-xl border border-theme-border">
      <Icon name="drag-drop-vertical" class="drag-handle cursor-grab" />
      <span>#{{ index + 1 }} {{ item.title }}</span>
    </div>
  </template>
</Sortable>`
</script>

