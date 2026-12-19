<template>
  <div class="flex flex-col gap-1 w-full">
    <!-- Group Label -->
    <label
      v-if="label"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start"
    >
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Attached Controls Container -->
    <div
      role="group"
      class="form-group flex w-full"
      :class="orientation === 'horizontal' ? 'flex-row items-stretch form-group--horizontal' : 'flex-col form-group--vertical'"
    >
      <slot />
    </div>

    <!-- Group Error / Hint -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>
    <span v-else-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-normal">
      {{ hint }}
    </span>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  /** Single shared label displayed above the group */
  label?: string
  /** Show required asterisk next to the group label */
  required?: boolean
  /** Shared error message displayed below the group */
  error?: string | boolean
  /** Helper hint text displayed below the group */
  hint?: string
  /** Layout direction of grouped controls */
  orientation?: 'horizontal' | 'vertical'
}>(), {
  label: '',
  required: false,
  error: false,
  hint: '',
  orientation: 'vertical'
})
</script>

<style scoped>
/* Hide child field labels and per-field error text inside FormGroup */
.form-group :deep(> * > label),
.form-group :deep(> * > span[class*="text-red-"]),
.form-group :deep(> * > p[class*="text-red-"]) {
  display: none !important;
}

/* Keep focused field above neighbors so focus rings are never clipped */
.form-group :deep(> *) {
  position: relative;
}

.form-group :deep(> *:focus-within) {
  z-index: 10;
}

/* Horizontal attached controls */
.form-group--horizontal :deep(> *:not(:first-child)) {
  margin-left: -1px;
}

.form-group--horizontal :deep(> *:not(:first-child)),
.form-group--horizontal :deep(> *:not(:first-child) input),
.form-group--horizontal :deep(> *:not(:first-child) textarea),
.form-group--horizontal :deep(> *:not(:first-child) select),
.form-group--horizontal :deep(> *:not(:first-child) button[role="combobox"]),
.form-group--horizontal :deep(> *:not(:first-child) > .border) {
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0 !important;
}

.form-group--horizontal :deep(> *:not(:last-child)),
.form-group--horizontal :deep(> *:not(:last-child) input),
.form-group--horizontal :deep(> *:not(:last-child) textarea),
.form-group--horizontal :deep(> *:not(:last-child) select),
.form-group--horizontal :deep(> *:not(:last-child) button[role="combobox"]),
.form-group--horizontal :deep(> *:not(:last-child) > .border) {
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
}

/* Vertical attached controls */
.form-group--vertical :deep(> *:not(:first-child)) {
  margin-top: -1px;
}

.form-group--vertical :deep(> *:not(:first-child)),
.form-group--vertical :deep(> *:not(:first-child) input),
.form-group--vertical :deep(> *:not(:first-child) textarea),
.form-group--vertical :deep(> *:not(:first-child) select),
.form-group--vertical :deep(> *:not(:first-child) button[role="combobox"]),
.form-group--vertical :deep(> *:not(:first-child) > .border) {
  border-top-left-radius: 0 !important;
  border-top-right-radius: 0 !important;
}

.form-group--vertical :deep(> *:not(:last-child)),
.form-group--vertical :deep(> *:not(:last-child) input),
.form-group--vertical :deep(> *:not(:last-child) textarea),
.form-group--vertical :deep(> *:not(:last-child) select),
.form-group--vertical :deep(> *:not(:last-child) button[role="combobox"]),
.form-group--vertical :deep(> *:not(:last-child) > .border) {
  border-bottom-left-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
}
</style>

