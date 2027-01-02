<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiBadge</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiBadge /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Semantic status badge and removable tag with 6 colors, 3 variants (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">soft</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">solid</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">outline</code>), live pulsing dots, and leading icons.
      </p>
    </div>

    <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <DocExampleCard title="1. Semantic Colors & Variants" description="Soft, solid, and outline styles across all 6 colors." :code="codes.colors">
        <div class="space-y-3">
          <div class="flex flex-wrap gap-2">
            <UiBadge color="emerald">Active</UiBadge>
            <UiBadge color="blue">In Review</UiBadge>
            <UiBadge color="amber">Pending</UiBadge>
            <UiBadge color="rose">Expired</UiBadge>
            <UiBadge color="purple">Pro</UiBadge>
            <UiBadge color="slate">Draft</UiBadge>
          </div>
          <div class="flex flex-wrap gap-2">
            <UiBadge variant="solid" color="emerald">Paid</UiBadge>
            <UiBadge variant="solid" color="blue">New</UiBadge>
            <UiBadge variant="outline" color="amber">Warning</UiBadge>
            <UiBadge variant="outline" color="rose">Urgent</UiBadge>
          </div>
        </div>
      </DocExampleCard>

      <DocExampleCard title="2. Status Dots, Icons & Closable" description="Live pulsing dots, size-matched leading/trailing icons, and dismissible tag chips." :code="codes.features">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <UiBadge color="emerald" dot pulse>Live Now</UiBadge>
            <UiBadge color="blue" icon="sparkles" size="xs">XS Icon</UiBadge>
            <UiBadge color="blue" icon="sparkles" size="sm">SM Icon</UiBadge>
            <UiBadge color="blue" icon="sparkles" size="md">MD Icon</UiBadge>
            <UiBadge color="purple" trailing-icon="arrow-right-01" size="sm">Upgrade</UiBadge>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <UiBadge color="purple" :pill="false" size="md">v2.4.0</UiBadge>
            <UiBadge v-for="tag in tags" :key="tag" color="slate" closable @close="tags = tags.filter(t => t !== tag)">{{ tag }}</UiBadge>
          </div>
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
              <th class="px-4 py-3 font-bold">Prop / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">label / default slot</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Text displayed inside the badge.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">color</td><td class="px-4 py-3 font-mono text-slate-500">'emerald' | 'blue' | 'amber' | 'rose' | 'purple' | 'slate'</td><td class="px-4 py-3 font-mono text-slate-500">'emerald'</td><td class="px-4 py-3">Semantic color theme.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant / size</td><td class="px-4 py-3 font-mono text-slate-500">'soft' | 'solid' | 'outline' / 'xs' | 'sm' | 'md'</td><td class="px-4 py-3 font-mono text-slate-500">'soft' / 'sm'</td><td class="px-4 py-3">Visual style and fixed symmetrical height (h-5 / h-6 / h-7).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">dot / pulse / icon / trailingIcon</td><td class="px-4 py-3 font-mono text-slate-500">boolean / boolean / string / string</td><td class="px-4 py-3 font-mono text-slate-500">false / false / '' / ''</td><td class="px-4 py-3">Optional leading status dot (with optional ping) or Hugeicons leading/trailing icons matched to badge size.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">pill / closable / @close</td><td class="px-4 py-3 font-mono text-slate-500">boolean / boolean / event</td><td class="px-4 py-3 font-mono text-slate-500">true / false</td><td class="px-4 py-3">Full rounded-full pill vs rounded-md, and dismissible X button.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
definePageMeta({ title: 'UiBadge Showcase' })
const tags = ref(['Vue 3', 'Nuxt 4', 'Tailwind'])
const codes = {
  colors: `<UiBadge color="emerald">Active</UiBadge>\n<UiBadge variant="solid" color="blue">New</UiBadge>\n<UiBadge variant="outline" color="rose">Urgent</UiBadge>`,
  features: `<UiBadge color="emerald" dot pulse>Live Now</UiBadge>\n<UiBadge color="blue" icon="sparkles" size="xs">XS Icon</UiBadge>\n<UiBadge color="blue" icon="sparkles" size="sm">SM Icon</UiBadge>\n<UiBadge color="purple" trailing-icon="arrow-right-01">Upgrade</UiBadge>\n<UiBadge color="slate" closable @close="remove">Vue 3</UiBadge>`
}
</script>

