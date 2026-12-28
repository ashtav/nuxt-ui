<template>
  <div class="flex flex-col gap-1 w-full">
    <!-- Label -->
    <label
      v-if="label"
      :for="inputId"
      class="text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-0.5 self-start"
    >
      <span>{{ label }}</span>
      <span v-if="required" class="text-red-500 font-bold" aria-hidden="true">*</span>
    </label>

    <!-- Input Wrapper -->
    <div class="relative w-full flex items-center">
      <div
        v-if="prefixIcon"
        class="absolute left-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-400"
      >
        <Icon :name="prefixIcon" class="text-sm" />
      </div>

      <input
        :id="inputId"
        ref="inputRef"
        v-bind="$attrs"
        type="text"
        :inputmode="resolvedInputMode"
        :value="displayValue"
        :placeholder="resolvedPlaceholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        autocomplete="off"
        class="flex h-11 sm:h-9 w-full rounded-lg border py-2 text-base sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          prefixIcon ? 'pl-9 pr-3' : 'px-3',
          readonly ? 'cursor-default select-none focus:ring-0 focus:border-theme-input' : '',
          error
            ? 'border-red-500 dark:border-red-500 focus:ring-red-500 focus:border-red-500 bg-red-50/10 dark:bg-red-950/10'
            : 'border-theme-input bg-theme-input focus:ring-theme-primary focus:border-theme-primary'
        ]"
        @input="handleInput"
        @keydown="handleKeydown"
        @focus="handleFocus"
        @blur="handleBlur"
      />
    </div>

    <!-- Error / Hint -->
    <span v-if="typeof error === 'string' && error" class="text-xs text-red-500 dark:text-red-400 mt-0.5 font-normal">
      {{ error }}
    </span>
    <span v-else-if="hint" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-normal">
      {{ hint }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useFormAutofocus } from '../../composables/useFormAutofocus'

defineOptions({ inheritAttrs: false })

export type InputMaskType = 'pattern' | 'date' | 'time' | 'number'

export interface MaskNumericRange {
  from: number
  to: number
}

const props = withDefaults(defineProps<{
  modelValue?: string | number | null
  /** Masking mode: 'pattern' (default), 'date', 'time', or 'number' */
  type?: InputMaskType
  /** Pattern string using 0 (digit), a (letter), * (alphanumeric), e.g. '(000) 000-0000' */
  mask?: string
  /** Date/time format when type='date' or type='time', e.g. 'DD/MM/YYYY', 'HH:mm:ss', 'DD/MM/YYYY HH:mm' */
  format?: string
  /** Show guide slots like __/__/____ when focused or empty */
  showMask?: boolean
  /** Slot placeholder character when showMask is true */
  slotChar?: string
  /** Optional min/max range per numeric group in pattern mode (e.g. IPv4 0..255) */
  ranges?: MaskNumericRange[]
  /** Auto-uppercase alpha characters in pattern mode */
  uppercase?: boolean
  /** Number mode: thousands grouping separator */
  thousandsSeparator?: string
  /** Number mode: decimal separator */
  radix?: string
  /** Number mode: decimal digits */
  scale?: number
  /** Number mode: pad fractional zeros on blur (e.g. 12 -> 12.00) */
  padFractionalZeros?: boolean
  /** Number mode: minimum allowed value */
  min?: number
  /** Number mode: maximum allowed value */
  max?: number
  /** Number mode: currency or text prefix (e.g. '$', 'Rp ') */
  prefix?: string
  /** Number mode: currency or unit suffix (e.g. ' €', ' %', ' °C', ' kg') */
  suffix?: string
  label?: string
  placeholder?: string
  hint?: string
  prefixIcon?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  error?: string | boolean
  autofocus?: boolean
}>(), {
  modelValue: '',
  type: 'pattern',
  mask: '',
  format: 'DD/MM/YYYY',
  showMask: false,
  slotChar: '_',
  ranges: () => [],
  uppercase: false,
  thousandsSeparator: ',',
  radix: '.',
  scale: 0,
  padFractionalZeros: false,
  min: undefined,
  max: undefined,
  prefix: '',
  suffix: '',
  label: '',
  placeholder: '',
  hint: '',
  prefixIcon: '',
  required: false,
  disabled: false,
  readonly: false,
  error: false,
  autofocus: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'update:unmasked', value: string): void
  (e: 'complete', value: string): void
  (e: 'blur', event: FocusEvent): void
}>()

const inputId = useId()
const inputRef = ref<HTMLInputElement | null>(null)
const isFocused = ref(false)

useFormAutofocus(inputRef, () => props.autofocus && !props.disabled && !props.readonly)

const isDateOrTime = computed(() => props.type === 'date' || props.type === 'time')

interface DateTokenMeta {
  token: string
  start: number
  length: number
  min: number
  max: number
}

const DATE_TOKEN_REGEX = /(YYYY|MM|DD|YY|HH|mm|ss)/g

const activePattern = computed(() => {
  if (isDateOrTime.value) {
    return (props.format || (props.type === 'time' ? 'HH:mm' : 'DD/MM/YYYY')).replace(DATE_TOKEN_REGEX, (m) => '0'.repeat(m.length))
  }
  return props.mask || ''
})

const dateTokens = computed<DateTokenMeta[]>(() => {
  if (!isDateOrTime.value) return []
  const fmt = props.format || (props.type === 'time' ? 'HH:mm' : 'DD/MM/YYYY')
  const list: DateTokenMeta[] = []
  let match: RegExpExecArray | null
  DATE_TOKEN_REGEX.lastIndex = 0
  while ((match = DATE_TOKEN_REGEX.exec(fmt)) !== null) {
    const token = match[0]
    let min = 0
    let max = 99
    if (token === 'YYYY') { min = 0; max = 9999 }
    else if (token === 'MM') { min = 1; max = 12 }
    else if (token === 'DD') { min = 1; max = 31 }
    else if (token === 'HH') { min = 0; max = 23 }
    else if (token === 'mm' || token === 'ss') { min = 0; max = 59 }
    list.push({ token, start: match.index, length: token.length, min, max })
  }
  return list
})

const resolvedInputMode = computed(() => {
  if (props.type === 'number') return props.scale > 0 ? 'decimal' : 'numeric'
  if (isDateOrTime.value) return 'numeric'
  if (activePattern.value && !/[a*]/.test(activePattern.value)) return 'numeric'
  return 'text'
})

const resolvedPlaceholder = computed(() => {
  if (props.placeholder) return props.placeholder
  if (props.showMask && activePattern.value) {
    return activePattern.value.replace(/[0a*]/g, props.slotChar)
  }
  if (isDateOrTime.value) return props.format
  if (props.type === 'pattern' && activePattern.value) return activePattern.value
  return ''
})

const isMaskToken = (ch: string) => ch === '0' || ch === 'a' || ch === '*'

const matchesToken = (char: string, token: string): boolean => {
  if (token === '0') return /[0-9]/.test(char)
  if (token === 'a') return /[a-zA-Z]/.test(char)
  if (token === '*') return /[a-zA-Z0-9]/.test(char)
  return false
}

const daysInMonth = (month: number, year: number): number => {
  if (month < 1 || month > 12) return 31
  const y = year >= 1000 ? year : 2024 // leap-year friendly fallback until full year typed
  return new Date(y, month, 0).getDate()
}

/** Format raw string against pattern (with optional date/time & numeric group ranges) */
const applyPatternMask = (rawInput: string): { formatted: string; unmasked: string; complete: boolean } => {
  const pattern = activePattern.value
  if (!pattern) return { formatted: rawInput, unmasked: rawInput, complete: false }

  // Strip guide slotChar
  const cleaned = rawInput.split(props.slotChar).join('')
  const rawChars = cleaned.split('')

  let result = ''
  let unmasked = ''
  let rawIdx = 0

  // Helper to check if current pattern position starts a date/time token
  const tokenByStart = new Map<number, DateTokenMeta>()
  dateTokens.value.forEach((t) => tokenByStart.set(t.start, t))

  // Track numeric group index for `ranges` prop in pattern mode
  const numericGroups: { start: number; length: number }[] = []
  if (!isDateOrTime.value && props.ranges.length > 0) {
    let gStart = -1
    for (let i = 0; i < pattern.length; i++) {
      if (pattern[i] === '0') {
        if (gStart === -1) gStart = i
      } else if (gStart !== -1) {
        numericGroups.push({ start: gStart, length: i - gStart })
        gStart = -1
      }
    }
    if (gStart !== -1) numericGroups.push({ start: gStart, length: pattern.length - gStart })
  }

  let patIdx = 0
  while (patIdx < pattern.length && rawIdx < rawChars.length) {
    const pChar = pattern[patIdx]!

    // Date/Time smart auto-prepend zero when first digit exceeds max tens digit
    const dt = tokenByStart.get(patIdx)
    if (dt && dt.length === 2) {
      // Advance rawIdx to next digit
      while (rawIdx < rawChars.length && !/[0-9]/.test(rawChars[rawIdx]!)) rawIdx++
      if (rawIdx >= rawChars.length) break
      const firstDigit = Number(rawChars[rawIdx]!)
      const maxTens = Math.floor(dt.max / 10)
      if (firstDigit > maxTens) {
        result += '0' + String(firstDigit)
        unmasked += '0' + String(firstDigit)
        rawIdx++
        patIdx += 2
        continue
      }
    }

    if (isMaskToken(pChar)) {
      while (rawIdx < rawChars.length && !matchesToken(rawChars[rawIdx]!, pChar)) {
        rawIdx++
      }
      if (rawIdx >= rawChars.length) break
      let ch = rawChars[rawIdx]!
      if (props.uppercase && (pChar === 'a' || pChar === '*')) {
        ch = ch.toUpperCase()
      }
      result += ch
      unmasked += ch
      rawIdx++
      patIdx++
    } else {
      result += pChar
      if (rawChars[rawIdx] === pChar) {
        rawIdx++
      }
      patIdx++
    }
  }

  // Clamp completed date/time parts
  if (isDateOrTime.value && dateTokens.value.length > 0) {
    const chars = result.split('')
    let parsedMonth = 0
    let parsedYear = 0

    for (const dt of dateTokens.value) {
      if (result.length >= dt.start + dt.length) {
        const slice = chars.slice(dt.start, dt.start + dt.length).join('')
        let num = Number(slice)
        if (!Number.isNaN(num)) {
          if (dt.token === 'MM') {
            num = Math.min(dt.max, Math.max(dt.min, num))
            parsedMonth = num
          } else if (dt.token === 'YYYY') {
            parsedYear = num
          } else if (dt.token !== 'DD') {
            num = Math.min(dt.max, Math.max(dt.min, num))
          }
          const padded = String(num).padStart(dt.length, '0')
          for (let k = 0; k < dt.length; k++) chars[dt.start + k] = padded[k]!
        }
      }
    }
    // Second pass for DD so it fits month/year
    for (const dt of dateTokens.value) {
      if (dt.token === 'DD' && result.length >= dt.start + dt.length) {
        const slice = chars.slice(dt.start, dt.start + dt.length).join('')
        let num = Number(slice)
        const maxDay = daysInMonth(parsedMonth, parsedYear)
        num = Math.min(maxDay, Math.max(1, num))
        const padded = String(num).padStart(2, '0')
        chars[dt.start] = padded[0]!
        chars[dt.start + 1] = padded[1]!
      }
    }
    result = chars.join('')
  }

  // Clamp completed numeric ranges (e.g. IPv4 0..255)
  if (!isDateOrTime.value && numericGroups.length > 0) {
    const chars = result.split('')
    numericGroups.forEach((grp, idx) => {
      const range = props.ranges[idx]
      if (!range) return
      if (result.length >= grp.start + grp.length) {
        const slice = chars.slice(grp.start, grp.start + grp.length).join('')
        let num = Number(slice)
        if (!Number.isNaN(num)) {
          num = Math.min(range.to, Math.max(range.from, num))
          const padded = String(num).padStart(grp.length, '0')
          for (let k = 0; k < grp.length; k++) chars[grp.start + k] = padded[k]!
        }
      }
    })
    result = chars.join('')
  }

  const totalTokens = pattern.split('').filter(isMaskToken).length
  const complete = totalTokens > 0 && unmasked.length >= totalTokens

  return { formatted: result, unmasked, complete }
}

const effectiveRadix = computed(() => (props.radix === ',' ? ',' : (props.radix || '.')))

const effectiveThousandsSeparator = computed(() => {
  const sep = props.thousandsSeparator ?? ''
  if (!sep) return ''
  // Never allow thousandsSeparator and radix to be identical
  if (sep === effectiveRadix.value) {
    return effectiveRadix.value === ',' ? '.' : ','
  }
  return sep
})

/** Format numeric value with thousandsSeparator, radix, scale, min/max, prefix, suffix */
const formatNumberValue = (rawInput: string, onBlur = false): { formatted: string; unmasked: string } => {
  let str = rawInput
  if (props.prefix && str.startsWith(props.prefix)) {
    str = str.slice(props.prefix.length)
  }
  if (props.suffix && str.endsWith(props.suffix)) {
    str = str.slice(0, str.length - props.suffix.length)
  }

  const allowNegative = props.min === undefined || props.min < 0
  const isNeg = allowNegative && str.trim().startsWith('-')
  if (isNeg) str = str.replace('-', '')

  // Keep only digits and radix
  const radix = effectiveRadix.value
  const thouSep = effectiveThousandsSeparator.value
  const escapedRadix = radix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const allowedRegex = props.scale > 0 ? new RegExp(`[^0-9${escapedRadix}]`, 'g') : /[^0-9]/g
  str = str.replace(allowedRegex, '')

  if (!str) {
    return isNeg && !onBlur
      ? { formatted: `${props.prefix}-${props.suffix}`, unmasked: '-' }
      : { formatted: '', unmasked: '' }
  }

  const parts = props.scale > 0 ? str.split(radix) : [str]
  let intPart = (parts[0] || '').replace(/^0+(?=\d)/, '') || '0'
  let fracPart = parts.length > 1 ? parts.slice(1).join('').slice(0, props.scale) : ''
  const hasTrailingRadix = props.scale > 0 && parts.length > 1

  // Clamp against min / max
  const numericVal = Number(`${isNeg ? '-' : ''}${intPart}${fracPart ? '.' + fracPart : ''}`)
  if (!Number.isNaN(numericVal)) {
    if (props.max !== undefined && numericVal > props.max) {
      const clamped = props.scale > 0 ? props.max.toFixed(props.scale) : String(Math.trunc(props.max))
      const [ci, cf = ''] = clamped.replace('-', '').split('.')
      intPart = ci || '0'
      fracPart = cf
    } else if (onBlur && props.min !== undefined && numericVal < props.min) {
      const clamped = props.scale > 0 ? props.min.toFixed(props.scale) : String(Math.trunc(props.min))
      const [ci, cf = ''] = clamped.replace('-', '').split('.')
      intPart = ci || '0'
      fracPart = cf
    }
  }

  if (onBlur && props.padFractionalZeros && props.scale > 0) {
    fracPart = fracPart.padEnd(props.scale, '0')
  }

  const groupedInt = thouSep
    ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thouSep)
    : intPart

  const sign = isNeg && !(onBlur && props.min !== undefined && props.min >= 0) ? '-' : ''
  const decimalStr = (fracPart || (hasTrailingRadix && !onBlur)) ? `${radix}${fracPart}` : ''
  const formatted = `${props.prefix}${sign}${groupedInt}${decimalStr}${props.suffix}`
  const unmasked = `${sign}${intPart}${fracPart ? '.' + fracPart : ''}`

  return { formatted, unmasked }
}

const internalValue = ref('')

const syncFromModel = (val: string | number | null | undefined) => {
  const str = val === null || val === undefined ? '' : String(val)
  if (!str) {
    internalValue.value = ''
    return
  }
  if (props.type === 'number') {
    const radix = effectiveRadix.value
    const normalized = (typeof val === 'number' && radix !== '.' && str.includes('.'))
      ? str.replace('.', radix)
      : str
    internalValue.value = formatNumberValue(normalized, true).formatted
  } else if (activePattern.value) {
    internalValue.value = applyPatternMask(str).formatted
  } else {
    internalValue.value = str
  }
}

watch(() => props.modelValue, (val) => {
  const str = val === null || val === undefined ? '' : String(val)
  if (str !== internalValue.value) {
    syncFromModel(val)
  }
}, { immediate: true })

const displayValue = computed(() => {
  if (props.type === 'number' || !props.showMask || !activePattern.value) {
    return internalValue.value
  }
  if (!internalValue.value && !isFocused.value) {
    return ''
  }
  const pat = activePattern.value
  let out = internalValue.value
  for (let i = out.length; i < pat.length; i++) {
    out += isMaskToken(pat[i]!) ? props.slotChar : pat[i]!
  }
  return out
})

const setCaret = (pos: number) => {
  nextTick(() => {
    const el = inputRef.value
    if (el && document.activeElement === el) {
      el.setSelectionRange(pos, pos)
    }
  })
}

const handleInput = (e: Event) => {
  const el = e.target as HTMLInputElement
  const raw = el.value

  if (props.type === 'number') {
    const { formatted, unmasked } = formatNumberValue(raw, false)
    internalValue.value = formatted
    el.value = formatted
    emit('update:modelValue', formatted)
    emit('update:unmasked', unmasked)
    if (props.suffix && formatted.endsWith(props.suffix)) {
      setCaret(formatted.length - props.suffix.length)
    }
    return
  }

  const { formatted, unmasked, complete } = applyPatternMask(raw)
  internalValue.value = formatted
  el.value = displayValue.value
  emit('update:modelValue', formatted)
  emit('update:unmasked', unmasked)
  if (complete) emit('complete', formatted)
  setCaret(formatted.length)
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Backspace' && props.type !== 'number' && internalValue.value.length > 0) {
    const el = inputRef.value
    if (!el || el.selectionStart !== el.selectionEnd) return
    const pat = activePattern.value
    if (!pat) return
    // If deleting trailing literal characters, pop back to the last token character
    let end = internalValue.value.length
    if (el.selectionStart === end || (props.showMask && (el.selectionStart ?? 0) >= end)) {
      e.preventDefault()
      while (end > 0 && !isMaskToken(pat[end - 1]!)) {
        end--
      }
      if (end > 0) end--
      while (end > 0 && !isMaskToken(pat[end - 1]!)) {
        end--
      }
      const nextRaw = internalValue.value.slice(0, end)
      const { formatted, unmasked } = applyPatternMask(nextRaw)
      internalValue.value = formatted
      emit('update:modelValue', formatted)
      emit('update:unmasked', unmasked)
      setCaret(formatted.length)
    }
  }
}

const handleFocus = () => {
  isFocused.value = true
  if (props.showMask && props.type !== 'number') {
    setCaret(internalValue.value.length)
  } else if (props.type === 'number' && props.suffix && internalValue.value.endsWith(props.suffix)) {
    setCaret(internalValue.value.length - props.suffix.length)
  }
}

const handleBlur = (e: FocusEvent) => {
  isFocused.value = false
  if (props.type === 'number' && internalValue.value) {
    const { formatted, unmasked } = formatNumberValue(internalValue.value, true)
    internalValue.value = formatted
    emit('update:modelValue', formatted)
    emit('update:unmasked', unmasked)
  }
  emit('blur', e)
}
</script>

