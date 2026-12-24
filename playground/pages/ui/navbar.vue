<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiNavbar</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiNavbar /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Global dashboard top navigation bar shell with responsive sidebar offset, mobile leading menu trigger, breadcrumb/title, custom <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">#actions</code> slot, and optional integrated <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">UiTabs</code> strip.
      </p>
    </div>

    <!-- Interactive Playground -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="sliders-horizontal" class="text-emerald-500" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Playground</h2>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Preview -->
        <div class="lg:col-span-7 rounded-2xl border border-theme-border bg-slate-100/70 dark:bg-theme-app p-4 sm:p-6">
          <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-hidden shadow-xs">
            <UiNavbar
              v-model:tab="playground.activeTab"
              :fixed="false"
              :root-label="playground.rootLabel"
              :title="playground.title"
              :show-menu-button="playground.showMenuButton"
              :bordered="playground.bordered"
              :blur="playground.blur"
              :tabs="playground.showTabs ? demoTabs : []"
              :tabs-variant="playground.tabsVariant"
              :tabs-truncate="playground.tabsTruncate"
              @menu-click="toast.info('Menu button clicked')"
            >
              <template #actions>
                <UiButton variant="ghost" size="icon" icon="notification-01" @click="toast.info('2 unread alerts')" />
                <UiButton variant="primary" size="sm" icon="add-01" @click="toast.success('Create clicked')">New</UiButton>
              </template>
            </UiNavbar>

            <div class="p-4 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>Main page content area</span>
              <span v-if="playground.showTabs" class="font-mono text-emerald-600 dark:text-emerald-400">
                tab: {{ playground.activeTab }}
              </span>
            </div>
          </div>
        </div>

        <!-- Controls -->
        <div class="lg:col-span-5 rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-theme-border pb-3">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormInput v-model="playground.rootLabel" label="Root Label" />
            <FormInput v-model="playground.title" label="Title" />
          </div>

          <div class="grid grid-cols-2 gap-3 pt-1">
            <FormSwitch v-model="playground.showMenuButton" label="Menu Button" />
            <FormSwitch v-model="playground.bordered" label="Bordered" />
            <FormSwitch v-model="playground.blur" label="Backdrop Blur" />
            <FormSwitch v-model="playground.showTabs" label="Show Tabs" />
          </div>

          <div v-if="playground.showTabs" class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-theme-border">
            <FormSelect
              v-model="playground.tabsVariant"
              label="Tabs Variant"
              :options="[
                { label: 'Underline', value: 'underline' },
                { label: 'Pill', value: 'pill' }
              ]"
            />
            <div class="flex items-end pb-1">
              <FormSwitch v-model="playground.tabsTruncate" label="Truncate Tabs" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Usage Examples</h2>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. Dashboard Layout Shell"
          description="Use inside a Nuxt layout with sidebar offset, breadcrumb title, and custom #actions controls."
          :code="codes.dashboard"
        >
          <div class="w-full rounded-xl border border-theme-border overflow-hidden bg-slate-50 dark:bg-theme-app">
            <UiNavbar :fixed="false" root-label="Dashboard" title="Analytics" @menu-click="toast.info('Open sidebar')">
              <template #actions>
                <UiButton variant="outline" size="sm" icon="search-01">Search</UiButton>
                <UiAvatar name="John Doe" size="sm" status="online" />
              </template>
            </UiNavbar>
            <div class="p-4 text-xs text-slate-500">Page content sits cleanly below the 64px header.</div>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="2. Navbar with Integrated Tabs"
          description="Combine breadcrumb navigation with a scrollable or truncated UiTabs strip directly inside the navbar."
          :code="codes.withTabs"
        >
          <div class="w-full rounded-xl border border-theme-border overflow-hidden bg-slate-50 dark:bg-theme-app">
            <UiNavbar
              v-model:tab="exampleTab"
              :fixed="false"
              root-label="Templates"
              title="Products"
              :tabs="demoTabs"
              :tabs-truncate="false"
            >
              <template #actions>
                <UiButton variant="primary" size="sm" icon="add-01">Add</UiButton>
              </template>
            </UiNavbar>
            <div class="p-4 text-xs text-slate-500">
              Active filter: <strong class="font-mono text-slate-800 dark:text-slate-200">{{ exampleTab }}</strong>
            </div>
          </div>
        </DocExampleCard>
      </div>
    </section>

    <!-- API Reference -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="code" class="text-emerald-500" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Event / Slot</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr v-for="row in apiRows" :key="row.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ row.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ row.type }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ row.default }}</td>
              <td class="px-4 py-3">{{ row.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { toast } from 'vue-sonner'
import type { NavbarTab } from '../../../components/ui/Navbar.vue'

definePageMeta({ title: 'UiNavbar Showcase' })

const demoTabs: NavbarTab[] = [
  { label: 'All Products', value: 'all', icon: 'package', count: 16 },
  { label: 'In Stock', value: 'in-stock', icon: 'checkmark-circle-02', count: 9 },
  { label: 'Low Stock', value: 'low-stock', icon: 'alert-02', count: 4 },
  { label: 'Pre-Order', value: 'pre-order', icon: 'clock-01', count: 3 }
]

const defaultState = () => ({
  rootLabel: 'Templates',
  title: 'Product Management',
  showMenuButton: true,
  bordered: true,
  blur: false,
  showTabs: true,
  tabsVariant: 'underline' as 'pill' | 'underline',
  tabsTruncate: false,
  activeTab: 'all'
})

const playground = reactive(defaultState())
const resetPlayground = () => Object.assign(playground, defaultState())
const exampleTab = ref('all')

const codes = {
  dashboard: `<UiNavbar
  root-label="Dashboard"
  title="Analytics"
  :left-class="isMinimized ? 'md:left-[4.7rem]' : 'md:left-64'"
  @menu-click="isSidebarOpen = true"
>
  <template #actions>
    <UiButton variant="outline" size="sm" icon="search-01">Search</UiButton>
    <UiAvatar name="John Doe" size="sm" status="online" />
  </template>
</UiNavbar>`,
  withTabs: `<UiNavbar
  v-model:tab="activeTab"
  :fixed="false"
  root-label="Templates"
  title="Products"
  :tabs="tabs"
  :tabs-truncate="false"
>
  <template #actions>
    <UiButton variant="primary" size="sm" icon="add-01">Add</UiButton>
  </template>
</UiNavbar>`
}

const apiRows = [
  { name: 'title / titleClass / rootLabel / rootTo', type: 'string', default: "'' / '' / '' / '/'", description: 'Current page title, custom title classes, and optional clickable parent breadcrumb label.' },
  { name: 'showMenuButton / leadingIcon', type: 'boolean / string', default: "true / 'menu-02'", description: 'Mobile-only leading button (md:hidden) that emits @menu-click.' },
  { name: 'fixed / leftClass / zIndex', type: 'boolean / string / string | number', default: "true / '' / 30", description: 'Fixed top positioning with optional responsive left offset class for sidebars.' },
  { name: 'bordered / blur', type: 'boolean / boolean', default: 'true / false', description: 'Bottom hairline border and translucent backdrop blur.' },
  { name: 'tabs / v-model:tab', type: 'NavbarTab[] / string', default: "[] / ''", description: 'Optional UiTabs strip rendered below the primary navbar row.' },
  { name: 'tabsVariant / tabsTruncate / tabsFullBleed', type: "'pill' | 'underline' / boolean / boolean", default: "'underline' / true / true", description: 'Tabs visual style, overflow truncation vs scrollable, and edge-to-edge mobile scroll.' },
  { name: '#leading / #title / #actions / #bottom', type: 'slots', default: '-', description: 'Custom slots for leading control, title/breadcrumb area, right actions, and bottom strip.' }
]
</script>

