<template>
  <div class="flex flex-col gap-1" :class="width || 'w-full'" v-bind="$attrs">
    <!-- Label -->
    <label v-if="label" :for="triggerId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Combobox wrapper -->
    <div ref="rootRef" class="relative w-full">
      <!-- Trigger area (styled like an input but containing chips and an input field) -->
      <div :id="triggerId" ref="triggerRef" role="combobox" :aria-expanded="open" aria-haspopup="listbox"
        @click="handleTriggerClick"
        class="flex min-h-[44px] sm:min-h-[38px] w-full items-start gap-1.5 rounded-lg border p-1 sm:p-1.5 text-sm transition-all focus-within:ring-2 focus-within:ring-theme-primary focus-within:border-theme-primary bg-theme-input cursor-text"
        :class="[
          error
            ? 'border-red-500 dark:border-red-500 focus-within:ring-red-500 focus-within:border-red-500 bg-red-50/10 dark:bg-red-950/10'
            : 'border-theme-input focus-within:ring-theme-primary focus-within:border-theme-primary',
          disabled && 'cursor-not-allowed opacity-50 pointer-events-none'
        ]">

        <!-- Chips + Search Input -->
        <div class="flex flex-1 min-w-0 min-h-[34px] sm:min-h-6 flex-wrap items-center gap-1 sm:gap-1.5">
          <!-- Selected Chips -->
          <div v-for="val in selectedOptions" :key="val.value"
            class="inline-flex items-center gap-1 bg-slate-100 dark:bg-theme-card text-slate-800 dark:text-slate-200 pl-2.5 pr-1 py-1 sm:pl-1.5 sm:pr-1 sm:py-0.5 rounded-md text-xs font-medium leading-none border border-theme-border max-w-full">
            <span class="truncate max-w-[140px] sm:max-w-[120px] leading-tight">{{ val.label }}</span>
            <button type="button" :disabled="disabled" @click.stop="removeOption(val.value)"
              class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 sm:p-0.5 rounded transition-colors focus:outline-none inline-flex items-center justify-center shrink-0 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 sm:h-3.5 sm:w-3.5 block">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          <!-- Search Input -->
          <input ref="inputRef" v-model="query" type="text" :disabled="disabled" :readonly="useMobileSheet"
            autocomplete="off"
            :placeholder="modelValue.length === 0 ? placeholder : ''" @input="handleSearchInput"
            @keydown="handleKeyDown" @focus="openDropdown"
            :class="[useMobileSheet ? 'cursor-pointer' : '', modelValue.length === 0 ? 'pl-2 sm:pl-1.5' : '']"
            class="flex-1 bg-transparent py-0.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none min-w-[60px]" />
        </div>

        <!-- Actions (pinned top-right, aligned to first row height) -->
        <div class="flex items-center gap-1.5 shrink-0 h-[34px] sm:h-6 pl-1">
          <!-- Loading Spinner -->
          <svg v-if="loading" class="animate-spin h-4 w-4 text-theme-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>

          <!-- Clear Button -->
          <button v-else-if="clearable && modelValue.length > 0 && !disabled" type="button" @click.stop="clearAll"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-0.5 rounded transition-colors focus:outline-none flex items-center justify-center cursor-pointer">
            <Icon name="cancel-01" class="text-xs" />
          </button>

          <!-- Dropdown Arrow -->
          <svg v-else-if="modelValue.length === 0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="h-[18px] w-[18px] sm:h-4 sm:w-4 text-slate-400 dark:text-slate-500 transition-transform pointer-events-none" :class="open && 'rotate-180'">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      <!-- Teleported Dropdown panel / Mobile Bottom Sheet -->
      <Teleport to="body">
        <!-- Mobile Bottom Sheet Backdrop -->
        <Transition
          enter-active-class="transition-opacity duration-200 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition-opacity duration-150 ease-in pointer-events-none"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div
            v-if="open && useMobileSheet"
            data-no-pull-refresh
            class="fixed inset-0 bg-slate-950/60 dark:bg-black/75"
            :class="isSheetDragging ? '' : 'transition-opacity duration-200 ease-out'"
            :style="{ zIndex: Number(props.zIndex) - 10, ...((isSheetDragging || isSheetDismissing) ? backdropDragStyle : {}) }"
            @pointerdown.stop
            @mousedown.stop
            @click.stop="closeDropdown"
            @wheel.prevent
            @touchmove.prevent
          />
        </Transition>

        <Transition
          :enter-active-class="useMobileSheet ? 'transition-transform duration-300 ease-out' : 'transition ease-out duration-100'"
          :enter-from-class="useMobileSheet ? 'translate-y-full' : 'opacity-0 scale-95'"
          :enter-to-class="useMobileSheet ? 'translate-y-0' : 'opacity-100 scale-100'"
          :leave-active-class="useMobileSheet ? 'transition-transform duration-200 ease-in pointer-events-none' : 'transition ease-in duration-75'"
          :leave-from-class="useMobileSheet ? 'translate-y-0' : 'opacity-100 scale-100'"
          :leave-to-class="useMobileSheet ? 'translate-y-full' : 'opacity-0 scale-95'"
        >
          <div
            v-if="open"
            ref="panelRef"
            :data-no-pull-refresh="useMobileSheet ? '' : undefined"
            :style="useMobileSheet ? [mobileSheetStyle, sheetDragStyle] : dropdownStyle"
            class="overflow-hidden border border-theme-border bg-theme-card flex flex-col box-border"
            :class="[
              useMobileSheet
                ? 'fixed inset-x-3 w-auto max-w-md mx-auto max-h-[75dvh] rounded-2xl shadow-2xl overscroll-none will-change-transform'
                : 'rounded-lg shadow-lg z-[9999]',
              useMobileSheet && isSheetDragging ? 'touch-none' : ''
            ]"
          >
            <!-- Draggable Mobile Bottom Sheet Header -->
            <div
              v-if="useMobileSheet"
              class="pt-2.5 pb-3 px-4 border-b border-theme-border shrink-0 select-none touch-none cursor-grab active:cursor-grabbing"
              @touchstart.passive="onSheetHandleTouchStart"
              @touchmove="onSheetBodyTouchMove"
              @touchend="onSheetBodyTouchEnd"
              @touchcancel="onSheetBodyTouchEnd"
              @mousedown="onSheetHandleMouseDown"
            >
              <div class="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-2.5" />
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {{ label || placeholder || 'Select Options' }}
                </span>
                <button
                  type="button"
                  aria-label="Close options"
                  class="w-8 h-8 rounded-full bg-slate-100 dark:bg-theme-input flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer shrink-0"
                  @click.stop="closeDropdown"
                  @mousedown.stop
                  @touchstart.stop
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Mobile Bottom Sheet Search Input -->
            <div
              v-if="useMobileSheet"
              class="flex items-center gap-2 border-b border-theme-border dark:border-theme-input px-4 shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                class="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref="sheetSearchRef"
                v-model="query"
                type="text"
                autocomplete="off"
                :placeholder="placeholder || 'Search options...'"
                @input="handleSearchInput"
                @keydown="handleKeyDown"
                class="flex h-11 w-full bg-transparent py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
              />
            </div>

            <!-- Options list -->
            <ul
              ref="listRef"
              role="listbox"
              @touchstart="useMobileSheet ? onSheetBodyTouchStart($event) : undefined"
              @touchmove="useMobileSheet ? onSheetBodyTouchMove($event) : undefined"
              @touchend="useMobileSheet ? onSheetBodyTouchEnd() : undefined"
              @touchcancel="useMobileSheet ? onSheetBodyTouchEnd() : undefined"
              class="overflow-y-auto overscroll-contain"
              :class="useMobileSheet ? 'flex-1 min-h-0 p-2' : 'max-h-60 p-1'"
            >
              <li v-if="!loading && displayedOptions.length === 0 && !canShowCustomAdd"
                class="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400 text-center">
                <span>{{ emptyText }}</span>
                <span v-if="allowCustom" class="block text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Type to add a custom option
                </span>
              </li>
              <li v-for="(option, index) in displayedOptions" :key="option.value + '-' + option.label" role="option"
                :aria-selected="isSelected(option)" @click="toggleOption(option)"
                @mouseenter="!useMobileSheet && !option.disabled && (activeIndex = index)"
                class="flex items-center gap-2 select-none text-slate-900 dark:text-white transition-colors"
                :class="[
                  useMobileSheet ? 'rounded-lg px-3 py-2.5 text-sm active:bg-slate-100 dark:active:bg-theme-hover' : 'rounded-md px-2.5 py-2 text-sm',
                  option.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                  !useMobileSheet && !option.disabled && index === activeIndex ? 'bg-slate-100 dark:bg-theme-hover' : ''
                ]">

                <!-- Custom slot or default label -->
                <slot name="option" :option="option" :selected="isSelected(option)">
                  <span class="truncate">{{ option.label }}</span>
                </slot>
              </li>

              <!-- Allow custom option -->
              <li v-if="canShowCustomAdd && !loading"
                :class="useMobileSheet ? 'rounded-lg px-3 py-2.5' : 'rounded-md px-2.5 py-2'"
                class="flex items-center gap-2 text-sm cursor-pointer select-none text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover"
                @click="addCustomOption">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                  class="h-4 w-4 shrink-0 text-theme-primary">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span>Add <strong class="text-slate-900 dark:text-white">"{{ validation === 'email' ? query.trim().toLowerCase() : query.trim() }}"</strong></span>
              </li>
            </ul>
          </div>
        </Transition>
      </Teleport>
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
import type { CSSProperties } from 'vue'
import { computed, nextTick, ref, useAttrs, useId, watch, onMounted, onBeforeUnmount } from 'vue'
import { toast } from 'vue-sonner'
import { useFormAutofocus } from '../../composables/useFormAutofocus'
import { useBottomSheetDrag } from '../../composables/useBottomSheetDrag'

defineOptions({
  inheritAttrs: false
})

export interface ComboboxOption {
  label: string
  value: string | number
  disabled?: boolean
  [key: string]: any
}

interface Props {
  label?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  options: ComboboxOption[]
  placeholder?: string
  emptyText?: string
  width?: string
  clearable?: boolean
  error?: string | boolean
  loading?: boolean
  serverSide?: boolean
  allowCustom?: boolean
  preserveCase?: boolean
  validation?: 'email'
  debounce?: number
  max?: number
  autofocus?: boolean
  /** Autofocus the search input when mobile bottom sheet opens. Defaults to false. */
  searchAutofocus?: boolean
  /** Custom z-index for teleported dropdown/bottom-sheet. Defaults to 10050. */
  zIndex?: string | number
  /** Render as a floating bottom sheet on mobile viewports (< 768px). Defaults to true. */
  mobileSheet?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  required: false,
  disabled: false,
  placeholder: 'Select options...',
  emptyText: 'No result found.',
  width: '',
  clearable: false,
  error: false,
  loading: false,
  serverSide: false,
  allowCustom: false,
  preserveCase: false,
  validation: undefined,
  debounce: 350,
  max: undefined,
  autofocus: false,
  searchAutofocus: false,
  zIndex: '10050',
  mobileSheet: true
})

const emit = defineEmits<{
  (e: 'change', options: ComboboxOption[]): void
  (e: 'search', query: string): void
}>()

const attrs = useAttrs()

const modelValue = defineModel<(string | number)[]>({ default: () => [] })

const triggerId = useId()
const rootRef = ref<HTMLDivElement | null>(null)
const triggerRef = ref<HTMLDivElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const sheetSearchRef = ref<HTMLInputElement | null>(null)
const panelRef = ref<HTMLDivElement | null>(null)
const listRef = ref<HTMLUListElement | null>(null)

const open = ref(false)
const query = ref('')
const activeIndex = ref(0)
useFormAutofocus(inputRef, () => props.autofocus)

const isMobileViewport = ref(false)
const keyboardOffset = ref(0)
const visualViewportHeight = ref(0)

const updateMobileViewport = () => {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth < 768
  }
}

const updateVisualViewport = () => {
  if (typeof window === 'undefined' || !window.visualViewport) {
    keyboardOffset.value = 0
    visualViewportHeight.value = 0
    return
  }
  const vv = window.visualViewport
  keyboardOffset.value = Math.max(0, Math.round(window.innerHeight - (vv.height + vv.offsetTop)))
  visualViewportHeight.value = Math.round(vv.height)
}

const useMobileSheet = computed(() => props.mobileSheet && isMobileViewport.value)
const mobileSheetStyle = computed<CSSProperties>(() => ({
  bottom: `calc(0.75rem + env(safe-area-inset-bottom, 0px) + ${keyboardOffset.value}px)`,
  maxHeight: keyboardOffset.value > 0 && visualViewportHeight.value > 0
    ? `${Math.max(220, visualViewportHeight.value - 24)}px`
    : undefined,
  zIndex: props.zIndex
}))

const {
  isDragging: isSheetDragging,
  isDismissingByDrag: isSheetDismissing,
  sheetDragStyle,
  backdropDragStyle,
  onHandleTouchStart: onSheetHandleTouchStart,
  onHandleMouseDown: onSheetHandleMouseDown,
  onBodyTouchStart: onSheetBodyTouchStart,
  onBodyTouchMove: onSheetBodyTouchMove,
  onBodyTouchEnd: onSheetBodyTouchEnd
} = useBottomSheetDrag({
  enabled: () => useMobileSheet.value && open.value,
  panelRef,
  scrollRef: listRef,
  onDismiss: () => closeDropdown()
})

let searchDebounce: ReturnType<typeof setTimeout> | null = null

const dropdownStyle = ref<CSSProperties>({
  position: 'absolute',
  top: '0px',
  left: '0px',
  width: '0px',
  zIndex: '9999'
})

// Selected options cache to preserve labels even in serverSide mode
const selectedOptionsCache = ref<ComboboxOption[]>([])

watch([modelValue, () => props.options], () => {
  // 1. Add current options that are selected to cache
  props.options.forEach((opt) => {
    if (modelValue.value.includes(opt.value)) {
      const exists = selectedOptionsCache.value.some((c) => c.value === opt.value)
      if (!exists) {
        selectedOptionsCache.value.push(opt)
      }
    }
  })

  // 2. Filter cache to keep only currently selected values
  selectedOptionsCache.value = selectedOptionsCache.value.filter((c) =>
    modelValue.value.includes(c.value)
  )

  // 3. Populate missing selections with fallback placeholders
  modelValue.value.forEach((val) => {
    const exists = selectedOptionsCache.value.some((c) => c.value === val)
    if (!exists) {
      const found = props.options.find((opt) => opt.value === val)
      if (found) {
        selectedOptionsCache.value.push(found)
      } else {
        selectedOptionsCache.value.push({ label: String(val), value: val })
      }
    }
  })
}, { immediate: true, deep: true })

const selectedOptions = computed(() => selectedOptionsCache.value)

const isSelected = (option: ComboboxOption) => {
  return modelValue.value.includes(option.value)
}

// Option list selection
const toggleOption = (option: ComboboxOption) => {
  if (option.disabled) return
  const isCurrentlySelected = isSelected(option)
  
  if (props.max && modelValue.value.length >= props.max && !isCurrentlySelected) {
    toast.error(`You can only select up to ${props.max} options.`)
    return
  }

  let newValue: (string | number)[]
  
  if (isCurrentlySelected) {
    newValue = modelValue.value.filter((val) => val !== option.value)
  } else {
    newValue = [...modelValue.value, option.value]
  }

  modelValue.value = newValue
  
  // Sync cache immediately so labels don't flicker or get lost in async watch queue
  const cachedIdx = selectedOptionsCache.value.findIndex((c) => c.value === option.value)
  if (isCurrentlySelected) {
    if (cachedIdx !== -1) {
      selectedOptionsCache.value.splice(cachedIdx, 1)
    }
  } else {
    if (cachedIdx === -1) {
      selectedOptionsCache.value.push(option)
    }
  }

  emit('change', selectedOptionsCache.value.filter((c) => newValue.includes(c.value)))

  if (!isCurrentlySelected && (props.preserveCase || props.validation === 'email')) {
    query.value = ''
  }

  nextTick(() => {
    updateDropdownPosition()
    inputRef.value?.focus()
  })
}

const removeOption = (value: string | number) => {
  if (props.disabled) return
  const newValue = modelValue.value.filter((val) => val !== value)
  modelValue.value = newValue
  
  // Sync cache immediately
  const cachedIdx = selectedOptionsCache.value.findIndex((c) => c.value === value)
  if (cachedIdx !== -1) {
    selectedOptionsCache.value.splice(cachedIdx, 1)
  }

  emit('change', selectedOptionsCache.value.filter((c) => newValue.includes(c.value)))
  
  nextTick(() => {
    updateDropdownPosition()
  })
}

const clearAll = () => {
  modelValue.value = []
  selectedOptionsCache.value = []
  emit('change', [])
  query.value = ''
  nextTick(() => {
    updateDropdownPosition()
  })
}

const addCustomOption = () => {
  const raw = query.value.trim()
  if (!raw) return

  let val: string
  if (props.validation === 'email') {
    val = raw.toLowerCase()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(val)) {
      toast.error('Please enter a valid email address.')
      return
    }
  } else if (props.preserveCase) {
    val = raw
  } else {
    val = raw.replace(/\b\w/g, (c) => c.toUpperCase())
  }

  if (modelValue.value.some((v) => String(v).toLowerCase() === val.toLowerCase())) {
    query.value = ''
    return
  }

  const customOption: ComboboxOption = { label: val, value: val }

  const existsInCache = selectedOptionsCache.value.some((c) => c.value === val)
  if (!existsInCache) {
    selectedOptionsCache.value.push(customOption)
  }

  toggleOption(customOption)
  query.value = ''
}

const canShowCustomAdd = computed(() => {
  const raw = query.value.trim()
  if (!raw || !props.allowCustom) return false
  const normalized = props.validation === 'email' ? raw.toLowerCase() : raw
  const alreadySelected = modelValue.value.some((v) => String(v).toLowerCase() === normalized.toLowerCase())
  const existsInDisplayed = displayedOptions.value.some((o) => String(o.value).toLowerCase() === normalized.toLowerCase())
  return !alreadySelected && !existsInDisplayed
})

// Local vs Server-side options filtering
const displayedOptions = computed(() => {
  const availableOptions = props.options.filter((o) => !isSelected(o))
  if (props.serverSide) return availableOptions
  if (!query.value.trim()) return availableOptions
  const q = query.value.trim().toLowerCase()
  return availableOptions.filter((o) => o.label.toLowerCase().includes(q))
})

watch(displayedOptions, () => {
  activeIndex.value = 0
})

const handleTriggerClick = (event: MouseEvent) => {
  if (props.disabled) return
  if ((event.target as HTMLElement).closest('button')) return

  if (!useMobileSheet.value) {
    inputRef.value?.focus()
  }
  if (!open.value) {
    openDropdown()
  }
}

const openDropdown = () => {
  if (props.disabled || open.value) return
  updateMobileViewport()
  updateVisualViewport()
  if (useMobileSheet.value && !props.searchAutofocus && typeof document !== 'undefined') {
    const activeEl = document.activeElement as HTMLElement | null
    if (activeEl && ['INPUT', 'TEXTAREA'].includes(activeEl.tagName)) {
      activeEl.blur()
      setTimeout(updateVisualViewport, 50)
    }
  }
  open.value = true
  activeIndex.value = 0

  nextTick(() => {
    updateDropdownPosition()
    if (useMobileSheet.value && props.searchAutofocus) {
      sheetSearchRef.value?.focus({ preventScroll: true })
    }
  })
}

const closeDropdown = () => {
  open.value = false
  if (searchDebounce) clearTimeout(searchDebounce)
}

const handleSearchInput = () => {
  if (!open.value) {
    openDropdown()
  }
  if (!props.serverSide) return
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    emit('search', query.value)
  }, props.debounce)
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Backspace' && !query.value && modelValue.value.length > 0) {
    event.preventDefault()
    const newValue = [...modelValue.value]
    newValue.pop()
    modelValue.value = newValue
    emit('change', selectedOptionsCache.value.filter((c) => newValue.includes(c.value)))
    nextTick(() => updateDropdownPosition())
    return
  }

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!open.value) {
        openDropdown()
      } else {
        activeIndex.value = Math.min(activeIndex.value + 1, displayedOptions.value.length - 1)
      }
      break
    case 'ArrowUp':
      event.preventDefault()
      if (open.value) {
        activeIndex.value = Math.max(activeIndex.value - 1, 0)
      }
      break
    case 'Enter':
      event.preventDefault()
      if (!open.value) {
        openDropdown()
      } else {
        const option = displayedOptions.value[activeIndex.value]
        if (option) {
          toggleOption(option)
        } else if (props.allowCustom && query.value.trim()) {
          addCustomOption()
        }
      }
      break
    case 'Escape':
      event.preventDefault()
      closeDropdown()
      break
    case 'Tab':
      closeDropdown()
      break
  }
}

const updateDropdownPosition = () => {
  if (!open.value || !triggerRef.value || useMobileSheet.value) return

  const rect = triggerRef.value.getBoundingClientRect()
  const dropdownHeight = Math.min(260, (displayedOptions.value.length * 36) + 12)
  const spaceBelow = window.innerHeight - rect.bottom
  const spaceAbove = rect.top

  let top = rect.bottom + window.scrollY
  if (spaceBelow < dropdownHeight + 10 && spaceAbove > spaceBelow) {
    top = rect.top - dropdownHeight - 6 + window.scrollY
  } else {
    top = rect.bottom + 6 + window.scrollY
  }

  dropdownStyle.value = {
    position: 'absolute',
    top: `${top}px`,
    left: `${rect.left + window.scrollX}px`,
    width: `${rect.width}px`,
    zIndex: '9999'
  }
}

watch(open, (newVal) => {
  if (newVal) {
    window.addEventListener('scroll', updateDropdownPosition, { passive: true })
    window.addEventListener('resize', updateDropdownPosition)
  } else {
    window.removeEventListener('scroll', updateDropdownPosition)
    window.removeEventListener('resize', updateDropdownPosition)
  }
})

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node
  const clickedInsideTrigger = triggerRef.value?.contains(target) || rootRef.value?.contains(target)
  const clickedInsidePanel = panelRef.value?.contains(target)

  if (!clickedInsideTrigger && !clickedInsidePanel) {
    open.value = false
  }
}

onMounted(() => {
  updateMobileViewport()
  updateVisualViewport()
  document.addEventListener('mousedown', handleClickOutside)
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateMobileViewport)
    window.visualViewport?.addEventListener('resize', updateVisualViewport)
    window.visualViewport?.addEventListener('scroll', updateVisualViewport)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside)
  window.removeEventListener('scroll', updateDropdownPosition)
  window.removeEventListener('resize', updateDropdownPosition)
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateMobileViewport)
    window.visualViewport?.removeEventListener('resize', updateVisualViewport)
    window.visualViewport?.removeEventListener('scroll', updateVisualViewport)
  }
  if (searchDebounce) clearTimeout(searchDebounce)
})
</script>
