<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiLoadingOverlay</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          ui.loading()
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Full-screen glassmorphic blocking loader controlled globally via <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">ui.loading()</code> and <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">ui.closeLoading()</code>, with optional cancellable action.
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
          title="1. Timed Blocking Loader"
          description="Blocks interaction for 2 seconds with a title and descriptive message."
          :code="exampleCodes.basic"
        >
          <UiButton variant="primary" icon="loading-01" @click="triggerBasicLoading">
            Show Loader (2s)
          </UiButton>
        </DocExampleCard>

        <DocExampleCard
          title="2. Cancellable Loader (onCancel)"
          description="Pass an onCancel callback to render a Cancel button inside the overlay."
          :code="exampleCodes.cancellable"
        >
          <UiButton variant="secondary" icon="cancel-01" @click="triggerCancellableLoading">
            Show Cancellable Loader
          </UiButton>
        </DocExampleCard>
      </div>
    </section>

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
              <th class="px-4 py-3 font-bold">Method / Option</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr v-for="p in apiProps" :key="p.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ p.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ p.type }}</td>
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

definePageMeta({ title: 'UiLoadingOverlay Showcase' })

const triggerBasicLoading = () => {
  ui.loading({
    title: 'Generating Report',
    message: 'Please wait while we compile your analytics data...'
  })
  setTimeout(() => {
    ui.closeLoading()
    toast.success('Report ready!')
  }, 2000)
}

const triggerCancellableLoading = () => {
  let cancelled = false
  ui.loading({
    title: 'Uploading Backup',
    message: 'Syncing 142 MB to cloud storage...',
    onCancel: () => {
      cancelled = true
      toast.warning('Upload cancelled')
    }
  })
  setTimeout(() => {
    if (!cancelled) {
      ui.closeLoading()
      toast.success('Backup uploaded!')
    }
  }, 5000)
}

const exampleCodes = {
  basic: `ui.loading({\n  title: 'Generating Report',\n  message: 'Please wait while we compile your data...'\n})\n// Later:\nui.closeLoading()`,
  cancellable: `ui.loading({\n  title: 'Uploading Backup',\n  message: 'Syncing 142 MB to cloud storage...',\n  onCancel: () => abortController.abort()\n})`
}

const apiProps = [
  { name: 'ui.loading(options?)', type: 'boolean | string | { title?, message?, onCancel? }', description: 'Opens the global full-screen loading overlay and locks body scroll. Passing a string sets the message; passing false closes the overlay.' },
  { name: 'ui.closeLoading()', type: '() => void', description: 'Closes the loading overlay and restores body scroll (recommended explicit close method, equivalent to ui.loading(false)).' },
  { name: 'ui.loading(false)', type: '(show: false) => void', description: 'Boolean shorthand to close the loading overlay (useful when syncing with a boolean reactive flag).' },
  { name: 'title / message', type: 'string', description: 'Optional heading and body message displayed below the spinner (defaults message to "Loading...").' },
  { name: 'onCancel', type: '() => void', description: 'Optional callback; when provided, displays a Cancel button inside the overlay and closes it after invoking.' }
]
</script>

