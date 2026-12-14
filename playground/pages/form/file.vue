<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormFile</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormFile /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A file picker input that automatically converts selected files to Base64 data URLs, enforces <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">minSize</code> / <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">maxSize</code> (in MB), supports <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">accept</code> filters and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">multiple</code> uploads.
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
                <FormFile
                  v-model="playground.value"
                  :label="playground.label"
                  :variant="playground.variant"
                  :placeholder="playground.placeholder"
                  :accept="playground.accept"
                  :maxSize="playground.maxSize ? Number(playground.maxSize) : undefined"
                  :multiple="playground.multiple"
                  :loading="playground.loading"
                  :required="playground.required"
                  :hint="playground.hint"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>Selected:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold truncate max-w-[260px]">
                {{ playground.value ? (Array.isArray(playground.value) ? `${playground.value.length} file(s)` : 'Base64 Data URL loaded') : '(none)' }}
              </code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormFile.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.label" label="Label" />
              <FormSelect v-model="playground.variant" label="Variant" :options="[{ label: 'Input', value: 'input' }, { label: 'Dropzone', value: 'dropzone' }]" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.accept" label="Accept" placeholder="image/*,.pdf" />
              <FormInput v-model="playground.maxSize" label="Max Size (MB)" type="number" />
            </div>
            <FormInput v-model="playground.hint" label="Hint Text" />
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.multiple" label="Multiple" />
              <FormSwitch v-model="playground.loading" label="Loading" />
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
        <DocExampleCard title="1. Drag & Drop Image Dropzone" description="Use variant='dropzone' for drag-and-drop with automatic image preview thumbnail." :code="exampleCodes.image">
          <FormFile v-model="examples.avatar" variant="dropzone" label="Profile Photo" accept="image/*" :maxSize="2" hint="JPG, PNG or WebP (max 2MB)." />
        </DocExampleCard>
        <DocExampleCard title="2. Multiple Documents" description="Allow uploading multiple PDFs at once." :code="exampleCodes.multi">
          <FormFile v-model="examples.docs" label="Supporting Documents" accept=".pdf,.doc,.docx" multiple hint="You can select multiple files." />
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
definePageMeta({ title: 'FormFile Showcase' })

const defaultPlayground = () => ({ value: '' as string | string[] | null, variant: 'input' as 'input' | 'dropzone', label: 'Attachment', placeholder: 'Select a file...', accept: 'image/*,.pdf', maxSize: '5', multiple: false, loading: false, required: false, hint: 'Max file size 5MB', hasError: false, errorMessage: 'File is required' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ avatar: '' as string | null, docs: [] as string[] })

const generatedCode = computed(() => {
  const attrs = ['v-model="file"']
  if (playground.variant !== 'input') attrs.push(`variant="${playground.variant}"`)
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.accept && playground.accept !== '*/*') attrs.push(`accept="${playground.accept}"`)
  if (playground.maxSize) attrs.push(`:maxSize="${playground.maxSize}"`)
  if (playground.multiple) attrs.push('multiple')
  if (playground.loading) attrs.push('loading')
  if (playground.required) attrs.push('required')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormFile\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  image: `<FormFile\n  v-model="avatar"\n  label="Profile Photo"\n  accept="image/*"\n  :maxSize="2"\n/>`,
  multi: `<FormFile\n  v-model="docs"\n  label="Supporting Documents"\n  accept=".pdf,.doc,.docx"\n  multiple\n/>`
}

const apiProps = [
  { name: 'v-model', type: 'string | string[] | null', default: "''", description: 'Base64 data URL(s) of selected file(s).' },
  { name: 'variant', type: "'input' | 'dropzone'", default: "'input'", description: 'Visual style: compact file input or drag-and-drop dropzone with image preview.' },
  { name: 'accept', type: 'string', default: "'*/*'", description: 'MIME types or file extensions filter.' },
  { name: 'minSize / maxSize', type: 'number', default: 'undefined', description: 'File size bounds in MB.' },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Allows selecting multiple files.' },
  { name: 'loading / required / error', type: 'boolean / string | boolean', default: 'false', description: 'Loading state, required asterisk, and validation error.' },
  { name: '@select / @clear', type: '(file: File | File[]) / ()', default: '-', description: 'Emitted when files are chosen or cleared.' }
]
</script>

