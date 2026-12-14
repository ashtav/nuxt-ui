<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiButtonGroup</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiButtonGroup /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Groups related <code class="text-xs font-mono">UiButton</code> and <code class="text-xs font-mono">UiDropdownMenu</code> triggers into a single unified toolbar, split button, or segmented control with seamless shared borders.
      </p>
    </div>

    <!-- 1. Basic & Segmented Toggle -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="layout-grid" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">1. Segmented Toggle &amp; View Switcher</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-6 flex flex-wrap items-center gap-6">
        <UiButtonGroup>
          <UiButton
            v-for="mode in ['Day', 'Week', 'Month', 'Year']"
            :key="mode"
            size="sm"
            :variant="period === mode ? 'primary' : 'outline'"
            @click="period = mode"
          >
            {{ mode }}
          </UiButton>
        </UiButtonGroup>

        <UiButtonGroup>
          <UiButton
            size="sm"
            icon="list-view"
            :variant="viewMode === 'list' ? 'primary' : 'outline'"
            @click="viewMode = 'list'"
          />
          <UiButton
            size="sm"
            icon="grid-view"
            :variant="viewMode === 'grid' ? 'primary' : 'outline'"
            @click="viewMode = 'grid'"
          />
          <UiButton
            size="sm"
            icon="kanban"
            :variant="viewMode === 'kanban' ? 'primary' : 'outline'"
            @click="viewMode = 'kanban'"
          />
        </UiButtonGroup>
      </div>
      <DocCodeBlock :code="segmentedCode" title="Segmented Button Group" />
    </section>

    <!-- 2. Split Button with Dropdown -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="arrow-down-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">2. Split Action Button</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-6 flex flex-wrap items-center gap-4">
        <UiButtonGroup>
          <UiButton variant="primary" size="sm" icon="floppy-disk" @click="toast.success('Changes saved!')">
            Save Changes
          </UiButton>
          <UiDropdownMenu :options="saveOptions" align="right" teleport>
            <UiButton variant="primary" size="sm" icon="arrow-down-01" class="!px-2 border-l border-white/20" />
          </UiDropdownMenu>
        </UiButtonGroup>

        <UiButtonGroup>
          <UiButton variant="outline" size="sm" icon="download-01" @click="toast.info('Exporting CSV...')">
            Export CSV
          </UiButton>
          <UiDropdownMenu :options="exportOptions" align="right" teleport>
            <UiButton variant="outline" size="sm" icon="arrow-down-01" class="!px-2" />
          </UiDropdownMenu>
        </UiButtonGroup>
      </div>
      <DocCodeBlock :code="splitCode" title="Split Button with UiDropdownMenu" />
    </section>

    <!-- 3. Vertical & Full Width -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="menu-02" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">3. Vertical &amp; Full-Width Block</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div class="space-y-2">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Vertical Orientation</p>
          <UiButtonGroup orientation="vertical">
            <UiButton variant="outline" size="sm" icon="zoom-in-area" @click="toast.info('Zoom In')">Zoom In</UiButton>
            <UiButton variant="outline" size="sm" icon="refresh" @click="toast.info('Reset 100%')">100%</UiButton>
            <UiButton variant="outline" size="sm" icon="zoom-out-area" @click="toast.info('Zoom Out')">Zoom Out</UiButton>
          </UiButtonGroup>
        </div>

        <div class="space-y-2">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Width (block)</p>
          <UiButtonGroup block>
            <UiButton variant="outline" size="sm" @click="toast.info('Previous')">Previous</UiButton>
            <UiButton variant="outline" size="sm" @click="toast.info('Current')">Page 2</UiButton>
            <UiButton variant="outline" size="sm" @click="toast.info('Next')">Next</UiButton>
          </UiButtonGroup>
        </div>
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
              <th class="px-4 py-3 font-bold">Prop / Slot</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">orientation</td><td class="px-4 py-3 font-mono text-slate-500">'horizontal' | 'vertical'</td><td class="px-4 py-3 font-mono">'horizontal'</td><td class="px-4 py-3">Direction in which child buttons are joined together.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">block</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono">false</td><td class="px-4 py-3">Stretches the button group to 100% width with equal-width children.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#default</td><td class="px-4 py-3 font-mono text-slate-500">slot</td><td class="px-4 py-3 font-mono">—</td><td class="px-4 py-3">Accepts <code class="font-mono">UiButton</code> or <code class="font-mono">UiDropdownMenu</code> wrapping a button.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { DropdownItem } from '../../../components/ui/DropdownMenu.vue'

definePageMeta({ title: 'UiButtonGroup Showcase' })

const period = ref('Week')
const viewMode = ref('grid')

const saveOptions: DropdownItem[] = [
  { label: 'Save & Close', icon: 'checkmark-circle-02', onClick: () => toast.success('Saved and closed') },
  { label: 'Save as Draft', icon: 'file-edit', onClick: () => toast.info('Saved as draft') },
  {},
  { label: 'Discard Changes', icon: 'delete-02', danger: true, onClick: () => toast.error('Changes discarded') }
]

const exportOptions: DropdownItem[] = [
  { label: 'Export Excel (.xlsx)', icon: 'xls-01', onClick: () => toast.info('Exporting XLSX...') },
  { label: 'Export PDF Report', icon: 'pdf-01', onClick: () => toast.info('Exporting PDF...') }
]

const segmentedCode = `<UiButtonGroup>
  <UiButton
    v-for="mode in ['Day', 'Week', 'Month', 'Year']"
    :key="mode"
    size="sm"
    :variant="period === mode ? 'primary' : 'outline'"
    @click="period = mode"
  >
    {{ mode }}
  </UiButton>
</UiButtonGroup>`

const splitCode = `<UiButtonGroup>
  <UiButton variant="primary" size="sm" icon="floppy-disk" @click="save">
    Save Changes
  </UiButton>
  <UiDropdownMenu :options="saveOptions" align="right" teleport>
    <UiButton variant="primary" size="sm" icon="arrow-down-01" class="!px-2 border-l border-white/20" />
  </UiDropdownMenu>
</UiButtonGroup>`
</script>

