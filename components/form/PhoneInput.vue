<template>
  <div class="flex flex-col gap-1 w-full" v-bind="$attrs">
    <!-- Label -->
    <label v-if="label" :for="inputId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start">
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Phone input container with integrated country badge prefix -->
    <div ref="rootRef"
      class="relative flex items-center w-full h-11 sm:h-9 border transition-all bg-theme-input focus-within:ring-2"
      :class="[
        rounded || 'rounded-lg',
        error
          ? 'border-red-500 dark:border-red-500 focus-within:ring-red-500 focus-within:border-red-500 bg-red-50/10 dark:bg-red-950/10'
          : 'border-theme-input focus-within:ring-theme-primary focus-within:border-theme-primary',
        disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 dark:bg-theme-hover' : ''
      ]">
      <!-- Country Code Badge (Locked static badge or interactive dropdown button) -->
      <component :is="lockCountry ? 'div' : 'button'" :id="triggerId" ref="triggerRef"
        v-bind="lockCountry ? {} : { type: 'button', role: 'combobox', 'aria-expanded': open, 'aria-haspopup': 'listbox', disabled }"
        @click="!lockCountry && toggleOpen()" @keydown="!lockCountry && handleTriggerKeydown($event)"
        class="flex items-center gap-1.5 px-2 h-9 sm:h-7 ml-[3px] rounded-md text-xs font-semibold bg-slate-100 dark:bg-theme-card text-slate-800 dark:text-slate-200 border border-theme-border transition-all shrink-0"
        :class="lockCountry
          ? 'cursor-default select-none'
          : 'hover:bg-slate-200/80 dark:hover:bg-theme-hover cursor-pointer focus:outline-none focus:ring-1 focus:ring-theme-primary disabled:cursor-not-allowed'">
        <img v-if="selectedCountryIso && selectedCountryIso !== 'UN'"
          :src="`https://flagcdn.com/w40/${selectedCountryIso.toLowerCase()}.png`" :alt="selectedCountryIso"
          class="w-5 h-3.5 object-cover rounded-[2px] shadow-xs shrink-0 border border-theme-border"
          loading="lazy" />
        <span v-else class="text-xs shrink-0">🌐</span>
        <span class="font-mono tracking-tight font-bold text-sm sm:text-xs text-slate-700 dark:text-slate-300">+{{
          selectedCountryCode }}</span>
        <svg v-if="!lockCountry" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"
          class="h-3.5 w-3.5 sm:h-3 sm:w-3 text-slate-400 dark:text-slate-500 transition-transform" :class="open && 'rotate-180'">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </component>

      <!-- Phone Number Input -->
      <input :id="inputId" ref="inputRef" type="tel" inputmode="numeric" :value="displayPhoneNumber"
        :placeholder="placeholder" :disabled="disabled" :required="required" :maxlength="effectiveInputMaxLength"
        @keydown="handleInputKeydown" @keypress="handleKeyPress" @input="handlePhoneInput" @paste="handlePaste" @blur="handleBlur"
        class="flex h-full w-full bg-transparent px-2.5 py-1 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none disabled:cursor-not-allowed font-mono" />

      <!-- Clear Button (if number entered) -->
      <button v-if="clearable && localPhoneNumber && !disabled" type="button" @click="clearNumber"
        class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 mr-2 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-theme-primary flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 sm:h-3.5 sm:w-3.5">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </div>

    <!-- Error message -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>

    <!-- Hint / Help Text -->
    <span v-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
      {{ hint }}
    </span>

    <!-- Teleported Country Dropdown / Mobile Bottom Sheet -->
    <Teleport to="body">
      <!-- Mobile Backdrop -->
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="open && useMobileSheet"
          class="fixed inset-0 z-[9990] bg-slate-950/60 dark:bg-black/75"
          @click="closeDropdown()"
          @wheel.prevent
          @touchmove.prevent
        />
      </Transition>

      <Transition
        :enter-active-class="useMobileSheet ? 'transition-transform duration-300 ease-out' : 'transition ease-out duration-100'"
        :enter-from-class="useMobileSheet ? 'translate-y-full' : 'opacity-0 scale-95'"
        :enter-to-class="useMobileSheet ? 'translate-y-0' : 'opacity-100 scale-100'"
        :leave-active-class="useMobileSheet ? 'transition-transform duration-200 ease-in' : 'transition ease-in duration-75'"
        :leave-from-class="useMobileSheet ? 'translate-y-0' : 'opacity-100 scale-100'"
        :leave-to-class="useMobileSheet ? 'translate-y-full' : 'opacity-0 scale-95'"
      >
        <div
          v-if="open"
          ref="panelRef"
          :style="useMobileSheet ? mobileSheetStyle : dropdownStyle"
          class="overflow-hidden border border-theme-border bg-theme-card z-[9999] flex flex-col"
          :class="useMobileSheet
            ? 'fixed inset-x-3 w-auto max-w-md mx-auto max-h-[75dvh] rounded-2xl shadow-2xl'
            : 'rounded-lg shadow-xl'"
        >
          <!-- Mobile Bottom Sheet Header -->
          <div v-if="useMobileSheet" class="flex items-center justify-between gap-2 px-4 py-3 border-b border-theme-border shrink-0">
            <span class="text-sm font-bold text-slate-900 dark:text-white truncate">
              Select Country
            </span>
            <button
              type="button"
              aria-label="Close country selector"
              class="w-8 h-8 rounded-full bg-slate-100 dark:bg-theme-input flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer shrink-0"
              @click="closeDropdown()"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Search input header -->
          <div
            v-if="availableCountries.length > 1"
            class="flex items-center gap-2 border-b border-theme-border bg-slate-50/50 dark:bg-theme-card shrink-0"
            :class="useMobileSheet ? 'px-4 py-1' : 'px-3 py-1'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
              class="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input ref="searchRef" v-model="searchQuery" type="text" :placeholder="searchPlaceholder"
              @keydown="handleSearchKeydown"
              class="flex w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
              :class="useMobileSheet ? 'h-11 py-2.5 text-base' : 'h-9 py-2 text-xs'" />
            <span v-if="searchQuery" @click="searchQuery = ''"
              class="text-xs sm:text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer shrink-0">
              Clear
            </span>
          </div>

          <!-- Country List -->
          <ul
            role="listbox"
            ref="listRef"
            class="overflow-y-auto p-1.5 sm:p-1"
            :class="useMobileSheet ? 'flex-1 min-h-0 text-sm' : 'max-h-64 text-xs'"
          >
            <li v-if="filteredCountries.length === 0"
              class="px-3 py-4 text-xs text-slate-500 dark:text-slate-400 text-center space-y-2">
              <p>No country found for "{{ searchQuery }}"</p>
              <button v-if="customDialCodeOption" type="button" @click="selectCustomDialCode"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-theme-primary/10 hover:bg-theme-primary/10 dark:bg-theme-primary/15 dark:hover:bg-emerald-900/50 text-theme-primary font-semibold text-xs transition-colors border border-theme-primary/30 ">
                <span>🌐</span>
                <span>Use <strong>+{{ customDialCodeOption }}</strong> as dial code</span>
              </button>
            </li>
            <li v-for="(country, index) in filteredCountries" :key="country.iso + '-' + country.code" role="option"
              :aria-selected="country.code === selectedCountryCode && country.iso === selectedCountryIso"
              @click="selectCountry(country)" @mouseenter="activeIndex = index"
              class="flex items-center justify-between gap-2 rounded-lg select-none text-slate-900 dark:text-white cursor-pointer transition-colors"
              :class="[
                useMobileSheet ? 'px-3 py-3' : 'px-2.5 py-2',
                index === activeIndex ? 'bg-slate-100 dark:bg-theme-hover' : '',
                country.code === selectedCountryCode && country.iso === selectedCountryIso ? 'font-semibold text-theme-primary ' : ''
              ]">

              <div class="flex items-center gap-2.5 min-w-0">
                <img :src="`https://flagcdn.com/w40/${country.iso.toLowerCase()}.png`" :alt="country.iso"
                  class="w-5 h-3.5 object-cover rounded-[2px] shadow-xs shrink-0 border border-theme-border"
                  loading="lazy" />
                <span class="truncate">{{ country.name }}</span>
                <span class="text-[11px] sm:text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono shrink-0">({{
                  country.iso }})</span>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <span class="font-mono text-slate-500 dark:text-slate-400" :class="useMobileSheet ? 'text-xs' : 'text-[11px]'">+{{ country.code }}</span>
                <!-- Check icon -->
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0"
                  :class="country.code === selectedCountryCode && country.iso === selectedCountryIso ? 'text-theme-primary ' : 'text-transparent'">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
            </li>
          </ul>

          <!-- Footer Count / Hint Notice -->
          <div v-if="!isRestrictedCountries && (totalMatches > filteredCountries.length || !searchQuery.trim())"
            class="px-3 py-2 sm:py-1.5 text-[11px] text-center border-t border-theme-border bg-slate-50/70 dark:bg-theme-card text-slate-400 dark:text-slate-500 select-none shrink-0">
            <span v-if="!searchQuery.trim()">Showing popular countries. Type to search all 240+ countries.</span>
            <span v-else>Showing top {{ filteredCountries.length }} of {{ totalMatches }} countries.</span>
          </div>
          <div v-else-if="isRestrictedCountries && totalMatches > filteredCountries.length"
            class="px-3 py-2 sm:py-1.5 text-[11px] text-center border-t border-theme-border bg-slate-50/70 dark:bg-theme-card text-slate-400 dark:text-slate-500 select-none shrink-0">
            <span>Showing top {{ filteredCountries.length }} of {{ totalMatches }} countries.</span>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, nextTick, useId, onMounted, onBeforeUnmount, watch, type CSSProperties } from 'vue'
import { useFormAutofocus } from '../../composables/useFormAutofocus'
import { COUNTRY_CODES, type CountryCode } from '../../shared/utils/countries'

interface Props {
  label?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  searchPlaceholder?: string
  clearable?: boolean
  error?: string | boolean
  defaultCountry?: string // e.g. 'ID' or '62' or '+62'
  countries?: string[] // Restrict selectable countries by ISO or dial code, e.g. ['ID', 'SG'] or ['ID']
  lockCountry?: boolean // Lock the country prefix to a single country (disables selector)
  maxlength?: number
  masked?: boolean
  maskSeparator?: '-' | ' ' | 'none' | '' | string
  rounded?: string
  mobileSheet?: boolean
  autofocus?: boolean
  searchAutofocus?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  hint: '',
  required: false,
  disabled: false,
  placeholder: '812-3456-7890',
  searchPlaceholder: 'Search country or code...',
  clearable: true,
  error: false,
  defaultCountry: 'ID',
  countries: undefined,
  lockCountry: false,
  masked: true,
  maskSeparator: '-',
  rounded: 'rounded-lg',
  mobileSheet: true,
  autofocus: false,
  searchAutofocus: true
})

// Two-way binding for the full unified phone string (e.g. "+6281234567890")
const modelValue = defineModel<string>({ default: '' })

// Optional separate models for countryCode and phoneNumber
const countryCodeModel = defineModel<string>('countryCode')
const phoneNumberModel = defineModel<string>('phoneNumber')

const emit = defineEmits<{
  (e: 'change', fullNumber: string, country: CountryCode): void
  (e: 'blur', event: FocusEvent): void
}>()

const inputId = useId()
const triggerId = useId()

const rootRef = ref<HTMLDivElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)
const panelRef = ref<HTMLDivElement | null>(null)
const listRef = ref<HTMLUListElement | null>(null)

useFormAutofocus(inputRef, () => props.autofocus)

const open = ref(false)
const searchQuery = ref('')
const activeIndex = ref(0)

// Flag emoji generator helper
const getFlagEmoji = (isoCode: string) => {
  if (!isoCode) return '🌐'
  return isoCode
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

const isRestrictedCountries = computed(() => Boolean(props.countries && props.countries.length > 0))

const availableCountries = computed<CountryCode[]>(() => {
  if (!props.countries || props.countries.length === 0) {
    return COUNTRY_CODES
  }

  const normalized = props.countries
    .map((item) => item.trim().toUpperCase().replace(/^\+/, ''))
    .filter(Boolean)

  if (normalized.length === 0) return COUNTRY_CODES

  const matched: CountryCode[] = []
  const seen = new Set<string>()
  for (const token of normalized) {
    for (const country of COUNTRY_CODES) {
      if (country.iso === token || country.code === token) {
        const key = `${country.iso}-${country.code}`
        if (!seen.has(key)) {
          seen.add(key)
          matched.push(country)
        }
      }
    }
  }
  return matched.length > 0 ? matched : COUNTRY_CODES
})

// Initial country resolution based on prop or first available country
const findInitialCountry = (): CountryCode => {
  const def = props.defaultCountry.toUpperCase().replace('+', '')
  const found = availableCountries.value.find((c) => c.iso === def || c.code === def)
  return found || availableCountries.value[0] || { code: '62', iso: 'ID', name: 'Indonesia' }
}

const initialCountry = findInitialCountry()
const selectedCountryCode = ref(initialCountry.code)
const selectedCountryIso = ref(initialCountry.iso)
const localPhoneNumber = ref('')

watch([availableCountries, () => props.defaultCountry], () => {
  const stillAvailable = availableCountries.value.some(
    (c) => c.iso === selectedCountryIso.value && c.code === selectedCountryCode.value
  )
  if (!stillAvailable) {
    const next = findInitialCountry()
    selectedCountryCode.value = next.code
    selectedCountryIso.value = next.iso
    if (localPhoneNumber.value) {
      emitUpdate()
    } else if (countryCodeModel.value !== undefined) {
      countryCodeModel.value = `+${next.code}`
    }
  }
})

const selectedCountryFlag = computed(() => getFlagEmoji(selectedCountryIso.value))

// ITU-T E.164 international standard specifies a maximum total of 15 digits
const MAX_E164_TOTAL_DIGITS = 15

// Max digits allowed for the national/subscriber number based on the country dial code length
const maxLocalDigits = computed(() => {
  return Math.max(10, MAX_E164_TOTAL_DIGITS - selectedCountryCode.value.length)
})

// Country-specific subscriber digit grouping patterns (ISO -> group lengths)
const COUNTRY_PHONE_GROUPS: Record<string, number[]> = {
  ID: [3, 4, 4, 4],
  US: [3, 3, 4],
  CA: [3, 3, 4],
  SG: [4, 4],
  MY: [2, 4, 4],
  AU: [3, 3, 3],
  GB: [4, 6],
  JP: [2, 4, 4],
  KR: [2, 4, 4],
  DE: [3, 4, 4],
  FR: [1, 2, 2, 2, 2],
  IN: [5, 5],
  PH: [3, 3, 4],
  TH: [2, 3, 4],
  VN: [2, 3, 4],
  BR: [2, 5, 4]
}

const formatPhoneDigits = (digits: string, iso: string, separator: string): string => {
  if (!digits) return ''
  const groups = COUNTRY_PHONE_GROUPS[iso] ?? [3, 4, 4, 4]
  const parts: string[] = []
  let idx = 0

  for (const size of groups) {
    if (idx >= digits.length) break
    parts.push(digits.slice(idx, idx + size))
    idx += size
  }

  while (idx < digits.length) {
    parts.push(digits.slice(idx, idx + 4))
    idx += 4
  }

  return parts.join(separator)
}

const caretPositionForDigitCount = (formatted: string, digitCount: number): number => {
  if (digitCount <= 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i]!)) {
      seen++
      if (seen === digitCount) return i + 1
    }
  }
  return formatted.length
}

const isMasked = computed(() => {
  return props.masked && props.maskSeparator !== '' && props.maskSeparator !== 'none'
})

const displayPhoneNumber = computed(() => {
  if (!isMasked.value) return localPhoneNumber.value
  return formatPhoneDigits(localPhoneNumber.value, selectedCountryIso.value, props.maskSeparator)
})

// Input field max digit limit based on E.164 standard
const effectiveMaxLength = computed(() => {
  return props.maxlength || maxLocalDigits.value
})

// DOM input maxlength accounting for visual mask separators
const effectiveInputMaxLength = computed(() => {
  if (!isMasked.value) return effectiveMaxLength.value
  return formatPhoneDigits('0'.repeat(effectiveMaxLength.value), selectedCountryIso.value, props.maskSeparator).length
})

// Sorted country code patterns (longest code first for accurate prefix extraction)
const sortedCountriesForParse = computed(() =>
  [...availableCountries.value].sort((a, b) => b.code.length - a.code.length)
)

// Parse external full modelValue into selectedCountry and localNumber
const parseIncomingValue = (val: string) => {
  if (!val) {
    localPhoneNumber.value = ''
    return
  }

  const clean = val.trim()
  if (clean.startsWith('+')) {
    const rawNumber = clean.slice(1)
    if (props.lockCountry) {
      if (rawNumber.startsWith(selectedCountryCode.value)) {
        const numOnly = rawNumber.slice(selectedCountryCode.value.length).replace(/\D/g, '')
        localPhoneNumber.value = numOnly.slice(0, maxLocalDigits.value)
        return
      }
    } else {
      const match = sortedCountriesForParse.value.find((c) => rawNumber.startsWith(c.code))
      if (match) {
        selectedCountryCode.value = match.code
        selectedCountryIso.value = match.iso
        const numOnly = rawNumber.slice(match.code.length).replace(/\D/g, '')
        localPhoneNumber.value = numOnly.slice(0, maxLocalDigits.value)
        return
      }
    }
  }

  // Fallback: If doesn't start with '+', check if starts with '08...' for Indonesia
  let digits = clean.replace(/\D/g, '')
  if (digits.startsWith('0') && selectedCountryCode.value === '62') {
    digits = digits.replace(/^0+/, '')
  }

  localPhoneNumber.value = digits.slice(0, maxLocalDigits.value)
}

// Sync external changes to internal state
watch(
  () => modelValue.value,
  (newVal) => {
    const currentCombined = localPhoneNumber.value
      ? `+${selectedCountryCode.value}${localPhoneNumber.value.replace(/\D/g, '')}`
      : ''
    if (newVal !== currentCombined) {
      parseIncomingValue(newVal)
    }
  },
  { immediate: true }
)

// Update external models when internal state changes
const emitUpdate = () => {
  const digitsOnly = localPhoneNumber.value.replace(/\D/g, '')
  const fullVal = digitsOnly ? `+${selectedCountryCode.value}${digitsOnly}` : ''

  modelValue.value = fullVal
  if (countryCodeModel.value !== undefined) {
    countryCodeModel.value = `+${selectedCountryCode.value}`
  }
  if (phoneNumberModel.value !== undefined) {
    phoneNumberModel.value = digitsOnly
  }

  const currentCountry = COUNTRY_CODES.find(
    (c) => c.code === selectedCountryCode.value && c.iso === selectedCountryIso.value
  ) || { code: selectedCountryCode.value, iso: selectedCountryIso.value, name: '' }

  emit('change', fullVal, currentCountry)
}

// Handle backspace cleanly when caret sits right after a visual separator
const handleInputKeydown = (e: KeyboardEvent) => {
  if (!isMasked.value || e.key !== 'Backspace') return
  const target = e.target as HTMLInputElement
  const start = target.selectionStart ?? 0
  const end = target.selectionEnd ?? 0
  if (start !== end || start === 0) return

  const val = target.value
  const charBefore = val[start - 1]
  if (charBefore && !/\d/.test(charBefore)) {
    e.preventDefault()
    const digitsBefore = val.slice(0, start).replace(/\D/g, '').length
    if (digitsBefore === 0) return

    const nextDigits =
      localPhoneNumber.value.slice(0, digitsBefore - 1) +
      localPhoneNumber.value.slice(digitsBefore)
    localPhoneNumber.value = nextDigits
    const formatted = formatPhoneDigits(nextDigits, selectedCountryIso.value, props.maskSeparator)
    target.value = formatted
    const nextCaret = caretPositionForDigitCount(formatted, digitsBefore - 1)
    target.setSelectionRange(nextCaret, nextCaret)
    emitUpdate()
  }
}

// Prevent typing letters and non-numeric characters (allow '+' if at beginning)
const handleKeyPress = (e: KeyboardEvent) => {
  // Allow navigation/shortcut keys (Ctrl/Cmd combos)
  if (e.ctrlKey || e.metaKey || e.altKey) return
  // Allow '+' only if input is currently empty
  if (e.key === '+' && (e.target as HTMLInputElement).value === '') {
    return
  }
  // Block any non-digit character
  if (!/^\d$/.test(e.key)) {
    e.preventDefault()
  }
}

// Handle manual phone number input
const handlePhoneInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  const rawVal = target.value
  const rawCaret = target.selectionStart ?? rawVal.length

  // If user pasted or typed '+...', auto-switch country
  if (rawVal.startsWith('+')) {
    parseIncomingValue(rawVal)
    target.value = displayPhoneNumber.value
    emitUpdate()
    return
  }

  let digitsBeforeCaret = rawVal.slice(0, rawCaret).replace(/\D/g, '').length

  // Remove all non-digits
  let digits = rawVal.replace(/\D/g, '')

  // If user typed leading '0' (e.g. 0812...), strip leading 0 for Indonesia (+62)
  if (digits.startsWith('0') && selectedCountryCode.value === '62') {
    const stripped = digits.replace(/^0+/, '')
    const removedCount = digits.length - stripped.length
    digits = stripped
    digitsBeforeCaret = Math.max(0, digitsBeforeCaret - removedCount)
  }

  // Enforce digits maximum (E.164 standard or custom maxlength)
  if (digits.length > effectiveMaxLength.value) {
    digits = digits.slice(0, effectiveMaxLength.value)
  }

  localPhoneNumber.value = digits
  const nextDisplay = isMasked.value
    ? formatPhoneDigits(digits, selectedCountryIso.value, props.maskSeparator)
    : digits
  target.value = nextDisplay

  const targetDigitIdx = Math.min(digitsBeforeCaret, digits.length)
  const nextCaret = isMasked.value
    ? caretPositionForDigitCount(nextDisplay, targetDigitIdx)
    : targetDigitIdx
  target.setSelectionRange(nextCaret, nextCaret)

  emitUpdate()
}

// Handle paste event
const handlePaste = (e: ClipboardEvent) => {
  const pasted = e.clipboardData?.getData('text') || ''
  if (pasted.startsWith('+')) {
    e.preventDefault()
    parseIncomingValue(pasted)
    emitUpdate()
  } else {
    e.preventDefault()
    let digits = pasted.replace(/\D/g, '')
    if (digits.startsWith('0') && selectedCountryCode.value === '62') {
      digits = digits.replace(/^0+/, '')
    }
    digits = digits.slice(0, effectiveMaxLength.value)
    localPhoneNumber.value = digits
    emitUpdate()
  }
}

const handleBlur = (e: FocusEvent) => {
  emit('blur', e)
}

const clearNumber = () => {
  localPhoneNumber.value = ''
  emitUpdate()
  inputRef.value?.focus()
}

const DEFAULT_DISPLAY_LIMIT = 20
const SEARCH_DISPLAY_LIMIT = 30
const totalMatches = ref(0)

// Detect custom dial code option if search is digits (e.g. 352 or +352)
const customDialCodeOption = computed(() => {
  if (isRestrictedCountries.value) return null
  const q = searchQuery.value.trim().replace('+', '')
  const digitsOnly = q.replace(/\D/g, '')
  if (digitsOnly.length >= 1 && digitsOnly.length <= 4) {
    return digitsOnly
  }
  return null
})

const selectCustomDialCode = () => {
  if (!customDialCodeOption.value) return
  selectedCountryCode.value = customDialCodeOption.value
  selectedCountryIso.value = 'UN'
  emitUpdate()
  closeDropdown(true)
}

// Filtered country list based on search query with client-side limit
const filteredCountries = computed(() => {
  const source = availableCountries.value
  if (!searchQuery.value.trim()) {
    totalMatches.value = source.length
    return source.slice(0, DEFAULT_DISPLAY_LIMIT)
  }
  const q = searchQuery.value.trim().toLowerCase().replace('+', '')
  const matched = source.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.nameId && c.nameId.toLowerCase().includes(q)) ||
      c.iso.toLowerCase().includes(q) ||
      c.code.includes(q)
  )
  totalMatches.value = matched.length
  return matched.slice(0, SEARCH_DISPLAY_LIMIT)
})

watch(filteredCountries, () => {
  activeIndex.value = 0
})

const isMobileViewport = ref(false)
const useMobileSheet = computed(() => props.mobileSheet && isMobileViewport.value)
const keyboardOffset = ref(0)
const visualViewportHeight = ref(0)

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

const mobileSheetStyle = computed<CSSProperties>(() => ({
  bottom: `calc(0.75rem + env(safe-area-inset-bottom, 0px) + ${keyboardOffset.value}px)`,
  maxHeight: keyboardOffset.value > 0 && visualViewportHeight.value > 0
    ? `${Math.max(220, visualViewportHeight.value - 24)}px`
    : undefined
}))

const updateViewportState = () => {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth < 768
  }
}

let savedHtmlOverflow: string | null = null
let savedBodyOverflow: string | null = null

const lockMobileScroll = () => {
  if (typeof document === 'undefined' || savedBodyOverflow !== null) return
  savedHtmlOverflow = document.documentElement.style.overflow
  savedBodyOverflow = document.body.style.overflow
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}

const unlockMobileScroll = () => {
  if (typeof document === 'undefined' || savedBodyOverflow === null) return
  document.documentElement.style.overflow = savedHtmlOverflow ?? ''
  document.body.style.overflow = savedBodyOverflow
  savedHtmlOverflow = null
  savedBodyOverflow = null
}

// Dropdown Positioning
const dropdownStyle = ref<CSSProperties>({
  position: 'absolute',
  top: '0px',
  left: '0px',
  width: '320px',
  zIndex: '9999'
})

const updateDropdownPosition = () => {
  updateViewportState()
  if (!open.value || !triggerRef.value || useMobileSheet.value) return

  const rect = triggerRef.value.getBoundingClientRect()
  const dropdownWidth = Math.max(300, Math.min(340, window.innerWidth - 32))
  const dropdownHeight = 300
  const spaceBelow = window.innerHeight - rect.bottom
  const spaceAbove = rect.top

  let top = rect.bottom + 6 + window.scrollY
  if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
    top = rect.top - dropdownHeight - 6 + window.scrollY
  }

  // Left alignment with boundary checking
  let left = rect.left + window.scrollX
  if (left + dropdownWidth > window.innerWidth - 16) {
    left = window.innerWidth - dropdownWidth - 16 + window.scrollX
  }

  dropdownStyle.value = {
    position: 'absolute',
    top: `${top}px`,
    left: `${Math.max(16, left)}px`,
    width: `${dropdownWidth}px`,
    zIndex: '9999'
  }
}

const toggleOpen = () => {
  if (props.disabled || props.lockCountry) return
  open.value ? closeDropdown() : openDropdown()
}

const openDropdown = () => {
  if (props.disabled || props.lockCountry) return
  updateViewportState()
  updateVisualViewport()
  if (useMobileSheet.value && !props.searchAutofocus && typeof document !== 'undefined') {
    const activeEl = document.activeElement as HTMLElement | null
    if (activeEl && activeEl !== triggerRef.value && ['INPUT', 'TEXTAREA'].includes(activeEl.tagName)) {
      activeEl.blur()
      setTimeout(updateVisualViewport, 50)
    }
  }
  open.value = true
  searchQuery.value = ''
  activeIndex.value = Math.max(
    0,
    filteredCountries.value.findIndex(
      (c) => c.code === selectedCountryCode.value && c.iso === selectedCountryIso.value
    )
  )
  nextTick(() => {
    updateDropdownPosition()
    if (props.searchAutofocus && !useMobileSheet.value) {
      searchRef.value?.focus({ preventScroll: true })
    }
  })
}

const closeDropdown = (focusInput = false) => {
  open.value = false
  if (focusInput) {
    nextTick(() => inputRef.value?.focus())
  }
}

const selectCountry = (country: CountryCode) => {
  selectedCountryCode.value = country.code
  selectedCountryIso.value = country.iso
  emitUpdate()
  closeDropdown(true)
}

// Keyboard navigation
const handleTriggerKeydown = (event: KeyboardEvent) => {
  if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
    event.preventDefault()
    if (!open.value) openDropdown()
  }
}

const handleSearchKeydown = (event: KeyboardEvent) => {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (filteredCountries.value.length > 0) {
        activeIndex.value = (activeIndex.value + 1) % filteredCountries.value.length
      }
      break
    case 'ArrowUp':
      event.preventDefault()
      if (filteredCountries.value.length > 0) {
        activeIndex.value =
          (activeIndex.value - 1 + filteredCountries.value.length) % filteredCountries.value.length
      }
      break
    case 'Enter': {
      event.preventDefault()
      const selected = filteredCountries.value[activeIndex.value]
      if (selected) selectCountry(selected)
      break
    }
    case 'Escape':
      event.preventDefault()
      closeDropdown()
      break
    case 'Tab':
      closeDropdown()
      break
  }
}

// Click outside handler
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node
  const clickedInsideTrigger = triggerRef.value?.contains(target)
  const clickedInsidePanel = panelRef.value?.contains(target)

  if (!clickedInsideTrigger && !clickedInsidePanel) {
    open.value = false
  }
}

watch(() => props.lockCountry, (locked) => {
  if (locked && open.value) {
    closeDropdown()
  }
})

watch([open, useMobileSheet], ([isOpen, isSheet]) => {
  if (isOpen && isSheet) {
    lockMobileScroll()
  } else {
    unlockMobileScroll()
  }
})

watch(open, (newVal) => {
  if (newVal) {
    window.addEventListener('scroll', updateDropdownPosition, { passive: true })
    window.addEventListener('resize', updateDropdownPosition)
  } else {
    window.removeEventListener('scroll', updateDropdownPosition)
    window.removeEventListener('resize', updateDropdownPosition)
  }
})

onMounted(() => {
  updateViewportState()
  updateVisualViewport()
  document.addEventListener('mousedown', handleClickOutside)
  window.visualViewport?.addEventListener('resize', updateVisualViewport)
  window.visualViewport?.addEventListener('scroll', updateVisualViewport)
})

onBeforeUnmount(() => {
  unlockMobileScroll()
  document.removeEventListener('mousedown', handleClickOutside)
  window.removeEventListener('scroll', updateDropdownPosition)
  window.removeEventListener('resize', updateDropdownPosition)
  window.visualViewport?.removeEventListener('resize', updateVisualViewport)
  window.visualViewport?.removeEventListener('scroll', updateVisualViewport)
})
</script>
