<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          FormDatePicker
        </h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormDatePicker /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A flexible teleported calendar popover supporting <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">single</code>, <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">range</code>, <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">multiple</code>, and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">month</code> selection modes, integrated wheel time picker, year jump grid, swipe gestures, min/max bounds, and disabled day rules.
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
              <div class="w-full max-w-md">
                <FormDatePicker
                  :key="playground.mode"
                  v-model="playground.value"
                  :label="playground.label"
                  :placeholder="playground.placeholder"
                  :mode="playground.mode"
                  :hint="playground.hint"
                  :required="playground.required"
                  :clearable="playground.clearable"
                  :showToday="playground.showToday"
                  :showTime="playground.showTime && playground.mode === 'single'"
                  :confirm="playground.confirm"
                  :disabled="playground.disabled"
                  :readonly="playground.readonly"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold truncate max-w-[340px]">
                {{ JSON.stringify(playground.value) }}
              </code>
            </div>
          </div>

          <!-- Dynamic Generated Code Snippet -->
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Generated Code</span>
            <DocCodeBlock :code="generatedCode" title="FormDatePicker.vue" />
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
            <FormInput v-model="playground.placeholder" label="Placeholder" />

            <div class="grid grid-cols-2 gap-3">
              <FormSelect
                v-model="playground.mode"
                label="Selection Mode"
                :options="modeOptions"
              />
              <FormInput v-model="playground.hint" label="Hint Text" placeholder="Helper message" />
            </div>

            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Behavior &amp; State</span>
              <div class="grid grid-cols-2 gap-3">
                <FormSwitch v-model="playground.required" label="Required (*)" />
                <FormSwitch v-model="playground.clearable" label="Clearable" />
                <FormSwitch v-model="playground.showToday" label="Show Today" />
                <FormSwitch v-model="playground.showTime" label="Show Time" />
                <FormSwitch v-model="playground.confirm" label="Confirm Button" />
                <FormSwitch v-model="playground.disabled" label="Disabled" />
                <FormSwitch v-model="playground.readonly" label="Readonly" />
                <FormSwitch v-model="playground.hasError" label="Error State" />
              </div>
            </div>

            <FormInput
              v-if="playground.hasError"
              v-model="playground.errorMessage"
              label="Error Message"
              placeholder="Validation error message"
            />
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
        <!-- Example 1: Single & DateTime -->
        <DocExampleCard
          title="1. Single Date & DateTime"
          description="Standard date picker and date + scroll-wheel time picker (showTime)."
          :code="exampleCodes.single"
        >
          <FormDatePicker
            v-model="examples.single"
            label="Booking Date"
            showToday
            required
          />
          <FormDatePicker
            v-model="examples.dateTime"
            label="Appointment Schedule"
            showTime
            showToday
            confirm
            hint="Scroll over the hour/minute boxes to adjust time."
          />
        </DocExampleCard>

        <!-- Example 2: Range & Multiple Modes -->
        <DocExampleCard
          title="2. Range & Multiple Selection"
          description="Pick a contiguous range ({ start, end }) or non-contiguous dates (string[])."
          :code="exampleCodes.modes"
        >
          <FormDatePicker
            v-model="examples.range"
            mode="range"
            label="Leave Period (Range)"
            placeholder="Select start & end dates"
          />
          <FormDatePicker
            v-model="examples.multiple"
            mode="multiple"
            label="Recurring Class Dates (Multiple)"
            placeholder="Pick multiple dates"
          />
        </DocExampleCard>

        <!-- Example 3: Month Picker & Constraints -->
        <DocExampleCard
          title="3. Month Mode & Disabled Weekends"
          description="Select a month (YYYY-MM) or restrict selectable days with disabledDays & min/max."
          :code="exampleCodes.constraints"
        >
          <FormDatePicker
            v-model="examples.month"
            mode="month"
            label="Payroll Period (Month)"
            placeholder="Select month"
          />
          <FormDatePicker
            v-model="examples.weekdaysOnly"
            label="Workday Only (No Weekends)"
            :disabledDays="['weekend']"
            :min="minBound"
            hint="Weekends and past dates are disabled."
          />
        </DocExampleCard>

        <!-- Example 4: Custom Trigger & States -->
        <DocExampleCard
          title="4. Custom Trigger Slot & Validation"
          description="Use the default slot for custom trigger UI, or show validation/readonly states."
          :code="exampleCodes.custom"
        >
          <div>
            <span class="text-xs font-semibold text-slate-500 block mb-1.5">Custom Button Trigger:</span>
            <FormDatePicker v-model="examples.customSlot" showToday>
              <template #default="{ displayText }">
                <UiButton variant="outline" size="sm" icon="calendar-03">
                  {{ displayText || 'Pick Custom Date' }}
                </UiButton>
              </template>
            </FormDatePicker>
          </div>
          <FormDatePicker
            v-model="examples.errorDate"
            label="Expiration Date"
            required
            error="Expiration date is required."
          />
        </DocExampleCard>
      </div>
    </section>

    <!-- ─── 3. API Reference ────────────────────────────────────────────── -->
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500" />
        <span>Props &amp; Events Reference</span>
      </h2>

      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-slate-200 dark:border-theme-border text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-semibold">Prop / Event</th>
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
import { ref, reactive, computed, watch } from 'vue'
import dayjs from 'dayjs'
import { toast } from 'vue-sonner'

definePageMeta({
  title: 'FormDatePicker Showcase'
})

const todayIso = dayjs().format('YYYY-MM-DD')
const minBound = todayIso

const defaultPlayground = () => ({
  value: todayIso as any,
  label: 'Select Date',
  placeholder: 'Choose a date...',
  mode: 'single' as 'single' | 'range' | 'multiple' | 'month',
  hint: '',
  required: false,
  clearable: true,
  showToday: true,
  showTime: false,
  confirm: false,
  disabled: false,
  readonly: false,
  hasError: false,
  errorMessage: 'Please select a valid date'
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const exampleCodes = {
  single: `<FormDatePicker\n  v-model="appointment"\n  label="Appointment Schedule"\n  showTime\n  showToday\n  confirm\n/>`,
  modes: `<FormDatePicker v-model="range" mode="range" label="Leave Period" />\n<FormDatePicker v-model="dates" mode="multiple" label="Class Dates" />`,
  constraints: `<FormDatePicker\n  v-model="workday"\n  label="Workday Only"\n  :disabledDays="['weekend']"\n  :min="todayIso"\n/>`,
  custom: `<FormDatePicker v-model="date" showToday>\n  <template #default="{ displayText }">\n    <UiButton variant="outline" size="sm" icon="calendar-03">\n      {{ displayText || 'Pick Custom Date' }}\n    </UiButton>\n  </template>\n</FormDatePicker>`
}

watch(() => playground.mode, (newMode) => {
  if (newMode === 'range') {
    playground.value = { start: todayIso, end: dayjs().add(5, 'day').format('YYYY-MM-DD') }
  } else if (newMode === 'multiple') {
    playground.value = [todayIso, dayjs().add(2, 'day').format('YYYY-MM-DD')]
  } else if (newMode === 'month') {
    playground.value = dayjs().format('YYYY-MM')
  } else {
    playground.value = todayIso
  }
})

const modeOptions = [
  { label: 'Single Date', value: 'single' },
  { label: 'Date Range', value: 'range' },
  { label: 'Multiple Dates', value: 'multiple' },
  { label: 'Month Picker', value: 'month' }
]

const examples = reactive({
  single: todayIso,
  dateTime: new Date().toISOString(),
  range: { start: todayIso, end: dayjs().add(4, 'day').format('YYYY-MM-DD') },
  multiple: [todayIso, dayjs().add(3, 'day').format('YYYY-MM-DD'), dayjs().add(7, 'day').format('YYYY-MM-DD')],
  month: dayjs().format('YYYY-MM'),
  weekdaysOnly: null as string | null,
  customSlot: todayIso,
  errorDate: null as string | null
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model="date"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.placeholder && playground.placeholder !== 'Select date') {
    attrs.push(`placeholder="${playground.placeholder}"`)
  }
  if (playground.mode !== 'single') attrs.push(`mode="${playground.mode}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (playground.required) attrs.push('required')
  if (!playground.clearable) attrs.push(':clearable="false"')
  if (playground.showToday) attrs.push('showToday')
  if (playground.showTime && playground.mode === 'single') attrs.push('showTime')
  if (playground.confirm) attrs.push('confirm')
  if (playground.disabled) attrs.push('disabled')
  if (playground.readonly) attrs.push('readonly')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)

  return `<FormDatePicker\n  ${attrs.join('\n  ')}\n/>`
})

const copied = ref(false)
const copyCode = async (code: string) => {
  await copyToClipboard(code)
  copied.value = true
  toast.success('Code copied to clipboard!')
  setTimeout(() => { copied.value = false }, 2000)
}

const apiProps = [
  { name: 'v-model', type: 'string | string[] | DateRangeValue | null', default: 'null', description: 'Selected value shape depends on mode ("YYYY-MM-DD", { start, end }, string[], or "YYYY-MM").' },
  { name: 'mode', type: "'single' | 'range' | 'multiple' | 'month'", default: "'single'", description: 'Controls calendar selection behavior.' },
  { name: 'min / max', type: 'string | Date', default: 'undefined', description: 'Earliest and latest selectable dates (aliases: minDate, maxDate).' },
  { name: 'showTime', type: 'boolean', default: 'false', description: 'Enables scroll-wheel hour/minute time selector in single mode.' },
  { name: 'showToday', type: 'boolean', default: 'false', description: 'Displays a quick "Today" action button in the calendar footer.' },
  { name: 'confirm', type: 'boolean', default: 'false', description: 'Shows an "Apply" button instead of auto-closing on click.' },
  { name: 'clearable', type: 'boolean', default: 'true', description: 'Displays a "Clear" button in the calendar footer.' },
  { name: 'mobileSheet', type: 'boolean', default: 'true', description: 'Renders as a floating bottom sheet with margin on mobile viewports (< 768px).' },
  { name: 'disabledDays', type: "(number | string)[] | ((date, iso) => boolean)", default: '[]', description: "Disables specific weekdays ('weekend', 'sunday', 0..6), ISO dates, or predicate." },
  { name: 'required / disabled / readonly', type: 'boolean', default: 'false', description: 'Standard form control states.' },
  { name: 'error', type: 'string | boolean', default: 'false', description: 'Displays red validation styling and error message.' },
  { name: '#default slot', type: '{ toggle, open, displayText }', default: '-', description: 'Replaces the default trigger button with custom trigger markup.' },
  { name: '@change', type: '(value) => void', default: '-', description: 'Emitted when the selected date(s) change.' }
]
</script>

