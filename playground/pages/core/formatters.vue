<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Formatters</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          utils/format.ts
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Auto-imported JavaScript/TypeScript formatting &amp; helper utilities for currency, numbers, dates, durations, strings, safe link rendering, and keyboard input helpers.
      </p>
    </div>

    <!-- 1. Currency & Numbers -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="wallet-02" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">1. Currency &amp; Numbers</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-4">
        <div class="max-w-xs">
          <FormInput v-model="rawAmount" label="Test Amount" placeholder="1250000" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatIDR(val)</p>
            <p class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ formatIDR(rawAmount) }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatIDR(val, false)</p>
            <p class="font-mono font-bold text-slate-900 dark:text-white">{{ formatIDR(rawAmount, false) }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">thousandFormat(val)</p>
            <p class="font-mono font-bold text-slate-900 dark:text-white">{{ thousandFormat(rawAmount) }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">parseCurrency("Rp 13.000,2")</p>
            <p class="font-mono font-bold text-slate-900 dark:text-white">{{ parseCurrency('Rp 13.000,2') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Date, Relative & Duration -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="calendar-03" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">2. Date, Relative &amp; Duration</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">now()</p>
            <p class="font-mono font-semibold text-slate-900 dark:text-white">{{ now() }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatDate(now())</p>
            <p class="font-mono font-semibold text-slate-900 dark:text-white">{{ formatDate(now()) }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatDateTime(new Date())</p>
            <p class="font-mono font-semibold text-slate-900 dark:text-white">{{ formatDateTime(new Date()) }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatDateWithDaysLeft(now(5))</p>
            <p class="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ formatDateWithDaysLeft(now(5)) }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatDateWithDaysAgo(now(-3))</p>
            <p class="font-mono font-semibold text-amber-600 dark:text-amber-400">{{ formatDateWithDaysAgo(now(-3)) }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatDurationFromTimes('09:00', '10:30')</p>
            <p class="font-mono font-semibold text-slate-900 dark:text-white">{{ formatDurationFromTimes('09:00', '10:30') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Strings, Safe Links & Generators -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">3. Strings, Safe Links &amp; Generators</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">ucfirst('hello world')</p>
            <p class="font-semibold text-slate-900 dark:text-white">{{ ucfirst('hello world') }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">ucwords('hello world')</p>
            <p class="font-semibold text-slate-900 dark:text-white">{{ ucwords('hello world') }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">formatRoleName('super-admin')</p>
            <p class="font-semibold text-slate-900 dark:text-white">{{ formatRoleName('super-admin') }}</p>
          </div>
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
            <p class="font-mono text-slate-400 mb-1">generateInvoiceId()</p>
            <p class="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ sampleInvoice }}</p>
          </div>
        </div>

        <div class="p-3.5 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border text-xs space-y-1">
          <p class="font-mono text-slate-400">renderTextWithLinks(text)</p>
          <p class="text-slate-700 dark:text-slate-300" v-html="renderTextWithLinks('Visit https://nuxt.com or email support@example.com for help.')" />
        </div>
      </div>
    </section>

    <!-- Full Reference Table -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">All Exported Utilities ({{ allUtils.length }})</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Function</th>
              <th class="px-4 py-3 font-bold">Category</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr v-for="u in allUtils" :key="u.name">
              <td class="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ u.name }}</td>
              <td class="px-4 py-2.5"><UiBadge color="slate" size="xs">{{ u.category }}</UiBadge></td>
              <td class="px-4 py-2.5">{{ u.desc }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ title: 'Formatters Showcase' })

const rawAmount = ref('13000,25')
const sampleInvoice = ref(generateInvoiceId())

const allUtils = [
  { name: 'formatIDR(val, withPrefix?, decimals?)', category: 'Currency', desc: 'Formats numbers as Indonesian Rupiah with decimal support (e.g. Rp 13.000,25).' },
  { name: 'thousandFormat(val, decimals?)', category: 'Currency', desc: 'Formats numeric/decimal strings with Indonesian thousand separators.' },
  { name: 'parseCurrency(val, options?)', category: 'Currency', desc: 'Parses formatted currency (ID/EN) into an exact float number, preserving decimals.' },
  { name: 'allowOnlyNumber(e)', category: 'Input', desc: 'Keydown guard that only allows digits and navigation keys.' },
  { name: 'handleKShortcut(e, state, field)', category: 'Input', desc: 'Pressing "k" multiplies numeric input value by 1,000.' },
  { name: 'now(offset?)', category: 'Date', desc: 'Returns current date (or +/- offset days) as YYYY-MM-DD.' },
  { name: 'formatDate(val, format?)', category: 'Date', desc: 'Formats date string/Date (default: D MMM YYYY).' },
  { name: 'formatDateTime(val)', category: 'Date', desc: 'Formats date with time (e.g. 6 Dec 2026, 01:15).' },
  { name: 'dateFormat(val, format?)', category: 'Date', desc: 'Formats date string (default: DD/MM/YYYY).' },
  { name: 'formatDaysLeft(target)', category: 'Date', desc: 'Human-readable countdown (e.g. "5 days left", "Today").' },
  { name: 'formatDateWithDaysLeft(target)', category: 'Date', desc: 'Combines formatted date with countdown label.' },
  { name: 'formatDateWithDaysAgo(target)', category: 'Date', desc: 'Combines formatted date with elapsed days ago label.' },
  { name: 'formatDurationFromTimes(start, end)', category: 'Date', desc: 'Calculates readable duration between two HH:mm times.' },
  { name: 'disabledDate(offset, type)', category: 'Date', desc: 'Helper predicate for disabling past/future dates in pickers.' },
  { name: 'disabledDateRange(past, future)', category: 'Date', desc: 'Helper predicate for constraining date picker ranges.' },
  { name: 'ucfirst(str)', category: 'String', desc: 'Capitalizes first letter while preserving URL schemes.' },
  { name: 'ucwords(str)', category: 'String', desc: 'Capitalizes the first letter of every word.' },
  { name: 'formatRoleName(str)', category: 'String', desc: 'Converts slug roles (e.g. super-admin) to Title Case.' },
  { name: 'renderTextWithLinks(str, cls?)', category: 'String', desc: 'Escapes HTML and converts URLs & emails into safe clickable links.' },
  { name: 'generateInvoiceId()', category: 'Generator', desc: 'Generates a unique timestamped invoice identifier.' }
]
</script>
