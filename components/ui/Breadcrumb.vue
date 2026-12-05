<template>
  <nav aria-label="Breadcrumb" class="flex items-center flex-wrap gap-1.5 text-xs">
    <template v-for="(item, idx) in items" :key="idx">
      <Icon
        v-if="idx > 0"
        :name="separatorIcon"
        class="text-[11px] text-slate-400 dark:text-slate-600 shrink-0"
      />

      <NuxtLink
        v-if="item.to && idx < items.length - 1"
        :to="item.to"
        class="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors"
      >
        <Icon v-if="item.icon" :name="item.icon" class="text-xs shrink-0" />
        <span>{{ item.label }}</span>
      </NuxtLink>

      <span
        v-else
        class="inline-flex items-center gap-1.5 font-semibold"
        :class="idx === items.length - 1 ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'"
        :aria-current="idx === items.length - 1 ? 'page' : undefined"
      >
        <Icon v-if="item.icon" :name="item.icon" class="text-xs shrink-0" />
        <span>{{ item.label }}</span>
      </span>
    </template>
  </nav>
</template>

<script setup lang="ts">
export interface BreadcrumbItem {
  label: string
  to?: string
  icon?: string
}

withDefaults(defineProps<{
  items: BreadcrumbItem[]
  separatorIcon?: string
}>(), {
  separatorIcon: 'arrow-right-01'
})
</script>

