<template>
  <header
    class="transition-all duration-300"
    :class="[
      fixed ? 'fixed top-0 right-0 left-0' : 'relative w-full',
      fixed && leftClass ? leftClass : '',
      blur ? 'bg-white/85 dark:bg-theme-card/85 backdrop-blur-md' : 'bg-white dark:bg-theme-card'
    ]"
    :style="fixed ? { zIndex: Number(zIndex) } : undefined"
  >
    <!-- Primary Top Bar (64px total including bottom hairline border) -->
    <div
      class="h-16 px-4 sm:px-6 flex items-center justify-between gap-3"
      :class="bordered ? 'border-b border-slate-200 dark:border-theme-border' : ''"
    >
      <!-- Leading + Title / Breadcrumb -->
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <slot name="leading">
          <button
            v-if="showMenuButton"
            type="button"
            aria-label="Toggle navigation menu"
            @click="emit('menu-click')"
            class="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-theme-hover cursor-pointer shrink-0 transition-colors"
          >
            <Icon :name="leadingIcon" class="text-xl" />
          </button>
        </slot>

        <slot name="title" :title="title" :root-label="rootLabel">
          <div v-if="rootLabel || title" class="flex items-center gap-2 text-sm font-medium min-w-0 flex-1">
            <template v-if="rootLabel">
              <NuxtLink
                :to="rootTo"
                class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
              >
                {{ rootLabel }}
              </NuxtLink>
              <span v-if="title" class="text-slate-300 dark:text-slate-600 shrink-0">/</span>
            </template>
            <span v-if="title" class="text-slate-800 dark:text-white truncate" :class="titleClass">
              {{ title }}
            </span>
          </div>
        </slot>
      </div>

      <!-- Right Actions Slot -->
      <div v-if="$slots.actions" class="flex items-center gap-2.5 shrink-0">
        <slot name="actions" />
      </div>
    </div>

    <!-- Optional Tabs Strip -->
    <div
      v-if="tabs && tabs.length > 0"
      class="min-w-0 overflow-hidden"
      :class="[
        bordered ? 'border-b border-slate-200 dark:border-theme-border' : '',
        tabsVariant === 'pill' ? 'py-2' : '',
        (tabsTruncate || !tabsFullBleed) ? 'px-4 sm:px-6' : ''
      ]"
    >
      <UiTabs
        v-model="activeTab"
        :options="tabs"
        :variant="tabsVariant"
        :truncate="tabsTruncate"
        :bordered="false"
        :class="(!tabsTruncate && tabsFullBleed) ? 'px-4 sm:px-6' : ''"
      />
    </div>

    <!-- Optional Bottom Slot -->
    <div v-if="$slots.bottom">
      <slot name="bottom" />
    </div>
  </header>
</template>

<script setup lang="ts">
export interface NavbarTab {
  label?: string
  value: string
  icon?: string
  tooltip?: string
  badge?: boolean | number | string
  count?: number | string
}

interface Props {
  title?: string
  titleClass?: string
  rootLabel?: string
  rootTo?: string
  showMenuButton?: boolean
  leadingIcon?: string
  fixed?: boolean
  leftClass?: string
  zIndex?: string | number
  bordered?: boolean
  blur?: boolean
  tabs?: NavbarTab[]
  tabsVariant?: 'pill' | 'underline'
  tabsTruncate?: boolean
  tabsFullBleed?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '',
  titleClass: '',
  rootLabel: '',
  rootTo: '/',
  showMenuButton: true,
  leadingIcon: 'menu-02',
  fixed: true,
  leftClass: '',
  zIndex: 30,
  bordered: true,
  blur: false,
  tabs: () => [],
  tabsVariant: 'underline',
  tabsTruncate: true,
  tabsFullBleed: true
})

const emit = defineEmits<{
  (e: 'menu-click'): void
}>()

const activeTab = defineModel<string>('tab', { default: '' })
</script>

