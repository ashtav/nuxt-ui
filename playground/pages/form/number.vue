<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormNumber</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormNumber /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A numeric stepper input with integrated minus/plus buttons, mouse wheel scroll-to-change support, unit suffix display, and min/max clamping.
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
              <div class="w-full max-w-xs">
                <FormNumber
                  v-model="playground.value"
                  :label="playground.label"
                  :min="Number(playground.min)"
                  :max="Number(playground.max)"
                  :step="Number(playground.step) || 1"
                  :unit="playground.unit"
                  :hint="playground.hint"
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
          <DocCodeBlock :code="generatedCode" title="FormNumber.vue" />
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
              <FormInput v-model="playground.unit" label="Unit" placeholder="e.g. pcs" />
              <FormInput v-model="playground.hint" label="Hint" />
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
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
        <DocExampleCard title="1. Quantity & Unit Suffix" description="Show a unit label beside the stepper buttons." :code="exampleCodes.unit">
          <FormNumber v-model="examples.qty" label="Max Participants" :min="1" :max="50" unit="students" hint="Hover and scroll to adjust quickly." />
        </DocExampleCard>
        <DocExampleCard title="2. Custom Step Increment" description="Step by 5 or 10 for bulk quantities." :code="exampleCodes.step">
          <FormNumber v-model="examples.minutes" label="Grace Period" :min="0" :max="60" :step="5" unit="min" />
        </DocExampleCard>
        <DocExampleCard class="md:col-span-2" title="3. Decimal Step &amp; Input" description="Fractional step values automatically enable decimal input and float-safe stepping." :code="exampleCodes.decimal">
          <FormNumber v-model="examples.weight" label="Package Weight" :min="0" :max="100" :step="0.5" unit="kg" hint="Supports typing decimals like 2.5 or 2,5." />
        </DocExampleCard>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500" />
        <span>Props &amp; Events Reference</span>
      </h2>
      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-slate-200 dark:border-theme-border text-slate-500 uppercase tracking-wider">
            <tr><th class="px-4 py-3">Prop / Event</th><th class="px-4 py-3">Type</th><th class="px-4 py-3">Default</th><th class="px-4 py-3">Description</th></tr>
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
definePageMeta({ title: 'FormNumber Showcase' })

const defaultPlayground = () => ({ value: 5, label: 'Quantity', min: '1', max: '100', step: '1', unit: 'pcs', hint: 'Use buttons or mouse wheel', required: false, disabled: false, hasError: false, errorMessage: 'Value out of range' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ qty: 12, minutes: 15, weight: 2.5 })

const generatedCode = computed(() => {
  const attrs = ['v-model="qty"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  attrs.push(`:min="${playground.min}"`, `:max="${playground.max}"`)
  if (Number(playground.step) !== 1) attrs.push(`:step="${playground.step}"`)
  if (playground.unit) attrs.push(`unit="${playground.unit}"`)
  if (playground.required) attrs.push('required')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormNumber\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  unit: `<FormNumber v-model="qty" label="Max Participants" :min="1" :max="50" unit="students" />`,
  step: `<FormNumber v-model="minutes" label="Grace Period" :min="0" :max="60" :step="5" unit="min" />`,
  decimal: `<FormNumber v-model="weight" label="Package Weight" :min="0" :max="100" :step="0.5" unit="kg" />`
}

const apiProps = [
  { name: 'v-model', type: 'number | string | null', default: '1', description: 'Numeric value.' },
  { name: 'min / max / step', type: 'number', default: '1 / 99999 / 1', description: 'Clamping bounds and increment step.' },
  { name: 'unit', type: 'string', default: "''", description: 'Unit label displayed inside the input.' },
  { name: 'scrollToChange', type: 'boolean', default: 'true', description: 'Enables mouse wheel increment/decrement.' },
  { name: '@change', type: '(value: number) => void', default: '-', description: 'Emitted when the value changes.' }
]
</script>

