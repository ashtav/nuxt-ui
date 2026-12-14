<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiImageCropperModal</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiImageCropperModal /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Interactive image cropper modal powered by <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">vue-advanced-cropper</code> with circle &amp; rectangle stencils, rotate, flip, 6 live photo filters, and automatic JPEG compression.
      </p>
    </div>

    <DocExampleCard
      title="Upload & Crop Image"
      description="Upload any image file (or click Use Sample Photo), choose Circle or Rectangle stencil, apply filters, and preview the cropped result."
      :code="code"
    >
      <div class="w-full space-y-5">
        <div class="flex flex-wrap items-center gap-4">
          <FormRadio
            v-model="shape"
            variant="segmented"
            :options="[
              { label: 'Circle (1:1)', value: 'circle' },
              { label: 'Rectangle (16:9)', value: 'rectangle' }
            ]"
          />
          <UiButton size="sm" variant="secondary" icon="image-01" @click="openWithSample">
            Use Sample Photo
          </UiButton>
        </div>

        <FormFile
          v-model="rawFile"
          accept="image/*"
          variant="dropzone"
          label="Upload Image to Crop"
          hint="PNG, JPG, WebP — opens the cropper modal automatically"
          @select="onImageSelect"
        />

        <div v-if="croppedResult" class="flex items-center gap-4 p-4 rounded-xl border border-theme-border bg-slate-50/50 dark:bg-theme-app/50">
          <img
            :src="croppedResult"
            alt="Cropped preview"
            class="object-cover border border-theme-border shadow-sm"
            :class="shape === 'circle' ? 'w-20 h-20 rounded-full' : 'w-36 h-20 rounded-xl'"
          />
          <div class="text-xs space-y-1">
            <p class="font-bold text-slate-900 dark:text-white">Cropped Output Ready</p>
            <p class="text-slate-400">Compressed JPEG base64 ready for upload.</p>
            <UiButton size="xs" variant="ghost" @click="croppedResult = ''">Clear Preview</UiButton>
          </div>
        </div>
      </div>

      <UiImageCropperModal
        :open="isOpen"
        :image-src="sourceImage"
        :shape="shape"
        :aspect-ratio="shape === 'circle' ? 1 : 16 / 9"
        @close="isOpen = false"
        @crop="handleCropped"
      />
    </DocExampleCard>

    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">open / imageSrc</td><td class="px-4 py-3 font-mono text-slate-500">boolean / string | null</td><td class="px-4 py-3 font-mono text-slate-500">required</td><td class="px-4 py-3">Controls modal visibility and the source image URL/base64.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">shape / aspectRatio</td><td class="px-4 py-3 font-mono text-slate-500">'circle' | 'rectangle' / number</td><td class="px-4 py-3 font-mono text-slate-500">'circle' / 1</td><td class="px-4 py-3">Stencil shape and locked aspect ratio (e.g. 1, 16/9, 4/3).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">maxDimension / quality</td><td class="px-4 py-3 font-mono text-slate-500">number / number</td><td class="px-4 py-3 font-mono text-slate-500">500 / 0.85</td><td class="px-4 py-3">Maximum output width/height in pixels and JPEG compression quality.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@crop / @close</td><td class="px-4 py-3 font-mono text-slate-500">(base64: string) =&gt; void</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Emits the cropped, filtered, and compressed JPEG base64 string.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiImageCropperModal Showcase' })

const isOpen = ref(false)
const shape = ref<'circle' | 'rectangle'>('circle')
const rawFile = ref<string | null>(null)
const sourceImage = ref<string | null>(null)
const croppedResult = ref('')

const onImageSelect = (file: File | File[] | null) => {
  const f = Array.isArray(file) ? file[0] : file
  if (!f) return
  const reader = new FileReader()
  reader.onload = () => {
    sourceImage.value = reader.result as string
    isOpen.value = true
  }
  reader.readAsDataURL(f)
}

const openWithSample = () => {
  // Generate a crisp local gradient canvas image so CORS never blocks canvas export
  const c = document.createElement('canvas')
  c.width = 800
  c.height = 600
  const ctx = c.getContext('2d')
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 800, 600)
    grad.addColorStop(0, '#10b981')
    grad.addColorStop(0.5, '#0ea5e9')
    grad.addColorStop(1, '#6366f1')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 800, 600)
    ctx.fillStyle = 'rgba(255,255,255,0.2)'
    ctx.beginPath()
    ctx.arc(400, 300, 180, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 48px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('NUXT UI', 400, 315)
  }
  sourceImage.value = c.toDataURL('image/png')
  isOpen.value = true
}

const handleCropped = (base64: string) => {
  croppedResult.value = base64
  isOpen.value = false
  toast.success('Image cropped & compressed!')
}

const code = `<UiImageCropperModal\n  :open="isOpen"\n  :image-src="sourceImage"\n  shape="circle"\n  :aspect-ratio="1"\n  @close="isOpen = false"\n  @crop="onCropped"\n/>`
</script>

