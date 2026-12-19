<template>
  <div
    class="w-full"
    :class="variant === 'separated'
      ? 'space-y-2.5'
      : 'divide-y divide-slate-200 dark:divide-theme-border rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card overflow-hidden'"
  >
    <div
      v-for="(item, idx) in items"
      :key="getItemKey(item, idx)"
      :class="variant === 'separated'
        ? 'rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card overflow-hidden'
        : ''"
    >
      <button
        type="button"
        :disabled="item.disabled"
        class="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-theme-hover/50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        :aria-expanded="isOpen(getItemKey(item, idx))"
        @click="toggle(getItemKey(item, idx))"
      >
        <span class="flex items-center gap-2.5 min-w-0">
          <Icon v-if="item.icon" :name="item.icon" class="text-base text-theme-primary shrink-0" />
          <span class="text-sm font-semibold text-slate-900 dark:text-white truncate">{{ item.title }}</span>
        </span>
        <Icon
          name="arrow-down-01"
          class="text-sm text-slate-400 transition-transform duration-200 shrink-0"
          :class="isOpen(getItemKey(item, idx)) ? 'rotate-180 text-theme-primary' : ''"
        />
      </button>

      <div
        class="grid transition-all duration-200 ease-out"
        :class="isOpen(getItemKey(item, idx)) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
      >
        <div class="overflow-hidden">
          <div class="px-4 pb-4 pt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            <slot name="item" :item="item" :index="idx" :open="isOpen(getItemKey(item, idx))">
              {{ item.content }}
            </slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

export interface AccordionItem {
  value?: string | number
  title: string
  content?: string
  icon?: string
  disabled?: boolean
}

type AccordionKey = string | number

const props = withDefaults(defineProps<{
  items: AccordionItem[]
  /** Allow multiple panels to be open simultaneously (false = only 1 open at a time) */
  multiple?: boolean
  /** Allow closing the currently open panel in single mode */
  collapsible?: boolean
  /** Initial open key(s) — accepts item `value` OR 0-based numeric `index`, single or array */
  defaultOpen?: AccordionKey | AccordionKey[]
  /** Controlled v-model */
  modelValue?: AccordionKey | AccordionKey[] | null
  /** Visual layout: grouped card or separated cards */
  variant?: 'default' | 'separated'
}>(), {
  multiple: false,
  collapsible: true,
  defaultOpen: () => [],
  modelValue: undefined,
  variant: 'default'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: AccordionKey | AccordionKey[] | null): void
  (e: 'change', openKeys: string[]): void
}>()

const getItemKey = (item: AccordionItem, idx: number): string => {
  return item.value !== undefined && item.value !== null ? String(item.value) : String(idx)
}

const resolveToKeys = (input: AccordionKey | AccordionKey[] | null | undefined): string[] => {
  if (input === undefined || input === null) return []
  const list = Array.isArray(input) ? input : [input]
  const resolved: string[] = []
  for (const entry of list) {
    // Match by explicit item.value first, otherwise by 0-based index
    const byValueIdx = props.items.findIndex(it => it.value !== undefined && String(it.value) === String(entry))
    if (byValueIdx !== -1) {
      resolved.push(getItemKey(props.items[byValueIdx]!, byValueIdx))
    } else if (typeof entry === 'number' && props.items[entry]) {
      resolved.push(getItemKey(props.items[entry]!, entry))
    } else {
      resolved.push(String(entry))
    }
  }
  return props.multiple ? resolved : resolved.slice(0, 1)
}

const openKeys = ref<Set<string>>(
  new Set(resolveToKeys(props.modelValue !== undefined ? props.modelValue : props.defaultOpen))
)

watch(() => props.modelValue, (val) => {
  if (val !== undefined) {
    openKeys.value = new Set(resolveToKeys(val))
  }
}, { deep: true })

watch(() => props.multiple, (isMultiple) => {
  if (!isMultiple && openKeys.value.size > 1) {
    const first = Array.from(openKeys.value)[0]
    openKeys.value = first ? new Set([first]) : new Set()
    emitChange()
  }
})

const isOpen = (key: string) => openKeys.value.has(key)

const emitChange = () => {
  const arr = Array.from(openKeys.value)
  emit('change', arr)
  emit('update:modelValue', props.multiple ? arr : (arr[0] ?? null))
}

const toggle = (key: string) => {
  const next = new Set(openKeys.value)
  if (next.has(key)) {
    if (!props.multiple && !props.collapsible && next.size === 1) return
    next.delete(key)
  } else {
    if (!props.multiple) next.clear()
    next.add(key)
  }
  openKeys.value = next
  emitChange()
}

const openAll = () => {
  if (!props.multiple) return
  openKeys.value = new Set(props.items.filter(i => !i.disabled).map((item, idx) => getItemKey(item, idx)))
  emitChange()
}

const closeAll = () => {
  openKeys.value = new Set()
  emitChange()
}

defineExpose({ openAll, closeAll })
</script>
