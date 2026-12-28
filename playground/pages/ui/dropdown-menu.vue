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
            <div class="my-auto py-10 flex flex-col items-center gap-2">
              <UiDropdownMenu
                :options="demoOptions"
                :align="playground.align"
                :width="playground.width"
                :teleport="playground.teleport"
                :theme="playground.theme"
                :focus-backdrop="playground.focusBackdrop"
                :hold="playground.hold"
                :mobile-sheet="playground.mobileSheet"
              >
                <UiButton variant="secondary" icon="menu-02" suffix-icon="arrow-down-01">
                  {{ playground.hold ? 'Press & Hold Me' : 'Actions Menu' }}
                </UiButton>
              </UiDropdownMenu>
              <span v-if="playground.hold" class="text-[11px] text-slate-400">
                Hold button for ~420ms to open
              </span>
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
            <div class="pt-2 border-t border-theme-border grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.teleport" label="Teleport" size="sm" />
              <FormSwitch v-model="playground.focusBackdrop" label="Focus Backdrop" size="sm" />
              <FormSwitch v-model="playground.hold" label="Hold to Open" size="sm" />
              <FormSwitch v-model="playground.mobileSheet" label="Mobile Sheet" size="sm" />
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

        <DocExampleCard
          title="4. Hold Trigger &amp; Focus Backdrop"
          description="Dim surrounding UI with a dark transparent backdrop while spotlighting the trigger &amp; menu. Supports press-and-hold (hold) or normal click."
          :code="exampleCodes.holdBackdrop"
        >
          <div class="w-full space-y-3 rounded-xl border border-theme-border bg-slate-100/70 dark:bg-theme-app/70 p-4">
            <div class="flex justify-start">
              <UiDropdownMenu :options="chatBubbleOptions" align="left" focus-backdrop hold>
                <div class="max-w-[260px] rounded-2xl rounded-tl-sm bg-white dark:bg-theme-card border border-theme-border px-3.5 py-2.5 shadow-2xs cursor-pointer active:scale-[0.98] transition-transform">
                  <p class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-0.5">Rina (Press &amp; Hold)</p>
                  <p class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    Jangan lupa deploy update UI terbaru sore ini ya! 🚀
                  </p>
                  <span class="block text-[10px] text-slate-400 text-right mt-1">21:14</span>
                </div>
              </UiDropdownMenu>
            </div>

            <div class="flex justify-end">
              <UiDropdownMenu :options="chatBubbleOptions" align="right" focus-backdrop>
                <div class="max-w-[260px] rounded-2xl rounded-tr-sm bg-theme-primary text-white px-3.5 py-2.5 shadow-2xs cursor-pointer active:scale-[0.98] transition-transform">
                  <p class="text-xs leading-relaxed">
                    Siap! Klik bubble ini untuk lihat focus backdrop tanpa hold.
                  </p>
                  <span class="block text-[10px] text-white/75 text-right mt-1">21:15 ✓✓</span>
                </div>
              </UiDropdownMenu>
            </div>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="5. Card Focus Backdrop (Icon Trigger)"
          description="Use focusTarget so clicking a small icon button spotlights the entire parent Card instead of only the icon."
          :code="exampleCodes.cardFocus"
        >
          <div
            ref="focusCardRef"
            class="w-full rounded-xl border border-theme-border bg-white dark:bg-theme-card p-4 space-y-3 shadow-2xs"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Icon name="package" class="text-lg" />
                </div>
                <div class="min-w-0">
                  <p class="text-sm font-bold text-slate-900 dark:text-white truncate">Anker Prime 27,650mAh</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 truncate">SKU: PRD-AC-071 • Surabaya Warehouse</p>
                </div>
              </div>

              <UiDropdownMenu :options="demoOptions" align="right" focus-backdrop :focus-target="() => focusCardRef">
                <UiButton variant="ghost" size="icon" icon="more-vertical" aria-label="Card actions" />
              </UiDropdownMenu>
            </div>

            <div class="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-theme-border text-xs">
              <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">Rp 2.499.000</span>
              <UiBadge color="emerald" size="xs">In Stock (47/80)</UiBadge>
            </div>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="6. Mobile Bottom Sheet"
          description="Enable mobileSheet to render the dropdown as a draggable bottom sheet modal on mobile viewports (&lt; 768px), matching FormSelect."
          :code="exampleCodes.mobileSheet"
        >
          <UiDropdownMenu :options="demoOptions" align="left" mobile-sheet>
            <UiButton variant="secondary" icon="smart-phone-01" suffix-icon="arrow-down-01">
              Open Mobile Sheet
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
  teleport: true,
  focusBackdrop: false,
  hold: false,
  mobileSheet: false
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

const focusCardRef = ref<HTMLElement | null>(null)
const currentSort = ref<'newest' | 'oldest' | 'name'>('newest')
const sortLabels = { newest: 'Date Created', oldest: 'Oldest First', name: 'Alphabetical' }
const currentSortLabel = computed(() => sortLabels[currentSort.value])

const sortOptions = computed(() => [
  { heading: 'Sort By' },
  { label: 'Date Created', icon: 'calendar-03', checked: currentSort.value === 'newest', onClick: () => { currentSort.value = 'newest' } },
  { label: 'Oldest First', icon: 'clock-01', checked: currentSort.value === 'oldest', onClick: () => { currentSort.value = 'oldest' } },
  { label: 'Alphabetical', icon: 'sorting-a-z-01', checked: currentSort.value === 'name', onClick: () => { currentSort.value = 'name' } },
  {},
  { heading: 'View' },
  { label: 'Reset Default', icon: 'rotate-left-01', onClick: () => { currentSort.value = 'newest'; toast.info('Sort reset') } }
])

const chatBubbleOptions = [
  { label: 'Reply', icon: 'arrow-turn-backward', onClick: () => toast.info('Reply to message') },
  { label: 'Copy Text', icon: 'copy-01', onClick: () => toast.success('Copied to clipboard') },
  { label: 'Forward', icon: 'share-08', onClick: () => toast.info('Forward message') },
  { label: 'Pin Message', icon: 'pin', onClick: () => toast.info('Message pinned') },
  {},
  { label: 'Delete', icon: 'delete-02', danger: true, onClick: () => toast.error('Message deleted') }
]

const generatedCode = computed(() => {
  const attrs = [':options="options"']
  if (playground.align !== 'right') attrs.push(`align="${playground.align}"`)
  if (playground.width !== 'w-56') attrs.push(`width="${playground.width}"`)
  if (playground.theme !== 'auto') attrs.push(`theme="${playground.theme}"`)
  if (playground.teleport) attrs.push('teleport')
  if (playground.focusBackdrop) attrs.push('focus-backdrop')
  if (playground.hold) attrs.push('hold')
  if (playground.mobileSheet) attrs.push('mobile-sheet')
  return `<UiDropdownMenu ${attrs.join(' ')}>\n  <UiButton variant="secondary" icon="menu-02" suffix-icon="arrow-down-01">\n    Actions Menu\n  </UiButton>\n</UiDropdownMenu>`
})

const exampleCodes = {
  submenu: `<UiDropdownMenu :options="[\n  { label: 'Edit', icon: 'pencil-edit-02', onClick: handleEdit },\n  { label: 'Export As', icon: 'file-export', children: [{ label: 'PDF', onClick: exportPdf }] },\n  {},\n  { label: 'Delete', icon: 'delete-02', variant: 'danger', onClick: handleDelete }\n]" teleport>\n  <UiButton>Open Submenu</UiButton>\n</UiDropdownMenu>`,
  headerSlot: `<UiDropdownMenu :options="profileOptions" teleport>\n  <UiButton>Account Menu</UiButton>\n  <template #header>\n    <p class="font-bold">Ashta Developer</p>\n  </template>\n  <template #footer>\n    <span class="text-xs text-slate-400">Workspace v2.4</span>\n  </template>\n</UiDropdownMenu>`,
  sortMenu: `<UiDropdownMenu :options="[\n  { heading: 'Sort By' },\n  { label: 'Date Created', icon: 'calendar-03', checked: sort === 'newest', onClick: () => (sort = 'newest') },\n  { label: 'Alphabetical', icon: 'sorting-a-z-01', checked: sort === 'name', onClick: () => (sort = 'name') }\n]" teleport>\n  <UiButton>Sort</UiButton>\n</UiDropdownMenu>`,
  holdBackdrop: `<!-- Press & hold with dark focus backdrop -->\n<UiDropdownMenu :options="chatActions" align="left" focus-backdrop hold>\n  <div class="rounded-2xl bg-white px-3.5 py-2.5">Message bubble...</div>\n</UiDropdownMenu>\n\n<!-- Click with focus backdrop -->\n<UiDropdownMenu :options="chatActions" align="right" focus-backdrop>\n  <div class="rounded-2xl bg-theme-primary text-white px-3.5 py-2.5">Message bubble...</div>\n</UiDropdownMenu>`,
  cardFocus: `<div ref="cardRef" class="rounded-xl border bg-white p-4">\n  <UiDropdownMenu :options="actions" focus-backdrop :focus-target="() => cardRef">\n    <UiButton variant="ghost" size="icon" icon="more-vertical" />\n  </UiDropdownMenu>\n</div>`,
  mobileSheet: `<UiDropdownMenu :options="actions" align="left" mobile-sheet>\n  <UiButton variant="secondary" icon="smart-phone-01">\n    Open Mobile Sheet\n  </UiButton>\n</UiDropdownMenu>`
}

const apiProps = [
  { name: 'options', type: 'DropdownItem[]', default: 'required', description: 'Array of menu items. Use {} for a divider, children for submenus, variant: "danger" for destructive items.' },
  { name: 'align', type: "'left' | 'right'", default: "'right'", description: 'Horizontal alignment relative to the trigger.' },
  { name: 'width', type: 'string', default: "'w-56'", description: 'Tailwind width class or pixel width for the menu.' },
  { name: 'teleport', type: 'boolean', default: 'false', description: 'Teleports dropdown to body to avoid overflow clipping.' },
  { name: 'mobileSheet', type: 'boolean', default: 'false', description: 'Renders the dropdown as a draggable modal bottom sheet on mobile viewports (< 768px), matching FormSelect.' },
  { name: 'focusBackdrop', type: 'boolean', default: 'false', description: 'Dims surrounding UI with a dark transparent backdrop while keeping the trigger & menu focused.' },
  { name: 'focusTarget', type: 'HTMLElement | string | (() => HTMLElement | null)', default: 'null', description: 'Optional element, CSS selector, or getter to spotlight instead of the trigger (e.g. an entire parent Card).' },
  { name: 'hold / holdDelay', type: 'boolean / number', default: 'false / 420', description: 'Opens dropdown on press-and-hold (long-press) instead of normal click.' },
  { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: 'Forces light/dark appearance or follows app theme.' },
  { name: '#header / #footer', type: 'slots', default: '-', description: 'Custom header and footer content rendered at the top/bottom of the menu.' }
]
</script>

