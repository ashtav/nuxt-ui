<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiIntro</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          ui.intro() / &lt;UiIntro /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-3xl">
        Lightweight product tour &amp; feature walkthrough component inspired by <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">intro.js</code>. Powered by <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">@floating-ui/dom</code> with smooth SVG spotlight cutouts, auto-scroll, keyboard navigation, and Promise-based <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">ui.intro()</code> API.
      </p>
    </div>

    <!-- Interactive Demo Area -->
    <DocExampleCard
      title="1. Interactive Guided Tour (ui.intro)"
      description="Click Start Tour to experience the smooth spotlight cutout, auto-flipping popover, step dots, and keyboard controls (← / → / Esc)."
      :code="codes.imperative"
    >
      <div class="w-full space-y-5">
        <!-- Trigger Buttons -->
        <div class="flex flex-wrap items-center gap-2.5">
          <UiButton id="intro-demo-start" variant="primary" size="sm" icon="compass-01" @click="startFullTour">
            Start Full Tour (5 Steps)
          </UiButton>
          <UiButton variant="outline" size="sm" icon="sparkles" @click="startQuickTour">
            Quick 2-Step Highlight
          </UiButton>
          <UiButton variant="ghost" size="sm" icon="layers-01" @click="declarativeOpen = true">
            Declarative &lt;UiIntro /&gt; (Custom Slot)
          </UiButton>
        </div>

        <!-- Sample Mini Dashboard to Highlight -->
        <div class="p-4 sm:p-5 rounded-theme-card border border-theme-border bg-theme-app/60 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div id="intro-demo-search" class="w-full sm:w-64">
              <FormSearch v-model="demoSearch" placeholder="Search workspace..." />
            </div>

            <div id="intro-demo-actions" class="flex items-center gap-2 shrink-0">
              <UiButton size="xs" variant="outline" icon="filter">Filters</UiButton>
              <UiButton size="xs" variant="primary" icon="add-01">New Report</UiButton>
            </div>
          </div>

          <div id="intro-demo-metrics" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <UiCard hoverable>
              <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Active Users</span>
              <p class="text-xl font-black text-slate-900 dark:text-white mt-1">1,284</p>
            </UiCard>
            <UiCard hoverable>
              <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Completion Rate</span>
              <p class="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">94.2%</p>
            </UiCard>
            <UiCard :progress="76" progress-color="primary" hoverable>
              <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Onboarding Goal</span>
              <p class="text-xl font-black text-slate-900 dark:text-white mt-1">76%</p>
            </UiCard>
          </div>
        </div>
      </div>
    </DocExampleCard>

    <!-- Declarative UiIntro with custom slot -->
    <UiIntro
      v-model:open="declarativeOpen"
      :steps="declarativeSteps"
      done-text="Got it!"
      @complete="toast.success('Declarative tour finished!')"
    >
      <template #step="{ step, index }">
        <div class="space-y-2">
          <UiBadge color="emerald" size="xs">Custom Vue Slot • Step {{ index + 1 }}</UiBadge>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {{ step.description }}
          </p>
        </div>
      </template>
    </UiIntro>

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
              <th class="px-4 py-3 font-bold">Option / Prop</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">steps</td><td class="px-4 py-3 font-mono text-slate-500">IntroStep[]</td><td class="px-4 py-3 font-mono text-slate-500">[]</td><td class="px-4 py-3">Ordered tour steps (`target`, `title`, `description`, `icon`, `placement`, `padding`, `radius`, `onBeforeEnter`).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">closeOnOverlay / keyboard</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Dismiss by clicking backdrop or navigate via Esc / Left / Right / Enter keys.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">showProgress / showSkip</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Toggle step dots + counter (`1 / N`) and Skip/Close controls.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">nextText / prevText / doneText / skipText</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">'Next' / 'Back' / 'Done' / 'Skip'</td><td class="px-4 py-3">Customizable navigation button labels.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">ui.intro(options)</td><td class="px-4 py-3 font-mono text-slate-500">Promise&lt;boolean&gt;</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Imperatively launches the global tour; resolves `true` when completed, `false` when skipped.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#step</td><td class="px-4 py-3 font-mono text-slate-500">slot</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Custom Vue content inside the declarative `&lt;UiIntro /&gt;` popover card.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { IntroStep } from '../../../composables/ui'

definePageMeta({ title: 'UiIntro Showcase' })

const ui = useUi()
const demoSearch = ref('')
const declarativeOpen = ref(false)

const startFullTour = async () => {
  const completed = await ui.intro({
    steps: [
      {
        title: 'Welcome to Nuxt UI Tour!',
        description: 'This centered welcome card needs no target selector. Click Next or press → to explore the spotlight steps.',
        icon: 'sparkles',
        placement: 'center'
      },
      {
        target: '#intro-demo-search',
        title: 'Instant Search',
        description: 'Filter records across your workspace in real time using FormSearch.',
        icon: 'search-01',
        placement: 'bottom'
      },
      {
        target: '#intro-demo-actions',
        title: 'Quick Actions',
        description: 'Open filter drawers or create new reports directly from the toolbar.',
        icon: 'cursor-01',
        placement: 'bottom'
      },
      {
        target: '#intro-demo-metrics',
        title: 'Live KPI Overview',
        description: 'Track active users, completion rates, and onboarding goals at a glance.',
        icon: 'chart-increase',
        placement: 'top'
      },
      {
        target: '#intro-demo-start',
        title: 'Replay Anytime',
        description: 'You can trigger ui.intro() from any button, help menu, or first-time onboarding check.',
        icon: 'compass-01',
        placement: 'bottom'
      }
    ]
  })

  if (completed) {
    toast.success('Tour completed!')
  } else {
    toast.info('Tour skipped')
  }
}

const startQuickTour = () => {
  ui.intro({
    nextText: 'Lanjut',
    prevText: 'Kembali',
    doneText: 'Selesai',
    skipText: 'Lewati',
    steps: [
      {
        target: '#intro-demo-search',
        title: 'Pencarian Cepat',
        description: 'Ketik kata kunci di sini untuk menyaring data secara langsung.',
        icon: 'search-01'
      },
      {
        target: '#intro-demo-actions',
        title: 'Tombol Aksi',
        description: 'Gunakan tombol ini untuk menambahkan laporan baru atau membuka filter.',
        icon: 'add-01'
      }
    ]
  })
}

const declarativeSteps: IntroStep[] = [
  {
    target: '#intro-demo-metrics',
    title: 'Declarative Tour with Vue Slot',
    description: 'Because UiIntro is a native Vue component, you can render badges, images, or interactive controls right inside any step.',
    icon: 'layers-01',
    placement: 'top'
  },
  {
    target: '#intro-demo-actions',
    title: 'Auto-Flipping Placement',
    description: 'Powered by @floating-ui/dom so the popover and arrow automatically stay inside the viewport.',
    icon: 'compass-01',
    placement: 'bottom'
  }
]

const codes = {
  imperative: `const ui = useUi()

const completed = await ui.intro({
  steps: [
    {
      title: 'Welcome!',
      description: 'Omit target to show a centered welcome card.',
      icon: 'sparkles',
      placement: 'center'
    },
    {
      target: '#intro-demo-search',
      title: 'Instant Search',
      description: 'Filter records in real time.',
      icon: 'search-01',
      placement: 'bottom'
    },
    {
      target: '#intro-demo-metrics',
      title: 'Live KPI Overview',
      description: 'Track active users and goals.',
      icon: 'chart-increase',
      placement: 'top'
    }
  ]
})

if (completed) toast.success('Tour completed!')`
}
</script>

