<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiTooltip</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiTooltip /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Viewport-aware hover tooltip with automatic collision flipping, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">Teleport</code> support to escape overflow containers, and custom <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">#content</code> slot.
      </p>
    </div>

    <!-- Interactive Playground -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="sliders-horizontal" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Playground</h2>
      </div>

      <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card shadow-sm overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Preview -->
          <div class="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-slate-50/50 dark:bg-theme-app/50 border-b lg:border-b-0 lg:border-r border-theme-border min-h-[260px]">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Component Preview</div>
            <div class="my-auto py-10 flex justify-center">
              <UiTooltip
                :content="playground.content"
                :position="playground.position"
                :offset="playground.offset"
                :disabled="playground.disabled"
                :teleport="playground.teleport"
              >
                <UiButton variant="secondary" icon="information-circle">Hover over me</UiButton>
              </UiTooltip>
            </div>
            <DocCodeBlock :code="generatedCode" title="UiTooltip.vue" />
          </div>

          <!-- Controls -->
          <div class="lg:col-span-5 p-6 space-y-4 bg-white dark:bg-theme-card">
            <div class="flex items-center justify-between border-b border-theme-border pb-3">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Props Configuration</span>
              <button type="button" @click="resetPlayground" class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                Reset Defaults
              </button>
            </div>

            <FormInput v-model="playground.content" label="Content" size="sm" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.position" label="Position" size="sm" :options="positionOptions" :clearable="false" />
              <FormNumber v-model="playground.offset" label="Offset (px)" size="sm" :min="0" :max="24" />
            </div>

            <div class="grid grid-cols-2 gap-3 pt-2 border-t border-theme-border">
              <FormSwitch v-model="playground.teleport" label="Teleport" size="sm" />
              <FormSwitch v-model="playground.disabled" label="Disabled" size="sm" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Usage Examples</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. Four Placements"
          description="Supports top, bottom, left, and right placements with automatic viewport collision flipping."
          :code="exampleCodes.positions"
        >
          <div class="flex flex-wrap gap-2.5">
            <UiTooltip content="Tooltip on top" position="top">
              <UiButton size="sm" variant="secondary">Top</UiButton>
            </UiTooltip>
            <UiTooltip content="Tooltip on bottom" position="bottom">
              <UiButton size="sm" variant="secondary">Bottom</UiButton>
            </UiTooltip>
            <UiTooltip content="Tooltip on left" position="left">
              <UiButton size="sm" variant="secondary">Left</UiButton>
            </UiTooltip>
            <UiTooltip content="Tooltip on right" position="right">
              <UiButton size="sm" variant="secondary">Right</UiButton>
            </UiTooltip>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="2. Rich Custom #content Slot"
          description="Render keyboard shortcuts, badges, or formatted hints inside the #content slot."
          :code="exampleCodes.customSlot"
        >
          <UiTooltip position="top">
            <UiButton size="sm" variant="outline" icon="command">Quick Search</UiButton>
            <template #content>
              <span class="flex items-center gap-2">
                <span>Open Command Palette</span>
                <kbd class="px-1.5 py-0.5 rounded bg-slate-700 text-[10px] font-mono">Ctrl + K</kbd>
              </span>
            </template>
          </UiTooltip>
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
              <th class="px-4 py-3 font-bold">Prop / Slot</th>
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
import { reactive, computed } from 'vue'

definePageMeta({ title: 'UiTooltip Showcase' })

const positionOptions = [
  { label: 'Top', value: 'top' },
  { label: 'Bottom', value: 'bottom' },
  { label: 'Left', value: 'left' },
  { label: 'Right', value: 'right' }
]

const defaultPlayground = () => ({
  content: 'Helpful tooltip message',
  position: 'top' as 'top' | 'bottom' | 'left' | 'right',
  offset: 8,
  teleport: true,
  disabled: false
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const generatedCode = computed(() => {
  const attrs = [`content="${playground.content}"`]
  if (playground.position !== 'top') attrs.push(`position="${playground.position}"`)
  if (playground.offset !== 8) attrs.push(`:offset="${playground.offset}"`)
  if (!playground.teleport) attrs.push(':teleport="false"')
  if (playground.disabled) attrs.push('disabled')
  return `<UiTooltip ${attrs.join(' ')}>\n  <UiButton variant="secondary">Hover over me</UiButton>\n</UiTooltip>`
})

const exampleCodes = {
  positions: `<UiTooltip content="Tooltip on top" position="top"><UiButton>Top</UiButton></UiTooltip>
<UiTooltip content="Tooltip on bottom" position="bottom"><UiButton>Bottom</UiButton></UiTooltip>
<UiTooltip content="Tooltip on left" position="left"><UiButton>Left</UiButton></UiTooltip>
<UiTooltip content="Tooltip on right" position="right"><UiButton>Right</UiButton></UiTooltip>`,
  customSlot: `<UiTooltip position="top">
  <UiButton variant="outline">Quick Search</UiButton>
  <template #content>
    <span>Open Command Palette <kbd>Ctrl + K</kbd></span>
  </template>
</UiTooltip>`
}

const apiProps = [
  { name: 'content', type: 'string', default: "''", description: 'Plain text content displayed inside the tooltip bubble.' },
  { name: 'position', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: 'Preferred placement; flips automatically if clipped by viewport.' },
  { name: 'offset', type: 'number', default: '8', description: 'Distance in pixels between trigger and tooltip.' },
  { name: 'teleport', type: 'boolean', default: 'true', description: 'Teleports tooltip to body to avoid overflow:hidden clipping.' },
  { name: 'disabled / block', type: 'boolean', default: 'false', description: 'Disables hover display or makes trigger wrapper full-width.' },
  { name: '#content', type: 'slot', default: '-', description: 'Custom rich HTML content inside the tooltip.' }
]
</script>

