<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">UiAppBar</h1>
        <span
          class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono"
        >
          &lt;UiAppBar /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        Mobile-first top navigation bar with leading back arrow, title &amp; subtitle, expandable inline search that replaces the title on click, and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">UiModal</code>-compatible action buttons &amp; dropdowns.
      </p>
    </div>

    <!-- ─── 1. Interactive Playground ──────────────────────────────────── -->
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="sliders-horizontal" class="text-emerald-500" />
        <span>Interactive Playground</span>
      </h2>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card p-6 shadow-xs">
        <div class="lg:col-span-7 space-y-5">
          <div class="rounded-xl border border-slate-200 dark:border-theme-border bg-slate-50 dark:bg-theme-app overflow-hidden">
            <UiAppBar
              v-model:search="playground.search"
              v-model:searching="playground.searching"
              :title="playground.title"
              :subtitle="playground.subtitle"
              :show-back="playground.showBack"
              :center-title="playground.centerTitle"
              :searchable="playground.searchable"
              :transparent-search="playground.transparentSearch"
              :bordered="playground.bordered"
              :blur="playground.blur"
              :sticky="false"
              :actions="demoActions"
              @back="toast.info('Back button clicked')"
            />
            <div class="p-4 text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <div class="flex items-center justify-between">
                <span>Search mode:</span>
                <code class="font-mono font-semibold text-theme-primary">{{ playground.searching ? 'active' : 'idle' }}</code>
              </div>
              <div class="flex items-center justify-between">
                <span>Query:</span>
                <code class="font-mono font-semibold text-slate-800 dark:text-white">{{ playground.search || '—' }}</code>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Generated Code</span>
            <DocCodeBlock :code="generatedCode" title="UiAppBar.vue" />
          </div>
        </div>

        <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>

          <FormInput v-model="playground.title" label="Title" />
          <FormInput v-model="playground.subtitle" label="Subtitle" />

          <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60">
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Behavior Toggles</span>
            <div class="grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.showBack" label="Show Back" />
              <FormSwitch v-model="playground.searchable" label="Searchable" />
              <FormSwitch v-model="playground.transparentSearch" label="Transparent Search" />
              <FormSwitch v-model="playground.centerTitle" label="Center Title" />
              <FormSwitch v-model="playground.bordered" label="Bordered" />
              <FormSwitch v-model="playground.blur" label="Glass Blur" />
            </div>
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
          title="1. Searchable Product List Bar"
          description="Click the search icon to replace the title with an autofocus search input; press Esc or the back arrow to return."
          :code="exampleCodes.searchable"
        >
          <div class="w-full rounded-xl border border-theme-border overflow-hidden bg-slate-50 dark:bg-theme-app">
            <UiAppBar
              v-model:search="productSearch"
              title="Products"
              subtitle="48 items"
              show-back
              searchable
              search-placeholder="Search SKU or product name..."
              :sticky="false"
              :blur="false"
              :actions="[
                { icon: 'filter-horizontal', tooltip: 'Filter', onClick: () => toast.info('Filter clicked') },
                { icon: 'plus-sign', label: 'Add', variant: 'primary', onClick: () => toast.success('Add product') }
              ]"
              @back="toast.info('Back to Dashboard')"
            />
            <div class="p-3 text-xs text-slate-500 dark:text-slate-400">
              Filtering by: <span class="font-mono font-semibold text-slate-800 dark:text-white">{{ productSearch || 'All products' }}</span>
            </div>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="2. Centered iOS Title & Dropdown Actions"
          description="Use centerTitle for detail views with action badges and dropdown menus."
          :code="exampleCodes.centered"
        >
          <div class="w-full rounded-xl border border-theme-border overflow-hidden bg-slate-50 dark:bg-theme-app">
            <UiAppBar
              title="Order #INV-2048"
              show-back
              center-title
              :sticky="false"
              :bordered="false"
              :blur="false"
              :actions="[
                { icon: 'notification-01', badge: 3, tooltip: 'Notifications', onClick: () => toast.info('3 unread updates') },
                {
                  icon: 'more-vertical',
                  tooltip: 'More',
                  children: [
                    { label: 'Print Invoice', icon: 'printer', onClick: () => toast.info('Printing...') },
                    { label: 'Delete Order', icon: 'delete-02', danger: true, onClick: () => toast.error('Deleted') }
                  ]
                }
              ]"
              @back="toast.info('Back')"
            />
          </div>
        </DocExampleCard>
      </div>
    </section>

    <!-- ─── 3. API Reference ────────────────────────────────────────────── -->
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="code" class="text-emerald-500" />
        <span>API Reference</span>
      </h2>

      <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-theme-border">
            <tr>
              <th class="px-4 py-3 font-semibold">Prop / Event / Slot</th>
              <th class="px-4 py-3 font-semibold">Type</th>
              <th class="px-4 py-3 font-semibold">Default</th>
              <th class="px-4 py-3 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-theme-border text-slate-700 dark:text-slate-300">
            <tr v-for="item in apiProps" :key="item.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ item.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ item.type }}</td>
              <td class="px-4 py-3 font-mono">{{ item.default }}</td>
              <td class="px-4 py-3">{{ item.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import type { AppBarAction } from '../../../components/ui/AppBar.vue'

definePageMeta({ title: 'UiAppBar Showcase' })

const defaultPlayground = () => ({
  title: 'Messages',
  subtitle: '12 active conversations',
  showBack: true,
  searchable: true,
  transparentSearch: false,
  centerTitle: false,
  bordered: true,
  blur: true,
  search: '',
  searching: false,
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const productSearch = ref('')

const demoActions: AppBarAction[] = [
  { icon: 'notification-01', badge: 2, tooltip: 'Notifications', onClick: () => toast.info('2 notifications') },
  {
    icon: 'more-vertical',
    tooltip: 'Options',
    children: [
      { label: 'Mark all as read', icon: 'tick-02', onClick: () => toast.success('Marked as read') },
      { label: 'Settings', icon: 'settings-02', onClick: () => toast.info('Opening settings') }
    ]
  }
]

const generatedCode = computed(() => {
  const attrs: string[] = []
  if (playground.searchable) attrs.push('v-model:search="searchQuery"')
  if (playground.title) attrs.push(`title="${playground.title}"`)
  if (playground.subtitle) attrs.push(`subtitle="${playground.subtitle}"`)
  if (playground.showBack) attrs.push('show-back')
  if (playground.centerTitle) attrs.push('center-title')
  if (playground.searchable) attrs.push('searchable')
  if (playground.searchable && playground.transparentSearch) attrs.push('transparent-search')
  if (!playground.bordered) attrs.push(':bordered="false"')
  if (!playground.blur) attrs.push(':blur="false"')
  attrs.push(':actions="actions"')
  return `<UiAppBar\n  ${attrs.join('\n  ')}\n  @back="router.back()"\n/>`
})

const exampleCodes = {
  searchable: `<UiAppBar\n  v-model:search="productSearch"\n  title="Products"\n  subtitle="48 items"\n  show-back\n  searchable\n  :actions="[\n    { icon: 'filter-horizontal', tooltip: 'Filter', onClick: openFilter },\n    { icon: 'plus-sign', label: 'Add', variant: 'primary', onClick: createProduct }\n  ]"\n  @back="router.back()"\n/>`,
  centered: `<UiAppBar\n  title="Order #INV-2048"\n  show-back\n  center-title\n  :actions="[\n    { icon: 'notification-01', badge: 3, onClick: openNotifs },\n    { icon: 'more-vertical', children: [{ label: 'Print Invoice', icon: 'printer' }] }\n  ]"\n/>`,
}

const apiProps = [
  { name: 'title / subtitle', type: 'string', default: "''", description: 'Primary header title and optional muted subtitle.' },
  { name: 'showBack / backTo', type: 'boolean / string', default: 'false / ""', description: 'Shows leading back button and optionally navigates to backTo.' },
  { name: 'leadingIcon / backIcon', type: 'string', default: "'' / 'arrow-left-02'", description: 'Custom leading icon (shows leading button even without showBack, emits @leading-click).' },
  { name: 'centerTitle', type: 'boolean', default: 'false', description: 'Centers title & subtitle (iOS navigation bar style).' },
  { name: 'searchable', type: 'boolean', default: 'false', description: 'Renders search icon trigger that expands into an inline search input replacing the title.' },
  { name: 'transparentSearch', type: 'boolean', default: 'false', description: 'Renders the inline search input without background or border (native AppBar style).' },
  { name: 'v-model:search / v-model:searching', type: 'string / boolean', default: "'' / false", description: 'Bound search query and search mode toggle state.' },
  { name: 'actions', type: 'AppBarAction[]', default: '[]', description: 'Right-side action buttons with tooltip, badge, loading, and dropdown support.' },
  { name: 'sticky / bordered / blur / safeAreaTop', type: 'boolean', default: 'true / true / true / false', description: 'Sticky positioning, bottom hairline border, backdrop blur, and iOS notch safe-area padding.' },
  { name: '#leading / #title / #actions / #bottom', type: 'slots', default: '-', description: 'Custom slots for leading control, title area, extra actions, and bottom extension bar.' },
]
</script>

