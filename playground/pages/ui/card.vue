<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiCard</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiCard /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Structured container card with optional title, subtitle, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">#actions</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">#footer</code>, and <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">hoverable</code> elevation.
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <DocExampleCard title="1. Structured Card with Header Actions & Footer" description="Use UiCard for forms, settings panels, and dashboard widgets." :code="codes.basic">
        <div class="w-full">
          <UiCard title="Workspace Billing" subtitle="Manage your subscription plan and invoices." hoverable>
            <template #actions>
              <UiBadge color="emerald" dot pulse>Pro Plan</UiBadge>
            </template>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Your next billing cycle renews automatically on <strong>May 1, 2026</strong> for <strong>Rp 499.000/mo</strong>.
            </p>
            <template #footer>
              <UiButton size="xs" variant="ghost">Download Invoices</UiButton>
              <UiButton size="xs" variant="primary">Manage Plan</UiButton>
            </template>
          </UiCard>
        </div>
      </DocExampleCard>

      <DocExampleCard title="2. Full-Bleed Image Card (no-padding)" description="Pass no-padding to let cover images or media stretch edge-to-edge." :code="codes.media">
        <div class="w-full">
          <UiCard no-padding hoverable>
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
              alt="Course cover"
              class="w-full h-40 object-cover"
            />
            <div class="p-4 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-bold text-slate-900 dark:text-white">IELTS Intensive Bootcamp</span>
                <UiBadge color="emerald" size="xs">Live</UiBadge>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                12 weeks interactive speaking, writing, and mock test preparation.
              </p>
            </div>
          </UiCard>
        </div>
      </DocExampleCard>
    </div>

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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">title / subtitle</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Optional card header heading and subtitle.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">hoverable / noPadding</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Adds hover border/shadow elevation or removes default body padding.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#header / #actions / #footer</td><td class="px-4 py-3 font-mono text-slate-500">slots</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Custom header, top-right action badges/buttons, and bottom footer bar.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ title: 'UiCard Showcase' })
const codes = {
  basic: `<UiCard title="Workspace Billing" subtitle="Manage your plan." hoverable>\n  <template #actions>\n    <UiBadge color="emerald" dot pulse>Pro Plan</UiBadge>\n  </template>\n  <p>Card body content...</p>\n  <template #footer>\n    <UiButton size="xs" variant="primary">Manage Plan</UiButton>\n  </template>\n</UiCard>`,
  media: `<UiCard no-padding hoverable>\n  <img src="/cover.jpg" class="w-full h-40 object-cover" />\n  <div class="p-4">\n    <h3 class="font-bold">IELTS Intensive Bootcamp</h3>\n  </div>\n</UiCard>`
}
</script>

