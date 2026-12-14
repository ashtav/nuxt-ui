<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormPassword</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormPassword /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A secure password input featuring show/hide visibility toggle, optional prefix icon, and a built-in configurable password generator popover (<code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">generator</code>) with one-click copy.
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
                <FormPassword
                  v-model="playground.value"
                  :label="playground.label"
                  :placeholder="playground.placeholder"
                  :hint="playground.hint"
                  :prefixIcon="playground.prefixIcon || undefined"
                  :generator="playground.generator"
                  :required="playground.required"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model length:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ playground.value.length }} chars</code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormPassword.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <FormInput v-model="playground.placeholder" label="Placeholder" />
            <FormInput v-model="playground.hint" label="Hint Text" />
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.generator" label="Generator Popover" />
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
        <DocExampleCard title="1. Password Generator" description="Enable generator for admin user creation forms." :code="exampleCodes.generator">
          <FormPassword v-model="examples.generated" label="New Account Password" placeholder="Click key icon to generate" prefixIcon="lock-password" generator required />
        </DocExampleCard>
        <DocExampleCard title="2. Login Password with Validation" description="Standard password field with error feedback." :code="exampleCodes.login">
          <FormPassword v-model="examples.login" label="Current Password" placeholder="Enter your password" error="Password must be at least 8 characters." />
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
definePageMeta({ title: 'FormPassword Showcase' })

const defaultPlayground = () => ({ value: '', label: 'Password', placeholder: 'Enter strong password...', hint: 'Minimum 8 characters', prefixIcon: 'lock-password', generator: true, required: true, hasError: false, errorMessage: 'Password is too weak' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ generated: '', login: '1234' })

const generatedCode = computed(() => {
  const attrs = ['v-model="password"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.placeholder) attrs.push(`placeholder="${playground.placeholder}"`)
  if (playground.prefixIcon) attrs.push(`prefixIcon="${playground.prefixIcon}"`)
  if (playground.generator) attrs.push('generator')
  if (playground.required) attrs.push('required')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormPassword\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  generator: `<FormPassword\n  v-model="password"\n  label="New Account Password"\n  prefixIcon="lock-password"\n  generator\n  required\n/>`,
  login: `<FormPassword\n  v-model="password"\n  label="Current Password"\n  error="Password must be at least 8 characters."\n/>`
}

const apiProps = [
  { name: 'v-model', type: 'string', default: "''", description: 'Password string.' },
  { name: 'generator', type: 'boolean | { length?, includeSymbols?, autoCopy? }', default: 'false', description: 'Enables the built-in password generator popover.' },
  { name: 'prefixIcon', type: 'string', default: "''", description: 'Optional Hugeicons prefix icon name.' },
  { name: 'label / hint / error', type: 'string / boolean', default: "''", description: 'Field label, helper text, and validation error.' }
]
</script>

