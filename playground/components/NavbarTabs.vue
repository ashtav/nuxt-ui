<template>
  <UiTabs
    v-if="!isMobile"
    v-model="modelValue"
    :options="options"
    :variant="variant"
    :truncate="truncate"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
import type { NavbarTabOption } from '../composables/useNavbarTabs'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  options: NavbarTabOption[]
  variant?: 'pill' | 'underline'
  truncate?: boolean
  mobileVariant?: 'pill' | 'underline'
  mobileTruncate?: boolean
}>(), {
  variant: 'pill',
  truncate: true,
  mobileVariant: 'underline',
  mobileTruncate: false
})

const modelValue = defineModel<string>({ required: true })
const isMobile = useIsMobileBreakpoint()

useNavbarTabs(modelValue, () => props.options, {
  variant: props.mobileVariant,
  truncate: props.mobileTruncate,
  mobileOnly: true
})
</script>

