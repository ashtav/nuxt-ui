<template>
  <div class="flex flex-col gap-1 w-full">
    <!-- Label -->
    <label v-if="label" :for="inputId" class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Number Input with Inline Unit & Suffix Minus/Plus Buttons -->
    <div
      class="flex h-11 sm:h-9 w-full items-center rounded-lg border transition-all focus-within:ring-2"
      :class="[
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        error
          ? 'border-red-500 dark:border-red-500 focus-within:ring-red-500 focus-within:border-red-500 bg-red-50/10 dark:bg-red-950/10'
          : 'border-theme-input bg-theme-input focus-within:ring-theme-primary focus-within:border-theme-primary'
      ]"
    >
      <input
        :id="inputId"
        ref="inputRef"
        type="text"
        :inputmode="allowDecimalInput ? 'decimal' : 'numeric'"
        :value="displayValue"
        :placeholder="placeholder || `Min: ${min}`"
        :maxlength="maxlength"
        :disabled="disabled"
        @focus="handleFocus"
        @blur="handleBlur"
        @input="handleInput"
        @keydown="handleKeyDown"
        @wheel="handleWheel"
        class="h-full w-full min-w-0 bg-transparent pl-3 pr-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none disabled:cursor-not-allowed"
      />

      <!-- Inline Unit Suffix -->
      <span
        v-if="unit"
        class="shrink-0 pr-2 text-xs font-medium text-slate-400 dark:text-slate-500 select-none pointer-events-none whitespace-nowrap"
      >
        {{ unit }}
      </span>

      <!-- Suffix Controls: United Stepper Group [- | +] -->
      <div
        class="shrink-0 mr-[3px] h-9 sm:h-7 flex items-center rounded-md border border-slate-200 dark:border-theme-border bg-slate-100/80 dark:bg-theme-card overflow-hidden shadow-2xs select-none"
      >
        <!-- Decrement Button -->
        <button
          type="button"
          :disabled="disabled || isMinReached"
          @pointerdown.prevent="startRepeat('dec')"
          @pointerup="stopRepeat"
          @pointerleave="stopRepeat"
          @pointercancel="stopRepeat"
          @keydown.enter.prevent="decrement"
          @keydown.space.prevent="decrement"
          title="Decrease (hold to repeat)"
          class="flex h-full w-9 sm:w-7 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 active:bg-slate-300 dark:hover:bg-theme-hover transition-colors disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5">
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        <!-- Vertical Separator Line -->
        <div class="w-px h-3.5 bg-slate-200 dark:bg-theme-border shrink-0"></div>

        <!-- Increment Button -->
        <button
          type="button"
          :disabled="disabled || isMaxReached"
          @pointerdown.prevent="startRepeat('inc')"
          @pointerup="stopRepeat"
          @pointerleave="stopRepeat"
          @pointercancel="stopRepeat"
          @keydown.enter.prevent="increment"
          @keydown.space.prevent="increment"
          title="Increase (hold to repeat)"
          class="flex h-full w-9 sm:w-7 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 active:bg-slate-300 dark:hover:bg-theme-hover transition-colors disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Error message display -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>

    <!-- Hint / Help Text -->
    <span v-else-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId, onBeforeUnmount } from 'vue'
import { useFormAutofocus } from '../../composables/useFormAutofocus'

const inputId = useId()
const inputRef = ref<HTMLInputElement | null>(null)

interface Props {
  modelValue?: number | string | null
  min?: number
  max?: number
  maxlength?: number
  step?: number
  label?: string
  unit?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  error?: string | boolean
  hint?: string
  scrollable?: boolean
  scrollToChange?: boolean
  autofocus?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 1,
  min: 1,
  max: 99999,
  maxlength: 5,
  step: 1,
  label: '',
  unit: '',
  placeholder: '',
  required: false,
  disabled: false,
  error: false,
  hint: '',
  scrollable: true,
  scrollToChange: true,
  autofocus: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number): void
}>()

useFormAutofocus(inputRef, () => Boolean(props.autofocus))

const numericValue = computed(() => {
  const val = Number(props.modelValue)
  if (isNaN(val) || props.modelValue === '' || props.modelValue === null || props.modelValue === undefined) {
    return props.min
  }
  return val
})

const displayValue = computed(() => {
  if (props.modelValue === '' || props.modelValue === null || props.modelValue === undefined) {
    return ''
  }
  return String(props.modelValue)
})

const isMinReached = computed(() => {
  return numericValue.value <= props.min
})

const isMaxReached = computed(() => {
  return props.max !== undefined && numericValue.value >= props.max
})

const clamp = (val: number): number => {
  let res = val
  if (props.min !== undefined && res < props.min) {
    res = props.min
  }
  if (props.max !== undefined && res > props.max) {
    res = props.max
  }
  return res
}

const getDecimalPlaces = (n: number): number => {
  const s = String(n)
  const idx = s.indexOf('.')
  return idx >= 0 ? s.length - idx - 1 : 0
}

const allowDecimalInput = computed(() => getDecimalPlaces(props.step) > 0)

const updateValue = (newVal: number) => {
  const precision = Math.max(getDecimalPlaces(numericValue.value), getDecimalPlaces(props.step))
  const rounded = precision > 0 ? Number(newVal.toFixed(precision)) : newVal
  const clamped = clamp(rounded)
  emit('update:modelValue', clamped)
  emit('change', clamped)
}

const increment = () => {
  if (props.disabled || isMaxReached.value) return
  const current = numericValue.value
  updateValue(current + props.step)
}

const decrement = () => {
  if (props.disabled || isMinReached.value) return
  const current = numericValue.value
  updateValue(current - props.step)
}

const handleInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  let raw = allowDecimalInput.value
    ? target.value.replace(',', '.').replace(/[^0-9.]/g, '')
    : target.value.replace(/[^0-9]/g, '')

  if (allowDecimalInput.value) {
    const dotIdx = raw.indexOf('.')
    if (dotIdx >= 0) {
      raw = raw.slice(0, dotIdx + 1) + raw.slice(dotIdx + 1).replace(/\./g, '')
    }
  }

  if (props.maxlength && raw.length > props.maxlength) {
    raw = raw.slice(0, props.maxlength)
  }
  target.value = raw

  if (raw === '' || raw === '.') {
    return
  }

  const num = allowDecimalInput.value ? parseFloat(raw) : parseInt(raw, 10)
  if (!isNaN(num)) {
    emit('update:modelValue', num)
    emit('change', num)
  }
}

const isFocused = ref(false)

const handleFocus = () => {
  isFocused.value = true
}

const handleBlur = (e: FocusEvent) => {
  isFocused.value = false
  const target = e.target as HTMLInputElement
  const raw = target.value.trim()
  if (raw === '' || isNaN(Number(raw))) {
    updateValue(props.min)
  } else {
    updateValue(parseInt(raw, 10))
  }
}

const handleWheel = (e: WheelEvent) => {
  const isScrollEnabled = props.scrollable && props.scrollToChange
  if (!isScrollEnabled || props.disabled) return

  // Only trigger when the input element is currently active/focused
  if (isFocused.value || document.activeElement === inputRef.value) {
    e.preventDefault()
    if (e.deltaY < 0) {
      increment()
    } else if (e.deltaY > 0) {
      decrement()
    }
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    increment()
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    decrement()
  }
}

// Press-and-hold auto-repeat for +/- stepper buttons
let repeatTimeout: ReturnType<typeof setTimeout> | null = null
let repeatInterval: ReturnType<typeof setInterval> | null = null

const stopRepeat = () => {
  if (repeatTimeout) {
    clearTimeout(repeatTimeout)
    repeatTimeout = null
  }
  if (repeatInterval) {
    clearInterval(repeatInterval)
    repeatInterval = null
  }
}

const startRepeat = (dir: 'inc' | 'dec') => {
  if (props.disabled) return
  stopRepeat()

  const stepFn = () => {
    if (dir === 'inc') {
      if (isMaxReached.value) { stopRepeat(); return }
      increment()
    } else {
      if (isMinReached.value) { stopRepeat(); return }
      decrement()
    }
  }

  stepFn()
  repeatTimeout = setTimeout(() => {
    repeatInterval = setInterval(stepFn, 75)
  }, 350)
}

onBeforeUnmount(stopRepeat)
</script>
