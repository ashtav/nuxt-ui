<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiToaster</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiToaster /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Theme-synced toast notifications powered by <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">vue-sonner</code> with click-icon-to-copy support, rich colors, and promise tracking.
      </p>
    </div>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Examples</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocExampleCard title="1. Semantic Toast Variants" description="Trigger success, info, warning, and error notifications." :code="exampleCodes.variants">
          <div class="flex flex-wrap gap-2">
            <UiButton size="sm" variant="success" @click="toast.success('Changes saved successfully!')">Success</UiButton>
            <UiButton size="sm" variant="secondary" @click="toast.info('New update available', { description: 'Version 2.4 is ready to install.' })">Info</UiButton>
            <UiButton size="sm" variant="warning" @click="toast.warning('Storage almost full (92%)')">Warning</UiButton>
            <UiButton size="sm" variant="danger" @click="toast.error('Failed to connect to server')">Error</UiButton>
          </div>
        </DocExampleCard>

        <DocExampleCard title="2. Promise Toast" description="Automatically transitions from loading to success or error." :code="exampleCodes.promise">
          <UiButton size="sm" variant="primary" icon="loading-01" @click="triggerPromiseToast">
            Run Async Promise
          </UiButton>
        </DocExampleCard>

        <DocExampleCard
          title="3. Toast Positions"
          description="Pick a toast variant below and click any position to preview placement."
          :code="exampleCodes.positions"
        >
          <div class="space-y-4 w-full">
            <FormRadio
              v-model="selectedToastType"
              variant="segmented"
              :options="[
                { label: 'Success', value: 'success' },
                { label: 'Info', value: 'info' },
                { label: 'Warning', value: 'warning' },
                { label: 'Error', value: 'error' }
              ]"
            />
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full">
              <UiButton
                v-for="pos in positionOptions"
                :key="pos.value"
                size="sm"
                variant="secondary"
                @click="triggerPositionToast(pos.value, pos.label)"
              >
                {{ pos.label }}
              </UiButton>
            </div>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="4. Title Only, Message Only, or Both"
          description="Only one text is required — description is completely optional."
          :code="exampleCodes.contentModes"
        >
          <div class="flex flex-wrap gap-2">
            <UiButton size="sm" variant="secondary" @click="toast.success('Profile saved!')">
              Title Only
            </UiButton>
            <UiButton size="sm" variant="secondary" @click="toast.info('', { description: 'Background sync completed without errors.' })">
              Message Only
            </UiButton>
            <UiButton size="sm" variant="secondary" @click="toast.info('Export Complete', { description: 'report-2026.pdf is ready to download.' })">
              Title + Message
            </UiButton>
          </div>
        </DocExampleCard>
      </div>
    </section>

    <!-- API Reference -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Props Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop</th>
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
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiToaster Showcase' })

type ToastPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
type ToastVariant = 'success' | 'info' | 'warning' | 'error'

const selectedToastType = ref<ToastVariant>('success')

const positionOptions: { label: string; value: ToastPosition }[] = [
  { label: 'Top Left', value: 'top-left' },
  { label: 'Top Center', value: 'top-center' },
  { label: 'Top Right', value: 'top-right' },
  { label: 'Bottom Left', value: 'bottom-left' },
  { label: 'Bottom Center', value: 'bottom-center' },
  { label: 'Bottom Right', value: 'bottom-right' }
]

const triggerPositionToast = (position: ToastPosition, label: string) => {
  toast[selectedToastType.value](`Toast at ${label}`, {
    description: `type: "${selectedToastType.value}" · position: "${position}"`,
    position
  })
}

const triggerPromiseToast = () => {
  toast.promise(new Promise(resolve => setTimeout(resolve, 1500)), {
    loading: 'Syncing workspace data...',
    success: 'Workspace synced!',
    error: 'Sync failed'
  })
}

const exampleCodes = {
  variants: `import { toast } from 'vue-sonner'\n\ntoast.success('Changes saved successfully!')\ntoast.info('New update available', { description: 'Version 2.4 is ready.' })\ntoast.warning('Storage almost full (92%)')\ntoast.error('Failed to connect to server')`,
  promise: `toast.promise(syncData(), {\n  loading: 'Syncing workspace data...',\n  success: 'Workspace synced!',\n  error: 'Sync failed'\n})`,
  positions: `<!-- Global default position -->\n<UiToaster position="bottom-right" />\n\n<!-- Or override per toast -->\ntoast.info('Toast at Top Center', { position: 'top-center' })\ntoast.info('Toast at Bottom Left', { position: 'bottom-left' })`,
  contentModes: `// Title only (description is optional)\ntoast.success('Profile saved!')\n\n// Message / description only\ntoast.info('', { description: 'Background sync completed without errors.' })\n\n// Both title and message\ntoast.info('Export Complete', { description: 'report-2026.pdf is ready.' })`
}

const apiProps = [
  { name: 'theme', type: "'light' | 'dark' | 'system'", default: "'system'", description: 'Automatically syncs with useTheme() dark mode when set to system.' },
  { name: 'position', type: "'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'", default: "'top-right'", description: 'Screen corner where toasts appear.' },
  { name: 'richColors / closeButton', type: 'boolean', default: 'true', description: 'Enables semantic colored backgrounds and dismiss button.' },
  { name: 'duration / visibleToasts', type: 'number', default: '4000 / 3', description: 'Auto-dismiss duration (ms) and max stacked toasts.' }
]
</script>

