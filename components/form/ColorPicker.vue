<template>
  <div class="flex flex-col gap-1.5 w-full">
    <label v-if="label" :for="inputId" class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Hex Input + Native Color Swatch -->
    <div
      class="flex h-11 sm:h-9 w-full items-center gap-2 rounded-lg border px-2 transition-all focus-within:ring-2"
      :class="[
        disabled && 'opacity-50 cursor-not-allowed',
        error
          ? 'border-red-500 dark:border-red-500 focus-within:ring-red-500/30 bg-red-50/10 dark:bg-red-950/10'
          : 'border-theme-input bg-theme-input focus-within:ring-theme-primary/35 focus-within:border-theme-primary'
      ]"
    >
      <label class="relative h-6 w-6 shrink-0 rounded-md border border-slate-300 dark:border-theme-border overflow-hidden cursor-pointer shadow-2xs" :style="{ backgroundColor: safeHex }">
        <input
          type="color"
          :value="safeHex"
          :disabled="disabled"
          @input="handleColorPick"
          class="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />
      </label>

      <input
        :id="inputId"
        type="text"
        :value="modelValue"
        :disabled="disabled"
        maxlength="7"
        placeholder="#10b981"
        @input="handleTextInput"
        class="h-full w-full min-w-0 bg-transparent text-sm font-mono uppercase text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
      />
    </div>

    <!-- Preset Swatches -->
    <div v-if="presets.length > 0" class="flex flex-wrap items-center gap-1.5 pt-0.5">
      <button
        v-for="color in presets"
        :key="color"
        type="button"
        :disabled="disabled"
        :title="color"
        @click="selectPreset(color)"
        class="h-5 w-5 rounded-md border transition-transform hover:scale-110 active:scale-95 cursor-pointer disabled:opacity-50"
        :class="modelValue.toLowerCase() === color.toLowerCase() ? 'ring-2 ring-offset-1 ring-slate-400 dark:ring-offset-theme-card border-white' : 'border-black/10 dark:border-white/15'"
        :style="{ backgroundColor: color }"
      />
    </div>

    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 font-normal">
      {{ error }}
    </span>
    <span v-else-if="hint" class="text-xs text-slate-500 dark:text-slate-400">
      {{ hint }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'

interface Props {
  label?: string
  hint?: string
  presets?: string[]
  required?: boolean
  disabled?: boolean
  error?: string | boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  presets: () => ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#64748b'],
  required: false,
  disabled: false,
  error: false
})

const emit = defineEmits<{
  (e: 'change', color: string): void
}>()

const modelValue = defineModel<string>({ default: '#10b981' })
const inputId = useId()

const safeHex = computed(() =>
  /^#[0-9a-fA-F]{6}$/.test(modelValue.value || '') ? modelValue.value : '#10b981'
)

const handleColorPick = (e: Event) => {
  const val = (e.target as HTMLInputElement).value
  modelValue.value = val
  emit('change', val)
}

const handleTextInput = (e: Event) => {
  let val = (e.target as HTMLInputElement).value.trim()
  if (val && !val.startsWith('#')) val = '#' + val
  modelValue.value = val
  if (/^#[0-9a-fA-F]{6}$/.test(val)) emit('change', val)
}

const selectPreset = (color: string) => {
  if (props.disabled) return
  modelValue.value = color
  emit('change', color)
}
</script>

