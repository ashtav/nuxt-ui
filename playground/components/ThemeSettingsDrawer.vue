<template>
  <UiModal
    :open="open"
    position="right"
    title="Theme Settings"
    description="Customize the primary accent color, border radius, and appearance."
    size="sm"
    @update:open="emit('update:open', $event)"
  >
    <div class="space-y-6">
      <!-- Primary Color Swatches (Inline Rounded) -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Primary Color</span>
          <span class="text-xs font-semibold capitalize text-slate-700 dark:text-slate-200">{{ primaryColor }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            v-for="preset in colorPresets"
            :key="preset.key"
            type="button"
            :title="preset.label"
            class="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer relative"
            :style="{ backgroundColor: preset.primary }"
            :class="primaryColor === preset.key
              ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-theme-card scale-105'
              : 'opacity-85 hover:opacity-100 hover:scale-105'"
            @click="setPrimaryColor(preset.key)"
          >
            <Icon v-if="primaryColor === preset.key" name="tick-02" class="text-xs text-white" />
          </button>
        </div>
      </div>

      <!-- Border Radius -->
      <div class="space-y-2.5 pt-4 border-t border-theme-border">
        <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Border Radius</span>
        <UiButtonGroup block>
          <UiButton
            v-for="r in radiusPresets"
            :key="r.value"
            size="xs"
            :variant="radius === r.value ? 'primary' : 'outline'"
            @click="setRadius(r.value)"
          >
            {{ r.label }}
          </UiButton>
        </UiButtonGroup>
      </div>

      <!-- Appearance Mode -->
      <div class="space-y-2.5 pt-4 border-t border-theme-border">
        <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Appearance</span>
        <UiButtonGroup block>
          <UiButton size="xs" icon="sun-01" :variant="!isDark ? 'primary' : 'outline'" @click="setTheme(false)">Light</UiButton>
          <UiButton size="xs" icon="moon-02" :variant="isDark ? 'primary' : 'outline'" @click="setTheme(true)">Dark</UiButton>
        </UiButtonGroup>
      </div>

      <!-- Live Primary Preview -->
      <div class="p-4 rounded-xl border border-theme-border bg-slate-50/70 dark:bg-theme-app/50 space-y-3">
        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Live Preview</span>
        <div class="flex flex-wrap items-center gap-2">
          <UiButton variant="primary" size="xs" icon="sparkles">Primary Button</UiButton>
          <UiButton variant="outline" size="xs">Secondary</UiButton>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-between w-full">
        <UiButton variant="ghost" size="xs" @click="resetTheme">Reset Default</UiButton>
        <UiButton variant="outline" size="sm" @click="emit('update:open', false)">Done</UiButton>
      </div>
    </template>
  </UiModal>
</template>

<script setup lang="ts">
defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const { isDark, radius, primaryColor, colorPresets, setTheme, setRadius, setPrimaryColor } = useTheme()

const radiusPresets = [
  { label: '0', value: '0px' },
  { label: 'SM', value: '0.35rem' },
  { label: 'MD', value: '0.55rem' },
  { label: 'LG', value: '0.85rem' }
]

const resetTheme = () => {
  setPrimaryColor('emerald')
  setRadius('0.55rem')
}
</script>

