<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiConfirmDialog</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          ui.confirm()
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Global programmatic confirmation and alert dialog powered by <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">ui.confirm()</code> &amp; <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">ui.alert()</code>. Supports async loading, type-to-confirm guard, prompt input, and checkbox options.
      </p>
    </div>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Examples</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. Async Danger Confirm"
          description="Automatically shows a loading spinner on the confirm button while onConfirm resolves."
          :code="exampleCodes.async"
        >
          <UiButton variant="danger" icon="delete-02" @click="openAsyncConfirm">
            Delete Workspace
          </UiButton>
        </DocExampleCard>

        <DocExampleCard
          title="2. Type-to-Confirm Guard"
          description="Requires typing an exact confirmation string before enabling the confirm button."
          :code="exampleCodes.typeToConfirm"
        >
          <UiButton variant="warning" icon="shield-01" @click="openTypeConfirm">
            Drop Database
          </UiButton>
        </DocExampleCard>

        <DocExampleCard
          title="3. Prompt Input + Checkbox"
          description="Collect a rejection reason and an optional checkbox flag in one dialog."
          :code="exampleCodes.prompt"
        >
          <UiButton variant="secondary" icon="message-edit-01" @click="openPromptConfirm">
            Reject Submission
          </UiButton>
        </DocExampleCard>

        <DocExampleCard
          title="4. Info Alert (Single Button)"
          description="Display a single-button notice using ui.alert()."
          :code="exampleCodes.alert"
        >
          <UiButton variant="primary" icon="information-circle" @click="openAlert">
            Show Alert
          </UiButton>
        </DocExampleCard>
      </div>
    </section>

    <!-- API Reference -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">ConfirmOptions Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Option</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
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
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiConfirmDialog Showcase' })

const openAsyncConfirm = () => {
  ui.confirm({
    title: 'Delete Workspace?',
    message: 'This action cannot be undone. All projects and files will be permanently removed.',
    type: 'danger',
    textConfirm: 'Delete',
    onConfirm: async () => {
      await new Promise(resolve => setTimeout(resolve, 1200))
      toast.success('Workspace deleted')
    }
  })
}

const openTypeConfirm = () => {
  ui.confirm({
    title: 'Drop Production Database',
    message: 'To prevent accidental data loss, please type the database name below.',
    type: 'danger',
    confirmValue: 'prod-main',
    confirmValuePlaceholder: 'Type prod-main',
    textConfirm: 'Drop Database',
    onConfirm: () => {
      toast.error('Database dropped (demo)')
    }
  })
}

const openPromptConfirm = () => {
  ui.confirm({
    title: 'Reject Submission',
    message: 'Please provide a brief reason for rejecting this request.',
    type: 'warning',
    promptInput: true,
    inputMode: 'textarea',
    promptInputLabel: 'Rejection Reason',
    promptInputPlaceholder: 'Missing required documents...',
    checkbox: true,
    checkboxLabel: 'Notify applicant via email',
    checkboxDefault: true,
    textConfirm: 'Submit Rejection',
    onConfirm: (reason, notify) => {
      toast.info(`Rejected: "${reason || 'No reason'}" (Email: ${notify ? 'Yes' : 'No'})`)
    }
  })
}

const openAlert = () => {
  ui.alert({
    title: 'Session Updated',
    message: 'Your workspace permissions have been synchronized successfully.',
    type: 'primary',
    textConfirm: 'Got it'
  })
}

const exampleCodes = {
  async: `ui.confirm({\n  title: 'Delete Workspace?',\n  message: 'This action cannot be undone.',\n  type: 'danger',\n  onConfirm: async () => {\n    await deleteWorkspace()\n  }\n})`,
  typeToConfirm: `ui.confirm({\n  title: 'Drop Production Database',\n  confirmValue: 'prod-main',\n  textConfirm: 'Drop Database',\n  onConfirm: () => dropDb()\n})`,
  prompt: `ui.confirm({\n  title: 'Reject Submission',\n  promptInput: true,\n  inputMode: 'textarea',\n  checkbox: true,\n  checkboxLabel: 'Notify applicant via email',\n  onConfirm: (reason, notify) => submitRejection(reason, notify)\n})`,
  alert: `ui.alert({\n  title: 'Session Updated',\n  message: 'Your permissions have been synchronized.',\n  type: 'primary'\n})`
}

const apiProps = [
  { name: 'title / message', type: 'string', default: "'Are you sure?' / ''", description: 'Dialog heading and body description.' },
  { name: 'type', type: "'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'danger'", description: 'Confirm button color variant.' },
  { name: 'onConfirm / onCancel', type: '(value, checked?) => void | Promise<void>', default: '-', description: 'Async-aware callbacks; automatically toggles loading state while awaiting.' },
  { name: 'confirmValue', type: 'string', default: '-', description: 'Enables type-to-confirm input that must match this string.' },
  { name: 'promptInput / inputMode', type: 'boolean / "input" | "textarea"', default: "false / 'input'", description: 'Shows a free-text input or textarea and passes its value to onConfirm.' },
  { name: 'checkbox / checkboxLabel', type: 'boolean / string', default: 'false', description: 'Shows an optional checkbox and passes its boolean state to onConfirm.' }
]
</script>

