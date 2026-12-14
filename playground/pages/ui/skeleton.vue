<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiSkeleton</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiSkeleton /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Lightweight shimmer loading placeholder supporting circle avatars, multi-line text blocks, and rounded card containers.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <DocExampleCard title="1. Profile Card Skeleton" description="Combine circle and multi-line text skeletons." :code="codes.profile">
        <div class="w-full flex items-start gap-3 p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card">
          <UiSkeleton variant="circle" width="44px" height="44px" />
          <div class="flex-1 space-y-2.5">
            <UiSkeleton variant="text" width="45%" height="14px" />
            <UiSkeleton variant="text" :lines="2" height="10px" />
          </div>
        </div>
      </DocExampleCard>

      <DocExampleCard title="2. Media Card Skeleton" description="Rounded banner placeholder with title and action lines." :code="codes.card">
        <div class="w-full space-y-3 p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card">
          <UiSkeleton variant="rounded" height="96px" />
          <UiSkeleton variant="text" :lines="2" />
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
              <th class="px-4 py-3 font-bold">Prop</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'text' | 'circle' | 'rect' | 'rounded'</td><td class="px-4 py-3 font-mono text-slate-500">'rounded'</td><td class="px-4 py-3">Shape preset for avatars, text lines, or card blocks.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">width / height</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">auto</td><td class="px-4 py-3">CSS dimensions (e.g. '44px', '100%', '96px').</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">lines / animated</td><td class="px-4 py-3 font-mono text-slate-500">number / boolean</td><td class="px-4 py-3 font-mono text-slate-500">1 / true</td><td class="px-4 py-3">Number of stacked text lines (last line is 75% wide) and pulse animation toggle.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ title: 'UiSkeleton Showcase' })
const codes = {
  profile: `<div class="flex items-start gap-3">\n  <UiSkeleton variant="circle" width="44px" height="44px" />\n  <UiSkeleton variant="text" :lines="2" />\n</div>`,
  card: `<UiSkeleton variant="rounded" height="96px" />\n<UiSkeleton variant="text" :lines="2" />`
}
</script>

