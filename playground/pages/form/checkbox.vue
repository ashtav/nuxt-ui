<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          FormCheckbox
        </h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormCheckbox /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A multi-select checkbox group supporting vertical or horizontal orientation, minimum selection validation (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">min</code> + <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">required</code>), per-option disabled states, and rich HTML descriptions.
      </p>
    </div>

    <!-- ─── 1. Interactive Playground ──────────────────────────────────── -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Icon name="sliders-horizontal" class="text-emerald-500" />
          <span>Interactive Playground</span>
        </h2>
        <span class="text-xs text-slate-400">Toggle options and props on the right</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card p-6 shadow-xs">
        <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Component Preview</span>
            <div class="p-6 rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border flex flex-col items-center justify-center min-h-[160px]">
              <div class="w-full max-w-md">
                <FormCheckbox
                  v-model="playground.value"
                  :label="playground.label"
                  :hint="playground.hint"
                  :options="baseOptions"
                  :variant="playground.variant"
                  :orientation="playground.orientation"
                  :min="Number(playground.min) || 1"
                  :required="playground.required"
                  :loading="playground.loading"
                  :disabled="playground.disabled"
                  :errorText="playground.hasError ? playground.errorMessage : ''"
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
            <DocCodeBlock :code="generatedCode" title="FormCheckbox.vue" />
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
            <FormInput v-model="playground.min" label="Min Selected" type="number" />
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

            <FormInput v-if="playground.hasError" v-model="playground.errorMessage" label="Error Text" />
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
          title="1. Single Checkbox with Title & Subtitle"
          description="Omit options to use a standalone boolean checkbox with optional label and subtitle."
          :code="exampleCodes.single"
        >
          <FormCheckbox
            v-model="examples.agreed"
            label="Subscribe to product updates"
            subtitle="Receive release notes and changelog summaries once a week."
          />
          <FormCheckbox v-model="examples.bare" />
        </DocExampleCard>

        <DocExampleCard
          title="2. Single Checkbox with Link Slot & Loading"
          description="Links inside default slot won't toggle the checkbox; supports sm size and loading state."
          :code="exampleCodes.singleSlot"
        >
          <FormCheckbox v-model="examples.terms" align="start" required>
            I agree to the <a href="#terms" class="text-emerald-600 dark:text-emerald-400 underline" @click.prevent>Terms of Service</a>.
          </FormCheckbox>
          <FormCheckbox v-model="examples.syncing" size="sm" loading label="Syncing preference..." />
        </DocExampleCard>

        <DocExampleCard
          title="3. Group Pill Variant"
          description="Switch group mode to tactile pill chips with variant='pill'."
          :code="exampleCodes.pill"
        >
          <FormCheckbox
            v-model="examples.days"
            label="Available Days"
            variant="pill"
            :options="[
              { label: 'Mon', value: 'mon' },
              { label: 'Tue', value: 'tue' },
              { label: 'Wed', value: 'wed' },
              { label: 'Thu', value: 'thu' },
              { label: 'Fri', value: 'fri' }
            ]"
          />
        </DocExampleCard>

        <DocExampleCard
          title="4. Disabled Option & Min Validation"
          description="Disable individual options and enforce at least 2 selections."
          :code="exampleCodes.validation"
        >
          <FormCheckbox
            v-model="examples.roles"
            label="Permissions"
            required
            :min="2"
            :options="[
              { label: 'Read', value: 'read' },
              { label: 'Write', value: 'write' },
              { label: 'Delete (Admin only)', value: 'delete', disabled: true }
            ]"
          />
        </DocExampleCard>

        <DocExampleCard
          title="5. Skeleton Loading State"
          description="Renders pulse skeleton placeholders for both default and pill variants while options load."
          :code="exampleCodes.loading"
        >
          <FormCheckbox v-model="examples.loadingVal" label="Fetching Channels..." :options="[]" loading />
          <FormCheckbox v-model="examples.loadingVal" label="Fetching Tags (Pill)..." variant="pill" :options="[]" loading />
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

definePageMeta({ title: 'FormCheckbox Showcase' })

const baseOptions = [
  { label: 'Email Notifications', value: 'email' },
  { label: 'WhatsApp Alerts', value: 'whatsapp' },
  { label: 'Push Notifications', value: 'push' }
]

const variantOptions = [
  { label: 'Default', value: 'default' },
  { label: 'Pill', value: 'pill' }
]

const orientationOptions = [
  { label: 'Vertical', value: 'vertical' },
  { label: 'Horizontal', value: 'horizontal' }
]

const defaultPlayground = () => ({
  value: ['email', 'whatsapp'],
  label: 'Notification Channels',
  hint: 'Select how you want to receive updates',
  variant: 'default' as 'default' | 'pill',
  orientation: 'vertical' as 'vertical' | 'horizontal',
  min: '1',
  required: false,
  loading: false,
  disabled: false,
  hasError: false,
  errorMessage: 'Please select at least one channel'
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const examples = reactive({
  agreed: true,
  bare: false,
  terms: false,
  syncing: true,
  days: ['mon', 'wed', 'fri'],
  roles: ['read'],
  loadingVal: [] as string[]
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model="selected"', ':options="options"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.variant !== 'default') attrs.push(`variant="${playground.variant}"`)
  if (playground.orientation !== 'vertical') attrs.push(`orientation="${playground.orientation}"`)
  if (Number(playground.min) !== 1) attrs.push(`:min="${playground.min}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (playground.required) attrs.push('required')
  if (playground.loading) attrs.push('loading')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`errorText="${playground.errorMessage}"`)
  return `<FormCheckbox\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  single: `<FormCheckbox\n  v-model="subscribed"\n  label="Subscribe to product updates"\n  subtitle="Receive release notes once a week."\n/>\n<FormCheckbox v-model="checked" />`,
  singleSlot: `<FormCheckbox v-model="terms" align="start" required>\n  I agree to the <a href="/terms" class="underline">Terms of Service</a>.\n</FormCheckbox>`,
  pill: `<FormCheckbox\n  v-model="days"\n  label="Available Days"\n  variant="pill"\n  :options="dayOptions"\n/>`,
  validation: `<FormCheckbox\n  v-model="roles"\n  label="Permissions"\n  required\n  :min="2"\n  :options="roleOptions"\n/>`,
  loading: `<FormCheckbox v-model="channels" label="Fetching Channels..." :options="[]" loading />\n<FormCheckbox v-model="tags" label="Fetching Tags..." variant="pill" :options="[]" loading />`
}

const apiProps = [
  { name: 'v-model', type: 'boolean | string[]', default: 'false', description: 'Boolean when options is omitted (single mode), or string[] when options is provided (group mode).' },
  { name: 'options', type: 'CheckboxOption[]', default: 'undefined', description: 'Optional. Pass array of { label, value, disabled?, description? } to enable group mode.' },
  { name: 'label / subtitle', type: 'string', default: "''", description: 'Optional title beside checkbox (or legend in group mode) and optional subtitle below it.' },
  { name: 'variant', type: "'default' | 'pill'", default: "'default'", description: 'Visual style in group mode: classic checkboxes or pill chips.' },
  { name: 'size / align', type: "'sm' | 'md' / 'center' | 'start'", default: "'md' / 'center'", description: 'Checkbox sizing and vertical alignment in single mode.' },
  { name: 'loading / readonly', type: 'boolean', default: 'false', description: 'Async loading spinner and readonly state in single mode.' },
  { name: 'orientation / min', type: "'vertical' | 'horizontal' / number", default: "'vertical' / 1", description: 'Layout direction and minimum required count in group mode.' },
  { name: '@change', type: '(value: boolean | CheckboxOption[]) => void', default: '-', description: 'Emitted on toggle with boolean (single) or selected options (group).' }
]
</script>

