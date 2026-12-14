<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Icon (Hugeicons)</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;Icon name="..." /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Lightweight Hugeicons stroke icon wrapper. Click any icon below to copy its <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">&lt;Icon name="..." /&gt;</code> snippet directly to your clipboard.
      </p>

      <!-- Pack Metadata & Official Source -->
      <div class="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
        <UiBadge color="emerald" icon="star">HugeIcons v4.4.0 • Stroke Rounded (Free)</UiBadge>
        <UiBadge color="slate">4,481 Icons • Self-hosted WOFF2</UiBadge>
        <a
          href="https://hugeicons.com/icons/stroke-rounded"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-theme-border bg-white dark:bg-theme-card text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-medium"
        >
          <Icon name="link-square-02" class="text-xs" />
          <span>Browse Full Catalog on hugeicons.com</span>
        </a>
      </div>
    </div>

    <!-- Search, Flip Toggle & 25-Icon Grid -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="w-full sm:max-w-sm">
          <FormSearch v-model="query" placeholder="Filter icons (e.g. arrow, chart, user)..." />
        </div>
        <FormSwitch v-model="flipIcons" label="Flip Horizontal (flip)" size="sm" />
      </div>

      <div class="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
        <button
          v-for="name in filteredIcons"
          :key="name"
          type="button"
          class="group flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-theme-border bg-white dark:bg-theme-card hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-colors cursor-pointer"
          @click="copyIcon(name)"
        >
          <Icon
            :name="name"
            :flip="flipIcons"
            class="text-xl text-slate-700 dark:text-slate-200 group-hover:text-emerald-500 transition-colors"
          />
          <span class="text-[10px] font-mono text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 truncate max-w-full">
            {{ name }}
          </span>
        </button>
      </div>

      <UiEmptyState
        v-if="filteredIcons.length === 0"
        icon="search-01"
        title="No matching icons"
        :description="`No icons found matching '${query}'.`"
        compact
      />

      <DocCodeBlock :code="exampleCode" title="Icon Usage" />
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">name</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono">required</td><td class="px-4 py-3">HugeIcons stroke-rounded icon name (e.g. <code class="font-mono">'calendar-03'</code>, <code class="font-mono">'xls-01'</code>) or built-in alias (e.g. <code class="font-mono">'eye'</code>, <code class="font-mono">'plus'</code>, <code class="font-mono">'warning'</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">size</td><td class="px-4 py-3 font-mono text-slate-500">'xxs' | 'xs' | 'sm' | 'md' | 'lg' | string</td><td class="px-4 py-3 font-mono">'sm'</td><td class="px-4 py-3">Preset icon size class; can also be overridden with Tailwind text utilities (e.g. <code class="font-mono">text-xl</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">flip</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono">false</td><td class="px-4 py-3">Mirrors the icon horizontally (<code class="font-mono">scaleX(-1)</code>) — handy for directional arrows or RTL layouts.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'Icon (Hugeicons) Showcase' })

const query = ref('')
const flipIcons = ref(false)

const popularIcons = [
  'home-01', 'search-01', 'settings-02', 'user', 'notification-01',
  'mail-01', 'calendar-03', 'clock-01', 'checkmark-circle-02', 'alert-02',
  'plus-sign', 'pencil-edit-02', 'delete-02', 'copy-01', 'download-01',
  'file-export', 'folder-01', 'star', 'sparkles', 'lock-key',
  'eye', 'refresh', 'filter', 'arrow-right-01', 'chart-increase'
]

const filteredIcons = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return popularIcons
  return popularIcons.filter(name => name.includes(q))
})

const copyIcon = async (name: string) => {
  const snippet = flipIcons.value ? `<Icon name="${name}" flip />` : `<Icon name="${name}" />`
  await navigator.clipboard?.writeText(snippet)
  toast.success(`Copied ${snippet}`)
}

const exampleCode = `<!-- Basic usage -->
<Icon name="calendar-03" />

<!-- Custom size & Tailwind color -->
<Icon name="sparkles" size="lg" class="text-emerald-500" />

<!-- Flipped horizontally -->
<Icon name="arrow-right-01" flip />`
</script>
