<template>
  <UiModal
    :open="open"
    position="right"
    title="Theme"
    description="Appearance, accent color & geometry."
    size="sm"
    :actions="headerActions"
    @update:open="emit('update:open', $event)"
  >
    <div class="space-y-7">
      <!-- 1. Appearance Mode (Visual Mini-Window Cards) -->
      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">Appearance</span>
          <span class="text-[11px] font-medium text-slate-400">{{ isDark ? 'Dark' : 'Light' }}</span>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <!-- Light Mode Card -->
          <button
            type="button"
            @click="setTheme(false)"
            class="group relative rounded-xl p-2.5 text-left border transition-all duration-200 cursor-pointer focus:outline-none"
            :class="!isDark
              ? 'border-theme-primary bg-theme-primary/5 ring-2 ring-theme-primary/15'
              : 'border-theme-border hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/60 dark:bg-theme-app/40'"
          >
            <!-- Mini Light UI Skeleton -->
            <div class="rounded-lg border border-slate-200 bg-white p-2.5 space-y-2 shadow-2xs">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  <span class="w-1.5 h-1.5 rounded-full bg-slate-200" />
                </div>
                <span class="w-2.5 h-2.5 rounded-full bg-theme-primary" />
              </div>
              <div class="space-y-1">
                <div class="h-1.5 w-3/4 rounded-full bg-slate-200" />
                <div class="h-1.5 w-1/2 rounded-full bg-slate-100" />
              </div>
            </div>
            <div class="mt-2 flex items-center justify-between px-0.5">
              <span class="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Icon name="sun-01" class="text-xs text-amber-500" />
                Light
              </span>
              <span
                class="w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors"
                :class="!isDark ? 'bg-theme-primary text-white' : 'border border-slate-300 dark:border-slate-600'"
              >
                <Icon v-if="!isDark" name="tick-02" class="text-[9px]" />
              </span>
            </div>
          </button>

          <!-- Dark Mode Card -->
          <button
            type="button"
            @click="setTheme(true)"
            class="group relative rounded-xl p-2.5 text-left border transition-all duration-200 cursor-pointer focus:outline-none"
            :class="isDark
              ? 'border-theme-primary bg-theme-primary/5 ring-2 ring-theme-primary/15'
              : 'border-theme-border hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/60 dark:bg-theme-app/40'"
          >
            <!-- Mini Dark UI Skeleton -->
            <div class="rounded-lg border border-slate-800 bg-slate-900 p-2.5 space-y-2 shadow-2xs">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-slate-700" />
                  <span class="w-1.5 h-1.5 rounded-full bg-slate-800" />
                </div>
                <span class="w-2.5 h-2.5 rounded-full bg-theme-primary" />
              </div>
              <div class="space-y-1">
                <div class="h-1.5 w-3/4 rounded-full bg-slate-700" />
                <div class="h-1.5 w-1/2 rounded-full bg-slate-800" />
              </div>
            </div>
            <div class="mt-2 flex items-center justify-between px-0.5">
              <span class="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Icon name="moon-02" class="text-xs text-indigo-400" />
                Dark
              </span>
              <span
                class="w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors"
                :class="isDark ? 'bg-theme-primary text-white' : 'border border-slate-300 dark:border-slate-600'"
              >
                <Icon v-if="isDark" name="tick-02" class="text-[9px]" />
              </span>
            </div>
          </button>
        </div>
      </section>

      <!-- 2. Accent Color Swatches -->
      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">Accent Color</span>
          <span class="inline-flex items-center gap-1.5 text-[11px] font-medium capitalize text-slate-500 dark:text-slate-400">
            <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: activePreset?.primary }" />
            {{ activePreset?.label || primaryColor }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            v-for="preset in colorPresets"
            :key="preset.key"
            type="button"
            :title="preset.label"
            :aria-label="`Select ${preset.label} accent`"
            class="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer relative focus:outline-none"
            :style="{ backgroundColor: preset.primary }"
            :class="primaryColor === preset.key
              ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-theme-card scale-105'
              : 'opacity-80 hover:opacity-100 hover:scale-105'"
            @click="setPrimaryColor(preset.key)"
          >
            <Icon v-if="primaryColor === preset.key" name="tick-02" class="text-xs text-white drop-shadow-2xs" />
          </button>
        </div>
      </section>

      <!-- 3. Corner Radius (Visual Corner-Arc Tiles) -->
      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">Corner Radius</span>
          <span class="text-[11px] font-mono text-slate-400">{{ radius }}</span>
        </div>

        <div class="grid grid-cols-4 gap-2">
          <button
            v-for="r in radiusPresets"
            :key="r.value"
            type="button"
            @click="setRadius(r.value)"
            class="flex flex-col items-center justify-center gap-2 py-2.5 px-2 rounded-xl border transition-all duration-150 cursor-pointer focus:outline-none"
            :class="radius === r.value
              ? 'border-theme-primary bg-theme-primary/5 text-theme-primary ring-1 ring-theme-primary/20'
              : 'border-theme-border text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <!-- Visual Corner Curve Preview -->
            <span
              class="w-5 h-5 border-t-2 border-l-2 transition-colors"
              :class="radius === r.value ? 'border-theme-primary' : 'border-current opacity-60'"
              :style="{ borderTopLeftRadius: r.previewRadius }"
            />
            <span class="text-[11px] font-semibold leading-none">{{ r.label }}</span>
          </button>
        </div>
      </section>

      <!-- 4. Minimalist Live Preview -->
      <section class="pt-1">
        <div class="rounded-xl border border-theme-border bg-slate-50/70 dark:bg-theme-app/50 p-4 space-y-3.5">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-lg bg-theme-primary/10 text-theme-primary flex items-center justify-center shrink-0">
                <Icon name="sparkles" class="text-sm" />
              </div>
              <div class="min-w-0">
                <p class="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">Interface Preview</p>
                <p class="text-[11px] text-slate-400 truncate">Live accent &amp; radius sync</p>
              </div>
            </div>
            <FormSwitch v-model="previewSwitch" size="sm" />
          </div>

          <UiProgress :value="68" size="xs" :color="progressColor" />

          <div class="flex items-center gap-2 pt-0.5">
            <UiButton variant="primary" size="sm" class="flex-1">Apply Style</UiButton>
            <UiButton variant="outline" size="sm" class="flex-1">Secondary</UiButton>
          </div>
        </div>
      </section>
    </div>

    <template #footer>
      <UiButton variant="outline" class="w-full sm:w-auto" @click="emit('update:open', false)">Done</UiButton>
    </template>
  </UiModal>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const { isDark, radius, primaryColor, colorPresets, setTheme, setRadius, setPrimaryColor } = useTheme()

const previewSwitch = ref(true)

const activePreset = computed(() =>
  colorPresets.find(p => p.key === primaryColor.value)
)

const progressColor = computed(() => {
  const allowed = ['emerald', 'blue', 'amber', 'rose', 'purple', 'sky'] as const
  return (allowed as readonly string[]).includes(primaryColor.value)
    ? (primaryColor.value as (typeof allowed)[number])
    : 'emerald'
})

const radiusPresets = [
  { label: 'Sharp', value: '0px', previewRadius: '0px' },
  { label: 'Soft', value: '0.35rem', previewRadius: '4px' },
  { label: 'Medium', value: '0.55rem', previewRadius: '8px' },
  { label: 'Round', value: '0.85rem', previewRadius: '12px' }
]

const resetTheme = () => {
  setPrimaryColor('emerald')
  setRadius('0.55rem')
}

const headerActions = [
  { icon: 'rotate-left-01', tooltip: 'Reset to default', onClick: resetTheme }
]
</script>
