<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormCombobox</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormCombobox /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A multi-select tag combobox with teleported searchable dropdown, optional custom tag creation (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">allowCustom</code>), email validation mode, max selection limit (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">max</code>), and server-side search support.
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
                <FormCombobox
                  v-model="playground.value"
                  :label="playground.label"
                  :placeholder="playground.placeholder"
                  :options="tagOptions"
                  :allowCustom="playground.allowCustom"
                  :clearable="playground.clearable"
                  :max="playground.max ? Number(playground.max) : undefined"
                  :required="playground.required"
                  :disabled="playground.disabled"
                  :loading="playground.loading"
                  :hint="playground.hint"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold truncate max-w-[300px]">{{ JSON.stringify(playground.value) }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormCombobox.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.placeholder" label="Placeholder" />
              <FormInput v-model="playground.max" label="Max Items" type="number" placeholder="e.g. 3" />
            </div>
            <FormInput v-model="playground.hint" label="Hint Text" />
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.allowCustom" label="Allow Custom" />
              <FormSwitch v-model="playground.clearable" label="Clearable" />
              <FormSwitch v-model="playground.required" label="Required (*)" />
              <FormSwitch v-model="playground.loading" label="Loading" />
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
        <DocExampleCard title="1. Email Recipients with Validation" description="Combine allowCustom and validation='email' for invite lists." :code="exampleCodes.email">
          <FormCombobox v-model="examples.emails" label="Invite Team Members" placeholder="Type email and press Enter..." :options="[{ label: 'alice@example.com', value: 'alice@example.com' }, { label: 'bob@example.com', value: 'bob@example.com' }]" allowCustom validation="email" />
        </DocExampleCard>
        <DocExampleCard title="2. Max Selection Limit" description="Restrict selection to at most 2 categories." :code="exampleCodes.max">
          <FormCombobox v-model="examples.categories" label="Course Categories (Max 2)" :options="tagOptions" :max="2" hint="Maximum 2 tags allowed." />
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
import { reactive, computed } from 'vue'
definePageMeta({ title: 'FormCombobox Showcase' })

const tagOptions = [
  { label: 'Frontend', value: 'frontend' },
  { label: 'Backend', value: 'backend' },
  { label: 'UI/UX', value: 'uiux' },
  { label: 'DevOps', value: 'devops' },
  { label: 'Mobile', value: 'mobile' }
]
const defaultPlayground = () => ({ value: ['frontend', 'uiux'], label: 'Tags', placeholder: 'Search or add tags...', hint: 'Type to filter or add custom tags', allowCustom: true, clearable: true, max: '', required: false, disabled: false, loading: false, hasError: false, errorMessage: 'Select at least one tag' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ emails: ['alice@example.com'], categories: ['frontend'] })

const generatedCode = computed(() => {
  const attrs = ['v-model="tags"', ':options="options"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.allowCustom) attrs.push('allowCustom')
  if (playground.max) attrs.push(`:max="${playground.max}"`)
  if (playground.required) attrs.push('required')
  if (playground.loading) attrs.push('loading')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormCombobox\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  email: `<FormCombobox\n  v-model="emails"\n  label="Invite Team Members"\n  :options="memberOptions"\n  allowCustom\n  validation="email"\n/>`,
  max: `<FormCombobox v-model="categories" label="Course Categories (Max 2)" :options="options" :max="2" />`
}

const apiProps = [
  { name: 'v-model', type: '(string | number)[]', default: '[]', description: 'Array of selected option values.' },
  { name: 'options', type: 'ComboboxOption[]', default: 'required', description: 'Array of { label, value, disabled? }.' },
  { name: 'allowCustom', type: 'boolean', default: 'false', description: 'Allows creating new options not in the list.' },
  { name: 'validation', type: "'email'", default: 'undefined', description: 'Validates custom added tags as email addresses.' },
  { name: 'max', type: 'number', default: 'undefined', description: 'Maximum number of tags that can be selected.' },
  { name: 'serverSide / loading', type: 'boolean', default: 'false', description: 'Disables client filtering and shows loading spinner for async search.' },
  { name: 'mobileSheet', type: 'boolean', default: 'true', description: 'Renders options in a draggable bottom sheet modal on mobile viewports (< 768px), matching FormSelect.' },
  { name: 'searchAutofocus', type: 'boolean', default: 'false', description: 'Autofocuses the search input when the mobile bottom sheet opens.' }
]
</script>

