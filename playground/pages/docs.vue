<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Documentation</h1>
        <UiBadge color="emerald" size="xs">Nuxt 3 &amp; 4 Layer</UiBadge>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Complete setup guide for integrating <code class="font-mono text-xs">@ashtav/nuxt-ui</code> into any Nuxt application, configuring SSR-safe theme tokens (primary colors, border radius, light/dark surface &amp; border colors), and controlling theme state at runtime.
      </p>
    </div>

    <!-- 1. Installation & Setup -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="rocket-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">1. Installation &amp; Layer Setup</h2>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Extend the repository directly in your <code class="font-mono text-xs">nuxt.config.ts</code>. All <code class="font-mono text-xs">Form*</code>, <code class="font-mono text-xs">Ui*</code>, <code class="font-mono text-xs">&lt;Table&gt;</code>, <code class="font-mono text-xs">&lt;Icon&gt;</code> components, <code class="font-mono text-xs">useTheme()</code>, <code class="font-mono text-xs">ui</code> helpers, and <code class="font-mono text-xs">utils/*</code> formatters are auto-imported automatically.
      </p>
      <DocCodeBlock :code="setupCode" title="nuxt.config.ts" />
    </section>

    <!-- 2. Global Overlays in app.vue -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="layers-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">2. Mount Global Overlays &amp; Initialize Theme</h2>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Mount <code class="font-mono text-xs">&lt;UiToaster /&gt;</code>, <code class="font-mono text-xs">&lt;UiConfirmDialog /&gt;</code>, and <code class="font-mono text-xs">&lt;UiLoadingOverlay /&gt;</code> once in your root <code class="font-mono text-xs">app.vue</code>, and call <code class="font-mono text-xs">initTheme()</code> on mount to restore the user's saved theme, primary color, and radius.
      </p>
      <DocCodeBlock :code="appVueCode" title="app.vue" />
    </section>

    <!-- 3. Static Theme Configuration (Zero FOUC SSR) -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="paint-board" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">3. Configuring Theme, Radius, Surface &amp; Border Colors</h2>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        The built-in <code class="font-mono text-xs">nuxtUi</code> module injects high-specificity (<code class="font-mono text-xs">html:root</code> / <code class="font-mono text-xs">html.dark</code>) CSS variables directly into the SSR <code class="font-mono text-xs">&lt;head&gt;</code> so there is <strong>zero Flash of Unstyled Content (FOUC)</strong> and all <code class="font-mono text-xs">Form*</code> &amp; <code class="font-mono text-xs">Ui*</code> components automatically inherit your primary brand color. Keys inside <code class="font-mono text-xs">light</code> and <code class="font-mono text-xs">dark</code> accept both <code class="font-mono text-xs">kebab-case</code> and <code class="font-mono text-xs">camelCase</code>.
      </p>
      <DocCodeBlock :code="themeConfigCode" title="nuxt.config.ts — nuxtUi options" />

      <!-- Options Reference Table -->
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Option</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">radius</td><td class="px-4 py-2.5 font-mono text-slate-500">string</td><td class="px-4 py-2.5 font-mono">'0.55rem'</td><td class="px-4 py-2.5">Master <code class="font-mono">--radius</code> token. Automatically scales <code class="font-mono">rounded-sm/md/lg/xl/2xl/3xl</code>.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">defaultTheme</td><td class="px-4 py-2.5 font-mono text-slate-500">'light' | 'dark' | 'system'</td><td class="px-4 py-2.5 font-mono">'system'</td><td class="px-4 py-2.5">Initial color mode when no preference is stored in <code class="font-mono">localStorage</code>.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">primary</td><td class="px-4 py-2.5 font-mono text-slate-500">string</td><td class="px-4 py-2.5 font-mono">'#047857'</td><td class="px-4 py-2.5">Primary brand accent color (<code class="font-mono">--primary</code>).</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">primaryHover</td><td class="px-4 py-2.5 font-mono text-slate-500">string</td><td class="px-4 py-2.5 font-mono">'#065f46'</td><td class="px-4 py-2.5">Hover state for primary buttons &amp; links (<code class="font-mono">--primary-hover</code>).</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">primarySoft</td><td class="px-4 py-2.5 font-mono text-slate-500">string</td><td class="px-4 py-2.5 font-mono">'#ecfdf5'</td><td class="px-4 py-2.5">Soft tinted background for active pills &amp; badges (<code class="font-mono">--primary-soft</code>).</td></tr>
            <tr><td class="px-4 py-2.5 font-mono font-semibold text-theme-primary">light / dark</td><td class="px-4 py-2.5 font-mono text-slate-500">Record&lt;string, string&gt;</td><td class="px-4 py-2.5 font-mono">{}</td><td class="px-4 py-2.5">Override any CSS variable for <code class="font-mono">html:root</code> (light) or <code class="font-mono">html.dark</code> (dark). Supports both <code class="font-mono">kebab-case</code> and <code class="font-mono">camelCase</code> keys.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 4. Semantic CSS Variables & Tailwind Tokens -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">4. Semantic CSS Variables &amp; Tailwind Tokens</h2>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Use these built-in Tailwind classes across your pages so your UI automatically adapts to Light Mode, Dark Mode, Primary Color switches, and Border Radius changes.
      </p>

      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">CSS Variable</th>
              <th class="px-4 py-3 font-bold">Tailwind Class</th>
              <th class="px-4 py-3 font-bold">Purpose</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-2.5 font-mono">--bg-app</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">bg-theme-app</td><td class="px-4 py-2.5">Main page / canvas background.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono">--bg-card</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">bg-theme-card</td><td class="px-4 py-2.5">Elevated surfaces (cards, modals, dropdowns, sidebars).</td></tr>
            <tr><td class="px-4 py-2.5 font-mono">--bg-hover</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">bg-theme-hover</td><td class="px-4 py-2.5">Subtle hover background for rows, menu items, and buttons.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono">--bg-input</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">bg-theme-input</td><td class="px-4 py-2.5">Form input, select, and textarea background.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono">--border-default</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">border-theme-border</td><td class="px-4 py-2.5">Standard light/dark border &amp; divider color (<code class="font-mono">divide-theme-border</code>).</td></tr>
            <tr><td class="px-4 py-2.5 font-mono">--border-input</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">border-theme-input</td><td class="px-4 py-2.5">Form field border color.</td></tr>
            <tr><td class="px-4 py-2.5 font-mono">--primary</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">bg-theme-primary / text-theme-primary</td><td class="px-4 py-2.5">Active primary brand color (supports opacity like <code class="font-mono">bg-theme-primary/10</code>).</td></tr>
            <tr><td class="px-4 py-2.5 font-mono">--radius</td><td class="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">rounded-theme / rounded-theme-card</td><td class="px-4 py-2.5">Dynamic border radius scaled from master <code class="font-mono">--radius</code>.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 5. Runtime Theme Control (useTheme) -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="settings-02" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">5. Runtime Control with <code class="text-base font-mono">useTheme()</code></h2>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Change dark mode, border radius, or primary color dynamically at runtime. <code class="font-mono text-xs">setPrimaryColor()</code> accepts built-in preset keys (<code class="font-mono text-xs">'emerald'</code>, <code class="font-mono text-xs">'blue'</code>, <code class="font-mono text-xs">'indigo'</code>, <code class="font-mono text-xs">'violet'</code>, <code class="font-mono text-xs">'rose'</code>, <code class="font-mono text-xs">'amber'</code>, <code class="font-mono text-xs">'teal'</code>, <code class="font-mono text-xs">'slate'</code>) or <strong>any custom hex/CSS color</strong> (e.g. <code class="font-mono text-xs">'#ff5500'</code>).
      </p>
      <DocCodeBlock :code="runtimeCode" title="Using useTheme() in any component" />
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ title: 'Documentation' })

const setupCode = `// Install via yarn / npm (recommended for lockfile reproducibility):
// yarn add https://github.com/ashtav/nuxt-ui.git

// nuxt.config.ts
export default defineNuxtConfig({
  extends: ['nuxt-ui'] // or 'github:ashtav/nuxt-ui'
})

// Note: If your app has a custom tailwind.config.js, include:
// content: [..., './node_modules/nuxt-ui/components/**/*.{vue,js,ts}']`

const appVueCode = `<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>

  <!-- Global Overlays -->
  <UiToaster />
  <UiConfirmDialog />
  <UiLoadingOverlay />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

const { initTheme } = useTheme()
onMounted(() => initTheme())
<\/script>`

const themeConfigCode = `// nuxt.config.ts
export default defineNuxtConfig({
  extends: ['github:ashtav/nuxt-ui'],

  nuxtUi: {
    defaultTheme: 'system', // 'light' | 'dark' | 'system'
    radius: '0.55rem',      // Scales rounded-sm..3xl globally
    primary: '#047857',     // Main brand color (--primary)
    primaryHover: '#065f46',
    primarySoft: '#ecfdf5',

    // Override Light Mode surface & border tokens (:root)
    light: {
      'bg-app': '#f8fafc',
      'bg-card': '#ffffff',
      'border-default': '#e2e8f0',
      'border-input': '#cbd5e1'
    },

    // Override Dark Mode surface & border tokens (html.dark)
    dark: {
      'bg-app': '#0f1117',
      'bg-card': '#161922',
      'border-default': '#262b38',
      'border-input': '#333a4a'
    }
  }
})`

const runtimeCode = `const {
  isDark,
  radius,
  primaryColor,
  colorPresets,
  toggleTheme,
  setTheme,
  setRadius,
  setPrimaryColor
} = useTheme()

// Toggle light / dark mode
toggleTheme()

// Switch to a built-in preset or any custom hex color
setPrimaryColor('indigo')
setPrimaryColor('#ff5500') // Auto-computes hover & soft tokens!

// Adjust master border radius
setRadius('0.75rem')`
</script>

