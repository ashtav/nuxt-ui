<template>
  <div
    role="group"
    class="ui-button-group"
    :class="[
      orientation === 'vertical'
        ? 'inline-flex flex-col ui-button-group--vertical'
        : 'inline-flex flex-row items-center ui-button-group--horizontal',
      block ? 'w-full flex' : ''
    ]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  /** Layout direction of the grouped buttons */
  orientation?: 'horizontal' | 'vertical'
  /** Stretch group to full container width */
  block?: boolean
}>(), {
  orientation: 'horizontal',
  block: false
})
</script>

<style scoped>
/* Horizontal attached buttons: collapse inner radii & borders */
.ui-button-group--horizontal :deep(> *:not(:first-child)) {
  margin-left: -1px;
}

.ui-button-group--horizontal :deep(> *:not(:first-child)),
.ui-button-group--horizontal :deep(> *:not(:first-child) button) {
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0 !important;
}

.ui-button-group--horizontal :deep(> *:not(:last-child)),
.ui-button-group--horizontal :deep(> *:not(:last-child) button) {
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
}

/* Vertical attached buttons */
.ui-button-group--vertical :deep(> *:not(:first-child)) {
  margin-top: -1px;
}

.ui-button-group--vertical :deep(> *:not(:first-child)),
.ui-button-group--vertical :deep(> *:not(:first-child) button) {
  border-top-left-radius: 0 !important;
  border-top-right-radius: 0 !important;
}

.ui-button-group--vertical :deep(> *:not(:last-child)),
.ui-button-group--vertical :deep(> *:not(:last-child) button) {
  border-bottom-left-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
}

/* Elevate hovered/focused item above siblings so borders & focus rings are crisp */
.ui-button-group :deep(> *:hover),
.ui-button-group :deep(> *:focus-within) {
  position: relative;
  z-index: 10;
}

/* Full width block mode */
.ui-button-group.w-full :deep(> *) {
  flex: 1 1 0%;
}
</style>

