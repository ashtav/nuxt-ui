<template>
  <fieldset class="flex flex-col gap-1 w-full" :disabled="disabled || loading">
    <!-- Label -->
    <legend v-if="label"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start px-0">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </legend>

    <!-- Skeleton Loading Options (Segmented, Pill, or Default) -->
    <div v-if="loading && variant === 'segmented'" class="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-theme-input border border-slate-200/80 dark:border-theme-border w-fit animate-pulse" role="status" aria-label="Loading options">
      <div v-for="item in skeletonItems" :key="item.id" class="h-7 rounded-md bg-slate-200 dark:bg-theme-border/80" :class="item.width" />
    </div>
    <div v-else-if="loading && variant === 'pill'" class="flex flex-wrap gap-1.5 py-0.5 animate-pulse" role="status" aria-label="Loading options">
      <div v-for="item in skeletonItems" :key="item.id" class="h-9 rounded-lg bg-slate-200 dark:bg-theme-border/80" :class="item.width" />
    </div>
    <div v-else-if="loading" class="flex gap-x-4 gap-y-2.5 animate-pulse"
      :class="orientation === 'horizontal' ? 'flex-row flex-wrap items-start py-1.5' : 'flex-col'" role="status"
      aria-label="Loading options">
      <div v-for="item in skeletonItems" :key="item.id" class="inline-flex items-center gap-2.5 py-0.5 select-none">
        <div class="h-5 w-5 shrink-0 rounded-full bg-slate-200 dark:bg-theme-border/80" />
        <div class="h-3.5 rounded-sm bg-slate-200 dark:bg-theme-border/80" :class="item.width" />
      </div>
    </div>

    <!-- Segmented Variant (Sliding Active Indicator) -->
    <div
      v-else-if="variant === 'segmented'"
      ref="segmentedRef"
      class="relative inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-theme-input border border-slate-200/80 dark:border-theme-border w-fit max-w-full overflow-x-auto scrollbar-none"
      role="radiogroup"
    >
      <!-- Sliding Active Pill -->
      <div
        v-if="hasIndicator"
        class="segmented-indicator absolute top-1 bottom-1 left-0 rounded-md bg-white dark:bg-theme-card shadow-xs border border-slate-200/70 dark:border-theme-border pointer-events-none"
        :style="indicatorStyle"
      />
      <button
        v-for="(option, idx) in options"
        :key="option.value"
        :ref="(el) => setSegmentedBtnRef(el, idx)"
        type="button"
        :disabled="disabled || option.disabled"
        @click="handleChange(option)"
        class="relative z-10 px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-200 flex items-center gap-1.5 select-none whitespace-nowrap"
        :class="[
          modelValue === option.value
            ? 'text-slate-900 dark:text-white font-semibold'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200',
          (disabled || option.disabled) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        ]"
      >
        <Icon v-if="option.icon" :name="option.icon" class="text-sm shrink-0" />
        <span>{{ option.label }}</span>
      </button>
    </div>

    <!-- Pill Variant (Sliding Active Pill Background) -->
    <div v-else-if="variant === 'pill'" ref="pillRef" class="relative flex flex-wrap gap-1.5 py-0.5" role="radiogroup">
      <!-- Sliding Active Pill -->
      <div
        v-if="hasPillIndicator"
        class="pill-indicator absolute top-0 left-0 rounded-lg bg-theme-primary border border-theme-primary shadow-sm shadow-theme-primary/20 pointer-events-none z-10"
        :style="pillIndicatorStyle"
      />
      <button
        v-for="(option, idx) in options"
        :key="option.value"
        :ref="(el) => setPillBtnRef(el, idx)"
        type="button"
        :disabled="disabled || option.disabled"
        @click="handleChange(option)"
        :class="[
          'relative px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-300 ease-out flex items-center gap-2 select-none border',
          modelValue === option.value
            ? (hasPillIndicator
                ? 'z-20 bg-transparent border-transparent text-white'
                : 'z-20 bg-theme-primary text-white border-theme-primary shadow-sm shadow-theme-primary/20')
            : 'z-0 bg-white dark:bg-theme-card text-slate-700 dark:text-slate-300 border-slate-200 dark:border-theme-border hover:bg-slate-50 dark:hover:bg-theme-hover',
          (disabled || option.disabled) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        ]"
      >
        <Icon v-if="option.icon" :name="option.icon" class="text-sm shrink-0" />
        <span class="whitespace-nowrap">{{ option.label }}</span>
      </button>
    </div>

    <!-- Actual Options: Default Variant -->
    <div v-else class="flex gap-x-4 gap-y-2.5"
      :class="orientation === 'horizontal' ? 'flex-row flex-wrap items-start py-1.5' : 'flex-col'" role="radiogroup">
      <label v-for="option in options" :key="option.value" :for="`${groupId}-${option.value}`"
        class="inline-flex items-start gap-2.5 w-fit self-start text-sm text-slate-900 dark:text-white py-0.5"
        :class="(disabled || option.disabled) ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'">
        <span class="relative inline-flex h-5 w-5 shrink-0 items-center justify-center mt-[1px]">
          <input :id="`${groupId}-${option.value}`" type="radio" :name="groupId" :value="option.value"
            :checked="modelValue === option.value" :disabled="disabled || option.disabled" :required="required"
            @change="handleChange(option)"
            class="peer absolute inset-0 h-5 w-5 shrink-0 appearance-none rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-theme-primary/30 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-theme-card disabled:cursor-not-allowed cursor-pointer"
            :style="modelValue === option.value ? { borderColor: 'var(--primary, #2c3e2d)', backgroundColor: 'var(--primary-soft, #eff3ef)' } : undefined"
            :class="[
              modelValue === option.value
                ? 'border-2 border-theme-primary bg-theme-primary-soft'
                : 'border border-slate-300 dark:border-slate-600 bg-white dark:bg-theme-app hover:border-slate-400 dark:hover:border-slate-500'
            ]" />
          <span
            class="pointer-events-none h-2.5 w-2.5 rounded-full bg-theme-primary transition-all duration-150"
            :style="modelValue === option.value ? { backgroundColor: 'var(--primary, #2c3e2d)' } : undefined"
            :class="modelValue === option.value ? 'scale-100 opacity-100' : 'scale-0 opacity-0'" />
        </span>
        <span class="select-none leading-normal font-normal"
          :class="modelValue === option.value ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'">
          {{ option.label }}
        </span>
      </label>
    </div>

    <!-- Error message display -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>

    <!-- Hint / Help Text -->
    <span v-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>
  </fieldset>
</template>

<script setup lang="ts">
import { useId, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'

defineOptions({
  inheritAttrs: false
})

export interface RadioOption {
  label: string
  value: string
  disabled?: boolean
  icon?: string
}

interface Props {
  label?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  options: RadioOption[]
  orientation?: 'vertical' | 'horizontal'
  variant?: 'default' | 'pill' | 'segmented'
  error?: string | string[] | boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  required: false,
  disabled: false,
  orientation: 'vertical',
  variant: 'default',
  error: '',
  loading: false
})

const emit = defineEmits<{
  change: [option: RadioOption]
}>()

const modelValue = defineModel<string>({ default: '' })

const groupId = useId()

// Sliding indicator state for `variant="segmented"` and `variant="pill"`
const segmentedRef = ref<HTMLDivElement | null>(null)
const segmentedBtns = ref<(HTMLButtonElement | null)[]>([])
const hasIndicator = ref(false)
const indicatorStyle = ref<Record<string, string>>({})

const pillRef = ref<HTMLDivElement | null>(null)
const pillBtns = ref<(HTMLButtonElement | null)[]>([])
const hasPillIndicator = ref(false)
const pillIndicatorStyle = ref<Record<string, string>>({})

const setSegmentedBtnRef = (el: any, idx: number) => {
  segmentedBtns.value[idx] = el as HTMLButtonElement | null
}

const setPillBtnRef = (el: any, idx: number) => {
  pillBtns.value[idx] = el as HTMLButtonElement | null
}

const updateSegmentedIndicator = async () => {
  if (props.variant !== 'segmented' || props.loading) {
    hasIndicator.value = false
    return
  }
  await nextTick()
  const activeIdx = props.options.findIndex((o) => o.value === modelValue.value)
  const activeEl = activeIdx >= 0 ? segmentedBtns.value[activeIdx] : null
  if (!activeEl) {
    hasIndicator.value = false
    return
  }
  hasIndicator.value = true
  indicatorStyle.value = {
    width: `${activeEl.offsetWidth}px`,
    transform: `translateX(${activeEl.offsetLeft}px)`
  }
}

const updatePillIndicator = async () => {
  if (props.variant !== 'pill' || props.loading) {
    hasPillIndicator.value = false
    return
  }
  await nextTick()
  const activeIdx = props.options.findIndex((o) => o.value === modelValue.value)
  const activeEl = activeIdx >= 0 ? pillBtns.value[activeIdx] : null
  if (!activeEl) {
    hasPillIndicator.value = false
    return
  }
  hasPillIndicator.value = true
  pillIndicatorStyle.value = {
    width: `${activeEl.offsetWidth}px`,
    height: `${activeEl.offsetHeight}px`,
    transform: `translate3d(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px, 0)`
  }
}

const updateIndicators = () => {
  updateSegmentedIndicator()
  updatePillIndicator()
}

watch([modelValue, () => props.variant, () => props.options, () => props.loading], updateIndicators, { deep: true })
onMounted(() => {
  updateIndicators()
  window.addEventListener('resize', updateIndicators)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateIndicators)
})

// Skeleton generation (random 2-5 items with varied widths)
const skeletonWidths = ['w-16', 'w-20', 'w-24', 'w-28', 'w-14', 'w-32']
const getRandomCount = () => Math.floor(Math.random() * 4) + 2

const skeletonItems = ref<Array<{ id: number; width: string }>>([])

const generateSkeletonItems = () => {
  const count = getRandomCount()
  skeletonItems.value = Array.from({ length: count }, (_, i) => ({
    id: i,
    width: skeletonWidths[Math.floor(Math.random() * skeletonWidths.length)] || 'w-20'
  }))
}

generateSkeletonItems()

watch(() => props.loading, (isLoading) => {
  if (isLoading) {
    generateSkeletonItems()
  }
})

const handleChange = (option: RadioOption) => {
  modelValue.value = option.value
  emit('change', option)
}
</script>

<style scoped>
.segmented-indicator,
.pill-indicator {
  will-change: transform, width, height;
  transition:
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    width 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    height 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
</style>