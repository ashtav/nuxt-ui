<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiPageHeader</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiPageHeader /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Responsive page header with icon, title, subtitle, action buttons, dropdown action menus, notification badges, and automatic mobile Floating Action Button (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">fab: true</code>). Teleported FABs are <strong>KeepAlive-aware</strong> (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">onActivated</code> / <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">onDeactivated</code>), so they automatically hide when navigating away from cached pages.
      </p>
    </div>

    <!-- Interactive Demo -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Demo</h2>
      </div>

      <DocExampleCard
        title="Page Header with Actions & Dropdown"
        description="Includes a secondary dropdown action with badge and a primary create button (turns into a FAB on mobile)."
        :code="exampleCode"
      >
        <div class="w-full p-4 rounded-xl border border-theme-border bg-slate-50/50 dark:bg-theme-app/50">
          <UiPageHeader
            title="Team Members"
            subtitle="Manage roles, invitations, and workspace permissions."
            icon="user-group"
            :actions="headerActions"
          />
        </div>
      </DocExampleCard>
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
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">title / subtitle / icon</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3">Page title, optional subtitle, and desktop leading icon.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-theme-primary">actions</td><td class="px-4 py-3 font-mono text-slate-500">HeaderAction[]</td><td class="px-4 py-3">Action buttons supporting variant, icon, badge, children (dropdown), and <code class="font-mono">fab</code> (KeepAlive-safe mobile FAB teleported to <code class="font-mono">body</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">fab / fabIcon / fabBottom / hideTitleOnMobile</td><td class="px-4 py-3 font-mono text-slate-500">boolean / string / string|number / boolean</td><td class="px-4 py-3">Converts all actions into mobile FABs (1 action = single FAB; &gt;1 actions = radial speed dial with <code class="font-mono">fabIcon</code>, default <code class="font-mono">'menu-09'</code> → <code class="font-mono">'cancel-01'</code>), adds extra <code class="font-mono">fabBottom</code> offset on top of <code class="font-mono">1.5rem + safe-area</code>, and optionally hides title on mobile.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#title / #subtitle / #actions</td><td class="px-4 py-3 font-mono text-slate-500">slots</td><td class="px-4 py-3">Custom slots to override default header layout.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { HeaderAction } from '../../../components/ui/PageHeader.vue'

definePageMeta({ title: 'UiPageHeader Showcase' })

const headerActions: HeaderAction[] = [
  {
    label: 'Export',
    icon: 'file-export',
    variant: 'secondary',
    badge: 2,
    children: [
      { label: 'Export PDF', icon: 'pdf-01', onClick: () => toast.success('Exporting PDF...') },
      { label: 'Export Excel', icon: 'xls-01', onClick: () => toast.success('Exporting Excel...') }
    ]
  },
  {
    label: 'Add Member',
    icon: 'plus-sign',
    variant: 'primary',
    fab: true,
    onClick: () => toast.info('Add Member clicked')
  }
]

const exampleCode = `<UiPageHeader\n  title="Team Members"\n  subtitle="Manage roles, invitations, and permissions."\n  icon="user-group"\n  :actions="[\n    { label: 'Export', icon: 'file-export', variant: 'secondary', children: [...] },\n    { label: 'Add Member', icon: 'plus-sign', variant: 'primary', fab: true, onClick: openCreate }\n  ]"\n/>`
</script>

