<template>
  <div class="flex flex-col gap-1 w-full">
    <label v-if="label" class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <div
      class="inline-flex items-center gap-1 w-fit select-none"
      :class="[disabled && 'opacity-50 pointer-events-none']"
      @mouseleave="hoverValue = 0"
    >
      <button
        v-for="star in max"
        :key="star"
        type="button"
        :disabled="disabled || readonly"
        :aria-label="`Rate ${star} of ${max}`"
        @mouseenter="!readonly && (hoverValue = star)"
        @click="selectStar(star)"
        class="transition-transform duration-150 focus:outline-none"
        :class="[
          readonly ? 'cursor-default' : 'cursor-pointer hover:scale-115 active:scale-95'
        ]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          :class="[
            sizeClass,
            star <= displayValue
              ? 'text-amber-400 fill-amber-400'
              : 'text-slate-300 dark:text-slate-600 fill-transparent'
          ]"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </button>

      <span v-if="showValue" class="ml-2 text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
        {{ modelValue }} / {{ max }}
      </span>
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
import { ref, computed } from 'vue'

interface Props {
  label?: string
  hint?: string
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  clearable?: boolean
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  error?: string | boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  max: 5,
  size: 'md',
  showValue: false,
  clearable: true,
  required: false,
  disabled: false,
  readonly: false,
  error: false
})

const emit = defineEmits<{
  (e: 'change', value: number): void
}>()

const modelValue = defineModel<number>({ default: 0 })
const hoverValue = ref(0)

const displayValue = computed(() => hoverValue.value || modelValue.value)

const sizeClass = computed(() => {
  if (props.size === 'sm') return 'h-4 w-4'
  if (props.size === 'lg') return 'h-7 w-7'
  return 'h-5 w-5'
})

const selectStar = (star: number) => {
  if (props.disabled || props.readonly) return
  const next = props.clearable && modelValue.value === star ? 0 : star
  modelValue.value = next
  emit('change', next)
}
</script>

