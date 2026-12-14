<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormChipInput</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormChipInput /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A free-form tag/chip input supporting Enter/Comma creation, Backspace removal, bulk paste splitting (comma, space, or newline), deduplication, and optional <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">validation="email"</code>.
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
                <FormChipInput
                  v-model="playground.value"
                  :label="playground.label"
                  :placeholder="playground.placeholder"
                  :hint="playground.hint"
                  :validation="playground.validation"
                  :required="playground.required"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold truncate max-w-[300px]">{{ JSON.stringify(playground.value) }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormChipInput.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <FormSelect v-model="playground.validation" label="Validation" :options="[{ label: 'None', value: 'none' }, { label: 'Email', value: 'email' }]" />
            <FormInput v-model="playground.hint" label="Hint Text" />
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.required" label="Required (*)" />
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
        <DocExampleCard title="1. Email Chips (Bulk Paste Supported)" description="Paste comma- or space-separated emails; invalid ones are rejected with toast feedback." :code="exampleCodes.email">
          <FormChipInput v-model="examples.emails" label="CC Recipients" validation="email" placeholder="name@company.com..." hint="Press Enter or Comma to add." />
        </DocExampleCard>
        <DocExampleCard title="2. Keyword Tags" description="Free-form keywords without email restriction." :code="exampleCodes.keywords">
          <FormChipInput v-model="examples.keywords" label="SEO Keywords" placeholder="Add keyword..." />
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">v-model</td><td class="px-4 py-3 font-mono text-slate-500">string[]</td><td class="px-4 py-3 font-mono text-slate-500">[]</td><td class="px-4 py-3">Array of chip strings.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">validation</td><td class="px-4 py-3 font-mono text-slate-500">'none' | 'email'</td><td class="px-4 py-3 font-mono text-slate-500">'none'</td><td class="px-4 py-3">Validates each entered chip format.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">label / placeholder / hint / error</td><td class="px-4 py-3 font-mono text-slate-500">string / boolean</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Standard field metadata and error display.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
definePageMeta({ title: 'FormChipInput Showcase' })

const defaultPlayground = () => ({ value: ['nuxt', 'vue'], label: 'Topics', placeholder: 'Type and press Enter...', hint: 'Press Enter, Comma, or paste multiple items', validation: 'none' as 'none' | 'email', required: false, hasError: false, errorMessage: 'Add at least one topic' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ emails: ['team@ashta.dev'], keywords: ['design-system', 'ui-kit'] })

const generatedCode = computed(() => {
  const attrs = ['v-model="chips"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.validation !== 'none') attrs.push(`validation="${playground.validation}"`)
  if (playground.required) attrs.push('required')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormChipInput\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  email: `<FormChipInput v-model="emails" label="CC Recipients" validation="email" />`,
  keywords: `<FormChipInput v-model="keywords" label="SEO Keywords" placeholder="Add keyword..." />`
}
</script>

