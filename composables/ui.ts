import { reactive } from 'vue'

export type ConfirmType = 'primary' | 'secondary' | 'success' | 'warning' | 'danger'

export interface ConfirmOptions {
    title?: string
    message?: string
    cancelText?: string
    confirmText?: string
    /** @deprecated Use `cancelText` instead */
    textCancel?: string
    textConfirm?: string
    /** Warna tombol confirm. Default: 'danger' */
    type?: ConfirmType
    onConfirm?: (value: string, checked?: boolean) => void | Promise<void>
    onCancel?: () => void
    /**
     * Kalau diisi, user WAJIB mengetik teks ini persis sama sebelum tombol
     * confirm aktif. Contoh: minta user mengetik nama resource sebelum hapus.
     */
    confirmValue?: string
    /** Label/instruksi di atas input type-to-confirm. Kalau kosong, dibuat otomatis. */
    confirmValueLabel?: string
    /** Placeholder input type-to-confirm. */
    confirmValuePlaceholder?: string
    /** Default true (huruf besar/kecil harus sama persis) */
    caseSensitiveConfirmValue?: boolean
    /** Tampilkan text input bebas (misal untuk isi alasan) */
    promptInput?: boolean
    /** Mode input untuk promptInput: 'input' (default) atau 'textarea' */
    inputMode?: 'input' | 'textarea'
    /** Label di atas input bebas */
    promptInputLabel?: string
    /** Placeholder input bebas */
    promptInputPlaceholder?: string
    isAlert?: boolean
    /** Tampilkan checkbox opsional */
    checkbox?: boolean
    checkboxLabel?: string
    checkboxDefault?: boolean
}

interface ConfirmState {
    open: boolean
    title: string
    message: string
    textCancel: string
    textConfirm: string
    type: ConfirmType
    confirmValue?: string
    confirmValueLabel?: string
    confirmValuePlaceholder?: string
    caseSensitiveConfirmValue: boolean
    typedValue: string
    loading: boolean
    onConfirm?: (value: string, checked?: boolean) => void | Promise<void>
    onCancel?: () => void
    resolve?: (value: boolean) => void
    promptInput: boolean
    inputMode: 'input' | 'textarea'
    promptInputLabel?: string
    promptInputPlaceholder?: string
    isAlert: boolean
    checkbox: boolean
    checkboxLabel?: string
    checkboxValue: boolean
}

export const confirmState = reactive<ConfirmState>({
    open: false,
    title: 'Are you sure?',
    message: '',
    textCancel: 'Cancel',
    textConfirm: 'Confirm',
    type: 'danger',
    confirmValue: undefined,
    confirmValueLabel: undefined,
    confirmValuePlaceholder: undefined,
    caseSensitiveConfirmValue: true,
    typedValue: '',
    loading: false,
    onConfirm: undefined,
    onCancel: undefined,
    resolve: undefined,
    promptInput: false,
    inputMode: 'input',
    promptInputLabel: undefined,
    promptInputPlaceholder: undefined,
    isAlert: false,
    checkbox: false,
    checkboxLabel: undefined,
    checkboxValue: false
})

/**
 * Panggil dari mana saja: komponen, composable, store, dll.
 *
 * ui.confirm({ title, message, onConfirm })
 *
 * Bisa juga di-await untuk gaya promise:
 *   const confirmed = await ui.confirm({ title: 'Yakin?' })
 *   if (confirmed) { ... }
 */
function confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
        confirmState.title = options.title ?? 'Are you sure?'
        confirmState.message = options.message ?? ''
        confirmState.textCancel = options.cancelText ?? options.textCancel ?? 'Cancel'
        confirmState.textConfirm = options.confirmText ?? options.textConfirm ?? 'Confirm'
        confirmState.type = options.type ?? 'danger'
        confirmState.confirmValue = options.confirmValue
        confirmState.confirmValueLabel = options.confirmValueLabel
        confirmState.confirmValuePlaceholder = options.confirmValuePlaceholder
        confirmState.caseSensitiveConfirmValue = options.caseSensitiveConfirmValue ?? true
        confirmState.promptInput = options.promptInput ?? false
        confirmState.inputMode = options.inputMode ?? 'input'
        confirmState.promptInputLabel = options.promptInputLabel
        confirmState.promptInputPlaceholder = options.promptInputPlaceholder
        confirmState.typedValue = ''
        confirmState.loading = false
        confirmState.isAlert = false
        confirmState.onConfirm = options.onConfirm
        confirmState.onCancel = options.onCancel
        confirmState.resolve = resolve
        confirmState.checkbox = options.checkbox ?? false
        confirmState.checkboxLabel = options.checkboxLabel
        confirmState.checkboxValue = options.checkboxDefault ?? false
        confirmState.open = true
    })
}

export interface AlertOptions {
    title?: string
    message?: string
    confirmText?: string
    /** @deprecated Use `confirmText` instead */
    textConfirm?: string
    type?: ConfirmType
    onConfirm?: () => void | Promise<void>
}

/**
 * Tampilkan modal alert sederhana dengan satu tombol saja (tanpa tombol Cancel).
 *
 * ui.alert({ title: 'Sukses', message: 'Data berhasil disimpan!', type: 'success' })
 */
function alert(options: AlertOptions): Promise<boolean> {
    return new Promise((resolve) => {
        confirmState.title = options.title ?? 'Notification'
        confirmState.message = options.message ?? ''
        confirmState.textCancel = ''
        confirmState.textConfirm = options.confirmText ?? options.textConfirm ?? 'OK'
        confirmState.type = options.type ?? 'primary'
        confirmState.confirmValue = undefined
        confirmState.confirmValueLabel = undefined
        confirmState.confirmValuePlaceholder = undefined
        confirmState.caseSensitiveConfirmValue = true
        confirmState.promptInput = false
        confirmState.checkbox = false
        confirmState.checkboxLabel = undefined
        confirmState.checkboxValue = false
        confirmState.promptInputLabel = undefined
        confirmState.promptInputPlaceholder = undefined
        confirmState.typedValue = ''
        confirmState.loading = false
        confirmState.isAlert = true
        confirmState.onConfirm = options.onConfirm ? () => options.onConfirm!() : undefined
        confirmState.onCancel = undefined
        confirmState.resolve = resolve
        confirmState.open = true
    })
}

export interface LoadingOptions {
    title?: string
    message?: string
    onCancel?: () => void
}

interface LoadingState {
    open: boolean
    title?: string
    message: string
    onCancel?: () => void
}

export const loadingState = reactive<LoadingState>({
    open: false,
    title: undefined,
    message: '',
    onCancel: undefined
})

function loading(showOrOptions?: boolean | LoadingOptions | string, options: LoadingOptions = {}) {
    if (typeof showOrOptions === 'boolean') {
        if (showOrOptions) {
            loadingState.title = options.title
            loadingState.message = options.message ?? 'Loading...'
            loadingState.onCancel = options.onCancel
            loadingState.open = true
        } else {
            loadingState.open = false
            loadingState.title = undefined
            loadingState.onCancel = undefined
        }
    } else if (typeof showOrOptions === 'string') {
        loadingState.title = options.title
        loadingState.message = showOrOptions
        loadingState.onCancel = options.onCancel
        loadingState.open = true
    } else if (typeof showOrOptions === 'object' && showOrOptions !== null) {
        loadingState.title = showOrOptions.title
        loadingState.message = showOrOptions.message ?? 'Loading...'
        loadingState.onCancel = showOrOptions.onCancel
        loadingState.open = true
    } else {
        loadingState.title = undefined
        loadingState.message = 'Loading...'
        loadingState.onCancel = undefined
        loadingState.open = true
    }
}

function closeLoading() {
    loadingState.open = false
    loadingState.title = undefined
    loadingState.onCancel = undefined
}

export type IntroPlacement = 'top' | 'bottom' | 'left' | 'right' | 'center'

export interface IntroStep {
    /** CSS selector or HTMLElement to highlight. Omit for a centered welcome/summary card. */
    target?: string | HTMLElement | null
    title?: string
    description?: string
    /** Optional Hugeicons icon name displayed next to title */
    icon?: string
    /** Preferred popover placement (auto-flips via @floating-ui/dom) */
    placement?: IntroPlacement
    /** Spotlight padding around target element in px (default: 8) */
    padding?: number
    /** Spotlight corner radius in px (default: 12) */
    radius?: number
    /** Optional async hook executed before entering this step */
    onBeforeEnter?: () => void | Promise<void>
}

export interface IntroOptions {
    steps: IntroStep[]
    initialStep?: number
    closeOnOverlay?: boolean
    keyboard?: boolean
    showProgress?: boolean
    showSkip?: boolean
    nextText?: string
    prevText?: string
    doneText?: string
    skipText?: string
    overlayOpacity?: number
    onStepChange?: (index: number, step: IntroStep) => void
    onComplete?: () => void
    onSkip?: (index: number) => void
}

interface IntroState {
    open: boolean
    steps: IntroStep[]
    currentStep: number
    closeOnOverlay: boolean
    keyboard: boolean
    showProgress: boolean
    showSkip: boolean
    nextText: string
    prevText: string
    doneText: string
    skipText: string
    overlayOpacity: number
    onStepChange?: (index: number, step: IntroStep) => void
    onComplete?: () => void
    onSkip?: (index: number) => void
    resolve?: (completed: boolean) => void
}

export const introState = reactive<IntroState>({
    open: false,
    steps: [],
    currentStep: 0,
    closeOnOverlay: true,
    keyboard: true,
    showProgress: true,
    showSkip: true,
    nextText: 'Next',
    prevText: 'Back',
    doneText: 'Done',
    skipText: 'Skip',
    overlayOpacity: 0.62,
    onStepChange: undefined,
    onComplete: undefined,
    onSkip: undefined,
    resolve: undefined
})

/**
 * Start a guided product tour / feature walkthrough (inspired by intro.js).
 * Resolves `true` if completed, or `false` if skipped/dismissed.
 */
function intro(options: IntroOptions): Promise<boolean> {
    if (introState.open && introState.resolve) {
        introState.resolve(false)
    }
    return new Promise((resolve) => {
        if (!options.steps || options.steps.length === 0) {
            resolve(false)
            return
        }
        introState.steps = options.steps
        introState.currentStep = Math.min(Math.max(0, options.initialStep ?? 0), options.steps.length - 1)
        introState.closeOnOverlay = options.closeOnOverlay ?? true
        introState.keyboard = options.keyboard ?? true
        introState.showProgress = options.showProgress ?? true
        introState.showSkip = options.showSkip ?? true
        introState.nextText = options.nextText ?? 'Next'
        introState.prevText = options.prevText ?? 'Back'
        introState.doneText = options.doneText ?? 'Done'
        introState.skipText = options.skipText ?? 'Skip'
        introState.overlayOpacity = options.overlayOpacity ?? 0.62
        introState.onStepChange = options.onStepChange
        introState.onComplete = options.onComplete
        introState.onSkip = options.onSkip
        introState.resolve = resolve
        introState.open = true
    })
}

function closeIntro(completed = false) {
    if (!introState.open) return
    const currentIndex = introState.currentStep
    const resolve = introState.resolve
    const onComplete = introState.onComplete
    const onSkip = introState.onSkip

    introState.open = false
    introState.resolve = undefined

    if (completed) {
        onComplete?.()
    } else {
        onSkip?.(currentIndex)
    }
    resolve?.(completed)
}

export const ui = {
    confirm,
    alert,
    loading,
    closeLoading,
    intro,
    closeIntro
}

export { confirm, alert, loading, closeLoading, intro, closeIntro }

export const useUi = () => ui

export type { Column, TableColumn, Breakpoint, ColumnHeaderAction } from '../components/Table.vue'
export type { ActiveFilterItem } from '../components/ui/ActiveFilters.vue'
export type { ComboboxOption } from '../components/form/Select.vue'
export type { DropdownItem } from '../components/ui/DropdownMenu.vue'
export type { HeaderAction } from '../components/ui/PageHeader.vue'
export type { ModalAction, ModalTab } from '../components/ui/Modal.vue'
export type { CheckboxOption, CheckboxOption as PillOption } from '../components/form/Checkbox.vue'
export type { RadioOption, RadioOption as RadioPillOption } from '../components/form/Radio.vue'
export type { SliderTick } from '../components/form/Slider.vue'