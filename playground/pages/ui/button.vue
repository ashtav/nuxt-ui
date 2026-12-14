<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiButton</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiButton /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Versatile button component with 8 semantic variants, 5 sizes, loading spinner, leading/trailing icons, built-in <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">tooltip</code>, and Nuxt router navigation (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">to</code>).
      </p>
    </div>

    <!-- Interactive Playground -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="sliders-horizontal" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Playground</h2>
      </div>

      <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card shadow-sm overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Preview -->
          <div class="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-slate-50/50 dark:bg-theme-app/50 border-b lg:border-b-0 lg:border-r border-theme-border min-h-[260px]">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Component Preview</div>
            <div class="my-auto py-8 flex justify-center w-full">
              <UiButton
                :variant="playground.variant"
                :size="playground.size"
                :icon="playground.icon || undefined"
                :suffix-icon="playground.suffixIcon || undefined"
                :loading="playground.loading"
                :disabled="playground.disabled"
                :block="playground.block"
                :elevated="playground.elevated"
                :shine="playground.shine"
                :outline="playground.outline"
                :tooltip="playground.tooltip || undefined"
                @click="toast.info('Button clicked!')"
              >
                {{ playground.size === 'icon' ? undefined : playground.label }}
              </UiButton>
            </div>
            <DocCodeBlock :code="generatedCode" title="UiButton.vue" />
          </div>

          <!-- Controls -->
          <div class="lg:col-span-5 p-6 space-y-4 bg-white dark:bg-theme-card">
            <div class="flex items-center justify-between border-b border-theme-border pb-3">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Props Configuration</span>
              <button type="button" @click="resetPlayground" class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                Reset Defaults
              </button>
            </div>

            <FormInput v-model="playground.label" label="Label" size="sm" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.variant" label="Variant" size="sm" :options="variantOptions" :clearable="false" />
              <FormSelect v-model="playground.size" label="Size" size="sm" :options="sizeOptions" :clearable="false" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <FormInput v-model="playground.icon" label="Leading Icon" size="sm" placeholder="e.g. plus-sign" />
              <FormInput v-model="playground.suffixIcon" label="Suffix Icon" size="sm" placeholder="e.g. arrow-right-01" />
            </div>
            <FormInput v-model="playground.tooltip" label="Tooltip" size="sm" placeholder="Hover hint..." />

            <div class="grid grid-cols-3 gap-3 pt-2 border-t border-theme-border">
              <FormSwitch v-model="playground.loading" label="Loading" size="sm" />
              <FormSwitch v-model="playground.disabled" label="Disabled" size="sm" />
              <FormSwitch v-model="playground.block" label="Block" size="sm" />
              <FormSwitch v-model="playground.elevated" label="Elevated 3D" size="sm" />
              <FormSwitch v-model="playground.shine" label="Hover Shine" size="sm" />
              <FormSwitch v-model="playground.outline" label="Outline" size="sm" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Usage Examples</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. All Variants"
          description="8 semantic variants for primary actions, secondary controls, status actions, and links."
          :code="exampleCodes.variants"
        >
          <div class="flex flex-wrap gap-2">
            <UiButton variant="primary">Primary</UiButton>
            <UiButton variant="secondary">Secondary</UiButton>
            <UiButton variant="success">Success</UiButton>
            <UiButton variant="warning">Warning</UiButton>
            <UiButton variant="danger">Danger</UiButton>
            <UiButton variant="outline">Outline</UiButton>
            <UiButton variant="ghost">Ghost</UiButton>
            <UiButton variant="link">Link</UiButton>
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="2. Sizes, Icons & Tooltip"
          description="Combine sizes from xs to lg, icon-only buttons, and built-in hover tooltips."
          :code="exampleCodes.sizes"
        >
          <div class="flex flex-wrap items-center gap-2.5">
            <UiButton size="xs" variant="secondary">Extra Small</UiButton>
            <UiButton size="sm" variant="primary" icon="plus-sign">Small</UiButton>
            <UiButton size="md" variant="primary" suffix-icon="arrow-right-01">Medium</UiButton>
            <UiButton size="lg" variant="outline" icon="download-01">Large</UiButton>
            <UiButton size="icon" variant="secondary" icon="settings-02" tooltip="Workspace Settings" />
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="3. Elevated 3D, Hover Shine & Colored Outline"
          description="Combine elevated (instant physical press), shine (hover glare), or outline (transparent bg with semantic border)."
          :code="exampleCodes.effects"
          class="md:col-span-2"
        >
          <div class="space-y-3">
            <div class="flex flex-wrap items-center gap-3">
              <UiButton variant="primary" elevated shine icon="sparkles">Upgrade to Pro</UiButton>
              <UiButton variant="secondary" elevated>Tactile Secondary</UiButton>
              <UiButton variant="danger" elevated icon="delete-02">Delete Account</UiButton>
              <UiButton variant="warning" shine icon="rocket-01">Launch Now</UiButton>
            </div>
            <div class="flex flex-wrap items-center gap-2.5">
              <UiButton variant="primary" outline>Outline Primary</UiButton>
              <UiButton variant="success" outline icon="checkmark-circle-02">Outline Success</UiButton>
              <UiButton variant="warning" outline>Outline Warning</UiButton>
              <UiButton variant="danger" outline icon="delete-02">Outline Danger</UiButton>
            </div>
          </div>
        </DocExampleCard>
      </div>
    </section>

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
            <tr v-for="p in apiProps" :key="p.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ p.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ p.type }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ p.default }}</td>
              <td class="px-4 py-3">{{ p.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiButton Showcase' })

const variantOptions = [
  { label: 'Primary', value: 'primary' },
  { label: 'Secondary', value: 'secondary' },
  { label: 'Success', value: 'success' },
  { label: 'Warning', value: 'warning' },
  { label: 'Danger', value: 'danger' },
  { label: 'Outline', value: 'outline' },
  { label: 'Ghost', value: 'ghost' },
  { label: 'Link', value: 'link' }
]

const sizeOptions = [
  { label: 'Extra Small (xs)', value: 'xs' },
  { label: 'Small (sm)', value: 'sm' },
  { label: 'Medium (md)', value: 'md' },
  { label: 'Large (lg)', value: 'lg' },
  { label: 'Icon Only (icon)', value: 'icon' }
]

const defaultPlayground = () => ({
  label: 'Save Changes',
  variant: 'primary' as 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline' | 'ghost' | 'link',
  size: 'md' as 'xs' | 'sm' | 'md' | 'lg' | 'icon',
  icon: 'checkmark-circle-02',
  suffixIcon: '',
  tooltip: '',
  loading: false,
  disabled: false,
  block: false,
  elevated: false,
  shine: false,
  outline: false
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const generatedCode = computed(() => {
  const attrs: string[] = []
  if (playground.variant !== 'primary') attrs.push(`variant="${playground.variant}"`)
  if (playground.size !== 'md') attrs.push(`size="${playground.size}"`)
  if (playground.icon) attrs.push(`icon="${playground.icon}"`)
  if (playground.suffixIcon) attrs.push(`suffix-icon="${playground.suffixIcon}"`)
  if (playground.tooltip) attrs.push(`tooltip="${playground.tooltip}"`)
  if (playground.loading) attrs.push('loading')
  if (playground.disabled) attrs.push('disabled')
  if (playground.block) attrs.push('block')
  if (playground.elevated) attrs.push('elevated')
  if (playground.shine) attrs.push('shine')
  if (playground.outline) attrs.push('outline')
  const attrStr = attrs.length ? ' ' + attrs.join(' ') : ''
  return playground.size === 'icon'
    ? `<UiButton${attrStr} />`
    : `<UiButton${attrStr}>${playground.label}</UiButton>`
})

const exampleCodes = {
  variants: `<UiButton variant="primary">Primary</UiButton>
<UiButton variant="secondary">Secondary</UiButton>
<UiButton variant="success">Success</UiButton>
<UiButton variant="warning">Warning</UiButton>
<UiButton variant="danger">Danger</UiButton>
<UiButton variant="outline">Outline</UiButton>
<UiButton variant="ghost">Ghost</UiButton>
<UiButton variant="link">Link</UiButton>`,
  sizes: `<UiButton size="xs" variant="secondary">Extra Small</UiButton>
<UiButton size="sm" variant="primary" icon="plus-sign">Small</UiButton>
<UiButton size="md" variant="primary" suffix-icon="arrow-right-01">Medium</UiButton>
<UiButton size="lg" variant="outline" icon="download-01">Large</UiButton>
<UiButton size="icon" variant="secondary" icon="settings-02" tooltip="Workspace Settings" />`,
  effects: `<!-- Elevated 3D & Hover Shine -->
<UiButton variant="primary" elevated shine icon="sparkles">Upgrade to Pro</UiButton>
<UiButton variant="secondary" elevated>Tactile Secondary</UiButton>
<UiButton variant="danger" elevated icon="delete-02">Delete Account</UiButton>
<UiButton variant="warning" shine icon="rocket-01">Launch Now</UiButton>

<!-- Colored Transparent Outline -->
<UiButton variant="primary" outline>Outline Primary</UiButton>
<UiButton variant="success" outline icon="checkmark-circle-02">Outline Success</UiButton>
<UiButton variant="warning" outline>Outline Warning</UiButton>
<UiButton variant="danger" outline icon="delete-02">Outline Danger</UiButton>`
}

const apiProps = [
  { name: 'variant', type: "'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline' | 'ghost' | 'link'", default: "'primary'", description: 'Visual style variant of the button.' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'icon'", default: "'md'", description: 'Button height, padding, and icon-only square mode.' },
  { name: 'icon / suffixIcon', type: 'string', default: "''", description: 'Hugeicons name rendered before or after the label.' },
  { name: 'loading / disabled', type: 'boolean', default: 'false', description: 'Shows inline spinner and disables click interaction.' },
  { name: 'block', type: 'boolean', default: 'false', description: 'Expands the button to full container width (w-full).' },
  { name: 'tooltip / tooltipPosition', type: 'string / position', default: "'' / 'top'", description: 'Wraps the button in UiTooltip automatically.' },
  { name: 'elevated / shine / outline', type: 'boolean', default: 'false', description: 'Instant 3D press depth (elevated), diagonal hover glare (shine), or transparent colored border (outline).' },
  { name: 'to', type: 'string | RouteLocationRaw', default: "''", description: 'Navigates using Nuxt router when clicked.' }
]
</script>

