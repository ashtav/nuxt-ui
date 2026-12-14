<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiDropdownMenu</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiDropdownMenu /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Feature-rich dropdown menu supporting nested hover submenus, keyboard shortcuts, separators (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">{}</code>), danger actions, custom <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">#header</code> slot, and teleported viewport positioning.
      </p>
    </div>

    <!-- Interactive Playground -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="sliders-horizontal" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Playground</h2>
      </div>

      <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card shadow-sm overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Preview -->
          <div class="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-slate-50/50 dark:bg-theme-app/50 border-b lg:border-b-0 lg:border-r border-theme-border min-h-[280px]">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Component Preview</div>
            <div class="my-auto py-10 flex justify-center">
              <UiDropdownMenu
                :options="demoOptions"
                :align="playground.align"
                :width="playground.width"
                :teleport="playground.teleport"
                :theme="playground.theme"
              >
                <UiButton variant="secondary" icon="menu-02" suffix-icon="arrow-down-01">
                  Actions Menu
                </UiButton>
              </UiDropdownMenu>
            </div>
            <DocCodeBlock :code="generatedCode" title="UiDropdownMenu.vue" />
          </div>

          <!-- Controls -->
          <div class="lg:col-span-5 p-6 space-y-4 bg-white dark:bg-theme-card">
            <div class="flex items-center justify-between border-b border-theme-border pb-3">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Props Configuration</span>
              <button type="button" @click="resetPlayground" class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                Reset Defaults
              </button>
            </div>

            <FormRadio v-model="playground.align" label="Alignment" variant="segmented" :options="[{ label: 'Left', value: 'left' }, { label: 'Right', value: 'right' }]" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.width" label="Width" size="sm" :options="widthOptions" :clearable="false" />
              <FormSelect v-model="playground.theme" label="Theme" size="sm" :options="themeOptions" :clearable="false" />
            </div>
            <div class="pt-2 border-t border-theme-border">
              <FormSwitch v-model="playground.teleport" label="Teleport to body" size="sm" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Usage Examples</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. Nested Submenus & Shortcuts"
          description="Pass children inside any item to create cascading hover submenus with shortcut hints."
          :code="exampleCodes.submenu"
        >
          <UiDropdownMenu :options="demoOptions" align="left" teleport>
            <UiButton variant="outline" icon="layers-01" suffix-icon="arrow-down-01">Open Submenu</UiButton>
          </UiDropdownMenu>
        </DocExampleCard>

        <DocExampleCard
          title="2. Profile Menu with #header, #footer & Badge"
          description="Combine #header and #footer slots with numeric or text badges on menu items."
          :code="exampleCodes.headerSlot"
        >
          <UiDropdownMenu :options="profileOptions" align="left" teleport>
            <UiButton variant="secondary" icon="user">Account Menu</UiButton>
            <template #header>
              <div class="text-xs">
                <p class="font-bold text-slate-900 dark:text-white">Ashta Developer</p>
                <p class="text-slate-400 truncate">ashta@example.com</p>
              </div>
            </template>
            <template #footer>
              <div class="flex items-center justify-between text-[11px] text-slate-400">
                <span>Workspace v2.4</span>
                <span class="text-emerald-500 font-semibold">Pro Plan</span>
              </div>
            </template>
          </UiDropdownMenu>
        </DocExampleCard>

        <DocExampleCard
          title="3. Section Headings & Checked State"
          description="Group items with non-clickable heading labels and show a suffix checkmark on active options."
          :code="exampleCodes.sortMenu"
        >
          <UiDropdownMenu :options="sortOptions" align="left" teleport>
            <UiButton variant="secondary" icon="sorting-05" suffix-icon="arrow-down-01">
              Sort: {{ currentSortLabel }}
            </UiButton>
          </UiDropdownMenu>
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
              <th class="px-4 py-3 font-bold">Prop / Slot</th>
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
import { ref, reactive, computed } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiDropdownMenu Showcase' })

const widthOptions = [
  { label: 'Compact (w-48)', value: 'w-48' },
  { label: 'Default (w-56)', value: 'w-56' },
  { label: 'Wide (w-64)', value: 'w-64' }
]

const themeOptions = [
  { label: 'Auto', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' }
]

const defaultPlayground = () => ({
  align: 'left' as 'left' | 'right',
  width: 'w-56',
  theme: 'auto' as 'auto' | 'light' | 'dark',
  teleport: true
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const demoOptions = [
  { label: 'Edit Item', icon: 'pencil-edit-02', shortcut: ['E'], onClick: () => toast.info('Edit clicked') },
  { label: 'Duplicate', icon: 'copy-01', shortcut: ['Ctrl', 'D'], onClick: () => toast.info('Duplicated') },
  {
    label: 'Export As',
    icon: 'file-export',
    children: [
      { label: 'PDF Document', icon: 'pdf-01', onClick: () => toast.success('Exporting PDF...') },
      { label: 'Excel (.xlsx)', icon: 'xls-01', onClick: () => toast.success('Exporting Excel...') },
      { label: 'CSV File', icon: 'csv-01', onClick: () => toast.success('Exporting CSV...') }
    ]
  },
  {},
  { label: 'Delete Permanently', icon: 'delete-02', variant: 'danger' as const, onClick: () => toast.error('Delete clicked') }
]

const profileOptions = [
  { label: 'Profile Settings', icon: 'user', onClick: () => toast.info('Profile') },
  { label: 'Notifications', icon: 'notification-01', badge: 3, onClick: () => toast.info('3 unread notifications') },
  { label: 'AI Assistant', icon: 'sparkles', badge: 'Beta', onClick: () => toast.info('AI Assistant') },
  { label: 'Billing & Plans', icon: 'credit-card', onClick: () => toast.info('Billing') },
  {},
  { label: 'Sign Out', icon: 'logout-01', variant: 'danger' as const, onClick: () => toast.warning('Signed out') }
]

const currentSort = ref<'newest' | 'oldest' | 'name'>('newest')
const sortLabels = { newest: 'Date Created', oldest: 'Oldest First', name: 'Alphabetical' }
const currentSortLabel = computed(() => sortLabels[currentSort.value])

const sortOptions = computed(() => [
  { heading: 'Sort By' },
  { label: 'Date Created', icon: 'calendar-03', checked: currentSort.value === 'newest', onClick: () => { currentSort.value = 'newest' } },
  { label: 'Oldest First', icon: 'clock-01', checked: currentSort.value === 'oldest', onClick: () => { currentSort.value = 'oldest' } },
  { label: 'Alphabetical', icon: 'text-sort-ascending', checked: currentSort.value === 'name', onClick: () => { currentSort.value = 'name' } },
  {},
  { heading: 'View' },
  { label: 'Reset Default', icon: 'rotate-left-01', onClick: () => { currentSort.value = 'newest'; toast.info('Sort reset') } }
])

const generatedCode = computed(() => {
  const attrs = [':options="options"']
  if (playground.align !== 'right') attrs.push(`align="${playground.align}"`)
  if (playground.width !== 'w-56') attrs.push(`width="${playground.width}"`)
  if (playground.theme !== 'auto') attrs.push(`theme="${playground.theme}"`)
  if (playground.teleport) attrs.push('teleport')
  return `<UiDropdownMenu ${attrs.join(' ')}>\n  <UiButton variant="secondary" icon="menu-02" suffix-icon="arrow-down-01">\n    Actions Menu\n  </UiButton>\n</UiDropdownMenu>`
})

const exampleCodes = {
  submenu: `<UiDropdownMenu :options="[\n  { label: 'Edit', icon: 'pencil-edit-02', onClick: handleEdit },\n  { label: 'Export As', icon: 'file-export', children: [{ label: 'PDF', onClick: exportPdf }] },\n  {},\n  { label: 'Delete', icon: 'delete-02', variant: 'danger', onClick: handleDelete }\n]" teleport>\n  <UiButton>Open Submenu</UiButton>\n</UiDropdownMenu>`,
  headerSlot: `<UiDropdownMenu :options="profileOptions" teleport>\n  <UiButton>Account Menu</UiButton>\n  <template #header>\n    <p class="font-bold">Ashta Developer</p>\n  </template>\n  <template #footer>\n    <span class="text-xs text-slate-400">Workspace v2.4</span>\n  </template>\n</UiDropdownMenu>`,
  sortMenu: `<UiDropdownMenu :options="[\n  { heading: 'Sort By' },\n  { label: 'Date Created', icon: 'calendar-03', checked: sort === 'newest', onClick: () => (sort = 'newest') },\n  { label: 'Alphabetical', icon: 'text-sort-ascending', checked: sort === 'name', onClick: () => (sort = 'name') }\n]" teleport>\n  <UiButton>Sort</UiButton>\n</UiDropdownMenu>`
}

const apiProps = [
  { name: 'options', type: 'DropdownItem[]', default: 'required', description: 'Array of menu items. Use {} for a divider, children for submenus, variant: "danger" for destructive items.' },
  { name: 'align', type: "'left' | 'right'", default: "'right'", description: 'Horizontal alignment relative to the trigger.' },
  { name: 'width', type: 'string', default: "'w-56'", description: 'Tailwind width class or pixel width for the menu.' },
  { name: 'teleport', type: 'boolean', default: 'false', description: 'Teleports dropdown to body to avoid overflow clipping.' },
  { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: 'Forces light/dark appearance or follows app theme.' },
  { name: '#header / #footer', type: 'slots', default: '-', description: 'Custom header and footer content rendered at the top/bottom of the menu.' }
]
</script>

