<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormPinInput</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormPinInput /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        An OTP / PIN verification input with automatic next-box focus, Backspace navigation, full clipboard paste auto-fill, optional password masking (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">mask</code>), and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">@complete</code> event emission.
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
              <FormPinInput
                v-model="playground.value"
                :label="playground.label"
                :length="Number(playground.length) || 6"
                :type="playground.type"
                :mask="playground.mask"
                :group="playground.group"
                :hint="playground.hint"
                :required="playground.required"
                :disabled="playground.disabled"
                :error="playground.hasError ? playground.errorMessage : false"
                @complete="(code) => toast.success(`OTP Complete: ${code}`)"
              />
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model value:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.value) }}</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormPinInput.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.length" label="Length" type="number" />
              <FormSelect v-model="playground.type" label="Type" :options="[{ label: 'Number', value: 'number' }, { label: 'Alphanumeric', value: 'text' }]" />
            </div>
            <FormInput v-model="playground.hint" label="Hint Text" />
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.group" label="Group Style" />
              <FormSwitch v-model="playground.mask" label="Mask (PIN)" />
              <FormSwitch v-model="playground.required" label="Required (*)" />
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
        <DocExampleCard title="1. 4-Digit Masked PIN" description="Use length=4 and mask for transaction PINs." :code="exampleCodes.pin">
          <FormPinInput v-model="examples.pin" label="Security PIN" :length="4" mask hint="Enter your 4-digit PIN." />
        </DocExampleCard>
        <DocExampleCard title="2. Alphanumeric Voucher Code" description="Set type='text' for uppercase alphanumeric codes." :code="exampleCodes.voucher">
          <FormPinInput v-model="examples.voucher" label="Redeem Code" :length="5" type="text" placeholder="-" />
        </DocExampleCard>
        <DocExampleCard title="3. Grouped OTP Input" description="Use group to combine slots into one container with inset vertical separators." :code="exampleCodes.grouped">
          <FormPinInput v-model="examples.grouped" label="One-Time Password" :length="6" group hint="Grouped slots with inset vertical dividers." />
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">v-model</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Combined OTP / PIN string value.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">length</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono text-slate-500">6</td><td class="px-4 py-3">Number of character boxes.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">type</td><td class="px-4 py-3 font-mono text-slate-500">'number' | 'text'</td><td class="px-4 py-3 font-mono text-slate-500">'number'</td><td class="px-4 py-3">Numeric digits only or uppercase alphanumeric.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">mask</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Masks entered characters like a password field.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">group</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Combines inputs into one unified container separated by inset vertical dividers.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">label / hint / error</td><td class="px-4 py-3 font-mono text-slate-500">string / boolean</td><td class="px-4 py-3 font-mono text-slate-500">'' / false</td><td class="px-4 py-3">Field label, helper hint, and validation error.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@complete</td><td class="px-4 py-3 font-mono text-slate-500">(value: string) => void</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Emitted automatically when all boxes are filled.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { toast } from 'vue-sonner'
definePageMeta({ title: 'FormPinInput Showcase' })

const defaultPlayground = () => ({ value: '', label: 'Verification Code', length: '6', type: 'number' as 'number' | 'text', mask: false, group: false, hint: 'Try pasting a 6-digit code like 482910', required: true, disabled: false, hasError: false, errorMessage: 'Invalid verification code' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ pin: '1234', voucher: '', grouped: '482910' })

const generatedCode = computed(() => {
  const attrs = ['v-model="otp"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (Number(playground.length) !== 6) attrs.push(`:length="${playground.length}"`)
  if (playground.type !== 'number') attrs.push(`type="${playground.type}"`)
  if (playground.group) attrs.push('group')
  if (playground.mask) attrs.push('mask')
  if (playground.required) attrs.push('required')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormPinInput\n  ${attrs.join('\n  ')}\n  @complete="verifyOtp"\n/>`
})

const exampleCodes = {
  pin: `<FormPinInput v-model="pin" label="Security PIN" :length="4" mask />`,
  voucher: `<FormPinInput v-model="code" label="Redeem Code" :length="5" type="text" />`,
  grouped: `<FormPinInput v-model="otp" label="One-Time Password" :length="6" group />`
}
</script>

