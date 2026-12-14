<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          FormRadio
        </h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormRadio /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        An accessible radio button group supporting vertical &amp; horizontal layouts, built-in animated skeleton loading state (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">loading</code>), per-option disabled state, and validation error feedback.
      </p>
    </div>

    <!-- ─── 1. Interactive Playground ──────────────────────────────────── -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Icon name="sliders-horizontal" class="text-emerald-500" />
          <span>Interactive Playground</span>
        </h2>
        <span class="text-xs text-slate-400">Modify orientation and states on the right</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card p-6 shadow-xs">
        <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Component Preview</span>
            <div class="p-6 rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border flex flex-col items-center justify-center min-h-[160px]">
              <div class="w-full max-w-md">
                <FormRadio
                  v-model="playground.value"
                  :label="playground.label"
                  :hint="playground.hint"
                  :options="planOptions"
                  :variant="playground.variant"
                  :orientation="playground.orientation"
                  :required="playground.required"
                  :loading="playground.loading"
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

          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Generated Code</span>
            <DocCodeBlock :code="generatedCode" title="FormRadio.vue" />
          </div>
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>

          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.variant" label="Variant" :options="variantOptions" />
              <FormSelect v-model="playground.orientation" label="Orientation" :options="orientationOptions" />
            </div>
            <FormInput v-model="playground.hint" label="Hint Text" />

            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">State Toggles</span>
              <div class="grid grid-cols-2 gap-3">
                <FormSwitch v-model="playground.required" label="Required (*)" />
                <FormSwitch v-model="playground.loading" label="Loading Skeleton" />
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
          title="1. Segmented Sliding Control"
          description="Smooth Apple-style sliding active indicator with variant='segmented'."
          :code="exampleCodes.segmented"
        >
          <FormRadio
            v-model="examples.period"
            label="Timeframe"
            variant="segmented"
            :options="[
              { label: '7D', value: '7d' },
              { label: '30D', value: '30d' },
              { label: '90D', value: '90d' },
              { label: '1Y', value: '1y' }
            ]"
          />
          <FormRadio
            v-model="examples.delivery"
            label="Delivery Method (Pill with Icons)"
            variant="pill"
            :options="[
              { label: 'Online', value: 'online', icon: 'laptop' },
              { label: 'Offline', value: 'offline', icon: 'building-01' },
              { label: 'Hybrid', value: 'hybrid', icon: 'globe-02' }
            ]"
          />
        </DocExampleCard>

        <DocExampleCard
          title="2. Skeleton Loading State"
          description="Automatically renders pulse skeleton items for both default and pill variants while options are fetched."
          :code="exampleCodes.loading"
        >
          <FormRadio
            v-model="examples.loadingVal"
            label="Fetching Branches..."
            :options="[]"
            loading
          />
          <FormRadio
            v-model="examples.loadingVal"
            label="Fetching Plans (Pill)..."
            variant="pill"
            :options="[]"
            loading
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
import { reactive, computed } from 'vue'

definePageMeta({ title: 'FormRadio Showcase' })

const planOptions = [
  { label: 'Starter (Free)', value: 'starter' },
  { label: 'Pro ($19/mo)', value: 'pro' },
  { label: 'Enterprise (Contact Sales)', value: 'enterprise' }
]

const variantOptions = [
  { label: 'Default', value: 'default' },
  { label: 'Pill', value: 'pill' },
  { label: 'Segmented (Sliding)', value: 'segmented' }
]

const orientationOptions = [
  { label: 'Vertical', value: 'vertical' },
  { label: 'Horizontal', value: 'horizontal' }
]

const defaultPlayground = () => ({
  value: 'pro',
  label: 'Subscription Plan',
  hint: 'You can switch plans anytime',
  variant: 'default' as 'default' | 'pill' | 'segmented',
  orientation: 'vertical' as 'vertical' | 'horizontal',
  required: true,
  loading: false,
  disabled: false,
  hasError: false,
  errorMessage: 'Please select a plan'
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const examples = reactive({
  period: '30d',
  delivery: 'online',
  loadingVal: ''
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model="plan"', ':options="options"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.variant !== 'default') attrs.push(`variant="${playground.variant}"`)
  if (playground.orientation !== 'vertical') attrs.push(`orientation="${playground.orientation}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (playground.required) attrs.push('required')
  if (playground.loading) attrs.push('loading')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormRadio\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  segmented: `<FormRadio\n  v-model="period"\n  label="Timeframe"\n  variant="segmented"\n  :options="[{ label: '7D', value: '7d' }, { label: '30D', value: '30d' }, ...]"\n/>`,
  loading: `<FormRadio v-model="branch" label="Fetching Branches..." :options="[]" loading />\n<FormRadio v-model="plan" label="Fetching Plans (Pill)..." variant="pill" :options="[]" loading />`
}

const apiProps = [
  { name: 'v-model', type: 'string', default: "''", description: 'Currently selected radio value.' },
  { name: 'options', type: 'RadioOption[]', default: 'required', description: 'Array of { label, value, icon?, disabled? }.' },
  { name: 'variant', type: "'default' | 'pill' | 'segmented'", default: "'default'", description: 'Visual style: classic radio, pill buttons, or sliding segmented control.' },
  { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Layout direction for default variant.' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Renders animated pulse skeleton placeholders.' },
  { name: 'label / hint / error', type: 'string / boolean', default: "''", description: 'Legend label, helper hint, and validation error.' },
  { name: '@change', type: '(option: RadioOption) => void', default: '-', description: 'Emitted with the selected RadioOption.' }
]
</script>

