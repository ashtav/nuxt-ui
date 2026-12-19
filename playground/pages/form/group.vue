<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormGroup</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormGroup /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
        Attaches multiple form controls (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">FormInput</code>, <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">FormPassword</code>, <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">FormSelect</code>, <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">UiButton</code>) seamlessly with a single shared group label and collapsed inner borders.
      </p>
    </div>

    <!-- Examples -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <DocExampleCard
        title="1. Vertical Stack (Email & Password)"
        description="Child labels are automatically hidden; only the group label and hint/error render."
        :code="codes.vertical"
      >
        <div class="w-full max-w-md">
          <FormGroup
            label="Account Credentials"
            required
            hint="Use your corporate email and password to sign in."
          >
            <FormInput v-model="creds.email" label="Email" type="email" prefix-icon="mail-01" placeholder="name@company.com" />
            <FormPassword v-model="creds.password" label="Password" prefix-icon="lock-password" placeholder="Enter password" />
          </FormGroup>
        </div>
      </DocExampleCard>

      <DocExampleCard
        title="2. Horizontal Group (Select + Input + Button)"
        description="Set orientation=&quot;horizontal&quot; to join selects, inputs, and action buttons inline."
        :code="codes.horizontal"
      >
        <div class="w-full space-y-4">
          <FormGroup label="Website Domain" orientation="horizontal">
            <FormSelect v-model="domain.protocol" label="Protocol" width="w-28 shrink-0" :options="[
              { label: 'https://', value: 'https://' },
              { label: 'http://', value: 'http://' }
            ]" />
            <FormInput v-model="domain.host" label="Host" placeholder="app.example.com" />
          </FormGroup>

          <FormGroup label="Invite by Email" orientation="horizontal">
            <FormInput v-model="inviteEmail" label="Email" placeholder="teammate@company.com" />
            <UiButton variant="primary" class="shrink-0 !h-11 sm:!h-9" @click="toast.success(`Invited ${inviteEmail || 'teammate'}`)">
              Send
            </UiButton>
          </FormGroup>
        </div>
      </DocExampleCard>

      <DocExampleCard
        title="3. Address Stack (Mixed Input & Select)"
        description="Combine FormInput and FormSelect in a single attached address block."
        :code="codes.address"
      >
        <div class="w-full max-w-md">
          <FormGroup label="Shipping Address" required>
            <FormInput v-model="address.street" label="Street" placeholder="Street address" />
            <FormSelect v-model="address.city" label="City" placeholder="Select city" :options="[
              { label: 'Jakarta', value: 'jakarta' },
              { label: 'Bandung', value: 'bandung' },
              { label: 'Surabaya', value: 'surabaya' }
            ]" />
            <FormInput v-model="address.postal" label="Postal Code" placeholder="Postal code (e.g. 12730)" />
          </FormGroup>
        </div>
      </DocExampleCard>

      <DocExampleCard
        title="4. Group Error State"
        description="Pass error on FormGroup to display a single unified validation message."
        :code="codes.error"
      >
        <div class="w-full max-w-md">
          <FormGroup
            label="Price Range"
            orientation="horizontal"
            error="Maximum price must be greater than minimum price."
          >
            <FormNumber v-model="range.min" label="Min" placeholder="Min" :error="true" />
            <FormNumber v-model="range.max" label="Max" placeholder="Max" :error="true" />
          </FormGroup>
        </div>
      </DocExampleCard>
    </div>

    <!-- API Reference -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Slot</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">label</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Shared label displayed above the group (child labels are hidden automatically).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">orientation</td><td class="px-4 py-3 font-mono text-slate-500">'vertical' | 'horizontal'</td><td class="px-4 py-3 font-mono text-slate-500">'vertical'</td><td class="px-4 py-3">Stacks controls vertically or joins them horizontally.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">required</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Displays a required asterisk on the group label.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">error / hint</td><td class="px-4 py-3 font-mono text-slate-500">string | boolean / string</td><td class="px-4 py-3 font-mono text-slate-500">false / ''</td><td class="px-4 py-3">Unified error or helper text below the group.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'FormGroup Showcase' })

const creds = reactive({ email: '', password: '' })
const domain = reactive({ protocol: 'https://', host: '' })
const inviteEmail = ref('')
const address = reactive({ street: '', city: 'jakarta', postal: '' })
const range = reactive({ min: 500000, max: 250000 })

const codes = {
  vertical: `<FormGroup label="Account Credentials" required hint="Use your corporate email.">
  <FormInput v-model="email" label="Email" type="email" prefix-icon="mail-01" />
  <FormPassword v-model="password" label="Password" prefix-icon="lock-password" />
</FormGroup>`,
  horizontal: `<FormGroup label="Website Domain" orientation="horizontal">
  <FormSelect v-model="protocol" width="w-28 shrink-0" :options="protocols" />
  <FormInput v-model="host" placeholder="app.example.com" />
</FormGroup>`,
  address: `<FormGroup label="Shipping Address" required>
  <FormInput v-model="street" placeholder="Street address" />
  <FormSelect v-model="city" :options="cities" />
  <FormInput v-model="postal" placeholder="Postal code" />
</FormGroup>`,
  error: `<FormGroup label="Price Range" orientation="horizontal" error="Max must be greater than min.">
  <FormNumber v-model="min" :error="true" />
  <FormNumber v-model="max" :error="true" />
</FormGroup>`
}
</script>

