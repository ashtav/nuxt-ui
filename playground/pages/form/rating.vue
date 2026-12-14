<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormRating</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormRating /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        An interactive star rating input with hover preview, configurable <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">max</code> stars, <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">sm/md/lg</code> sizing, optional numeric score badge, and readonly display mode.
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
              <FormRating
                v-model="playground.value"
                :label="playground.label"
                :max="Number(playground.max) || 5"
                :size="playground.size"
                :showValue="playground.showValue"
                :clearable="playground.clearable"
                :readonly="playground.readonly"
                :disabled="playground.disabled"
                :error="playground.hasError ? playground.errorMessage : false"
              />
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ playground.value }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormRating.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.size" label="Size" :options="[{ label: 'Small', value: 'sm' }, { label: 'Medium', value: 'md' }, { label: 'Large', value: 'lg' }]" />
              <FormInput v-model="playground.max" label="Max Stars" type="number" />
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.showValue" label="Show Value" />
              <FormSwitch v-model="playground.clearable" label="Clearable" />
              <FormSwitch v-model="playground.readonly" label="Readonly" />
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
        <DocExampleCard title="1. Large Interactive Review" description="Use size='lg' and showValue for feedback forms." :code="exampleCodes.review">
          <FormRating v-model="examples.review" label="Rate your session" size="lg" showValue />
        </DocExampleCard>
        <DocExampleCard title="2. Readonly Score Display" description="Display static ratings in cards or tables." :code="exampleCodes.readonly">
          <FormRating :modelValue="4" size="sm" readonly showValue label="Average Rating" />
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">v-model</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono text-slate-500">0</td><td class="px-4 py-3">Selected star count.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">max</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono text-slate-500">5</td><td class="px-4 py-3">Total number of stars.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">size</td><td class="px-4 py-3 font-mono text-slate-500">'sm' | 'md' | 'lg'</td><td class="px-4 py-3 font-mono text-slate-500">'md'</td><td class="px-4 py-3">Star icon size.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">showValue / clearable</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false / true</td><td class="px-4 py-3">Shows numeric score badge and allows clicking active star to reset to 0.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">readonly / disabled / error</td><td class="px-4 py-3 font-mono text-slate-500">boolean / string | boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Interactive states and validation error message.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@change</td><td class="px-4 py-3 font-mono text-slate-500">(value: number) => void</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Emitted when rating changes.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
definePageMeta({ title: 'FormRating Showcase' })

const defaultPlayground = () => ({ value: 4, label: 'Service Rating', max: '5', size: 'md' as 'sm' | 'md' | 'lg', showValue: true, clearable: true, readonly: false, disabled: false, hasError: false, errorMessage: 'Please provide a rating' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ review: 5 })

const generatedCode = computed(() => {
  const attrs = ['v-model="rating"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.size !== 'md') attrs.push(`size="${playground.size}"`)
  if (Number(playground.max) !== 5) attrs.push(`:max="${playground.max}"`)
  if (playground.showValue) attrs.push('showValue')
  if (playground.readonly) attrs.push('readonly')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormRating\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  review: `<FormRating v-model="rating" label="Rate your session" size="lg" showValue />`,
  readonly: `<FormRating :modelValue="4" size="sm" readonly showValue />`
}
</script>

