<template>
  <div
    class="min-h-screen bg-slate-50 dark:bg-theme-app text-slate-900 dark:text-slate-100 transition-colors duration-200">
    <!-- Sidebar Component -->
    <Sidebar :isOpen="isSidebarOpen" @close="isSidebarOpen = false" />

    <!-- Main Content Wrapper (shifts when sidebar is expanded/minimized) -->
    <div class="flex flex-col min-h-screen pt-16 transition-all duration-300"
      :class="isMinimized ? 'md:pl-[4.7rem]' : 'md:pl-64'">
      <!-- Top Navbar (Fixed so it stays visible when UiModal locks body scroll) -->
      <header
        class="fixed top-0 right-0 left-0 z-30 h-16 border-b border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card px-4 sm:px-6 flex items-center justify-between gap-3 transition-all duration-300"
        :class="isMinimized ? 'md:left-[4.7rem]' : 'md:left-64'">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <!-- Mobile Menu Toggle Button -->
          <button @click="isSidebarOpen = true"
            class="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover cursor-pointer shrink-0"
            aria-label="Open Sidebar">
            <Icon name="menu-02" class="text-xl" />
          </button>

          <!-- Current Breadcrumb -->
          <div class="flex items-center gap-2 text-sm font-medium min-w-0 flex-1">
            <NuxtLink to="/" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0">
              Templates
            </NuxtLink>
            <span class="text-slate-300 dark:text-slate-600 shrink-0">/</span>
            <span class="text-slate-800 dark:text-white truncate">
              {{ pageTitle }}
            </span>
          </div>
        </div>

        <!-- Right Action Controls -->
        <div class="flex items-center gap-2.5 shrink-0">
          <!-- Quick Search Trigger (Portal-style div, opens CommandSearchModal) -->
          <div role="button" tabindex="0" @click="isSearchModalOpen = true"
            @keydown.enter.space.prevent="isSearchModalOpen = true"
            class="flex items-center justify-center md:justify-between w-9 h-9 md:w-48 lg:w-60 px-0 md:px-2.5 rounded-lg text-slate-500 dark:text-slate-400 bg-transparent md:bg-slate-50 dark:md:bg-theme-input border border-transparent md:border-slate-200 dark:md:border-theme-border hover:bg-slate-100 dark:hover:bg-theme-hover md:hover:border-slate-300 dark:md:hover:border-slate-600 transition-colors duration-150 cursor-pointer select-none shrink-0"
            title="Search pages & components (Ctrl + K / Alt + S)" aria-label="Search pages and components">
            <div class="flex items-center gap-2 min-w-0">
              <Icon name="search-01" class="text-slate-500 dark:text-slate-400 shrink-0" size="md" />
              <span class="hidden md:inline text-xs truncate">Search...</span>
            </div>
            <kbd
              class="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:text-slate-400 bg-white dark:bg-theme-card border border-slate-200 dark:border-theme-border rounded shadow-2xs leading-none shrink-0">
              Ctrl K
            </kbd>
          </div>

          <div class="hidden md:flex items-center gap-1.5">
            <UiButton variant="ghost" size="sm" :icon="isDark ? 'sun-01' : 'moon-02'" @click="toggleTheme"
              tooltip="Toggle Light / Dark Mode" tooltip-position="bottom">
              {{ isDark ? 'Light' : 'Dark' }}
            </UiButton>

            <UiButton variant="ghost" size="sm" icon="settings-02" class="!px-2" aria-label="Open theme settings" @click="isThemeSettingsOpen = true"
              tooltip="Theme Settings" tooltip-position="bottom" />
          </div>

          <!-- Divider -->
          <div class="hidden sm:block h-5 w-px bg-theme-border mx-0.5" />

          <!-- Profile Dropdown -->
          <UiDropdownMenu :options="profileMenuOptions" align="right" width="w-60" teleport>
            <template #default="{ open }">
              <button
                type="button"
                aria-label="Open profile menu"
                class="flex items-center gap-2 p-1 lg:pr-2 rounded-full transition-colors cursor-pointer select-none"
                :class="open ? 'bg-slate-100 dark:bg-theme-hover' : 'hover:bg-slate-100 dark:hover:bg-theme-hover'"
              >
                <UiAvatar name="John Doe" size="sm" status="online" />
                <span class="hidden lg:inline text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[100px] truncate">
                  John Doe
                </span>
                <Icon
                  name="arrow-down-01"
                  class="hidden lg:inline text-xs text-slate-400 transition-transform duration-150"
                  :class="open ? 'rotate-180' : ''"
                />
              </button>
            </template>

            <template #header="{ close }">
              <button
                type="button"
                @click="close(); navigateTo('/templates/profile')"
                class="flex w-[calc(100%+1rem)] -mx-2 -my-1.5 items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-theme-hover transition-colors text-left cursor-pointer"
              >
                <UiAvatar name="John Doe" size="md" status="online" />
                <div class="min-w-0 flex-1">
                  <div class="text-xs font-bold text-slate-900 dark:text-white truncate">John Doe</div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">john.doe@example.com</div>
                </div>
              </button>
            </template>
          </UiDropdownMenu>
        </div>
      </header>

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
const { isDark, radius, toggleTheme, setRadius } = useTheme()
const { isMinimized } = useSidebar()

const isSidebarOpen = ref(false)
const isThemeSettingsOpen = ref(false)
const isSearchModalOpen = ref(false)

const profileMenuOptions = useProfileMenu({
  openThemeSettings: () => { isThemeSettingsOpen.value = true },
  openSearchModal: () => { isSearchModalOpen.value = true }
})

const triggerSearch = () => {
  if (import.meta.client) {
    window.dispatchEvent(new CustomEvent('playground:focus-search'))
  }
}

const radiusPresets = [
  { label: '0', value: '0px' },
  { label: 'SM', value: '0.35rem' },
  { label: 'MD', value: '0.55rem' },
  { label: 'LG', value: '0.85rem' }
]

const pageTitle = computed(() => (route.meta.title as string) || 'Template')
</script>
