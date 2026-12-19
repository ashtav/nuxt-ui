<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiGrid</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiGrid /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-3xl">
        Mobile-friendly responsive layout component supporting both standard CSS Grid (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">variant="grid"</code>) and Pinterest-style shortest-column balanced Masonry (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">variant="masonry"</code>) with responsive breakpoint columns and automatic image/resize rebalancing.
      </p>
    </div>

    <!-- 1. Interactive Playground -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Icon name="sliders-horizontal" class="text-emerald-500" />
          <span>Interactive Playground</span>
        </h2>

        <div class="flex flex-wrap items-center gap-2">
          <UiButton
            size="xs"
            :variant="pg.variant === 'grid' ? 'primary' : 'outline'"
            @click="pg.variant = 'grid'"
          >
            Grid
          </UiButton>
          <UiButton
            size="xs"
            :variant="pg.variant === 'masonry' ? 'primary' : 'outline'"
            @click="pg.variant = 'masonry'"
          >
            Masonry
          </UiButton>
          <UiButton size="xs" variant="secondary" icon="add-01" @click="addMoreItem">
            Add Card
          </UiButton>
          <UiButton size="xs" variant="ghost" icon="refresh" @click="resetItems">
            Reset
          </UiButton>
        </div>
      </div>

      <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-theme-border">
          <FormSelect v-model="pg.colsPreset" label="Responsive Columns" :options="colsPresetOptions" />
          <FormSelect v-model="pg.gap" label="Gap Size" :options="gapOptions" />
          <div class="flex items-end pb-1">
            <FormSwitch
              v-model="pg.balanced"
              label="Shortest-Column Balance"
              :disabled="pg.variant !== 'masonry'"
            />
          </div>
        </div>

        <UiGrid
          :variant="pg.variant"
          :items="masonryPosts"
          :cols="resolvedCols"
          :gap="pg.gap"
          :balanced="pg.balanced"
        >
          <template #item="{ item, index }">
            <UiCard no-padding hoverable>
              <div
                v-if="item.mediaHeight"
                class="w-full border-b border-theme-border flex items-center justify-center"
                :class="[item.mediaHeight, item.mediaBg || 'bg-slate-100 dark:bg-theme-app/70']"
              >
                <span class="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  {{ item.mediaLabel || 'Media Block' }}
                </span>
              </div>
              <div class="p-4 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <UiBadge :color="item.badgeColor" size="xs">{{ item.category }}</UiBadge>
                  <span class="text-[11px] font-mono text-slate-400">#{{ index + 1 }}</span>
                </div>
                <h3 class="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {{ item.title }}
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {{ item.excerpt }}
                </p>
              </div>
            </UiCard>
          </template>
        </UiGrid>
      </div>
    </section>

    <!-- 2. Usage Examples -->
    <section class="space-y-6">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500" />
        <span>Usage Patterns</span>
      </h2>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. Slot-based Standard Grid"
          description="Use default slots directly for uniform responsive cards without passing :items."
          :code="codes.standardGrid"
        >
          <UiGrid :cols="{ base: 1, sm: 2, lg: 3 }" gap="sm">
            <div
              v-for="n in 6"
              :key="n"
              class="p-4 rounded-xl border border-theme-border bg-slate-50 dark:bg-theme-app text-center"
            >
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">Grid Item {{ n }}</span>
            </div>
          </UiGrid>
        </DocExampleCard>

        <DocExampleCard
          title="2. Slot-based CSS Masonry"
          description="Pass variant=&quot;masonry&quot; with default slots for zero-JS multi-column masonry."
          :code="codes.slotMasonry"
        >
          <UiGrid variant="masonry" :cols="{ base: 1, sm: 2, lg: 3 }" gap="sm">
            <div
              v-for="box in slotBoxes"
              :key="box.id"
              class="p-4 rounded-xl border border-theme-border bg-slate-50 dark:bg-theme-app flex items-center justify-center"
              :style="{ height: `${box.h}px` }"
            >
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">Block {{ box.id }} ({{ box.h }}px)</span>
            </div>
          </UiGrid>
        </DocExampleCard>
      </div>
    </section>

    <!-- 3. API Reference -->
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'grid' | 'masonry'</td><td class="px-4 py-3 font-mono text-slate-500">'grid'</td><td class="px-4 py-3">Switches between standard CSS Grid and Masonry layout.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">items</td><td class="px-4 py-3 font-mono text-slate-500">T[]</td><td class="px-4 py-3 font-mono text-slate-500">undefined</td><td class="px-4 py-3">Optional data array. Enables shortest-column JS balancing in masonry mode via <code class="font-mono">#item</code>.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">cols</td><td class="px-4 py-3 font-mono text-slate-500">number | GridColsConfig</td><td class="px-4 py-3 font-mono text-slate-500">{ base: 1, sm: 2, lg: 3 }</td><td class="px-4 py-3">Fixed column count or responsive object (<code class="font-mono">base, sm, md, lg, xl</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">gap</td><td class="px-4 py-3 font-mono text-slate-500">'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number</td><td class="px-4 py-3 font-mono text-slate-500">'md' (16px)</td><td class="px-4 py-3">Preset spacing or custom gap in pixels.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">balanced</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Places each masonry item into the shortest column based on actual rendered height.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">itemKey</td><td class="px-4 py-3 font-mono text-slate-500">string | (item, idx) =&gt; Key</td><td class="px-4 py-3 font-mono text-slate-500">'id'</td><td class="px-4 py-3">Key property or resolver function when using <code class="font-mono">:items</code>.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#item / #default</td><td class="px-4 py-3 font-mono text-slate-500">slots</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Scoped slot <code class="font-mono">{ item, index }</code> for data-driven mode, or default slot for direct children.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import type { GridColsConfig, GridGapPreset } from '../../../components/ui/Grid.vue'
import type { BadgeColor } from '../../../components/ui/Badge.vue'

definePageMeta({ title: 'UiGrid Showcase' })

interface MasonryPost {
  id: number
  title: string
  category: string
  badgeColor: BadgeColor
  excerpt: string
  mediaHeight?: string
  mediaBg?: string
  mediaLabel?: string
}

const pg = reactive<{
  variant: 'grid' | 'masonry'
  colsPreset: '1-2-3' | '1-2-4' | '2-3-4'
  gap: GridGapPreset
  balanced: boolean
}>({
  variant: 'masonry',
  colsPreset: '1-2-3',
  gap: 'md',
  balanced: true
})

const colsPresetOptions = [
  { label: '1 / 2 / 3 cols (base / sm / lg)', value: '1-2-3' },
  { label: '1 / 2 / 4 cols (base / sm / xl)', value: '1-2-4' },
  { label: '2 / 3 / 4 cols (base / md / xl)', value: '2-3-4' }
]

const gapOptions = [
  { label: 'Small (12px)', value: 'sm' },
  { label: 'Medium (16px)', value: 'md' },
  { label: 'Large (24px)', value: 'lg' }
]

const resolvedCols = computed<GridColsConfig>(() => {
  if (pg.colsPreset === '1-2-4') return { base: 1, sm: 2, lg: 3, xl: 4 }
  if (pg.colsPreset === '2-3-4') return { base: 2, md: 3, xl: 4 }
  return { base: 1, sm: 2, lg: 3 }
})

const initialPosts = (): MasonryPost[] => [
  {
    id: 1,
    title: 'Designing High-Density Enterprise Tables',
    category: 'UI System',
    badgeColor: 'emerald',
    excerpt: 'Sticky columns, inline editing, and responsive mobile card fallbacks that keep power users fast without clutter.',
    mediaHeight: 'h-44',
    mediaBg: 'bg-gradient-to-br from-emerald-500/10 via-slate-100 to-teal-500/10 dark:from-emerald-500/15 dark:via-theme-app dark:to-teal-500/10',
    mediaLabel: '16 : 9'
  },
  {
    id: 2,
    title: 'Quick Tip: Shortest-Column Balancing',
    category: 'Layout',
    badgeColor: 'blue',
    excerpt: 'Unlike CSS multi-column flow, JS-balanced masonry keeps left-to-right reading order intact even when appending new cards.'
  },
  {
    id: 3,
    title: 'Natural Earth 50m Vector Maps in 87KB',
    category: 'Charts',
    badgeColor: 'purple',
    excerpt: 'Rendering 233 ISO-coded regions directly in SVG gives crisp vector zoom and instant light/dark theme switching.',
    mediaHeight: 'h-32',
    mediaBg: 'bg-gradient-to-br from-purple-500/10 via-slate-100 to-indigo-500/10 dark:from-purple-500/15 dark:via-theme-app dark:to-indigo-500/10',
    mediaLabel: '21 : 9'
  },
  {
    id: 4,
    title: 'Interactive Sparklines with Teleported Tooltips',
    category: 'Analytics',
    badgeColor: 'amber',
    excerpt: 'Crosshair overlays and comparison dashed lines help turn tiny KPI cards into actionable trend explorers without clipping inside card edges.'
  },
  {
    id: 5,
    title: 'Mobile-First Bottom Sheets & Safe Areas',
    category: 'Mobile UX',
    badgeColor: 'rose',
    excerpt: 'Adapting dropdowns and modals into thumb-friendly bottom sheets on narrow viewports dramatically improves completion rates.',
    mediaHeight: 'h-56',
    mediaBg: 'bg-gradient-to-br from-rose-500/10 via-slate-100 to-orange-500/10 dark:from-rose-500/15 dark:via-theme-app dark:to-orange-500/10',
    mediaLabel: '4 : 5'
  },
  {
    id: 6,
    title: 'Zero-Dependency Input Masking',
    category: 'Forms',
    badgeColor: 'slate',
    excerpt: 'Pattern tokens, smart date clamping, and currency formatting built cleanly with native input selection ranges.'
  }
]

const masonryPosts = ref<MasonryPost[]>(initialPosts())

const mediaPresets = [
  { height: 'h-28', label: 'Wide', bg: 'bg-gradient-to-br from-blue-500/10 via-slate-100 to-sky-500/10 dark:from-blue-500/15 dark:via-theme-app dark:to-sky-500/10' },
  { height: 'h-40', label: '4 : 3', bg: 'bg-gradient-to-br from-emerald-500/10 via-slate-100 to-teal-500/10 dark:from-emerald-500/15 dark:via-theme-app dark:to-teal-500/10' },
  { height: 'h-52', label: 'Portrait', bg: 'bg-gradient-to-br from-amber-500/10 via-slate-100 to-orange-500/10 dark:from-amber-500/15 dark:via-theme-app dark:to-orange-500/10' }
]

let nextId = 7
const addMoreItem = () => {
  const id = nextId++
  const withMedia = Math.random() >= 0.45
  const preset = mediaPresets[Math.floor(Math.random() * mediaPresets.length)]!
  masonryPosts.value = [
    ...masonryPosts.value,
    {
      id,
      title: `Dynamic Card #${id}`,
      category: withMedia ? 'Media' : 'Note',
      badgeColor: withMedia ? 'blue' : 'emerald',
      mediaHeight: withMedia ? preset.height : undefined,
      mediaBg: withMedia ? preset.bg : undefined,
      mediaLabel: withMedia ? preset.label : undefined,
      excerpt: withMedia
        ? 'Appended with a randomized media block—automatically placed into the shortest column.'
        : 'Short text-only card to verify balanced height distribution across responsive breakpoints.'
    }
  ]
}

const resetItems = () => {
  nextId = 7
  masonryPosts.value = initialPosts()
}

const slotBoxes = [
  { id: 1, h: 90 },
  { id: 2, h: 130 },
  { id: 3, h: 72 },
  { id: 4, h: 110 },
  { id: 5, h: 84 },
  { id: 6, h: 100 }
]

const codes = {
  standardGrid: `<UiGrid :cols="{ base: 1, sm: 2, lg: 3 }" gap="sm">
  <UiCard v-for="n in 6" :key="n">Item {{ n }}</UiCard>
</UiGrid>`,
  slotMasonry: `<UiGrid variant="masonry" :cols="{ base: 1, sm: 2, lg: 3 }" gap="md">
  <UiCard v-for="post in posts" :key="post.id">
    {{ post.content }}
  </UiCard>
</UiGrid>

<!-- Or shortest-column balanced Masonry -->
<UiGrid variant="masonry" :items="posts" :cols="{ base: 1, sm: 2, lg: 3 }">
  <template #item="{ item }">
    <UiCard>{{ item.title }}</UiCard>
  </template>
</UiGrid>`
}
</script>

