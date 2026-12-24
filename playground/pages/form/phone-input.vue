<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          FormPhoneInput
        </h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormPhoneInput /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        An international phone input component featuring a teleported searchable country dial-code selector (240+ countries), automatic leading-zero stripping for Indonesia (+62), E.164 max-digit enforcement, smart paste country detection, and optional split <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">v-model:countryCode</code> &amp; <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">v-model:phoneNumber</code> bindings.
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
                <FormPhoneInput
                  :key="`${playground.defaultCountry}-${playground.countryPreset}`"
                  v-model="playground.value"
                  v-model:countryCode="playground.countryCode"
                  v-model:phoneNumber="playground.phoneNumber"
                  :label="playground.label"
                  :placeholder="playground.placeholder"
                  :defaultCountry="playground.defaultCountry"
                  :countries="activeCountryList"
                  :lockCountry="playground.lockCountry"
                  :hint="playground.hint"
                  :masked="playground.maskSeparator !== 'none'"
                  :maskSeparator="playground.maskSeparator"
                  :required="playground.required"
                  :clearable="playground.clearable"
                  :disabled="playground.disabled"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-500 px-1 pt-1">
              <div class="flex items-center justify-between sm:block">
                <span class="block text-[11px] text-slate-400">v-model:</span>
                <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ JSON.stringify(playground.value) }}</code>
              </div>
              <div class="flex items-center justify-between sm:block">
                <span class="block text-[11px] text-slate-400">countryCode:</span>
                <code class="font-mono text-slate-700 dark:text-slate-200 font-semibold">{{ JSON.stringify(playground.countryCode) }}</code>
              </div>
              <div class="flex items-center justify-between sm:block">
                <span class="block text-[11px] text-slate-400">phoneNumber:</span>
                <code class="font-mono text-slate-700 dark:text-slate-200 font-semibold">{{ JSON.stringify(playground.phoneNumber) }}</code>
              </div>
            </div>
          </div>

          <!-- Dynamic Generated Code Snippet -->
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Generated Code</span>
            <DocCodeBlock :code="generatedCode" title="FormPhoneInput.vue" />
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
                v-model="playground.defaultCountry"
                label="Default Country"
                :options="countryOptions"
              />
              <FormSelect
                v-model="playground.countryPreset"
                label="Allowed Countries"
                :options="countryPresetOptions"
              />
            </div>

            <FormSelect
              v-model="playground.maskSeparator"
              label="Mask Format"
              :options="separatorOptions"
            />

            <FormInput v-model="playground.hint" label="Hint Text" placeholder="Helper message" />

            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">State Toggles</span>
              <div class="grid grid-cols-2 gap-3">
                <FormSwitch v-model="playground.lockCountry" label="Lock Prefix" />
                <FormSwitch v-model="playground.required" label="Required (*)" />
                <FormSwitch v-model="playground.clearable" label="Clearable" />
                <FormSwitch v-model="playground.disabled" label="Disabled" />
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
        <!-- Example 1: Indonesia Default -->
        <DocExampleCard
          title="1. Default Indonesia (+62)"
          description="Typing a leading 0 (e.g. 0812...) automatically strips it and produces E.164 format."
          :code="exampleCodes.id"
        >
          <FormPhoneInput
            v-model="examples.idPhone"
            label="WhatsApp Number"
            required
            hint="Try typing 08123456789 or pasting +6591234567"
          />
          <div class="text-xs text-slate-500">
            Value: <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ examples.idPhone || '(empty)' }}</code>
          </div>
        </DocExampleCard>

        <!-- Example 2: International Default Countries -->
        <DocExampleCard
          title="2. Custom Default Country"
          description="Pass ISO code ('SG', 'US') or dial code ('65', '+1') to defaultCountry."
          :code="exampleCodes.international"
        >
          <FormPhoneInput
            v-model="examples.sgPhone"
            label="Singapore Office"
            defaultCountry="SG"
            placeholder="9123 4567"
          />
          <FormPhoneInput
            v-model="examples.usPhone"
            label="US Support Line"
            defaultCountry="US"
            placeholder="555-0199"
          />
        </DocExampleCard>

        <!-- Example 3: Split Models -->
        <DocExampleCard
          title="3. Separate Country Code & Number"
          description="Bind v-model:countryCode and v-model:phoneNumber when your API stores them separately."
          :code="exampleCodes.split"
        >
          <FormPhoneInput
            v-model="examples.splitFull"
            v-model:countryCode="examples.splitCode"
            v-model:phoneNumber="examples.splitLocal"
            label="Customer Contact"
          />
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border text-xs font-mono space-y-1">
            <div>full: <span class="text-emerald-600 dark:text-emerald-400">{{ JSON.stringify(examples.splitFull) }}</span></div>
            <div>countryCode: <span class="text-slate-700 dark:text-slate-200">{{ JSON.stringify(examples.splitCode) }}</span></div>
            <div>phoneNumber: <span class="text-slate-700 dark:text-slate-200">{{ JSON.stringify(examples.splitLocal) }}</span></div>
          </div>
        </DocExampleCard>

        <!-- Example 4: Validation & Disabled States -->
        <DocExampleCard
          title="4. Error & Disabled States"
          description="Visual feedback for invalid phone numbers and locked fields."
          :code="exampleCodes.states"
        >
          <FormPhoneInput
            v-model="examples.errorPhone"
            label="Emergency Contact"
            required
            error="Please enter a valid mobile number (min. 9 digits)."
          />
          <FormPhoneInput
            v-model="examples.disabledPhone"
            label="Verified Phone (Locked)"
            disabled
          />
        </DocExampleCard>

        <!-- Example 5: Visual Masking & Separators -->
        <DocExampleCard
          class="md:col-span-2"
          title="5. Visual Masking (Dash, Space, or Unmasked)"
          description="Groups subscriber digits for readability while keeping v-model strictly clean E.164 digits."
          :code="exampleCodes.masking"
        >
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormPhoneInput
              v-model="examples.maskDash"
              label="Dash Separator (Default)"
              maskSeparator="-"
            />
            <FormPhoneInput
              v-model="examples.maskSpace"
              label="Space Separator"
              maskSeparator=" "
              placeholder="812 3456 7890"
            />
            <FormPhoneInput
              v-model="examples.maskOff"
              label="Unmasked (:masked='false')"
              :masked="false"
              placeholder="81234567890"
            />
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border text-xs font-mono grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>dash: <span class="text-emerald-600 dark:text-emerald-400">{{ JSON.stringify(examples.maskDash) }}</span></div>
            <div>space: <span class="text-emerald-600 dark:text-emerald-400">{{ JSON.stringify(examples.maskSpace) }}</span></div>
            <div>unmasked: <span class="text-emerald-600 dark:text-emerald-400">{{ JSON.stringify(examples.maskOff) }}</span></div>
          </div>
        </DocExampleCard>

        <!-- Example 6: Restricted Countries & Locked Prefix -->
        <DocExampleCard
          class="md:col-span-2"
          title="6. Restricted Countries &amp; Locked Prefix"
          description="Limit selectable countries with the countries array prop, or lock the prefix to a single country with lockCountry."
          :code="exampleCodes.restricted"
        >
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormPhoneInput
              v-model="examples.aseanPhone"
              label="ASEAN Countries Only"
              :countries="['ID', 'SG', 'MY']"
              hint="Dropdown only shows ID (+62), SG (+65), and MY (+60)"
            />
            <FormPhoneInput
              v-model="examples.lockedPhone"
              label="Indonesia Only (Locked Prefix)"
              defaultCountry="ID"
              lockCountry
              hint="Prefix +62 is locked; dropdown is disabled and paste keeps +62"
            />
          </div>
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
import { toast } from 'vue-sonner'

definePageMeta({
  title: 'FormPhoneInput Showcase'
})

const defaultPlayground = () => ({
  value: '+6281234567890',
  countryCode: '+62',
  phoneNumber: '81234567890',
  label: 'Phone Number',
  placeholder: '812-3456-7890',
  defaultCountry: 'ID',
  countryPreset: 'all',
  lockCountry: false,
  maskSeparator: '-',
  hint: 'Includes automatic E.164 formatting',
  required: true,
  clearable: true,
  disabled: false,
  hasError: false,
  errorMessage: 'Phone number format is invalid'
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const exampleCodes = {
  id: `<FormPhoneInput\n  v-model="phone"\n  label="WhatsApp Number"\n  required\n  hint="Try typing 08123456789"\n/>`,
  international: `<FormPhoneInput\n  v-model="sgPhone"\n  label="Singapore Office"\n  defaultCountry="SG"\n  placeholder="9123 4567"\n/>`,
  split: `<FormPhoneInput\n  v-model="fullPhone"\n  v-model:countryCode="countryCode"\n  v-model:phoneNumber="localNumber"\n  label="Customer Contact"\n/>`,
  states: `<FormPhoneInput\n  v-model="phone"\n  label="Emergency Contact"\n  required\n  error="Please enter a valid mobile number."\n/>`,
  masking: `<!-- Default dash separator -->\n<FormPhoneInput v-model="phone" label="Dash Separator" />\n\n<!-- Space separator -->\n<FormPhoneInput v-model="phone" label="Space Separator" maskSeparator=" " />\n\n<!-- Raw digits without visual mask -->\n<FormPhoneInput v-model="phone" label="Unmasked" :masked="false" />`,
  restricted: `<!-- Limit to specific countries (1 or more) -->\n<FormPhoneInput\n  v-model="phone"\n  label="ASEAN Countries Only"\n  :countries="['ID', 'SG', 'MY']"\n/>\n\n<!-- Lock prefix to a single country -->\n<FormPhoneInput\n  v-model="phone"\n  label="Indonesia Only (Locked Prefix)"\n  defaultCountry="ID"\n  lockCountry\n/>`
}

const countryPresetOptions = [
  { label: 'All Countries (240+)', value: 'all' },
  { label: 'ASEAN (ID, SG, MY)', value: 'asean' },
  { label: 'Single Country (ID)', value: 'id_only' }
]

const activeCountryList = computed(() => {
  if (playground.countryPreset === 'asean') return ['ID', 'SG', 'MY']
  if (playground.countryPreset === 'id_only') return ['ID']
  return undefined
})

const separatorOptions = [
  { label: 'Dash (-)', value: '-' },
  { label: 'Space ( )', value: ' ' },
  { label: 'None (No Mask)', value: 'none' }
]

const countryOptions = [
  { label: 'Indonesia (+62)', value: 'ID' },
  { label: 'Singapore (+65)', value: 'SG' },
  { label: 'Malaysia (+60)', value: 'MY' },
  { label: 'United States (+1)', value: 'US' },
  { label: 'United Kingdom (+44)', value: 'GB' },
  { label: 'Australia (+61)', value: 'AU' }
]

const examples = reactive({
  idPhone: '+628123456789',
  sgPhone: '+6591234567',
  usPhone: '',
  splitFull: '+628112233445',
  splitCode: '+62',
  splitLocal: '8112233445',
  errorPhone: '+62812',
  disabledPhone: '+6281299887766',
  maskDash: '+6281234567890',
  maskSpace: '+6281234567890',
  maskOff: '+6281234567890',
  aseanPhone: '+6281234567890',
  lockedPhone: '+6281234567890'
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model="phone"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.placeholder && playground.placeholder !== '812-3456-7890') {
    attrs.push(`placeholder="${playground.placeholder}"`)
  }
  if (playground.defaultCountry !== 'ID') attrs.push(`defaultCountry="${playground.defaultCountry}"`)
  if (activeCountryList.value) attrs.push(`:countries='${JSON.stringify(activeCountryList.value)}'`)
  if (playground.lockCountry) attrs.push('lockCountry')
  if (playground.maskSeparator === 'none') attrs.push(':masked="false"')
  else if (playground.maskSeparator !== '-') attrs.push(`maskSeparator="${playground.maskSeparator}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (playground.required) attrs.push('required')
  if (!playground.clearable) attrs.push(':clearable="false"')
  if (playground.disabled) attrs.push('disabled')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)

  return `<FormPhoneInput\n  ${attrs.join('\n  ')}\n/>`
})

const copied = ref(false)
const copyCode = async (code: string) => {
  await copyToClipboard(code)
  copied.value = true
  toast.success('Code copied to clipboard!')
  setTimeout(() => { copied.value = false }, 2000)
}

const apiProps = [
  { name: 'v-model', type: 'string', default: "''", description: 'Unified E.164 phone string (e.g. "+6281234567890").' },
  { name: 'v-model:countryCode', type: 'string', default: 'undefined', description: 'Optional separate dial code binding (e.g. "+62").' },
  { name: 'v-model:phoneNumber', type: 'string', default: 'undefined', description: 'Optional separate national subscriber digits binding.' },
  { name: 'defaultCountry', type: 'string', default: "'ID'", description: 'Initial country by ISO code or dial code ("ID", "SG", "62", "+1").' },
  { name: 'countries', type: 'string[]', default: 'undefined', description: 'Restricts selectable countries by ISO or dial code (e.g. [\'ID\', \'SG\'] or [\'ID\']).' },
  { name: 'lockCountry', type: 'boolean', default: 'false', description: 'Locks the prefix to a single country, disabling the dropdown and preventing auto-switch on paste.' },
  { name: 'masked', type: 'boolean', default: 'true', description: 'Visually groups subscriber digits by country format while keeping v-model clean.' },
  { name: 'maskSeparator', type: "'-' | ' ' | 'none' | '' | string", default: "'-'", description: "Separator between digit groups. Pass '' or 'none' (or :masked=\"false\") to disable visual masking." },
  { name: 'label', type: 'string', default: "''", description: 'Field label displayed above the input.' },
  { name: 'placeholder', type: 'string', default: "'812-3456-7890'", description: 'Placeholder for the subscriber number input.' },
  { name: 'searchPlaceholder', type: 'string', default: "'Search country or code...'", description: 'Placeholder inside the country dropdown search box.' },
  { name: 'clearable', type: 'boolean', default: 'true', description: 'Shows a clear button when a phone number is entered.' },
  { name: 'required / disabled', type: 'boolean', default: 'false', description: 'Marks field required (*) or disables both trigger and input.' },
  { name: 'error', type: 'string | boolean', default: 'false', description: 'Displays red validation styling and optional error message.' },
  { name: 'maxlength', type: 'number', default: 'E.164 auto', description: 'Overrides the automatic E.164 max local digit limit.' },
  { name: '@change', type: '(fullNumber, country) => void', default: '-', description: 'Emitted whenever country code or phone number changes.' }
]
</script>

