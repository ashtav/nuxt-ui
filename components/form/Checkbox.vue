<template>
  <!-- ─── SINGLE CHECKBOX MODE (no `options` prop) ─────────────────────── -->
  <div v-if="!isGroupMode" class="flex flex-col gap-1 min-w-0 w-full" :class="[disabled && 'opacity-60']">
    <label
      class="inline-flex w-fit max-w-full self-start min-w-0 select-none"
      :class="[
        (disabled || readonly) ? 'cursor-default' : 'cursor-pointer',
        (align === 'start' || subtitle) ? 'items-start' : 'items-center',
        size === 'sm'
          ? 'gap-2 text-xs text-slate-700 dark:text-slate-300 py-0.5'
          : 'gap-2.5 text-sm text-slate-900 dark:text-white py-0.5'
      ]"
      @click="handleSingleLabelClick"
    >
      <span
        class="relative inline-flex shrink-0 items-center justify-center"
        :class="[
          size === 'sm' ? 'h-4 w-4' : 'h-5 w-5',
          (align === 'start' || subtitle) ? 'mt-[1px]' : ''
        ]"
      >
        <UiLoading v-if="loading" size="sm" variant="emerald" class="!h-4 !w-4" />
        <template v-else>
          <input
            type="checkbox"
            :checked="Boolean(modelValue)"
            :disabled="disabled || readonly"
            @change="handleSingleChange"
            class="peer sr-only"
          />
          <div
            class="rounded-[5px] border transition-all flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-theme-primary/30"
            :class="[
              size === 'sm' ? 'h-4 w-4' : 'h-5 w-5',
              Boolean(modelValue)
                ? 'border-theme-primary bg-theme-primary'
                : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-theme-app hover:border-slate-400 dark:hover:border-slate-500'
            ]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="pointer-events-none text-white transition-all duration-150"
              :class="[
                size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5',
                Boolean(modelValue) ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
              ]"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
        </template>
      </span>

      <span v-if="label || subtitle || $slots.default" class="flex flex-col min-w-0 leading-normal">
        <span v-if="label || $slots.default" class="font-medium">
          <slot>{{ label }}</slot>
          <span v-if="required" class="text-red-500 font-bold ml-0.5" aria-hidden="true">*</span>
        </span>
        <span v-if="subtitle" class="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5">
          {{ subtitle }}
        </span>
      </span>
    </label>

    <span v-if="singleErrorMessage" class="text-xs font-normal text-red-500 dark:text-red-400 mt-0.5">
      {{ singleErrorMessage }}
    </span>
    <span v-else-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>
  </div>

  <!-- ─── GROUP CHECKBOX MODE (`options` provided) ─────────────────────── -->
  <fieldset v-else class="flex flex-col gap-1 w-full" :disabled="disabled || loading">
    <!-- Label -->
    <legend v-if="label"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start px-0">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </legend>

    <!-- Skeleton Loading Options (Pill or Default) -->
    <div v-if="loading && variant === 'pill'" class="flex flex-wrap gap-1.5 py-0.5 animate-pulse" role="status" aria-label="Loading options">
      <div
        v-for="item in skeletonItems"
        :key="item.id"
        class="h-9 rounded-lg bg-slate-200 dark:bg-theme-border/80"
        :class="item.pillWidth"
      />
    </div>
    <div v-else-if="loading" class="flex gap-x-4 gap-y-2.5 animate-pulse"
      :class="orientation === 'horizontal' ? 'flex-row flex-wrap items-start py-1.5' : 'flex-col'"
      role="status" aria-label="Loading options">
      <div v-for="item in skeletonItems" :key="item.id" class="inline-flex items-center gap-2.5 py-0.5 select-none">
        <div class="h-5 w-5 shrink-0 rounded-[5px] bg-slate-200 dark:bg-theme-border/80" />
        <div class="h-3.5 rounded-sm bg-slate-200 dark:bg-theme-border/80" :class="item.width" />
      </div>
    </div>

    <!-- Options: Pill Variant -->
    <div v-else-if="variant === 'pill'" class="flex flex-wrap gap-1.5 py-0.5">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        :disabled="disabled || option.disabled"
        @click="toggleGroupOption(option)"
        :class="[
          'px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 ease-out flex items-center gap-2 select-none border',
          groupValues.includes(option.value)
            ? 'bg-theme-primary text-white border-theme-primary shadow-sm shadow-theme-primary/20'
            : 'bg-white dark:bg-theme-card text-slate-700 dark:text-slate-300 border-slate-200 dark:border-theme-border hover:bg-slate-50 dark:hover:bg-theme-hover',
          (disabled || option.disabled) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        ]"
      >
        <span
          :class="[
            'w-4 h-4 rounded-[4px] flex items-center justify-center border text-[10px] shrink-0 transition-all duration-300 ease-out',
            groupValues.includes(option.value)
              ? 'bg-white border-white text-theme-primary scale-100'
              : 'border-slate-300 dark:border-slate-600 bg-slate-100/80 dark:bg-theme-app'
          ]"
        >
          <svg
            v-if="groupValues.includes(option.value)"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="w-2.5 h-2.5 text-theme-primary"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <span class="whitespace-nowrap">{{ option.label }}</span>
      </button>
    </div>

    <!-- Options: Default Variant -->
    <div v-else class="flex gap-x-4 gap-y-2.5" :class="orientation === 'horizontal' ? 'flex-row flex-wrap items-start py-1.5' : 'flex-col'">
      <label v-for="option in options" :key="option.value" :for="`${groupId}-${option.value}`"
        class="inline-flex items-start gap-2.5 w-fit self-start text-sm text-slate-900 dark:text-white py-0.5"
        :class="(disabled || option.disabled) ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'"
        @click="handleGroupLabelClick">
        <span class="relative inline-flex h-5 w-5 shrink-0 items-center justify-center mt-[1px]">
          <input :id="`${groupId}-${option.value}`" type="checkbox" :name="groupId" :value="option.value"
            :checked="groupValues.includes(option.value)" :disabled="disabled || option.disabled"
            @change="handleGroupChange(option, $event)"
            class="peer sr-only" />
          <div
            class="h-5 w-5 rounded-[5px] border transition-all flex items-center justify-center peer-focus:ring-2 peer-focus:ring-theme-primary/30"
            :class="[
              groupValues.includes(option.value)
                ? 'border-theme-primary bg-theme-primary'
                : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-theme-app hover:border-slate-400 dark:hover:border-slate-500'
            ]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
              class="pointer-events-none h-3.5 w-3.5 text-white transition-all duration-150"
              :class="[groupValues.includes(option.value) ? 'scale-100 opacity-100' : 'scale-0 opacity-0']">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
        </span>
        <span v-if="option.description" class="select-none leading-normal flex-1" v-html="option.description"></span>
        <span v-else class="select-none leading-normal flex-1">{{ option.label }}</span>
      </label>
    </div>

    <!-- Error message -->
    <span v-if="groupErrorMessage" class="text-xs font-normal text-red-500 dark:text-red-400 mt-0.5">
      {{ groupErrorMessage }}
    </span>

    <!-- Hint / Help Text -->
    <span v-else-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>
  </fieldset>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import UiLoading from '../ui/Loading.vue'

defineOptions({
  inheritAttrs: false
})

export interface CheckboxOption {
  label: string
  value: string
  disabled?: boolean
  description?: string
}

interface Props {
  label?: string
  subtitle?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  loading?: boolean
  options?: CheckboxOption[]
  orientation?: 'vertical' | 'horizontal'
  variant?: 'default' | 'pill'
  size?: 'sm' | 'md'
  align?: 'center' | 'start'
  /** Minimum number of options that must stay checked when `required` is true (group mode) */
  min?: number
  error?: string | boolean
  errorText?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  subtitle: '',
  hint: '',
  required: false,
  disabled: false,
  readonly: false,
  loading: false,
  options: undefined,
  orientation: 'vertical',
  variant: 'default',
  size: 'md',
  align: 'center',
  min: 1,
  error: false,
  errorText: ''
})

const emit = defineEmits<{
  (e: 'change', value: boolean | CheckboxOption[]): void
}>()

const modelValue = defineModel<boolean | string[]>({ default: false })

const groupId = useId()
const touched = ref(false)

const skeletonItems = [
  { id: 1, width: 'w-24', pillWidth: 'w-20' },
  { id: 2, width: 'w-32', pillWidth: 'w-24' },
  { id: 3, width: 'w-20', pillWidth: 'w-16' }
]

const isGroupMode = computed(() => Array.isArray(props.options))

const groupValues = computed<string[]>(() =>
  Array.isArray(modelValue.value) ? modelValue.value : []
)

const singleErrorMessage = computed(() => {
  if (props.errorText) return props.errorText
  if (typeof props.error === 'string' && props.error) return props.error
  return ''
})

const groupErrorMessage = computed(() => {
  if (props.errorText) return props.errorText
  if (typeof props.error === 'string' && props.error) return props.error
  if (!props.required || !touched.value) return ''
  if (groupValues.value.length >= props.min) return ''
  return `Please select at least ${props.min} option${props.min > 1 ? 's' : ''}.`
})

// Single mode handlers
const handleSingleLabelClick = (event: MouseEvent) => {
  const target = (event.target as HTMLElement).closest('a')
  if (target) {
    event.stopPropagation()
    return
  }
  if (props.readonly || props.disabled || props.loading) {
    event.preventDefault()
  }
}

const handleSingleChange = (event: Event) => {
  if (props.readonly || props.disabled || props.loading) return
  const checked = (event.target as HTMLInputElement).checked
  modelValue.value = checked
  emit('change', checked)
}

// Group mode handlers
const toggleGroupOption = (option: CheckboxOption) => {
  if (props.disabled || option.disabled) return
  touched.value = true
  const current = new Set(groupValues.value)
  if (current.has(option.value)) {
    current.delete(option.value)
  } else {
    current.add(option.value)
  }
  modelValue.value = Array.from(current)
  emit('change', (props.options || []).filter((o) => current.has(o.value)))
}

const handleGroupChange = (option: CheckboxOption, event: Event) => {
  touched.value = true
  const checked = (event.target as HTMLInputElement).checked
  const current = new Set(groupValues.value)
  if (checked) current.add(option.value)
  else current.delete(option.value)
  modelValue.value = Array.from(current)
  emit('change', (props.options || []).filter((o) => current.has(o.value)))
}

const handleGroupLabelClick = (event: MouseEvent) => {
  const target = (event.target as HTMLElement).closest('a')
  if (target) event.stopPropagation()
}
</script>
