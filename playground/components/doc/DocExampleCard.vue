<template>
  <div class="rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card overflow-hidden flex flex-col">
    <!-- Card Header -->
    <div class="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="font-bold text-base text-slate-800 dark:text-white">{{ title }}</h3>
        <p v-if="description" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
          {{ description }}
        </p>
      </div>

      <!-- Preview / Code Segmented Toggle -->
      <div
        v-if="code"
        class="shrink-0 inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-theme-input border border-slate-200/80 dark:border-theme-border text-[11px] font-medium"
      >
        <button
          type="button"
          @click="activeTab = 'preview'"
          class="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
          :class="activeTab === 'preview'
            ? 'bg-white dark:bg-theme-card text-slate-900 dark:text-white shadow-2xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'"
        >
          Preview
        </button>
        <button
          type="button"
          @click="activeTab = 'code'"
          class="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
          :class="activeTab === 'code'
            ? 'bg-white dark:bg-theme-card text-slate-900 dark:text-white shadow-2xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'"
        >
          Code
        </button>
      </div>
    </div>

    <!-- Body -->
    <div class="px-5 pb-5 flex-1">
      <div v-if="activeTab === 'preview'" class="space-y-3">
        <slot />
      </div>

      <DocCodeBlock v-else :code="code" title="template" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

withDefaults(defineProps<{
  title: string
  description?: string
  code?: string
}>(), {
  description: '',
  code: ''
})

const activeTab = ref<'preview' | 'code'>('preview')
</script>

