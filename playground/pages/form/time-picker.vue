<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormTimePicker</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormTimePicker /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A teleported two-column hour &amp; minute picker supporting <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">single</code> and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">range</code> modes, configurable <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">minuteStep</code>, and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">minHour</code>/<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">maxHour</code> bounds.
      </p>
    </div>

    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="sliders-horizontal" class="text-emerald-500" />
        <span>Interactive Playground</span>
      </h2>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card p-6 shadow-xs">
        <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Component Preview</span>
            <div class="p-6 rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border flex items-center justify-center min-h-[160px]">
              <div class="w-full max-w-sm">
                <FormTimePicker
                  :key="playground.mode"
                  v-model="playground.value"
                  :label="playground.label"
                  :mode="playground.mode"
                  :minuteStep="Number(playground.minuteStep) || 5"
                  :minHour="Number(playground.minHour)"
                  :maxHour="Number(playground.maxHour)"
                  :clearable="playground.clearable"
                  :required="playground.required"
                  :disabled="playground.disabled"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.value) }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormTimePicker.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.mode" label="Mode" :options="[{ label: 'Single', value: 'single' }, { label: 'Range', value: 'range' }]" />
              <FormInput v-model="playground.minuteStep" label="Minute Step" type="number" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.minHour" label="Min Hour" type="number" />
              <FormInput v-model="playground.maxHour" label="Max Hour" type="number" />
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.clearable" label="Clearable" />
              <FormSwitch v-model="playground.required" label="Required (*)" />
              <FormSwitch v-model="playground.disabled" label="Disabled" />
              <FormSwitch v-model="playground.hasError" label="Error State" />
            </div>
            <FormInput v-if="playground.hasError" v-model="playground.errorMessage" label="Error Message" />
          </div>
        </div>
      </div>
    </section>

    <section class="space-y-6">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500" />
        <span>Usage Examples</span>
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocExampleCard title="1. Business Hours (15-min Step)" description="Restrict selectable hours to 08:00–18:00." :code="exampleCodes.single">
          <FormTimePicker v-model="examples.meeting" label="Meeting Time" :minHour="8" :maxHour="18" :minuteStep="15" />
        </DocExampleCard>
        <DocExampleCard title="2. Time Range Mode" description="Pick start and end time in one popover." :code="exampleCodes.range">
          <FormTimePicker v-model="examples.shift" mode="range" label="Shift Schedule" :minuteStep="15" />
        </DocExampleCard>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500" />
        <span>Props Reference</span>
      </h2>
      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-slate-200 dark:border-theme-border text-slate-500 uppercase tracking-wider">
            <tr><th class="px-4 py-3">Prop</th><th class="px-4 py-3">Type</th><th class="px-4 py-3">Default</th><th class="px-4 py-3">Description</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">v-model</td><td class="px-4 py-3 font-mono text-slate-500">string | { start, end }</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Selected time ("HH:mm") or range object.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">mode</td><td class="px-4 py-3 font-mono text-slate-500">'single' | 'range'</td><td class="px-4 py-3 font-mono text-slate-500">'single'</td><td class="px-4 py-3">Single time or start/end time range.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">minHour / maxHour</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono text-slate-500">0 / 23</td><td class="px-4 py-3">Selectable hour bounds.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">minuteStep</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono text-slate-500">1</td><td class="px-4 py-3">Minute interval (e.g. 5, 15, 30).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">mobileSheet</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Renders as a floating bottom sheet with margin on mobile viewports (&lt; 768px).</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
definePageMeta({ title: 'FormTimePicker Showcase' })

const defaultPlayground = () => ({ value: '09:00' as any, label: 'Start Time', mode: 'single' as 'single' | 'range', minuteStep: '15', minHour: '0', maxHour: '23', clearable: true, required: false, disabled: false, hasError: false, errorMessage: 'Time is required' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

watch(() => playground.mode, (m) => {
  playground.value = m === 'range' ? { start: '09:00', end: '11:00' } : '09:00'
})

const examples = reactive({ meeting: '10:30', shift: { start: '08:00', end: '17:00' } })

const generatedCode = computed(() => {
  const attrs = ['v-model="time"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.mode !== 'single') attrs.push(`mode="${playground.mode}"`)
  if (Number(playground.minuteStep) !== 1) attrs.push(`:minuteStep="${playground.minuteStep}"`)
  if (Number(playground.minHour) !== 0) attrs.push(`:minHour="${playground.minHour}"`)
  if (Number(playground.maxHour) !== 23) attrs.push(`:maxHour="${playground.maxHour}"`)
  if (playground.required) attrs.push('required')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormTimePicker\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  single: `<FormTimePicker v-model="meeting" label="Meeting Time" :minHour="8" :maxHour="18" :minuteStep="15" />`,
  range: `<FormTimePicker v-model="shift" mode="range" label="Shift Schedule" :minuteStep="15" />`
}
</script>

