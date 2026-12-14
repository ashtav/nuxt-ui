<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          FormRichTextarea
        </h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormRichTextarea /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A lightweight WYSIWYG rich text editor with built-in formatting toolbar (Bold, Italic, Underline, Bullet/Numbered Lists, Clear Formatting), floating placeholder, and distraction-free fullscreen mode with live word count.
      </p>
    </div>

    <!-- ─── 1. Interactive Playground ──────────────────────────────────── -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Icon name="sliders-horizontal" class="text-emerald-500" />
          <span>Interactive Playground</span>
        </h2>
        <span class="text-xs text-slate-400">Try formatting text or clicking the maximize icon for fullscreen mode</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card p-6 shadow-xs">
        <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Component Preview</span>
            <div class="p-6 rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border">
              <FormRichTextarea
                v-model="playground.value"
                :label="playground.label"
                :placeholder="playground.placeholder"
                :hint="playground.hint"
                :required="playground.required"
                :error="playground.hasError ? playground.errorMessage : false"
              />
            </div>
            <div class="text-xs text-slate-500 px-1">
              <span class="block text-[11px] text-slate-400 mb-1">HTML Output:</span>
              <code class="block font-mono text-[11px] text-emerald-600 dark:text-emerald-400 bg-slate-100 dark:bg-theme-app p-2 rounded-lg border border-slate-200/80 dark:border-theme-border truncate">
                {{ playground.value || '(empty)' }}
              </code>
            </div>
          </div>

          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Generated Code</span>
            <DocCodeBlock :code="generatedCode" title="FormRichTextarea.vue" />
          </div>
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

            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">State Toggles</span>
              <div class="grid grid-cols-2 gap-3">
                <FormSwitch v-model="playground.required" label="Required (*)" />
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
          title="1. Pre-populated HTML Content"
          description="Supports initial HTML markup with lists and bold/italic formatting."
          :code="exampleCodes.prepopulated"
        >
          <FormRichTextarea
            v-model="examples.description"
            label="Course Syllabus"
            hint="Click the maximize icon on the top right for fullscreen editing."
          />
        </DocExampleCard>

        <DocExampleCard
          title="2. Validation Error State"
          description="Highlights border in red and displays validation message below."
          :code="exampleCodes.error"
        >
          <FormRichTextarea
            v-model="examples.empty"
            label="Announcement Body"
            placeholder="Write announcement details..."
            required
            error="Announcement body is required."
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

definePageMeta({ title: 'FormRichTextarea Showcase' })

const defaultPlayground = () => ({
  value: '<p>Welcome to <b>Nuxt UI</b> rich text editor!</p>',
  label: 'Description',
  placeholder: 'Write detailed content...',
  hint: 'Supports bold, italic, underline, lists, and fullscreen mode',
  required: false,
  hasError: false,
  errorMessage: 'Content cannot be empty'
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const examples = reactive({
  description: '<p><b>Module 1:</b> Introduction</p><ul><li>Getting started</li><li>Core concepts</li></ul>',
  empty: ''
})

const generatedCode = computed(() => {
  const attrs: string[] = ['v-model="content"']
  if (playground.label) attrs.push(`label="${playground.label}"`)
  if (playground.placeholder && playground.placeholder !== 'Type here...') attrs.push(`placeholder="${playground.placeholder}"`)
  if (playground.hint) attrs.push(`hint="${playground.hint}"`)
  if (playground.required) attrs.push('required')
  if (playground.hasError) attrs.push(`error="${playground.errorMessage}"`)
  return `<FormRichTextarea\n  ${attrs.join('\n  ')}\n/>`
})

const exampleCodes = {
  prepopulated: `<FormRichTextarea\n  v-model="description"\n  label="Course Syllabus"\n  hint="Click the maximize icon for fullscreen editing."\n/>`,
  error: `<FormRichTextarea\n  v-model="body"\n  label="Announcement Body"\n  required\n  error="Announcement body is required."\n/>`
}

const apiProps = [
  { name: 'v-model', type: 'string', default: "''", description: 'HTML string of the editor content.' },
  { name: 'label / hint', type: 'string', default: "''", description: 'Field label and helper text.' },
  { name: 'placeholder', type: 'string', default: "'Type here...'", description: 'Floating placeholder shown when editor is empty.' },
  { name: 'required / error', type: 'boolean / string | boolean', default: 'false', description: 'Marks field required (*) and displays validation error.' },
  { name: '@blur', type: '() => void', default: '-', description: 'Emitted when the editable body loses focus.' }
]
</script>

