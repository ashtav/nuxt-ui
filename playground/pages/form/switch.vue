<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormSwitch</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormSwitch /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A tactile boolean toggle switch with liquid press-stretch animation, spring bounce overshoot, theme-primary active track, and reduced-motion accessibility support.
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
              <FormSwitch v-model="playground.value" :label="playground.label" :loading="playground.loading" :disabled="playground.disabled" />
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.value) }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormSwitch.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3 pt-1">
              <FormSwitch v-model="playground.loading" label="Loading" />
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
        <DocExampleCard title="1. Settings List" description="Combine multiple switches vertically using flex-col." :code="exampleCodes.settings">
          <div class="flex flex-col gap-3">
            <FormSwitch v-model="examples.email" label="Email notifications" />
            <FormSwitch v-model="examples.autoSave" label="Auto-save drafts" />
            <FormSwitch v-model="examples.beta" label="Enable beta features" />
          </div>
        </DocExampleCard>
        <DocExampleCard title="2. Loading & Disabled States" description="Hides the circle thumb and shows a spinner in its position while saving." :code="exampleCodes.disabled">
          <div class="flex flex-col gap-3">
            <FormSwitch :modelValue="true" label="Saving preference..." loading />
            <FormSwitch :modelValue="false" label="Syncing status..." loading />
            <FormSwitch :modelValue="true" label="Two-factor authentication (Required)" disabled />
          </div>
        </DocExampleCard>
        <DocExampleCard title="3. Async Toggle (1s Loading)" description="Simulates an API call: shows loading for 1 second on both ON and OFF." :code="exampleCodes.async">
          <div class="flex flex-col gap-3">
            <FormSwitch
              :modelValue="asyncSwitch.value"
              :loading="asyncSwitch.loading"
              :label="asyncSwitch.loading ? 'Updating server...' : (asyncSwitch.value ? 'Auto-backup enabled' : 'Auto-backup disabled')"
              @update:modelValue="handleAsyncToggle"
            />
          </div>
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">v-model</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Toggle state.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">label</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Text label (or use default slot).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">subtitle</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Optional description displayed below the label.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">icon</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Optional leading Hugeicons name next to the label block (or use <code class="text-[11px]">#icon</code> slot).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">position</td><td class="px-4 py-3 font-mono text-slate-500">'left' | 'right'</td><td class="px-4 py-3 font-mono text-slate-500">'left'</td><td class="px-4 py-3">Places the switch toggle as prefix (<code class="text-[11px]">'left'</code>) or full-width suffix (<code class="text-[11px]">'right'</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">loading</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Hides thumb and shows spinner in its position while disabling interaction.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">disabled</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Disables interaction.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">error</td><td class="px-4 py-3 font-mono text-slate-500">string | boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Highlights track border in red and displays error message below.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
definePageMeta({ title: 'FormSwitch Showcase' })

const defaultPlayground = () => ({ value: true, label: 'Enable notifications', loading: false, disabled: false })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ email: true, autoSave: true, beta: false })
const asyncSwitch = reactive({ value: false, loading: false })

const handleAsyncToggle = (nextVal: boolean) => {
  if (asyncSwitch.loading) return
  asyncSwitch.value = nextVal
  asyncSwitch.loading = true
  setTimeout(() => {
    asyncSwitch.loading = false
  }, 1000)
}

const generatedCode = computed(() => {
  const attrs = ['v-model="enabled"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.loading) attrs.push('loading')
  if (playground.disabled) attrs.push('disabled')
  return `<FormSwitch\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  settings: `<div class="flex flex-col gap-3">\n  <FormSwitch v-model="email" label="Email notifications" />\n  <FormSwitch v-model="autoSave" label="Auto-save drafts" />\n</div>`,
  disabled: `<div class="flex flex-col gap-3">\n  <FormSwitch :modelValue="true" label="Saving preference..." loading />\n  <FormSwitch :modelValue="true" label="Two-factor authentication" disabled />\n</div>`,
  async: `<FormSwitch\n  :modelValue="enabled"\n  :loading="isSaving"\n  label="Auto-backup"\n  @update:modelValue="handleAsyncToggle"\n/>`
}
</script>

