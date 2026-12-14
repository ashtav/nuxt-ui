<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormSlider</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormSlider /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A range slider with clickable tick marks, live value badge, custom non-linear <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">steps</code> arrays, unit suffixes, and custom value formatting.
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
              <div class="w-full max-w-md">
                <FormSlider
                  v-model="playground.value"
                  :label="playground.label"
                  :range="playground.range"
                  :min="Number(playground.min)"
                  :max="Number(playground.max)"
                  :step="Number(playground.step) || 1"
                  :unit="playground.unit"
                  :showTicks="playground.showTicks"
                  :showValueBadge="playground.showValueBadge"
                  :showTooltip="playground.showTooltip"
                  :disabled="playground.disabled"
                  :hint="playground.hint"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.value) }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormSlider.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-3 gap-2">
              <FormInput v-model="playground.min" label="Min" type="number" />
              <FormInput v-model="playground.max" label="Max" type="number" />
              <FormInput v-model="playground.step" label="Step" type="number" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.unit" label="Unit" placeholder="e.g. days" />
              <FormInput v-model="playground.hint" label="Hint" />
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.range" label="Range Mode" />
              <FormSwitch v-model="playground.showTooltip" label="Drag Tooltip" />
              <FormSwitch v-model="playground.showTicks" label="Show Ticks" />
              <FormSwitch v-model="playground.showValueBadge" label="Value Badge" />
              <FormSwitch v-model="playground.disabled" label="Disabled" />
            </div>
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
        <DocExampleCard title="1. Custom Discrete Steps" description="Use steps array for non-linear values like session durations." :code="exampleCodes.steps">
          <FormSlider v-model="examples.duration" label="Session Duration" :steps="[30, 45, 60, 90, 120]" unit="min" tickUnit="m" />
        </DocExampleCard>
        <DocExampleCard title="2. Range Slider (Min–Max)" description="Enable range prop with [min, max] tuple v-model for price or age ranges." :code="exampleCodes.range">
          <FormSlider v-model="examples.priceRange" range showTooltip label="Price Range" :min="0" :max="100" :step="10" :formatValue="(v) => `$${v}`" />
        </DocExampleCard>
        <DocExampleCard title="3. Floating Tooltip on Drag" description="Shows a floating value pill above the thumb with active halo glow while dragging." :code="exampleCodes.tooltip">
          <FormSlider v-model="examples.volume" showTooltip :showValueBadge="false" label="Audio Volume" :min="0" :max="100" :step="5" unit="%" />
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
import { reactive, computed, watch } from 'vue'
definePageMeta({ title: 'FormSlider Showcase' })

const defaultPlayground = () => ({ value: 3 as number | [number, number], range: false, showTooltip: true, label: 'Sessions per Week', min: '1', max: '7', step: '1', unit: 'sessions', hint: 'Click any tick label to jump directly', showTicks: true, showValueBadge: true, disabled: false })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

watch(() => playground.range, (isRange) => {
  const lo = Number(playground.min) || 1
  const hi = Number(playground.max) || 7
  playground.value = isRange ? [lo + 1, Math.max(lo + 1, hi - 1)] : Math.round((lo + hi) / 2)
})

const examples = reactive({ duration: 60, priceRange: [20, 80] as [number, number], volume: 65 })

const generatedCode = computed(() => {
  const attrs = ['v-model="value"']
  if (playground.range) attrs.push('range')
  if (playground.showTooltip) attrs.push('showTooltip')
  if (playground.label) attrs.push(`label="${playground.label}"`)
  attrs.push(`:min="${playground.min}"`, `:max="${playground.max}"`)
  if (Number(playground.step) !== 1) attrs.push(`:step="${playground.step}"`)
  if (playground.unit) attrs.push(`unit="${playground.unit}"`)
  if (!playground.showTicks) attrs.push(':showTicks="false"')
  if (!playground.showValueBadge) attrs.push(':showValueBadge="false"')
  if (playground.disabled) attrs.push('disabled')
  return `<FormSlider\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  steps: `<FormSlider\n  v-model="duration"\n  label="Session Duration"\n  :steps="[30, 45, 60, 90, 120]"\n  unit="min"\n  tickUnit="m"\n/>`,
  range: `<FormSlider\n  v-model="priceRange"\n  range\n  showTooltip\n  label="Price Range"\n  :min="0"\n  :max="100"\n  :step="10"\n  :formatValue="(v) => \`$\${v}\`"\n/>`,
  tooltip: `<FormSlider\n  v-model="volume"\n  showTooltip\n  :showValueBadge="false"\n  label="Audio Volume"\n  :min="0"\n  :max="100"\n  :step="5"\n  unit="%"\n/>`
}

const apiProps = [
  { name: 'v-model', type: 'number | string | [number, number]', default: '1', description: 'Single value or [min, max] tuple when range=true.' },
  { name: 'range', type: 'boolean', default: 'false', description: 'Enables dual-thumb range selection.' },
  { name: 'showTooltip', type: 'boolean', default: 'false', description: 'Shows floating value pill above the active thumb while dragging.' },
  { name: 'min / max / step', type: 'number', default: '1 / 7 / 1', description: 'Linear slider bounds and step increment.' },
  { name: 'steps', type: 'number[]', default: 'undefined', description: 'Discrete custom step values (overrides min/max/step).' },
  { name: 'unit / tickUnit', type: 'string', default: "''", description: 'Suffix shown on value badge and tick labels.' },
  { name: 'showTicks / showValueBadge', type: 'boolean', default: 'true', description: 'Toggle clickable tick marks and value pill.' },
  { name: 'formatValue', type: '(val: number) => string | number', default: 'undefined', description: 'Custom display formatter for the value badge.' }
]
</script>

