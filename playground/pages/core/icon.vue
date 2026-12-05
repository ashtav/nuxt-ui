<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Icon (Hugeicons)</h1>
        <span class="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;Icon name="..." /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Lightweight Hugeicons stroke icon wrapper. Click any icon below to copy its <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">&lt;Icon name="..." /&gt;</code> snippet directly to your clipboard.
      </p>
    </div>

    <!-- Search & Grid -->
    <section class="space-y-4">
      <div class="max-w-sm">
        <FormSearch v-model="query" placeholder="Filter icons (e.g. arrow, chart, user)..." />
      </div>

      <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
        <button
          v-for="name in filteredIcons"
          :key="name"
          type="button"
          class="group flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-theme-border bg-white dark:bg-theme-card hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all cursor-pointer"
          @click="copyIcon(name)"
        >
          <Icon :name="name" class="text-xl text-slate-700 dark:text-slate-200 group-hover:text-emerald-500 group-hover:scale-110 transition-all" />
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
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'Icon (Hugeicons) Showcase' })

const query = ref('')

const popularIcons = [
  'home-01', 'search-01', 'settings-02', 'user', 'user-group', 'notification-01',
  'mail-01', 'calendar-03', 'clock-01', 'checkmark-circle-02', 'cancel-01', 'alert-02',
  'information-circle', 'plus-sign', 'pencil-edit-02', 'delete-02', 'copy-01', 'download-01',
  'file-export', 'folder-01', 'inbox', 'tag-01', 'star', 'sparkles',
  'sun-01', 'moon-02', 'lock-key', 'shield-01', 'eye', 'refresh',
  'filter', 'menu-02', 'more-vertical', 'arrow-left-01', 'arrow-right-01', 'arrow-down-01',
  'layers-01', 'layout-01', 'layout-03', 'browser', 'dashboard-square-01', 'credit-card',
  'chart-line-data-01', 'chart-column', 'chart-increase', 'pie-chart', 'activity-01', 'chart-radar',
  'volume-high', 'play', 'pause', 'crop', 'image-01', 'code-circle'
]

const filteredIcons = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return popularIcons
  return popularIcons.filter(name => name.includes(q))
})

const copyIcon = async (name: string) => {
  const snippet = `<Icon name="${name}" />`
  await navigator.clipboard?.writeText(snippet)
  toast.success(`Copied ${snippet}`)
}
</script>

