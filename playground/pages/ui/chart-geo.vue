<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">GeoChart</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiGeoChart /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-3xl">
        Zero-dependency SVG choropleth world map with 233 high-detail ISO-coded countries (Natural Earth 50m), dynamic value shading, interactive tooltips, dark-mode adaptation, and automatic <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">viewBox</code> zooming when filtering specific countries or regions.
      </p>
    </div>

    <!-- 1. World Choropleth Map -->
    <DocExampleCard
      title="1. World Choropleth Map"
      description="Pass an array of { code, value } items. Countries with higher values automatically receive deeper shading; hover or click any country."
      :code="codes.world"
    >
      <div class="w-full">
        <UiGeoChart
          :data="worldLocations"
          color="#2563eb"
          value-suffix=" users"
          :height="300"
          show-legend
          @select="e => toast.info(`${e.name} (${e.code}): ${e.value !== undefined ? e.value.toLocaleString('id-ID') + ' users' : 'No data'}`)"
        />
      </div>
    </DocExampleCard>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 2. Single Country Auto-Zoom -->
      <DocExampleCard
        title="2. Single Country Auto-Zoom (only-matched)"
        description="When filtering to a single country (e.g. Indonesia 'ID') with only-matched or countries, the SVG viewBox automatically zooms to fill the card."
        :code="codes.single"
      >
        <div class="w-full">
          <UiGeoChart
            :data="[{ code: 'ID', value: 28450, label: 'Indonesia' }]"
            only-matched
            color="#10b981"
            value-suffix=" users"
            :height="240"
          />
        </div>
      </DocExampleCard>

      <!-- 3. Regional Focus Mode -->
      <DocExampleCard
        title="3. Regional Camera Focus (focus)"
        description="Keep neighboring countries visible for geographic context while automatically zooming the camera onto target ISO codes."
        :code="codes.focus"
      >
        <div class="w-full">
          <UiGeoChart
            :data="seaLocations"
            :focus="['ID', 'MY', 'SG', 'TH', 'PH', 'VN']"
            color="#2563eb"
            value-suffix=" users"
            :height="240"
            show-legend
          />
        </div>
      </DocExampleCard>
    </div>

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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">data</td><td class="px-4 py-3 font-mono text-slate-500">GeoChartItem[]</td><td class="px-4 py-3 font-mono text-slate-500">[]</td><td class="px-4 py-3">Array of <code class="font-mono">{ code, value?, label?, color? }</code> using ISO 3166-1 alpha-2 codes.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">countries</td><td class="px-4 py-3 font-mono text-slate-500">string[]</td><td class="px-4 py-3 font-mono text-slate-500">undefined</td><td class="px-4 py-3">Optional allowlist of ISO codes to render (e.g. <code class="font-mono">['ID', 'SG', 'MY']</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">onlyMatched</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Renders only countries present in <code class="font-mono">data</code> and auto-zooms to fit them.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">focus</td><td class="px-4 py-3 font-mono text-slate-500">string[]</td><td class="px-4 py-3 font-mono text-slate-500">undefined</td><td class="px-4 py-3">Keeps the full world rendered while zooming the camera onto specified ISO codes.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">autoZoom</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Automatically computes a padded bounding box when filtering or focusing.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">zoomable / wheelZoom / maxZoom</td><td class="px-4 py-3 font-mono text-slate-500">boolean / boolean / number</td><td class="px-4 py-3 font-mono text-slate-500">true / false / 8</td><td class="px-4 py-3">Enables interactive zoom controls (+/-/reset), hold-click &amp; drag panning, and Ctrl+wheel (or direct wheel) zoom.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">color / height</td><td class="px-4 py-3 font-mono text-slate-500">string / number | 'full'</td><td class="px-4 py-3 font-mono text-slate-500">'#2563eb' / 280</td><td class="px-4 py-3">Base choropleth accent color and SVG container height in px (or <code class="font-mono">'full'</code> to stretch inside flex cards).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">valuePrefix / valueSuffix</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Formatting prefix/suffix shown in hover tooltips and legend.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">showLegend</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Displays a min-to-max gradient scale bar below the map.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@select</td><td class="px-4 py-3 font-mono text-slate-500">event ({ code, name, value, item })</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Emitted when clicking any country polygon.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { GeoChartItem } from '../../../components/ui/chart/GeoChart.vue'

definePageMeta({ title: 'GeoChart Showcase' })

const worldLocations: GeoChartItem[] = [
  { code: 'US', value: 29450 },
  { code: 'ID', value: 28450 },
  { code: 'CN', value: 24100 },
  { code: 'DE', value: 18640 },
  { code: 'BR', value: 16200 },
  { code: 'GB', value: 14900 },
  { code: 'FR', value: 13400 },
  { code: 'IN', value: 19800 },
  { code: 'AU', value: 12100 },
  { code: 'JP', value: 11200 },
  { code: 'CA', value: 10800 },
  { code: 'RU', value: 9400 },
  { code: 'PL', value: 17500 },
  { code: 'ES', value: 8900 },
  { code: 'SA', value: 7600 },
  { code: 'ZA', value: 6400 },
  { code: 'AR', value: 5800 },
  { code: 'MX', value: 9100 }
]

const seaLocations: GeoChartItem[] = [
  { code: 'ID', value: 28450 },
  { code: 'SG', value: 14890 },
  { code: 'MY', value: 11420 },
  { code: 'TH', value: 8650 },
  { code: 'VN', value: 9120 },
  { code: 'PH', value: 7340 }
]

const codes = {
  world: `<UiGeoChart
  :data="[
    { code: 'US', value: 29450 },
    { code: 'ID', value: 28450 },
    { code: 'DE', value: 18640 }
  ]"
  color="#2563eb"
  value-suffix=" users"
  show-legend
/>`,
  single: `<UiGeoChart
  :data="[{ code: 'ID', value: 28450 }]"
  only-matched
  color="#10b981"
  value-suffix=" users"
/>`,
  focus: `<UiGeoChart
  :data="seaLocations"
  :focus="['ID', 'MY', 'SG', 'TH', 'PH', 'VN']"
  value-suffix=" users"
  show-legend
/>`
}
</script>

