import { computed, onBeforeUnmount, onMounted, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

export interface NavbarTabOption {
  label?: string
  value: string
  icon?: string
  tooltip?: string
  badge?: boolean | number | string
  count?: number | string
}

export interface NavbarTabsConfig {
  variant?: 'pill' | 'underline'
  truncate?: boolean
  mobileOnly?: boolean
}

let ownerSeq = 0

// Singleton matchMedia listener (fires only when crossing 768px)
const isMobileRef = ref(false)
let mediaInitialized = false

export const useIsMobileBreakpoint = () => {
  onMounted(() => {
    if (!import.meta.client || mediaInitialized) return
    mediaInitialized = true
    const mq = window.matchMedia('(max-width: 767px)')
    isMobileRef.value = mq.matches
    mq.addEventListener('change', (e) => {
      isMobileRef.value = e.matches
    })
  })

  return isMobileRef
}

export const useNavbarTabsState = () => {
  const options = useState<NavbarTabOption[]>('playground-navbar-tabs-options', () => [])
  const active = useState<string>('playground-navbar-tabs-active', () => '')
  const variant = useState<'pill' | 'underline'>('playground-navbar-tabs-variant', () => 'underline')
  const truncate = useState<boolean>('playground-navbar-tabs-truncate', () => true)
  const mobileOnly = useState<boolean>('playground-navbar-tabs-mobile-only', () => false)
  const ownerId = useState<number>('playground-navbar-tabs-owner', () => 0)

  const isMobile = useIsMobileBreakpoint()
  const hasTabs = computed(() => options.value.length > 0)

  return {
    options,
    active,
    variant,
    truncate,
    mobileOnly,
    ownerId,
    isMobile,
    hasTabs
  }
}

export const useNavbarTabs = (
  activeTab: Ref<string>,
  tabOptions: MaybeRefOrGetter<NavbarTabOption[]>,
  config: NavbarTabsConfig = {}
) => {
  const state = useNavbarTabsState()
  const myId = ++ownerSeq

  state.ownerId.value = myId
  state.variant.value = config.variant ?? 'underline'
  state.truncate.value = config.truncate ?? true
  state.mobileOnly.value = config.mobileOnly ?? false

  watch(
    () => toValue(tabOptions),
    (next) => {
      if (state.ownerId.value === myId) {
        state.options.value = next ? [...next] : []
      }
    },
    { immediate: true, deep: true }
  )

  watch(
    activeTab,
    (val) => {
      if (state.ownerId.value === myId && state.active.value !== val) {
        state.active.value = val
      }
    },
    { immediate: true }
  )

  watch(
    state.active,
    (val) => {
      if (state.ownerId.value === myId && activeTab.value !== val) {
        activeTab.value = val
      }
    }
  )

  onBeforeUnmount(() => {
    if (state.ownerId.value === myId) {
      state.options.value = []
      state.active.value = ''
      state.mobileOnly.value = false
      state.ownerId.value = 0
    }
  })
}
