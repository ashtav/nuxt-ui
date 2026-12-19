<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiPopover</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiPopover /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-3xl">
        Interactive floating panel anchored to a trigger element via <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">@floating-ui/dom</code> with automatic viewport flip/shift, directional arrow, click or hover triggers, and support for rich mini-forms inside.
      </p>
    </div>

    <!-- Showcase Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 1. Quick Filter Mini-Form -->
      <DocExampleCard
        title="1. Quick Filter Mini-Form"
        description="Embed form inputs, sliders, or toggles inside a compact popover without opening a full modal."
        :code="codes.filter"
      >
        <div class="flex flex-wrap items-center gap-3">
          <UiPopover
            title="Filter Results"
            description="Adjust price cap and availability."
            placement="bottom-start"
            width="w-80"
          >
            <UiButton variant="outline" icon="filter" size="sm">
              Filters ({{ activeFilterCount }})
            </UiButton>
            <template #content="{ close }">
              <div class="space-y-4">
                <FormSlider v-model="filter.maxPrice" label="Max Budget ($)" :min="50" :max="1000" :step="50" />
                <FormSwitch v-model="filter.inStockOnly" label="In-stock items only" size="sm" />
                <div class="flex items-center justify-end gap-2 pt-2 border-t border-theme-border">
                  <UiButton size="xs" variant="ghost" @click="filter.maxPrice = 500; filter.inStockOnly = false">
                    Reset
                  </UiButton>
                  <UiButton size="xs" variant="primary" @click="close(); toast.success('Filters applied')">
                    Apply
                  </UiButton>
                </div>
              </div>
            </template>
          </UiPopover>
        </div>
      </DocExampleCard>

      <!-- 2. Share Link Box -->
      <DocExampleCard
        title="2. Share Link & Access Control"
        description="Click-triggered share panel with copyable input and permission switch."
        :code="codes.share"
      >
        <UiPopover title="Share Document" placement="bottom" width="w-80">
          <UiButton variant="primary" icon="share-01" size="sm">Share</UiButton>
          <template #content>
            <div class="space-y-3">
              <div class="flex items-center gap-2">
                <FormInput v-model="shareUrl" readonly class="flex-1" />
                <UiButton size="sm" variant="secondary" icon="copy-01" @click="copyShareLink" />
              </div>
              <FormSwitch
                v-model="isPublicLink"
                label="Anyone with the link can view"
                size="sm"
              />
            </div>
          </template>
        </UiPopover>
      </DocExampleCard>

      <!-- 3. Inline Delete Confirmation -->
      <DocExampleCard
        title="3. Inline Confirmation"
        description="Lightweight inline confirmation near the destructive button instead of a center confirm dialog."
        :code="codes.confirm"
      >
        <UiPopover placement="top" width="w-64">
          <UiButton variant="danger" icon="delete-02" size="sm">Delete Item</UiButton>
          <template #content="{ close }">
            <div class="space-y-3">
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Are you sure you want to delete this item? This action cannot be undone.
              </p>
              <div class="flex items-center justify-end gap-2">
                <UiButton size="xs" variant="ghost" @click="close()">Cancel</UiButton>
                <UiButton size="xs" variant="danger" @click="close(); toast.error('Item deleted')">
                  Confirm
                </UiButton>
              </div>
            </div>
          </template>
        </UiPopover>
      </DocExampleCard>

      <!-- 4. Placements & Hover Trigger -->
      <DocExampleCard
        title="4. Placements & Hover Profile Card"
        description="Supports top, right, bottom, left placements and trigger=&quot;hover&quot;."
        :code="codes.hover"
      >
        <div class="flex flex-wrap items-center gap-3">
          <UiPopover trigger="hover" placement="top" width="w-64">
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-theme-border bg-slate-50 dark:bg-theme-app cursor-pointer">
              <UiAvatar name="John Doe" src="https://i.pravatar.cc/120?img=12" size="xs" />
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">@johndoe</span>
            </div>
            <template #content>
              <div class="flex items-start gap-3">
                <UiAvatar name="John Doe" src="https://i.pravatar.cc/120?img=12" size="md" />
                <div class="min-w-0">
                  <div class="text-sm font-bold text-slate-900 dark:text-white">John Doe</div>
                  <div class="text-xs text-slate-500 dark:text-slate-400">Product Engineer</div>
                  <UiBadge color="emerald" size="xs" class="mt-2">Online</UiBadge>
                </div>
              </div>
            </template>
          </UiPopover>

          <UiPopover placement="right" width="w-56">
            <UiButton variant="outline" size="sm">Right Placement</UiButton>
            <template #content>
              <p class="text-xs text-slate-600 dark:text-slate-300">
                Automatically flips if there isn't enough space on the right.
              </p>
            </template>
          </UiPopover>
        </div>
      </DocExampleCard>
    </div>

    <!-- API Reference -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Slot</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">v-model:open</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">undefined</td><td class="px-4 py-3">Optional controlled open state.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">trigger</td><td class="px-4 py-3 font-mono text-slate-500">'click' | 'hover'</td><td class="px-4 py-3 font-mono text-slate-500">'click'</td><td class="px-4 py-3">Interaction mode used to open the popover.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">placement</td><td class="px-4 py-3 font-mono text-slate-500">Placement</td><td class="px-4 py-3 font-mono text-slate-500">'bottom'</td><td class="px-4 py-3">Preferred Floating UI placement (top, bottom, left, right, *-start, *-end).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">width / offset / arrow</td><td class="px-4 py-3 font-mono text-slate-500">string / number / boolean</td><td class="px-4 py-3 font-mono text-slate-500">'w-72' / 10 / true</td><td class="px-4 py-3">Tailwind width class, gap distance in px, and directional arrow visibility.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">title / description</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Optional header title and subtitle rendered above #content.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#default / #content</td><td class="px-4 py-3 font-mono text-slate-500">slots</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Trigger slot (<code class="font-mono">{ open, toggle, close }</code>) and panel body (<code class="font-mono">{ close }</code>).</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiPopover Showcase' })

const filter = reactive({
  maxPrice: 500,
  inStockOnly: false
})

const activeFilterCount = computed(() => {
  let count = 0
  if (filter.maxPrice !== 500) count++
  if (filter.inStockOnly) count++
  return count
})

const shareUrl = ref('https://nuxt-ui.dev/shared/q4-report')
const isPublicLink = ref(true)

const copyShareLink = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    toast.success('Link copied to clipboard!')
  } catch {
    toast.info('Link ready to copy')
  }
}

const codes = {
  filter: `<UiPopover title="Filter Results" placement="bottom-start" width="w-80">
  <UiButton variant="outline" icon="filter" size="sm">Filters</UiButton>
  <template #content="{ close }">
    <FormSlider v-model="maxPrice" label="Max Budget" :min="50" :max="1000" />
    <UiButton size="xs" variant="primary" @click="close()">Apply</UiButton>
  </template>
</UiPopover>`,
  share: `<UiPopover title="Share Document" width="w-80">
  <UiButton variant="primary" icon="share-01" size="sm">Share</UiButton>
  <template #content>
    <FormInput v-model="shareUrl" readonly />
    <FormSwitch v-model="isPublic" label="Anyone with link can view" />
  </template>
</UiPopover>`,
  confirm: `<UiPopover placement="top" width="w-64">
  <UiButton variant="danger" size="sm">Delete Item</UiButton>
  <template #content="{ close }">
    <p class="text-xs">Delete this item?</p>
    <UiButton size="xs" variant="danger" @click="close()">Confirm</UiButton>
  </template>
</UiPopover>`,
  hover: `<UiPopover trigger="hover" placement="top" width="w-64">
  <span>@johndoe</span>
  <template #content>
    <div class="font-bold">John Doe</div>
  </template>
</UiPopover>`
}
</script>

