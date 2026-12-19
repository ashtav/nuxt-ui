<template>
  <div class="flex flex-col gap-1 w-full">
    <!-- Label -->
    <label v-if="label" :for="inputId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Input wrapper -->
    <div ref="wrapperRef" class="relative w-full flex items-center">
      <input :id="inputId" ref="inputRef" autocomplete="new-password" v-bind="$attrs" :type="showPassword ? 'text' : 'password'" :value="modelValue"
        :required="required" :maxlength="maxLength" @input="modelValue = ($event.target as HTMLInputElement).value"
        class="flex h-11 sm:h-9 w-full rounded-lg border py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          error
            ? 'border-red-500 dark:border-red-500 focus:ring-red-500 focus:border-red-500 bg-red-50/10 dark:bg-red-950/10'
            : 'border-theme-input bg-theme-input focus:ring-theme-primary focus:border-theme-primary',
          prefixIcon ? 'pl-9' : 'pl-3',
          generator ? 'pr-16' : 'pr-9'
        ]" />

      <!-- Prefix Icon -->
      <div v-if="prefixIcon" class="absolute left-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-400">
        <Icon :name="prefixIcon" size="sm" />
      </div>

      <!-- Suffix actions (Generator & Visibility) -->
      <div class="absolute right-1.5 sm:right-2 flex items-center gap-0.5 sm:gap-1 z-10">
        <!-- Generator button (Access icon) -->
        <button v-if="generator" ref="accessButtonRef" type="button" @click="toggleGeneratorOptions"
          class="flex items-center justify-center h-8 w-8 sm:h-6 sm:w-6 rounded text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors focus:outline-none cursor-pointer"
          :class="{ '!text-theme-primary': showGeneratorOptions }" tabindex="-1"
          title="Generate Password">
          <Icon name="access" size="xs" />
        </button>

        <!-- Toggle visibility button -->
        <button type="button" @click="showPassword = !showPassword"
          class="flex items-center justify-center h-8 w-8 sm:h-6 sm:w-6 rounded text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors focus:outline-none cursor-pointer"
          tabindex="-1">
          <Icon :name="showPassword ? 'view-off' : 'view'" size="xs" />
        </button>
      </div>

      <!-- Generator Options Popover (Teleported with viewport collision detection) -->
      <Teleport to="body">
        <Transition enter-active-class="transition ease-out duration-100" enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100" leave-active-class="transition ease-in duration-75"
          leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
          <div v-if="generator && showGeneratorOptions" ref="popoverRef" :style="popoverStyle"
            class="w-64 px-4 pt-3 pb-4 bg-theme-card border border-theme-border rounded-xl shadow-xl flex flex-col gap-3 text-left">
        <div class="flex items-center justify-between border-b border-theme-border pb-3">
          <span class="text-xs text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Icon name="access" size="xs" class="text-theme-primary" />
            <span class="font-bold">Password Generator</span>
          </span>
          <button type="button" @click="showGeneratorOptions = false"
            class="inline-flex items-center justify-center h-5 w-5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors cursor-pointer">
            <Icon name="cancel-01" size="sm" />
          </button>
        </div>

        <!-- Length field -->
        <div class="flex flex-col gap-1">
          <label
            class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Length</label>
          <div class="flex items-center gap-2">
            <input type="range" v-model.number="genOptions.length" min="6" max="32"
              style="accent-color: var(--primary)"
              class="flex-1 h-1.5 bg-slate-100 dark:bg-theme-hover rounded-lg appearance-none cursor-pointer" />
            <span class="w-7 text-right text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums shrink-0">
              {{ genOptions.length }}
            </span>
          </div>
        </div>

        <!-- Toggles using FormCheckbox -->
        <div class="flex flex-col gap-2 pt-2.5 border-t border-theme-border">
          <FormCheckbox v-model="genOptions.includeSymbols" label="Include Symbols" />
          <FormCheckbox v-model="genOptions.autoCopy" label="Auto Copy to Clipboard" />
        </div>

        <!-- Action Row -->
        <div class="flex items-center gap-2 pt-1">
          <!-- Generate Button -->
          <button type="button" @click="generatePassword"
            class="flex-1 py-2 bg-theme-primary hover:bg-theme-primary-hover text-white text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-md shadow-theme-primary/15 cursor-pointer">
            <i class="hgi hgi-stroke hgi-flash text-xs"></i>
            <span class="font-bold">Generate</span>
          </button>

          <!-- Copy Button -->
          <button type="button" @click="copyPassword"
            class="h-8 w-8 shrink-0 flex items-center justify-center bg-theme-card hover:bg-theme-hover border border-theme-border rounded-lg transition-all focus:outline-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Copy Password" :disabled="!modelValue">
            <Icon :name="copiedState ? 'tick-02' : 'copy-02'" size="xs"
              :class="copiedState ? 'text-theme-primary' : 'text-slate-500 dark:text-slate-400'" />
          </button>
        </div>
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
import { ref, useId, onMounted, onUnmounted, useAttrs, watch, nextTick, type CSSProperties } from 'vue'
import { useFormAutofocus } from '../../composables/useFormAutofocus'

defineOptions({
  inheritAttrs: false
})

const attrs = useAttrs()

interface Props {
  label?: string
  hint?: string
  maxLength?: string | number
  required?: boolean
  error?: string | boolean
  prefixIcon?: string
  generator?: boolean | {
    length?: number
    includeSymbols?: boolean
    autoCopy?: boolean
  }
  autofocus?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  required: false,
  error: false,
  prefixIcon: '',
  generator: false,
  autofocus: false
})

const modelValue = defineModel<string>({ default: '' })

const inputRef = ref<HTMLInputElement | null>(null)
const wrapperRef = ref<HTMLElement | null>(null)
const inputId = useId()
const showPassword = ref(false)

const showGeneratorOptions = ref(false)
const copiedState = ref(false)
const popoverRef = ref<HTMLElement | null>(null)
const accessButtonRef = ref<HTMLElement | null>(null)
const popoverStyle = ref<CSSProperties>({
  position: 'fixed',
  top: '0px',
  left: '0px',
  zIndex: 9999
})

const genOptions = ref({
  length: 10,
  includeSymbols: true,
  autoCopy: true
})

// Initialize option values from the generator prop if it's an object
const initGenOptions = () => {
  if (props.generator && typeof props.generator === 'object') {
    if (typeof props.generator.length === 'number') {
      genOptions.value.length = props.generator.length
    }
    if (typeof props.generator.includeSymbols === 'boolean') {
      genOptions.value.includeSymbols = props.generator.includeSymbols
    }
    if (typeof props.generator.autoCopy === 'boolean') {
      genOptions.value.autoCopy = props.generator.autoCopy
    }
  } else {
    // If it's boolean true, reset to default requirements
    genOptions.value = {
      length: 10,
      includeSymbols: true,
      autoCopy: true
    }
  }
}

watch(() => props.generator, () => {
  initGenOptions()
}, { immediate: true, deep: true })

const updatePopoverPosition = () => {
  if (!showGeneratorOptions.value || !wrapperRef.value || !import.meta.client) return
  const rect = wrapperRef.value.getBoundingClientRect()
  const popoverWidth = popoverRef.value?.offsetWidth || 256
  const popoverHeight = popoverRef.value?.offsetHeight || 256
  const margin = 12
  const gap = 6

  const spaceBelow = window.innerHeight - rect.bottom
  const spaceAbove = rect.top

  let top: number
  if (spaceBelow < popoverHeight + gap + margin && spaceAbove > spaceBelow) {
    top = Math.max(margin, rect.top - popoverHeight - gap)
  } else {
    top = Math.min(rect.bottom + gap, Math.max(margin, window.innerHeight - popoverHeight - margin))
  }

  let left = rect.right - popoverWidth
  left = Math.max(margin, Math.min(left, window.innerWidth - popoverWidth - margin))

  popoverStyle.value = {
    position: 'fixed',
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    zIndex: 9999
  }
}

const toggleGeneratorOptions = () => {
  showGeneratorOptions.value = !showGeneratorOptions.value
  if (showGeneratorOptions.value) {
    nextTick(() => {
      updatePopoverPosition()
    })
  }
}

watch(showGeneratorOptions, (isOpen) => {
  if (!import.meta.client) return
  if (isOpen) {
    window.addEventListener('scroll', updatePopoverPosition, { capture: true, passive: true })
    window.addEventListener('resize', updatePopoverPosition)
  } else {
    window.removeEventListener('scroll', updatePopoverPosition, true)
    window.removeEventListener('resize', updatePopoverPosition)
  }
})

const generatePassword = () => {
  const length = genOptions.value.length
  const includeSymbols = genOptions.value.includeSymbols

  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const numbers = '0123456789'
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?'

  let charset = uppercase + lowercase + numbers
  if (includeSymbols) {
    charset += symbols
  }

  let password = ''
  // Ensure at least one character from each required category is selected
  password += uppercase.charAt(Math.floor(Math.random() * uppercase.length))
  password += lowercase.charAt(Math.floor(Math.random() * lowercase.length))
  password += numbers.charAt(Math.floor(Math.random() * numbers.length))
  if (includeSymbols) {
    password += symbols.charAt(Math.floor(Math.random() * symbols.length))
  }

  // Fill the rest of the password
  const remainingLength = length - password.length
  for (let i = 0; i < remainingLength; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length))
  }

  // Shuffle the password
  password = password.split('').sort(() => 0.5 - Math.random()).join('')

  // Update modelValue
  modelValue.value = password

  // Handle auto-copy
  if (genOptions.value.autoCopy) {
    void writeToClipboard(password)
  }

  // Open the view eye so they can see the generated password
  showPassword.value = true
}

let copyResetTimer: ReturnType<typeof setTimeout> | null = null

const triggerCopiedFeedback = () => {
  copiedState.value = true
  if (copyResetTimer) clearTimeout(copyResetTimer)
  copyResetTimer = setTimeout(() => {
    copiedState.value = false
    copyResetTimer = null
  }, 2000)
}

const writeToClipboard = async (text: string) => {
  if (!import.meta.client || !text) return
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      triggerCopiedFeedback()
      return
    }
  } catch {
    // Fallback below for non-HTTPS / restricted contexts
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    textarea.style.pointerEvents = 'none'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    if (ok) triggerCopiedFeedback()
  } catch {
    // Ignore clipboard errors
  }
}

const copyPassword = () => {
  if (!modelValue.value) return
  void writeToClipboard(modelValue.value)
}

const handleDocumentClick = (e: MouseEvent) => {
  if (!showGeneratorOptions.value) return

  const target = e.target as HTMLElement
  const clickedInsidePopover = popoverRef.value?.contains(target)
  const clickedAccessButton = accessButtonRef.value?.contains(target)

  if (!clickedInsidePopover && !clickedAccessButton) {
    showGeneratorOptions.value = false
  }
}

useFormAutofocus(inputRef, () => props.autofocus)

onMounted(() => {
  if (import.meta.client) {
    document.addEventListener('click', handleDocumentClick)
  }
})

onUnmounted(() => {
  if (copyResetTimer) clearTimeout(copyResetTimer)
  if (import.meta.client) {
    document.removeEventListener('click', handleDocumentClick)
    window.removeEventListener('scroll', updatePopoverPosition, true)
    window.removeEventListener('resize', updatePopoverPosition)
  }
})
</script>
