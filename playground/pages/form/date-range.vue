<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          FormDateRange
        </h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormDateRange /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A synchronized two-column date range input built on top of <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">FormDatePicker</code>. It binds separate <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">v-model:from</code> and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">v-model:to</code> dates while automatically enforcing cross-date bounds so the start date never exceeds the end date.
      </p>
    </div>

    <!-- ─── 1. Interactive Playground ──────────────────────────────────── -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Icon name="sliders-horizontal" class="text-emerald-500" />
          <span>Interactive Playground</span>
        </h2>
        <span class="text-xs text-slate-400">Modify the controls on the right to see real-time updates</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card p-6 shadow-xs">
        <!-- Live Preview Area -->
        <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Component Preview</span>
            <div class="p-6 rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border flex flex-col items-center justify-center min-h-[160px]">
              <div class="w-full max-w-lg">
                <FormDateRange
                  v-model:from="playground.from"
                  v-model:to="playground.to"
                  :label="playground.label"
                  :hint="playground.hint"
                  :fromPlaceholder="playground.fromPlaceholder"
                  :toPlaceholder="playground.toPlaceholder"
                  :min="playground.min || undefined"
                  :max="playground.max || undefined"
                  :maxToday="playground.maxToday"
                  :clearable="playground.clearable"
                  :disabled="playground.disabled"
                />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3 text-xs text-slate-500 px-1 pt-1">
              <div>
                <span class="block text-[11px] text-slate-400">v-model:from</span>
                <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.from) }}</code>
              </div>
              <div>
                <span class="block text-[11px] text-slate-400">v-model:to</span>
                <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.to) }}</code>
              </div>
            </div>
          </div>

          <!-- Dynamic Generated Code Snippet -->
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Generated Code</span>
            <DocCodeBlock :code="generatedCode" title="FormDateRange.vue" />
          </div>
        </div>

        <!-- Controls Area -->
        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">
              Reset
            </UiButton>
          </div>

          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.fromPlaceholder" label="From Placeholder" />
              <FormInput v-model="playground.toPlaceholder" label="To Placeholder" />
            </div>
            <FormInput v-model="playground.hint" label="Hint Text" placeholder="Helper message" />

            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.min" label="Min Date (YYYY-MM-DD)" placeholder="e.g. 2026-01-01" />
              <FormInput v-model="playground.max" label="Max Date (YYYY-MM-DD)" placeholder="e.g. 2026-12-31" />
            </div>

            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">State Toggles</span>
              <div class="grid grid-cols-2 gap-3">
                <FormSwitch v-model="playground.maxToday" label="Max Today" />
                <FormSwitch v-model="playground.clearable" label="Clearable" />
                <FormSwitch v-model="playground.disabled" label="Disabled" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── 2. Showcase Examples ────────────────────────────────────────── -->
    <section class="space-y-6">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500" />
        <span>Usage Examples</span>
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Example 1: Reporting Period -->
        <DocExampleCard
          title="1. Basic Reporting Period"
          description="Picking a start date automatically limits the end date's minimum, and vice versa."
          :code="exampleCodes.basic"
        >
          <FormDateRange
            v-model:from="examples.reportFrom"
            v-model:to="examples.reportTo"
            label="Transaction Period"
            hint="Filter sales reports between two dates."
          />
          <div class="text-xs text-slate-500 font-mono">
            {{ examples.reportFrom || '—' }} → {{ examples.reportTo || '—' }}
          </div>
        </DocExampleCard>

        <!-- Example 2: Max Today -->
        <DocExampleCard
          title="2. Historical Only (maxToday)"
          description="Prevents users from selecting any future date beyond today."
          :code="exampleCodes.maxToday"
        >
          <FormDateRange
            v-model:from="examples.historyFrom"
            v-model:to="examples.historyTo"
            label="Audit Log Range"
            fromPlaceholder="From (past)"
            toPlaceholder="To (up to today)"
            maxToday
            hint="Future dates are disabled automatically."
          />
        </DocExampleCard>

        <!-- Example 3: Min & Max Bounds -->
        <DocExampleCard
          title="3. Bounded Min & Max Window"
          description="Restrict both inputs within a specific campaign window."
          :code="exampleCodes.window"
        >
          <FormDateRange
            v-model:from="examples.windowFrom"
            v-model:to="examples.windowTo"
            label="Promo Campaign Window"
            :min="windowMin"
            :max="windowMax"
            :hint="`Selectable range: ${windowMin} to ${windowMax}`"
          />
        </DocExampleCard>

        <!-- Example 4: Disabled State -->
        <DocExampleCard
          title="4. Disabled / Locked Range"
          description="Read-only presentation for finalized billing cycles."
          :code="exampleCodes.disabled"
        >
          <FormDateRange
            v-model:from="examples.lockedFrom"
            v-model:to="examples.lockedTo"
            label="Closed Fiscal Period"
            disabled
            :clearable="false"
          />
        </DocExampleCard>
      </div>
    </section>

    <!-- ─── 3. API Reference ────────────────────────────────────────────── -->
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500" />
        <span>Props &amp; Models Reference</span>
      </h2>

      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-slate-200 dark:border-theme-border text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-semibold">Prop / Model</th>
              <th class="px-4 py-3 font-semibold">Type</th>
              <th class="px-4 py-3 font-semibold">Default</th>
              <th class="px-4 py-3 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr v-for="prop in apiProps" :key="prop.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ prop.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ prop.type }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ prop.default }}</td>
              <td class="px-4 py-3">{{ prop.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import dayjs from 'dayjs'
import { toast } from 'vue-sonner'

definePageMeta({
  title: 'FormDateRange Showcase'
})

const today = dayjs()
const windowMin = today.startOf('month').format('YYYY-MM-DD')
const windowMax = today.endOf('month').format('YYYY-MM-DD')

const defaultPlayground = () => ({
  from: today.subtract(7, 'day').format('YYYY-MM-DD'),
  to: today.format('YYYY-MM-DD'),
  label: 'Date Range Filter',
  hint: 'Automatically clamps start and end dates',
  fromPlaceholder: 'Start date (From)',
  toPlaceholder: 'End date (To)',
  min: '',
  max: '',
  maxToday: false,
  clearable: true,
  disabled: false
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const exampleCodes = {
  basic: `<FormDateRange\n  v-model:from="fromDate"\n  v-model:to="toDate"\n  label="Transaction Period"\n  hint="Filter sales reports between two dates."\n/>`,
  maxToday: `<FormDateRange\n  v-model:from="fromDate"\n  v-model:to="toDate"\n  label="Audit Log Range"\n  maxToday\n/>`,
  window: `<FormDateRange\n  v-model:from="fromDate"\n  v-model:to="toDate"\n  label="Promo Campaign Window"\n  :min="windowMin"\n  :max="windowMax"\n/>`,
  disabled: `<FormDateRange\n  v-model:from="fromDate"\n  v-model:to="toDate"\n  label="Closed Fiscal Period"\n  disabled\n  :clearable="false"\n/>`
}

const examples = reactive({
  reportFrom: today.subtract(14, 'day').format('YYYY-MM-DD'),
  reportTo: today.format('YYYY-MM-DD'),
  historyFrom: today.subtract(30, 'day').format('YYYY-MM-DD'),
  historyTo: today.format('YYYY-MM-DD'),
  windowFrom: windowMin,
  windowTo: today.format('YYYY-MM-DD'),
  lockedFrom: today.subtract(1, 'month').startOf('month').format('YYYY-MM-DD'),
  lockedTo: today.subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model:from="fromDate"', 'v-model:to="toDate"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.fromPlaceholder !== 'Start date (From)') attrs.push(`fromPlaceholder="${playground.fromPlaceholder}"`)
  if (playground.toPlaceholder !== 'End date (To)') attrs.push(`toPlaceholder="${playground.toPlaceholder}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (playground.min) attrs.push(`min="${playground.min}"`)
  if (playground.max) attrs.push(`max="${playground.max}"`)
  if (playground.maxToday) attrs.push('maxToday')
  if (!playground.clearable) attrs.push(':clearable="false"')
  if (playground.disabled) attrs.push('disabled')

  return `<FormDateRange\n  ${attrs.join('\n  ')}\n/>`
})

const copied = ref(false)
const copyCode = async (code: string) => {
  await copyToClipboard(code)
  copied.value = true
  toast.success('Code copied to clipboard!')
  setTimeout(() => { copied.value = false }, 2000)
}

const apiProps = [
  { name: 'v-model:from', type: 'string', default: "''", description: 'Start date in YYYY-MM-DD format.' },
  { name: 'v-model:to', type: 'string', default: "''", description: 'End date in YYYY-MM-DD format.' },
  { name: 'label', type: 'string', default: "''", description: 'Uppercase section label rendered above both pickers.' },
  { name: 'hint', type: 'string', default: "''", description: 'Helper text rendered below the date range inputs.' },
  { name: 'fromPlaceholder', type: 'string', default: "'Start date (From)'", description: 'Placeholder for the start date picker.' },
  { name: 'toPlaceholder', type: 'string', default: "'End date (To)'", description: 'Placeholder for the end date picker.' },
  { name: 'min', type: 'string', default: 'undefined', description: 'Earliest selectable date (YYYY-MM-DD).' },
  { name: 'max', type: 'string', default: 'undefined', description: 'Latest selectable date (YYYY-MM-DD).' },
  { name: 'maxToday', type: 'boolean', default: 'false', description: 'Caps both pickers at today and clamps programmatic values.' },
  { name: 'clearable', type: 'boolean', default: 'true', description: 'Allows clearing either date from the calendar footer.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables both start and end date pickers.' },
  { name: 'error', type: 'string | boolean', default: 'false', description: 'Highlights both pickers in red and displays an error message below.' }
]
</script>

