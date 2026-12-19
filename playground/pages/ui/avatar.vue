<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiAvatar</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiAvatar /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        User avatar with deterministic fallback initials &amp; color hashing, smooth image fade-in, 6 sizes, 3 shapes, and live online/offline status indicator dots.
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
          <div class="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-slate-50/50 dark:bg-theme-app/50 border-b lg:border-b-0 lg:border-r border-theme-border min-h-[260px]">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Component Preview</div>
            <div class="my-auto py-8 flex justify-center">
              <UiAvatar
                :name="playground.name"
                :src="playground.src || null"
                :size="playground.size"
                :shape="playground.shape"
                :status="playground.status === 'none' ? undefined : playground.status"
                :bordered="playground.bordered"
              />
            </div>
            <DocCodeBlock :code="generatedCode" title="UiAvatar.vue" />
          </div>

          <div class="lg:col-span-5 p-6 space-y-4 bg-white dark:bg-theme-card">
            <div class="flex items-center justify-between border-b border-theme-border pb-3">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Props Configuration</span>
              <button type="button" @click="resetPlayground" class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                Reset Defaults
              </button>
            </div>

            <FormInput v-model="playground.name" label="Name (for initials & color)" size="sm" />
            <FormInput v-model="playground.src" label="Image URL (optional)" size="sm" placeholder="https://..." />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.size" label="Size" size="sm" :options="sizeOptions" :clearable="false" />
              <FormSelect v-model="playground.shape" label="Shape" size="sm" :options="shapeOptions" :clearable="false" />
            </div>
            <FormSelect v-model="playground.status" label="Status Dot" size="sm" :options="statusOptions" :clearable="false" />
            <div class="pt-2 border-t border-theme-border">
              <FormSwitch v-model="playground.bordered" label="Bordered Ring" size="sm" />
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
        <DocExampleCard title="1. Sizes & Deterministic Colors" description="Automatic initials and consistent background colors generated from the user name." :code="exampleCodes.sizes">
          <div class="flex flex-wrap items-end gap-3">
            <UiAvatar name="John Doe" size="xs" />
            <UiAvatar name="Budi Santoso" size="sm" />
            <UiAvatar name="Citra Dewi" size="md" />
            <UiAvatar name="Dimas Pratama" size="lg" />
            <UiAvatar name="Eka Putri" size="xl" />
          </div>
        </DocExampleCard>

        <DocExampleCard title="2. Shapes & Status Dots" description="Circle, rounded, or square shapes with pulsing online or solid offline status indicators." :code="exampleCodes.status">
          <div class="flex flex-wrap items-center gap-4">
            <UiAvatar name="Online User" shape="circle" size="lg" status="online" />
            <UiAvatar name="Offline User" shape="rounded" size="lg" status="offline" />
            <UiAvatar name="Square Team" shape="square" size="lg" status="active" />
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="3. Image, Null & Broken Image Fallback"
          description="Valid photos fade in smoothly; null, empty, or broken URLs automatically fall back to deterministic initials."
          :code="exampleCodes.images"
          class="md:col-span-2"
        >
          <div class="flex flex-wrap items-center gap-6">
            <div class="flex items-center gap-3">
              <UiAvatar name="Sarah Connor" src="https://i.pravatar.cc/150?img=32" size="lg" status="online" />
              <div class="text-xs">
                <p class="font-semibold text-slate-900 dark:text-white">Valid Image</p>
                <p class="text-slate-400">Loaded photo</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <UiAvatar name="Null Photo" :src="null" size="lg" />
              <div class="text-xs">
                <p class="font-semibold text-slate-900 dark:text-white">src = null</p>
                <p class="text-slate-400">Initials fallback</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <UiAvatar name="Broken Link" src="https://invalid.example.com/broken-avatar.png" size="lg" status="offline" />
              <div class="text-xs">
                <p class="font-semibold text-slate-900 dark:text-white">Broken URL</p>
                <p class="text-slate-400">Auto fallback on error</p>
              </div>
            </div>
          </div>
        </DocExampleCard>
        <DocExampleCard
          title="4. Stacked Avatar Group (<UiAvatarGroup>)"
          description="Overlapping avatar stack with automatic +N overflow counter, configurable max, size, and spacing."
          :code="exampleCodes.stacked"
          class="md:col-span-2"
        >
          <div class="flex flex-wrap items-center gap-8">
            <div class="space-y-1.5">
              <span class="text-[11px] font-semibold text-slate-400 block">Data-driven (:items + :max="4")</span>
              <UiAvatarGroup :items="teamMembers" :max="4" size="md" />
            </div>

            <div class="space-y-1.5">
              <span class="text-[11px] font-semibold text-slate-400 block">Tight spacing + Total override</span>
              <UiAvatarGroup :items="teamMembers.slice(0, 3)" :total="18" :max="3" size="sm" spacing="tight" />
            </div>

            <div class="space-y-1.5">
              <span class="text-[11px] font-semibold text-slate-400 block">Rounded shape</span>
              <UiAvatarGroup :items="teamMembers" :max="3" size="md" shape="rounded" />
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
              <th class="px-4 py-3 font-bold">Prop</th>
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

definePageMeta({ title: 'UiAvatar Showcase' })

const sizeOptions = [
  { label: 'xs', value: 'xs' },
  { label: 'sm', value: 'sm' },
  { label: 'md', value: 'md' },
  { label: 'lg', value: 'lg' },
  { label: 'xl', value: 'xl' },
  { label: '2xl', value: '2xl' }
]
const shapeOptions = [
  { label: 'Circle', value: 'circle' },
  { label: 'Rounded', value: 'rounded' },
  { label: 'Square', value: 'square' }
]
const statusOptions = [
  { label: 'None', value: 'none' },
  { label: 'Online (Pulsing)', value: 'online' },
  { label: 'Offline (Solid)', value: 'offline' }
]

const defaultPlayground = () => ({
  name: 'Ashta Developer',
  src: '',
  size: 'xl' as 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl',
  shape: 'circle' as 'circle' | 'rounded' | 'square',
  status: 'online' as 'none' | 'online' | 'offline',
  bordered: true
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())

const generatedCode = computed(() => {
  const attrs = [`name="${playground.name}"`]
  if (playground.src) attrs.push(`src="${playground.src}"`)
  if (playground.size !== 'md') attrs.push(`size="${playground.size}"`)
  if (playground.shape !== 'circle') attrs.push(`shape="${playground.shape}"`)
  if (playground.status !== 'none') attrs.push(`status="${playground.status}"`)
  if (!playground.bordered) attrs.push(':bordered="false"')
  return `<UiAvatar ${attrs.join(' ')} />`
})

const teamMembers = [
  { name: 'John Doe', src: 'https://i.pravatar.cc/150?img=32' },
  { name: 'Budi Santoso' },
  { name: 'Citra Dewi', src: 'https://i.pravatar.cc/150?img=47' },
  { name: 'Dimas Putra' },
  { name: 'Eka Putri' },
  { name: 'Fajar Hidayat' }
]

const exampleCodes = {
  sizes: `<UiAvatar name="John Doe" size="xs" />\n<UiAvatar name="Budi Santoso" size="sm" />\n<UiAvatar name="Citra Dewi" size="md" />\n<UiAvatar name="Dimas Pratama" size="lg" />\n<UiAvatar name="Eka Putri" size="xl" />`,
  status: `<UiAvatar name="Online User" shape="circle" size="lg" status="online" />\n<UiAvatar name="Offline User" shape="rounded" size="lg" status="offline" />\n<UiAvatar name="Square Team" shape="square" size="lg" status="active" />`,
  images: `<!-- Valid photo -->\n<UiAvatar name="Sarah Connor" src="https://i.pravatar.cc/150?img=32" size="lg" status="online" />\n\n<!-- Null image (initials fallback) -->\n<UiAvatar name="Null Photo" :src="null" size="lg" />\n\n<!-- Broken URL (auto fallback on @error) -->\n<UiAvatar name="Broken Link" src="https://invalid.example.com/broken-avatar.png" size="lg" />`,
  stacked: `<UiAvatarGroup :items="teamMembers" :max="4" size="md" />\n\n<!-- With total count override & tight spacing -->\n<UiAvatarGroup :items="teamMembers.slice(0, 3)" :total="18" :max="3" size="sm" spacing="tight" />`
}

const apiProps = [
  { name: 'name / initials', type: 'string', default: "''", description: 'User name used to generate deterministic initials and background color.' },
  { name: 'src / alt', type: 'string | null', default: 'null', description: 'Image URL with automatic fallback to initials on error.' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'custom'", default: "'md'", description: 'Avatar dimensions.' },
  { name: 'shape', type: "'circle' | 'rounded' | 'square'", default: "'circle'", description: 'Border radius style.' },
  { name: 'status', type: "'active' | 'inactive' | 'online' | 'offline' | boolean", default: 'undefined', description: 'Corner status indicator dot (emerald pulsing or rose solid).' },
  { name: 'bordered / bgColor', type: 'boolean / string', default: 'true / ""', description: 'Subtle inset ring and optional custom background color.' },
  { name: 'UiAvatarGroup (items, max, total, spacing)', type: 'AvatarGroupItem[] / number / string', default: '[] / 5 / - / "normal"', description: 'Stacks avatars with overlap spacing ("tight" | "normal" | "loose") and an automatic +N overflow badge.' }
]
</script>

