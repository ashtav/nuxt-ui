<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiAlert</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiAlert /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Inline contextual callout banner with 4 semantic variants, automatic icons, optional <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">#actions</code> slot, and smooth dismiss animation.
      </p>
    </div>

    <DocExampleCard title="All Alert Variants" description="Info, success, warning, and danger alerts with closable support." :code="code">
      <div class="w-full space-y-3">
        <UiAlert variant="info" title="New Version Available" description="Nuxt UI Layer v2.4 includes 6 pure-SVG charts and improved accessibility." closable />
        <UiAlert variant="success" title="Deployment Successful" description="Your production build is live and serving traffic." />
        <UiAlert variant="warning" title="Storage Almost Full" description="You have used 92% of your allocated storage quota." closable />
        <UiAlert variant="danger" title="Payment Failed" description="We could not charge your card ending in 4242. Please update your billing method." />
      </div>
    </DocExampleCard>

    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">title / description</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Heading and body text (or use the default slot for rich content).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'info' | 'success' | 'warning' | 'danger'</td><td class="px-4 py-3 font-mono text-slate-500">'info'</td><td class="px-4 py-3">Controls left accent strip, icon badge color, and default icon.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">icon / closable / @close</td><td class="px-4 py-3 font-mono text-slate-500">string / boolean / event</td><td class="px-4 py-3 font-mono text-slate-500">auto / false</td><td class="px-4 py-3">Custom Hugeicons name and dismissible close button.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#actions</td><td class="px-4 py-3 font-mono text-slate-500">slot</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Optional action buttons rendered below the description.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ title: 'UiAlert Showcase' })
const code = `<UiAlert variant="info" title="New Version Available" description="Details here..." closable />\n<UiAlert variant="success" title="Deployment Successful" description="Your build is live." />\n<UiAlert variant="warning" title="Storage Almost Full" description="92% used." />\n<UiAlert variant="danger" title="Payment Failed" description="Please update billing." />`
</script>

