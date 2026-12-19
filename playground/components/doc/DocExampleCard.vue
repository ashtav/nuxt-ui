<template>
  <div class="rounded-theme-card border border-theme-border bg-white dark:bg-theme-card overflow-hidden flex flex-col">
    <!-- Card Header -->
    <div class="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="font-bold text-base text-slate-800 dark:text-white">{{ title }}</h3>
        <p v-if="description" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
          {{ description }}
        </p>
      </div>

      <!-- Preview / Code Segmented Toggle with smooth sliding pill -->
      <div
        v-if="code"
        ref="toggleRef"
        class="relative shrink-0 inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-theme-input border border-theme-border text-[11px] font-medium select-none"
      >
        <span
          aria-hidden="true"
          class="pointer-events-none absolute top-0.5 bottom-0.5 left-0 rounded-md bg-white dark:bg-theme-card shadow-2xs"
          :class="indicatorReady ? 'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''"
          :style="indicatorStyle"
        />
        <button
          ref="previewBtnRef"
          type="button"
          @click="activeTab = 'preview'"
          class="relative z-10 px-2.5 py-1 rounded-md transition-colors duration-200 cursor-pointer"
          :class="activeTab === 'preview'
            ? 'text-slate-900 dark:text-white'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'"
        >
          Preview
        </button>
        <button
          ref="codeBtnRef"
          type="button"
          @click="activeTab = 'code'"
          class="relative z-10 px-2.5 py-1 rounded-md transition-colors duration-200 cursor-pointer"
          :class="activeTab === 'code'
            ? 'text-slate-900 dark:text-white'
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
import { nextTick, onMounted, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  title: string
  description?: string
  code?: string
}>(), {
  description: '',
  code: ''
})

const activeTab = ref<'preview' | 'code'>('preview')
const previewBtnRef = ref<HTMLButtonElement | null>(null)
const codeBtnRef = ref<HTMLButtonElement | null>(null)
const indicatorReady = ref(false)
const indicatorStyle = ref<Record<string, string>>({
  opacity: '0',
  width: '0px',
  transform: 'translateX(0px)'
})

const updateIndicator = (animate = true) => {
  const target = activeTab.value === 'preview' ? previewBtnRef.value : codeBtnRef.value
  if (!target) return
  if (!animate) indicatorReady.value = false
  indicatorStyle.value = {
    opacity: '1',
    width: `${target.offsetWidth}px`,
    transform: `translateX(${target.offsetLeft}px)`
  }
  if (!animate) {
    requestAnimationFrame(() => {
      indicatorReady.value = true
    })
  }
}

watch(activeTab, () => {
  nextTick(() => updateIndicator(true))
})

watch(() => props.code, () => {
  nextTick(() => updateIndicator(false))
})

onMounted(() => {
  nextTick(() => updateIndicator(false))
})
</script>
