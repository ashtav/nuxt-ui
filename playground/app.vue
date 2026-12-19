<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>

  <!-- Global Floating Providers -->
  <UiToaster />
  <UiConfirmDialog />
  <UiLoadingOverlay />
  <UiIntro />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

const { initTheme } = useTheme()
const { initSidebar } = useSidebar()

onMounted(() => {
  initTheme()
  initSidebar()
})
</script>

