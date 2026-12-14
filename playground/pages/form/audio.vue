<template>
  <div class="space-y-12">
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormAudio</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">&lt;FormAudio /&gt;</span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        An all-in-one audio input supporting direct microphone recording with live canvas visualizer, local audio file selection, inline playback preview, URL input, max duration cap, and max file size validation.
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
              <div class="w-full max-w-lg">
                <FormAudio
                  v-model="playground.value"
                  :label="playground.label"
                  :hint="playground.hint"
                  :allowLocalFile="playground.allowLocalFile"
                  :maxDuration="Number(playground.maxDuration) || 60"
                  :maxSize="Number(playground.maxSize) || 20"
                  :required="playground.required"
                  :loading="playground.loading"
                  :error="playground.hasError ? playground.errorMessage : false"
                />
              </div>
            </div>
            <div class="text-xs text-slate-500 flex items-center justify-between px-1">
              <span>v-model state:</span>
              <code class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold truncate max-w-[280px]">
                {{ playground.value ? (playground.value.startsWith('data:') ? 'Audio Base64 Data URL' : playground.value) : '(empty)' }}
              </code>
            </div>
          </div>
          <DocCodeBlock :code="generatedCode" title="FormAudio.vue" />
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>
          <div class="space-y-3">
            <FormInput v-model="playground.label" label="Label" />
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.maxDuration" label="Max Duration (sec)" type="number" />
              <FormInput v-model="playground.maxSize" label="Max Size (MB)" type="number" />
            </div>
            <FormInput v-model="playground.hint" label="Hint Text" />
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.allowLocalFile" label="Allow Local File" />
              <FormSwitch v-model="playground.required" label="Required (*)" />
              <FormSwitch v-model="playground.loading" label="Loading" />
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
        <DocExampleCard title="1. Record Only (No Local File)" description="Hide the File button to require live microphone recording." :code="exampleCodes.recordOnly">
          <FormAudio v-model="examples.voiceNote" label="Pronunciation Sample" :allowLocalFile="false" :maxDuration="30" hint="Max 30 seconds recording." />
        </DocExampleCard>
        <DocExampleCard title="2. With Validation Error" description="Displays red border and error message." :code="exampleCodes.error">
          <FormAudio v-model="examples.errAudio" label="Listening Track" required error="Audio track is required." />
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
definePageMeta({ title: 'FormAudio Showcase' })

const defaultPlayground = () => ({ value: '' as string | null, label: 'Voice Recording', hint: 'Record via microphone, upload file, or paste URL', allowLocalFile: true, maxDuration: '60', maxSize: '20', required: false, loading: false, hasError: false, errorMessage: 'Audio is required' })
const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const examples = reactive({ voiceNote: '' as string | null, errAudio: '' as string | null })

const generatedCode = computed(() => {
  const attrs = ['v-model="audio"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (!playground.allowLocalFile) attrs.push(':allowLocalFile="false"')
  if (Number(playground.maxDuration) !== 60) attrs.push(`:maxDuration="${playground.maxDuration}"`)
  if (Number(playground.maxSize) !== 20) attrs.push(`:maxSize="${playground.maxSize}"`)
  if (playground.required) attrs.push('required')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormAudio\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  recordOnly: `<FormAudio\n  v-model="voiceNote"\n  label="Pronunciation Sample"\n  :allowLocalFile="false"\n  :maxDuration="30"\n/>`,
  error: `<FormAudio v-model="track" label="Listening Track" required error="Audio track is required." />`
}

const apiProps = [
  { name: 'v-model', type: 'string | null', default: "''", description: 'Audio URL or Base64 data URL.' },
  { name: 'allowLocalFile', type: 'boolean', default: 'true', description: 'Shows the local audio file picker button.' },
  { name: 'maxDuration', type: 'number', default: '60', description: 'Maximum recording duration in seconds.' },
  { name: 'maxSize', type: 'number', default: '20', description: 'Maximum local file size in MB.' },
  { name: 'accept', type: 'string', default: "'audio/*'", description: 'Accepted MIME types for file picker.' }
]
</script>

