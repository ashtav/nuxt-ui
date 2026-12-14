<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiProgress</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiProgress /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Complete progress system covering all 5 UX patterns: <strong>Step Progress</strong>, <strong>Determinate Bar</strong>, <strong>Indeterminate Striped</strong>, <strong>Milestone Progress</strong>, and <strong>Progress + Time</strong>.
      </p>
    </div>

    <div class="space-y-6">
      <!-- 1. Step Progress Bar -->
      <DocExampleCard
        title="1. Step Progress Bar"
        description="Shows numbered steps in a multi-step flow like checkout or onboarding. Click any step circle to jump."
        :code="codes.steps"
      >
        <div class="w-full max-w-lg py-2">
          <UiProgress
            variant="steps"
            :steps="['Checkout', 'Shipping', 'Payment', 'Confirm']"
            :current-step="activeStep"
            clickable
            @step-click="activeStep = $event"
          />
        </div>
      </DocExampleCard>

      <!-- 2 & 5. Determinate & Progress + Time -->
      <DocExampleCard
        title="2. Determinate & Progress + Time"
        description="Drag the slider to control exact percentage, or toggle Striped (Dashed) pattern on any bar."
        :code="codes.determinate"
      >
        <div class="w-full space-y-5">
          <div class="flex flex-wrap items-end gap-6">
            <div class="w-64">
              <FormSlider v-model="progress" label="Progress Value" :min="0" :max="100" show-tooltip />
            </div>
            <FormSwitch v-model="striped" label="Striped (Dashed)" size="sm" />
          </div>
          <UiProgress :value="progress" :striped="striped" label="Your Progress..." show-value color="emerald" size="sm" />
          <UiProgress
            :value="progress"
            :striped="striped"
            label="Updating..."
            show-value
            color="blue"
            size="sm"
            :time-remaining="`${Math.max(0, Math.round((100 - progress) * 0.6))} sec left`"
          />
        </div>
      </DocExampleCard>

      <!-- 3. Indeterminate Striped -->
      <DocExampleCard
        title="3. Indeterminate Progress Bar"
        description="Supports both solid and diagonal striped (striped) indeterminate animation."
        :code="codes.indeterminate"
      >
        <div class="w-full max-w-lg space-y-4">
          <UiProgress indeterminate striped label="Indeterminate (Striped)" color="blue" size="sm" />
          <UiProgress indeterminate label="Indeterminate (Solid)" color="emerald" size="sm" />
        </div>
      </DocExampleCard>

      <!-- 4. Milestone Progress Bar -->
      <DocExampleCard
        title="4. Milestone Progress Bar"
        description="Highlights completed milestones with checkmarks and the active milestone with a center dot."
        :code="codes.milestone"
      >
        <div class="w-full max-w-lg py-2">
          <UiProgress
            variant="milestone"
            :steps="['Customer', 'Shipping', 'Payment', 'Confirm', 'Success']"
            :current-step="activeMilestone"
            color="blue"
            clickable
            @step-click="activeMilestone = $event"
          />
        </div>
      </DocExampleCard>
    </div>

    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'bar' | 'steps' | 'milestone'</td><td class="px-4 py-3 font-mono text-slate-500">'bar'</td><td class="px-4 py-3">Selects linear bar, numbered steps, or milestone tracker.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">value / max / timeRemaining</td><td class="px-4 py-3 font-mono text-slate-500">number / number / string</td><td class="px-4 py-3 font-mono text-slate-500">0 / 100 / ''</td><td class="px-4 py-3">Determinate progress value and optional clock + time remaining text.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">steps / currentStep / clickable</td><td class="px-4 py-3 font-mono text-slate-500">string[] / number / boolean</td><td class="px-4 py-3 font-mono text-slate-500">[] / 0 / false</td><td class="px-4 py-3">Step/milestone labels, active 0-based index, and @step-click interaction.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">striped / indeterminate</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Diagonal animated stripe pattern and continuous unknown-duration mode.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ title: 'UiProgress Showcase' })

const progress = ref(50)
const striped = ref(false)
const activeStep = ref(1)
const activeMilestone = ref(2)

const codes = {
  steps: `<UiProgress variant="steps" :steps="['Checkout', 'Shipping', 'Payment', 'Confirm']" :current-step="1" clickable @step-click="step = $event" />`,
  determinate: `<UiProgress :value="50" label="Your Progress..." show-value />\n<UiProgress :value="50" striped label="Updating..." show-value color="blue" time-remaining="30 sec left" />`,
  indeterminate: `<UiProgress indeterminate label="Your Progress..." color="blue" />`,
  milestone: `<UiProgress variant="milestone" :steps="['Customer', 'Shipping', 'Payment', 'Confirm', 'Success']" :current-step="2" color="blue" />`
}
</script>
