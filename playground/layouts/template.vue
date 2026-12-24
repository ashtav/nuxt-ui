<template>
  <div
    class="min-h-screen bg-slate-50 dark:bg-theme-app text-slate-900 dark:text-slate-100 transition-colors duration-200">
    <!-- Sidebar Component -->
    <Sidebar :isOpen="isSidebarOpen" @close="isSidebarOpen = false" />

    <!-- Main Content Wrapper (shifts when sidebar is expanded/minimized) -->
    <div class="flex flex-col min-h-screen transition-all duration-300"
      :class="[
        isMinimized ? 'md:pl-[4.7rem]' : 'md:pl-64',
        hasTabs ? (tabsMobileOnly ? 'pt-[6.3125rem] md:pt-16' : 'pt-[6.3125rem]') : 'pt-16'
      ]">
      <!-- Top Navbar -->
      <Navbar
        root-label="Templates"
        :page-title="pageTitle"
        @open-sidebar="isSidebarOpen = true"
        @open-search="isSearchModalOpen = true"
        @open-theme-settings="isThemeSettingsOpen = true"
      />

      <!-- Theme Customizer Right Drawer -->
      <ThemeSettingsDrawer v-model:open="isThemeSettingsOpen" />

      <!-- Quick Command Search Modal -->
      <CommandSearchModal v-model:open="isSearchModalOpen" />

      <!-- Full-Width Main Body Content Area (UiPageContainer handles inner padding) -->
      <main class="flex-1 w-full">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const route = useRoute()
const { isMinimized } = useSidebar()
const { hasTabs, mobileOnly: tabsMobileOnly } = useNavbarTabsState()

const isSidebarOpen = ref(false)
const isThemeSettingsOpen = ref(false)
const isSearchModalOpen = ref(false)

const pageTitle = computed(() => (route.meta.title as string) || 'Template')
</script>
