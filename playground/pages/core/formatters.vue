<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Formatters</h1>
        <span class="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          utils/format.ts
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Auto-imported formatting utilities for Indonesian Rupiah currency, text casing, auto-linked URLs/emails, and numeric keyboard filtering.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <DocExampleCard title="1. formatIDR(value)" description="Formats numbers into Indonesian Rupiah currency." :code="codes.idr">
        <div class="w-full space-y-3">
          <FormNumber v-model="amount" label="Amount" :step="50000" />
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-theme-app border border-theme-border font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {{ formatIDR(amount) }}
          </div>
        </div>
      </DocExampleCard>

      <DocExampleCard title="2. ucwords() & ucfirst()" description="Title-case and sentence-case string helpers." :code="codes.text">
        <div class="w-full space-y-3">
          <FormInput v-model="sampleText" label="Input String" />
          <div class="space-y-1.5 text-xs font-mono">
            <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
              <span class="text-slate-400">ucwords:</span> <strong class="text-slate-900 dark:text-white">{{ ucwords(sampleText) }}</strong>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-theme-app border border-theme-border">
              <span class="text-slate-400">ucfirst:</span> <strong class="text-slate-900 dark:text-white">{{ ucfirst(sampleText) }}</strong>
            </div>
          </div>
        </div>
      </DocExampleCard>

      <DocExampleCard title="3. renderTextWithLinks()" description="Safely escapes HTML and converts URLs & emails into clickable links." :code="codes.links" class="md:col-span-2">
        <div class="w-full space-y-3">
          <FormInput v-model="linkSample" label="Raw Text with URLs / Emails" />
          <div
            class="p-3.5 rounded-xl bg-slate-50 dark:bg-theme-app border border-theme-border text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
            v-html="renderTextWithLinks(linkSample)"
          />
        </div>
      </DocExampleCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ title: 'Formatters Showcase' })

const amount = ref(1250000)
const sampleText = ref('hello nuxt ui design system')
const linkSample = ref('Visit https://nuxt.com or email support@example.com for help.')

const codes = {
  idr: `formatIDR(1250000) // "Rp 1.250.000"`,
  text: `ucwords('hello world') // "Hello World"\nucfirst('hello world') // "Hello world"`,
  links: `<div v-html="renderTextWithLinks(text)" />`
}
</script>

