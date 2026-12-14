<template>
  <div class="flex flex-col gap-1.5 w-full">
    <label v-if="label" class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <div
      :class="group
        ? [
            'inline-flex items-center rounded-lg border transition-all overflow-hidden w-fit max-w-full focus-within:ring-2',
            error
              ? 'border-red-500 dark:border-red-500 focus-within:ring-red-500/30 bg-red-50/10 dark:bg-red-950/10'
              : 'border-theme-input bg-theme-input focus-within:ring-theme-primary/35 focus-within:border-theme-primary',
            disabled && 'opacity-50 pointer-events-none'
          ]
        : 'inline-flex items-center gap-2 flex-wrap'"
    >
      <template v-for="idx in length" :key="idx">
        <input
          :ref="(el) => setInputRef(el, idx - 1)"
          :type="mask ? 'password' : 'text'"
          :inputmode="type === 'number' ? 'numeric' : 'text'"
          maxlength="1"
          autocomplete="one-time-code"
          :disabled="disabled"
          :placeholder="placeholder"
          :value="digits[idx - 1] || ''"
          @input="handleInput(idx - 1, $event)"
          @keydown="handleKeydown(idx - 1, $event)"
          @paste="handlePaste($event)"
          @focus="($event.target as HTMLInputElement).select()"
          class="h-11 w-10 sm:w-11 text-center font-mono text-base font-bold transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 dark:text-white placeholder-slate-300 dark:placeholder-slate-600"
          :class="group
            ? 'bg-transparent border-0 rounded-none focus:bg-theme-primary/[0.06]'
            : [
                'rounded-lg border focus:ring-2',
                error
                  ? 'border-red-500 dark:border-red-500 focus:ring-red-500/30 bg-red-50/10 dark:bg-red-950/10'
                  : 'border-theme-input bg-theme-input focus:ring-theme-primary/35 focus:border-theme-primary'
              ]"
        />
        <span
          v-if="group && idx < length"
          class="w-px h-5 bg-theme-border shrink-0"
          aria-hidden="true"
        />
      </template>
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
import { ref, computed, nextTick } from 'vue'
import { useFormAutofocus } from '../../composables/useFormAutofocus'

interface Props {
  label?: string
  hint?: string
  length?: number
  type?: 'number' | 'text'
  mask?: boolean
  placeholder?: string
  required?: boolean
  disabled?: boolean
  error?: string | boolean
  group?: boolean
  autofocus?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  length: 6,
  type: 'number',
  mask: false,
  placeholder: '○',
  required: false,
  disabled: false,
  error: false,
  group: false,
  autofocus: false
})

const emit = defineEmits<{
  (e: 'complete', value: string): void
}>()

const modelValue = defineModel<string>({ default: '' })
const inputRefs = ref<(HTMLInputElement | null)[]>([])
const firstInputRef = computed(() => inputRefs.value[0] || null)

useFormAutofocus(firstInputRef, () => props.autofocus)

const setInputRef = (el: any, idx: number) => {
  inputRefs.value[idx] = el as HTMLInputElement | null
}

const digits = computed(() => {
  const arr = (modelValue.value || '').split('').slice(0, props.length)
  while (arr.length < props.length) arr.push('')
  return arr
})

const sanitize = (char: string) => {
  if (props.type === 'number') return char.replace(/\D/g, '')
  return char.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
}

const updateAt = (index: number, char: string) => {
  const next = [...digits.value]
  next[index] = char
  const joined = next.join('')
  modelValue.value = joined
  if (joined.length === props.length && !next.includes('')) {
    emit('complete', joined)
  }
}

const handleInput = (index: number, event: Event) => {
  const target = event.target as HTMLInputElement
  const clean = sanitize(target.value).slice(-1)
  target.value = clean
  updateAt(index, clean)
  if (clean && index < props.length - 1) {
    nextTick(() => inputRefs.value[index + 1]?.focus())
  }
}

const handleKeydown = (index: number, event: KeyboardEvent) => {
  if (event.key === 'Backspace') {
    if (digits.value[index]) {
      updateAt(index, '')
    } else if (index > 0) {
      updateAt(index - 1, '')
      inputRefs.value[index - 1]?.focus()
    }
    event.preventDefault()
  } else if (event.key === 'ArrowLeft' && index > 0) {
    inputRefs.value[index - 1]?.focus()
  } else if (event.key === 'ArrowRight' && index < props.length - 1) {
    inputRefs.value[index + 1]?.focus()
  }
}

const handlePaste = (event: ClipboardEvent) => {
  event.preventDefault()
  const raw = event.clipboardData?.getData('text') || ''
  const clean = sanitize(raw).slice(0, props.length)
  if (!clean) return
  modelValue.value = clean
  const focusIdx = Math.min(clean.length, props.length - 1)
  nextTick(() => inputRefs.value[focusIdx]?.focus())
  if (clean.length === props.length) {
    emit('complete', clean)
  }
}
</script>

