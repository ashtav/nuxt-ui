<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          FormTextarea
        </h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormTextarea /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A multi-line textarea control with configurable <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">rows</code>, <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">resize</code> behavior, flex-grow mode, live character counter (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">showCount</code> + <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">maxLength</code>), validation error state, and optional input formatters.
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
        <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Component Preview</span>
            <div class="p-6 rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border flex flex-col items-center justify-center min-h-[180px]">
              <div class="w-full max-w-md">
                <FormTextarea
                  v-model="playground.value"
                  :label="playground.label"
                  :placeholder="playground.placeholder"
                  :hint="playground.hint"
                  :rows="Number(playground.rows) || 3"
                  :resize="playground.resize"
                  :autoResize="playground.autoResize"
                  :maxLength="playground.maxLength ? Number(playground.maxLength) : undefined"
                  :showCount="playground.showCount"
                  :required="playground.required"
                  :disabled="playground.disabled"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model length:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ (playground.value || '').length }} chars</code>
            </div>
          </div>

          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Generated Code</span>
            <DocCodeBlock :code="generatedCode" title="FormTextarea.vue" />
          </div>
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>

          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <FormInput v-model="playground.placeholder" label="Placeholder" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.resize" label="Resize" :options="resizeOptions" />
              <FormInput v-model="playground.rows" label="Rows" type="number" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.maxLength" label="Max Length" type="number" placeholder="e.g. 200" />
              <FormInput v-model="playground.hint" label="Hint Text" />
            </div>

            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">State Toggles</span>
              <div class="grid grid-cols-2 gap-3">
                <FormSwitch v-model="playground.autoResize" label="Auto Resize" />
                <FormSwitch v-model="playground.showCount" label="Show Count" />
                <FormSwitch v-model="playground.required" label="Required (*)" />
                <FormSwitch v-model="playground.disabled" label="Disabled" />
                <FormSwitch v-model="playground.hasError" label="Error State" />
              </div>
            </div>

            <FormInput v-if="playground.hasError" v-model="playground.errorMessage" label="Error Message" />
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
        <DocExampleCard
          title="1. Character Counter & Max Length"
          description="Combine showCount and maxLength for bios or short notes."
          :code="exampleCodes.counter"
        >
          <FormTextarea
            v-model="examples.bio"
            label="Short Bio"
            placeholder="Tell us about yourself..."
            :maxLength="160"
            showCount
            hint="Displayed on your public instructor profile."
          />
        </DocExampleCard>

        <DocExampleCard
          title="2. Error & Non-Resizable"
          description="Lock resize handle with resize='none' and display validation feedback."
          :code="exampleCodes.error"
        >
          <FormTextarea
            v-model="examples.reason"
            label="Rejection Reason"
            placeholder="Provide at least 20 characters..."
            resize="none"
            required
            error="Rejection reason must be at least 20 characters."
          />
        </DocExampleCard>
      </div>
    </section>

    <!-- ─── 3. API Reference ────────────────────────────────────────────── -->
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500" />
        <span>Props Reference</span>
      </h2>

      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-slate-200 dark:border-theme-border text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-semibold">Prop</th>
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
import { reactive, computed, watch } from 'vue'

definePageMeta({ title: 'FormTextarea Showcase' })

const defaultPlayground = () => ({
  value: '',
  label: 'Notes',
  placeholder: 'Write additional notes here...',
  hint: 'Supports markdown or plain text',
  rows: '3',
  resize: 'vertical' as 'none' | 'vertical',
  autoResize: false,
  maxLength: '200',
  showCount: true,
  required: false,
  disabled: false,
  hasError: false,
  errorMessage: 'Notes cannot be empty'
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

watch(
  () => playground.autoResize,
  (enabled) => {
    if (enabled && playground.maxLength === '200') {
      playground.maxLength = ''
    }
  }
)

const resizeOptions = [
  { label: 'Vertical', value: 'vertical' },
  { label: 'None', value: 'none' }
]

const examples = reactive({
  bio: 'Frontend engineer building clean Nuxt 3 & 4 design systems.',
  reason: ''
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model="notes"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.placeholder) attrs.push(`placeholder="${playground.placeholder}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (Number(playground.rows) !== 3) attrs.push(`:rows="${playground.rows}"`)
  if (playground.resize !== 'vertical') attrs.push(`resize="${playground.resize}"`)
  if (playground.autoResize) attrs.push('autoResize')
  if (playground.maxLength) attrs.push(`:maxLength="${playground.maxLength}"`)
  if (playground.showCount) attrs.push('showCount')
  if (playground.required) attrs.push('required')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormTextarea\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  counter: `<FormTextarea\n  v-model="bio"\n  label="Short Bio"\n  :maxLength="160"\n  showCount\n  hint="Displayed on your public instructor profile."\n/>`,
  error: `<FormTextarea\n  v-model="reason"\n  label="Rejection Reason"\n  resize="none"\n  required\n  error="Rejection reason must be at least 20 characters."\n/>`
}

const apiProps = [
  { name: 'v-model', type: 'string | null', default: "''", description: 'Two-way bound text content.' },
  { name: 'label / hint', type: 'string', default: "''", description: 'Field label and helper text.' },
  { name: 'rows', type: 'string | number', default: '3', description: 'Visible row height of the textarea.' },
  { name: 'resize', type: "'none' | 'vertical'", default: "'vertical'", description: 'Controls vertical resize handle behavior.' },
  { name: 'autoResize', type: 'boolean', default: 'false', description: 'Automatically adjusts textarea height to fit its text content.' },
  { name: 'maxLength / showCount', type: 'number / boolean', default: 'undefined / false', description: 'Caps character count and displays live counter.' },
  { name: 'grow', type: 'boolean', default: 'false', description: 'Expands textarea to fill available vertical flex space.' },
  { name: 'required / error', type: 'boolean / string | boolean', default: 'false', description: 'Marks field required (*) and displays validation error.' }
]
</script>

