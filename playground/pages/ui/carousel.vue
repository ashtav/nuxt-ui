<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiCarousel</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiCarousel /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Lightweight, zero-dependency carousel with touch/pointer swipe, keyboard navigation, autoplay (pauses on hover), infinite loop, and multi-card <code class="text-xs font-mono">per-view</code> layouts.
      </p>
    </div>

    <!-- 1. Hero Banner Carousel (Autoplay + Loop) -->
    <section class="space-y-4">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <Icon name="image-02" class="text-emerald-500 text-lg" />
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">1. Hero Banner Carousel (Autoplay)</h2>
        </div>
        <FormSwitch v-model="autoplayEnabled" label="Autoplay (3.5s)" size="sm" />
      </div>

      <UiCarousel
        v-model="heroIndex"
        :items="heroSlides"
        :autoplay="autoplayEnabled ? 3500 : false"
      >
        <template #item="{ item }">
          <div
            class="h-64 sm:h-72 rounded-xl p-8 flex flex-col justify-between text-white relative overflow-hidden"
            :class="item.gradient"
          >
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-semibold">
                {{ item.tag }}
              </span>
              <Icon :name="item.icon" class="text-3xl opacity-40" />
            </div>
            <div class="max-w-lg space-y-1.5">
              <h3 class="text-2xl sm:text-3xl font-black tracking-tight">{{ item.title }}</h3>
              <p class="text-xs sm:text-sm text-white/85 leading-relaxed">{{ item.subtitle }}</p>
            </div>
          </div>
        </template>
      </UiCarousel>

      <DocCodeBlock :code="heroCode" title="Hero Banner Carousel" />
    </section>

    <!-- 2. Multi-Card Product Carousel -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="layout-grid" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">2. Multi-Card Carousel (<code class="text-base font-mono">per-view="3"</code>)</h2>
      </div>

      <UiCarousel :items="products" :per-view="3" :gap="16" :loop="false">
        <template #item="{ item }">
          <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-4 space-y-3 h-full flex flex-col justify-between">
            <div class="space-y-2">
              <div class="h-28 rounded-lg bg-slate-100 dark:bg-theme-app flex items-center justify-center">
                <Icon :name="item.icon" class="text-3xl text-emerald-500" />
              </div>
              <div class="flex items-center justify-between gap-2">
                <UiBadge color="slate" size="xs">{{ item.category }}</UiBadge>
                <span class="text-[11px] font-mono text-slate-400">{{ item.sku }}</span>
              </div>
              <h4 class="text-sm font-bold text-slate-900 dark:text-white truncate">{{ item.name }}</h4>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-theme-border">
              <span class="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.price) }}</span>
              <UiButton size="xs" variant="outline" @click="toast.success(`Added ${item.name} to cart`)">Add</UiButton>
            </div>
          </div>
        </template>
      </UiCarousel>

      <DocCodeBlock :code="multiCardCode" title="Multi-Card Carousel" />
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
              <th class="px-4 py-3 font-bold">Prop / Slot / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">items</td><td class="px-4 py-3 font-mono text-slate-500">T[]</td><td class="px-4 py-3 font-mono">required</td><td class="px-4 py-3">Array of slide data items passed into the <code class="font-mono">#item</code> slot.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">modelValue (v-model)</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono">0</td><td class="px-4 py-3">Active slide index (0-based).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">perView / gap</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono">1 / 0</td><td class="px-4 py-3">Number of slides visible at once and pixel gap between them.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">autoplay / loop</td><td class="px-4 py-3 font-mono text-slate-500">boolean | number / boolean</td><td class="px-4 py-3 font-mono">false / true</td><td class="px-4 py-3">Auto-advances slides (pauses on hover) and wraps around ends.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">arrows / indicators</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono">true</td><td class="px-4 py-3">Toggles floating Prev/Next arrows and bottom pill indicators.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#item</td><td class="px-4 py-3 font-mono text-slate-500">slot ({ item, index, isActive })</td><td class="px-4 py-3 font-mono">—</td><td class="px-4 py-3">Custom renderer for each slide.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiCarousel Showcase' })

const heroIndex = ref(0)
const autoplayEnabled = ref(true)

const heroSlides = [
  { tag: 'Design System', title: 'Universal Nuxt UI Layer', subtitle: '40+ production-ready Vue 3 & Tailwind CSS components with dark mode, accessibility, and zero bloat.', icon: 'sparkles', gradient: 'bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700' },
  { tag: 'Data Visualization', title: 'Pure-SVG Interactive Charts', subtitle: 'Area, Bar, Line, Pie/Donut, Sparkline, and Radar charts built natively without heavy chart bundles.', icon: 'chart-increase', gradient: 'bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700' },
  { tag: 'Enterprise Tables', title: 'Frozen Columns & Drag-Scroll', subtitle: 'CSS Grid tables with right-click menus, expandable sub-rows, column resize, and mobile card reflow.', icon: 'layout-table-02', gradient: 'bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950' }
]

const products = [
  { sku: 'PRD-001', name: 'Keychron Q1 Pro', category: 'Keyboards', price: 2899000, icon: 'keyboard' },
  { sku: 'PRD-002', name: 'Dell UltraSharp 27" 4K', category: 'Monitors', price: 9450000, icon: 'computer' },
  { sku: 'PRD-003', name: 'Logitech MX Master 3S', category: 'Mice', price: 1599000, icon: 'mouse-01' },
  { sku: 'PRD-004', name: 'CalDigit TS4 Dock', category: 'Accessories', price: 6250000, icon: 'usb' },
  { sku: 'PRD-005', name: 'Sony WH-1000XM5', category: 'Audio', price: 4999000, icon: 'headphones' }
]

const heroCode = `<UiCarousel v-model="activeSlide" :items="slides" :autoplay="3500">
  <template #item="{ item }">
    <div class="h-72 rounded-xl p-8 bg-emerald-600 text-white">
      <h3>{{ item.title }}</h3>
    </div>
  </template>
</UiCarousel>`

const multiCardCode = `<UiCarousel :items="products" :per-view="3" :gap="16" :loop="false">
  <template #item="{ item }">
    <UiCard :title="item.name">{{ formatIDR(item.price) }}</UiCard>
  </template>
</UiCarousel>`
</script>

