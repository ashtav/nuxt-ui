<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormMonthPicker</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormMonthPicker /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        An inline month stepper matching FormInput sizing and styling, featuring previous/next month buttons and a clickable month-year label to jump directly to any year or month.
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
                <FormMonthPicker
                  v-model="playground.value"
                  :label="playground.label"
                  :locale="playground.locale"
                  :month-format="playground.monthFormat"
                  :min="playground.min || undefined"
                  :max="playground.max || undefined"
                  :hint="playground.hint"
                  :required="playground.required"
                  :readonly="playground.readonly"
                  :disabled="playground.disabled"
                  :show-current="playground.showCurrent"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value (YYYY-MM):</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.value) }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormMonthPicker.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.locale" label="Locale" :options="localeOptions" />
              <FormSelect v-model="playground.monthFormat" label="Month Format" :options="formatOptions" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.min" label="Min (YYYY-MM)" placeholder="e.g. 2024-01" />
              <FormInput v-model="playground.max" label="Max (YYYY-MM)" placeholder="e.g. 2028-12" />
            </div>
            <FormInput v-model="playground.hint" label="Hint" />
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.required" label="Required (*)" />
              <FormSwitch v-model="playground.disabled" label="Disabled" />
              <FormSwitch v-model="playground.readonly" label="Readonly" />
              <FormSwitch v-model="playground.showCurrent" label="Show This Month" />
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
        <DocExampleCard title="1. Billing Period &amp; Indonesian Locale" description="Click the center label to pick a year directly, or use prev/next arrows to step months." :code="exampleCodes.locale">
          <FormMonthPicker
            v-model="examples.period"
            label="Periode Laporan"
            locale="id-ID"
            hint="Klik bulan/tahun untuk memilih tahun."
          />
        </DocExampleCard>
        <DocExampleCard title="2. Min / Max Bounds &amp; Short Format" description="Restrict selectable months to a specific fiscal window." :code="exampleCodes.bounded">
          <FormMonthPicker
            v-model="examples.bounded"
            label="Fiscal Month (2025–2027)"
            month-format="short"
            min="2025-01"
            max="2027-12"
            hint="Bounded between Jan 2025 and Dec 2027."
          />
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
          <tbody class="divide-y divide-slate-100 dark:divide-theme-border/60 text-slate-700 dark:text-slate-300">
            <tr v-for="row in apiDocs" :key="row.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ row.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ row.type }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ row.default }}</td>
              <td class="px-4 py-3">{{ row.desc }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'

const localeOptions = [
  { label: 'English (en-US)', value: 'en-US' },
  { label: 'Indonesian (id-ID)', value: 'id-ID' }
]

const formatOptions = [
  { label: 'Long (December 2026)', value: 'long' },
  { label: 'Short (Dec 2026)', value: 'short' }
]

const defaultPlayground = () => ({
  value: '2026-12',
  label: 'Reporting Month',
  locale: 'en-US',
  monthFormat: 'long' as 'long' | 'short',
  min: '',
  max: '',
  hint: 'Use arrows for prev/next month, click label to pick year.',
  required: false,
  readonly: false,
  disabled: false,
  showCurrent: true,
  hasError: false,
  errorMessage: 'Please choose a valid month.'
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const examples = reactive({
  period: '2026-12',
  bounded: '2026-06'
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model="month"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.locale !== 'en-US') attrs.push(`locale="${playground.locale}"`)
  if (playground.monthFormat !== 'long') attrs.push(`month-format="${playground.monthFormat}"`)
  if (playground.min) attrs.push(`min="${playground.min}"`)
  if (playground.max) attrs.push(`max="${playground.max}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (playground.required) attrs.push('required')
  if (playground.readonly) attrs.push('readonly')
  if (playground.disabled) attrs.push('disabled')
  if (!playground.showCurrent) attrs.push(':show-current="false"')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormMonthPicker\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  locale: `<FormMonthPicker\n  v-model="period"\n  label="Periode Laporan"\n  locale="id-ID"\n  hint="Klik bulan/tahun untuk memilih tahun."\n/>`,
  bounded: `<FormMonthPicker\n  v-model="bounded"\n  label="Fiscal Month (2025–2027)"\n  month-format="short"\n  min="2025-01"\n  max="2027-12"\n/>`
}

const apiDocs = [
  { name: 'modelValue', type: 'string | null', default: 'Current YYYY-MM', desc: "Selected month in 'YYYY-MM' format." },
  { name: 'label', type: 'string', default: "''", desc: 'Field label displayed above the control.' },
  { name: 'min / max', type: 'string', default: 'undefined', desc: "Minimum / maximum selectable month ('YYYY-MM')." },
  { name: 'minYear / maxYear', type: 'number', default: '1970 / 2100', desc: 'Year bounds used when min or max is omitted.' },
  { name: 'locale', type: 'string', default: "'en-US'", desc: 'BCP 47 locale tag for month name formatting.' },
  { name: 'monthFormat', type: "'long' | 'short'", default: "'long'", desc: 'Display full or abbreviated month name.' },
  { name: 'mobileSheet', type: 'boolean', default: 'true', desc: 'Use draggable bottom sheet on mobile viewports (< 768px).' },
  { name: 'showCurrent', type: 'boolean', default: 'true', desc: 'Show "This Month" quick jump button in the popover footer.' },
  { name: 'required / disabled / readonly', type: 'boolean', default: 'false', desc: 'Standard form state flags.' },
  { name: 'error / hint', type: 'string | boolean', default: 'false / ""', desc: 'Validation error message or helper text.' },
  { name: '@update:modelValue / @change', type: '(value: string) => void', default: '—', desc: "Emitted with the new 'YYYY-MM' string when month or year changes." }
]
</script>

