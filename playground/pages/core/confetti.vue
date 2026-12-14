<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Confetti</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;Confetti&gt;...&lt;/Confetti&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Zero-dependency HTML5 Canvas confetti wrapper for celebratory banners, achievement cards, and milestones. Supports continuous gentle drift or one-shot burst mode.
      </p>
    </div>

    <!-- Interactive Playground -->
    <section class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <Icon name="sparkles" class="text-emerald-500 text-lg" />
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <FormSwitch v-model="active" label="Active" size="sm" />
          <UiButtonGroup>
            <UiButton size="xs" :variant="mode === 'continuous' ? 'primary' : 'outline'" @click="mode = 'continuous'">Continuous</UiButton>
            <UiButton size="xs" :variant="mode === 'burst' ? 'primary' : 'outline'" @click="mode = 'burst'">Burst</UiButton>
          </UiButtonGroup>
          <UiButtonGroup>
            <UiButton size="xs" :variant="placement === 'full' ? 'primary' : 'outline'" @click="placement = 'full'">Full</UiButton>
            <UiButton size="xs" :variant="placement === 'right' ? 'primary' : 'outline'" @click="placement = 'right'">Right</UiButton>
            <UiButton size="xs" :variant="placement === 'left' ? 'primary' : 'outline'" @click="placement = 'left'">Left</UiButton>
          </UiButtonGroup>
          <UiButton v-if="mode === 'burst'" size="xs" variant="primary" icon="sparkles" @click="confettiRef?.trigger()">
            Fire Burst
          </UiButton>
        </div>
      </div>

      <!-- Congratulations Card Wrapped in <Confetti> -->
      <Confetti
        ref="confettiRef"
        :active="active"
        :mode="mode"
        :placement="placement"
        :count="count"
        :speed="speed"
        class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card shadow-sm"
      >
        <div class="p-8 sm:p-10 space-y-4">
          <UiBadge color="emerald" icon="award-02">Milestone Reached</UiBadge>
          <h3 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Congratulations, Team! 🎉
          </h3>
          <p class="text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
            You just shipped 40+ production-ready Nuxt UI components with zero external chart or confetti dependencies. Everything adapts cleanly to Light &amp; Dark mode.
          </p>
          <div class="pt-2 flex items-center gap-2.5">
            <UiButton variant="primary" size="sm" icon="sparkles" @click="confettiRef?.trigger()">
              Celebrate Again
            </UiButton>
            <UiButton variant="outline" size="sm" @click="active = !active">
              {{ active ? 'Pause' : 'Resume' }}
            </UiButton>
          </div>
        </div>
      </Confetti>

      <!-- Sliders -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card">
        <FormSlider v-model="count" label="Particle Count" :min="10" :max="120" :step="5" />
        <FormSlider v-model="speed" label="Speed Multiplier" :min="0.4" :max="2.5" :step="0.1" />
      </div>

      <DocCodeBlock :code="exampleCode" title="Confetti Usage" />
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
              <th class="px-4 py-3 font-bold">Prop / Method</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">active</td><td class="px-4 py-2.5 font-mono text-slate-500">boolean</td><td class="px-4 py-2.5 font-mono">true</td><td class="px-4 py-2.5">Starts or stops the confetti animation reactively.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">mode</td><td class="px-4 py-2.5 font-mono text-slate-500">'continuous' | 'burst'</td><td class="px-4 py-2.5 font-mono">'continuous'</td><td class="px-4 py-2.5">Gentle infinite falling drift or one-shot celebratory burst.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">placement</td><td class="px-4 py-2.5 font-mono text-slate-500">'full' | 'right' | 'left'</td><td class="px-4 py-2.5 font-mono">'full'</td><td class="px-4 py-2.5">Confines canvas to the entire card, right half, or left half.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">count / speed</td><td class="px-4 py-2.5 font-mono text-slate-500">number</td><td class="px-4 py-2.5 font-mono">45 / 1</td><td class="px-4 py-2.5">Particle density and falling speed multiplier.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">colors / shapes</td><td class="px-4 py-2.5 font-mono text-slate-500">string[] / ('rect' | 'circle' | 'strip')[]</td><td class="px-4 py-2.5 font-mono">6 colors / all</td><td class="px-4 py-2.5">Custom palette and particle geometry.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">opacity / zIndex</td><td class="px-4 py-2.5 font-mono text-slate-500">number</td><td class="px-4 py-2.5 font-mono">0.85 / 10</td><td class="px-4 py-2.5">Canvas opacity and stacking layer (0 = behind slot, 10 = above slot).</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">trigger() / stop()</td><td class="px-4 py-2.5 font-mono text-slate-500">exposed methods</td><td class="px-4 py-2.5 font-mono">—</td><td class="px-4 py-2.5">Imperatively fire a burst or stop animation via template ref.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ title: 'Confetti Showcase' })

const confettiRef = ref<{ trigger: () => void; stop: () => void } | null>(null)
const active = ref(true)
const mode = ref<'continuous' | 'burst'>('continuous')
const placement = ref<'full' | 'right' | 'left'>('full')
const count = ref(45)
const speed = ref(1)

const exampleCode = `<Confetti
  :active="true"
  mode="continuous"
  placement="right"
  :count="45"
  :speed="1"
  class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card"
>
  <div class="p-8">
    <h3>Congratulations!</h3>
    <p>You reached your milestone.</p>
  </div>
</Confetti>`
</script>

