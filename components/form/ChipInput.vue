<template>
  <div class="flex flex-col gap-1 w-full">
    <!-- Label -->
    <label v-if="label" :for="inputId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Chips Input Wrapper (styled like a standard input field) -->
    <div
      class="flex flex-wrap gap-1.5 w-full rounded-lg border px-3 py-1.5 transition-all bg-theme-input focus-within:ring-2 min-h-[44px] sm:min-h-[38px] items-center cursor-text"
      :class="[
        error
          ? 'border-red-500 dark:border-red-500 focus-within:ring-red-500 focus-within:border-red-500 bg-red-50/10 dark:bg-red-950/10'
          : 'border-theme-input focus-within:ring-theme-primary focus-within:border-theme-primary'
      ]"
      @click="focusInput"
    >
      <!-- Rendered Chips (matched to FormCombobox) -->
      <div
        v-for="(chip, index) in modelValue"
        :key="index"
        class="inline-flex items-center gap-1 bg-slate-100 dark:bg-theme-card text-slate-800 dark:text-slate-200 pl-2 pr-1 py-0.5 rounded-md text-xs font-medium leading-none border border-theme-border max-w-full"
      >
        <span class="truncate max-w-[180px] leading-tight">{{ chip }}</span>
        <button
          type="button"
          @click.stop="removeChip(index)"
          class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded transition-colors focus:outline-none inline-flex items-center justify-center shrink-0 cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 block">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      <!-- Text Input -->
      <input
        :id="inputId"
        ref="inputRef"
        v-model="inputValue"
        type="text"
        v-bind="$attrs"
        class="flex-1 min-w-[120px] bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none placeholder-slate-400 dark:placeholder-slate-500 border-none p-0"
        :placeholder="modelValue.length === 0 ? placeholder : ''"
        @keydown.enter.prevent="handleEnter"
        @keydown.comma.prevent="handleComma"
        @keydown.backspace="handleBackspace"
        @blur="handleBlur"
      />
    </div>

    <!-- Error message display -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>

    <!-- Hint / Help Text -->
    <span v-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue'
import { toast } from 'vue-sonner'
import { useFormAutofocus } from '../../composables/useFormAutofocus'

// Prevent attribute inheritance on outer div
defineOptions({
  inheritAttrs: false
})

interface Props {
  label?: string
  hint?: string
  required?: boolean
  placeholder?: string
  error?: string | boolean | string[]
  validation?: 'email' | 'none'
  autofocus?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  required: false,
  placeholder: 'Type and press Enter...',
  error: false,
  validation: 'none',
  autofocus: false
})

const modelValue = defineModel<string[]>({ default: () => [] })

const inputValue = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const inputId = useId()

useFormAutofocus(inputRef, () => props.autofocus)

const focusInput = () => {
  inputRef.value?.focus()
}

const addChip = (value: string) => {
  const trimmed = value.trim()
  if (!trimmed) return

  // Split by comma, newline or space to allow bulk paste
  const parts = trimmed.split(/[\s,\n]+/).map(p => p.trim().toLowerCase()).filter(Boolean)

  let addedCount = 0
  let hasInvalid = false
  let hasDuplicate = false

  const currentValues = [...modelValue.value]

  for (const part of parts) {
    if (props.validation === 'email') {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(part)
      if (!isEmail) {
        hasInvalid = true
        continue
      }
    }

    if (currentValues.includes(part)) {
      hasDuplicate = true
      continue
    }

    currentValues.push(part)
    addedCount++
  }

  if (addedCount > 0) {
    modelValue.value = currentValues
  }

  if (hasInvalid) {
    toast.error('Invalid email format skipped.')
  }
  if (hasDuplicate) {
    toast.warning(props.validation === 'email' ? 'Duplicate email skipped.' : 'Duplicate value skipped.')
  }

  inputValue.value = ''
}

const handleEnter = () => {
  addChip(inputValue.value)
}

const handleComma = () => {
  addChip(inputValue.value)
}

const handleBlur = () => {
  addChip(inputValue.value)
}

const handleBackspace = () => {
  if (inputValue.value === '' && modelValue.value.length > 0) {
    // Remove the last chip
    const currentValues = [...modelValue.value]
    currentValues.pop()
    modelValue.value = currentValues
  }
}

const removeChip = (index: number) => {
  const currentValues = [...modelValue.value]
  currentValues.splice(index, 1)
  modelValue.value = currentValues
}
</script>
