<template>
  <UiModal
    :open="open"
    :title="title"
    :description="description"
    size="md"
    :fullscreen-on-mobile="false"
    @close="emit('close')"
  >
    <div class="space-y-2.5">
      <div
        v-if="imageSrc"
        class="ui-cropper-container relative h-[min(360px,48dvh)] w-full overflow-hidden bg-slate-900 dark:bg-theme-app rounded-xl border border-slate-200 dark:border-theme-border"
        :style="{ '--active-filter': selectedFilter.css }"
      >
        <Cropper
          ref="cropperRef"
          :src="imageSrc"
          :stencil-component="shape === 'circle' ? CircleStencil : RectangleStencil"
          :stencil-props="aspectRatio ? { aspectRatio } : {}"
          image-restriction="fit-area"
          :default-size="defaultSize"
          :size-restrictions-algorithm="sizeRestrictionsAlgorithm"
          class="h-full w-full"
        />
      </div>

      <!-- Toolbar: Rotate, Flip & Filters -->
      <div class="flex items-center justify-center gap-1.5 p-1.5 bg-slate-50 dark:bg-theme-app rounded-xl border border-slate-200 dark:border-theme-border">
        <div class="flex items-center gap-1">
          <UiTooltip content="Rotate Left (-90°)" position="top">
            <UiButton variant="ghost" size="icon" rounded="rounded-lg" icon="rotate-left-01" :disabled="isProcessing" @click="handleRotate(-90)" />
          </UiTooltip>
          <UiTooltip content="Rotate Right (+90°)" position="top">
            <UiButton variant="ghost" size="icon" rounded="rounded-lg" icon="rotate-right-01" :disabled="isProcessing" @click="handleRotate(90)" />
          </UiTooltip>
        </div>

        <div class="h-4 w-px bg-slate-200 dark:bg-theme-border" />

        <div class="flex items-center gap-1">
          <UiTooltip content="Flip Horizontal" position="top">
            <UiButton variant="ghost" size="icon" rounded="rounded-lg" icon="flip-horizontal" :disabled="isProcessing" @click="handleFlipHorizontal" />
          </UiTooltip>
          <UiTooltip content="Flip Vertical" position="top">
            <UiButton variant="ghost" size="icon" rounded="rounded-lg" icon="flip-vertical" :disabled="isProcessing" @click="handleFlipVertical" />
          </UiTooltip>
        </div>

        <div class="h-4 w-px bg-slate-200 dark:bg-theme-border" />

        <div class="flex items-center gap-1">
          <UiTooltip :content="isFilterOpen ? 'Hide Filters' : 'Photo Filters'" position="top">
            <UiButton
              variant="ghost"
              size="icon"
              rounded="rounded-lg"
              icon="paint-brush-04"
              :class="[
                isFilterOpen ? 'bg-slate-200/70 dark:bg-theme-hover' : '',
                currentFilterId !== 'normal' ? 'text-theme-primary font-bold' : ''
              ]"
              :disabled="isProcessing"
              @click="isFilterOpen = !isFilterOpen"
            />
          </UiTooltip>

          <UiTooltip content="Reset" position="top">
            <UiButton variant="ghost" size="icon" rounded="rounded-lg" icon="reload" :disabled="isProcessing" @click="handleReset" />
          </UiTooltip>
        </div>
      </div>

      <!-- Inline Filter Selector (Smooth CSS Grid Height Transition) -->
      <div
        ref="filterContainerRef"
        class="grid transition-all duration-200 ease-out"
        :class="isFilterOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 !mt-0'"
      >
        <div class="overflow-hidden">
          <div class="flex items-center justify-start sm:justify-center gap-2 p-2 bg-slate-50 dark:bg-theme-app rounded-xl border border-slate-200 dark:border-theme-border overflow-x-auto scrollbar-none">
            <button
              v-for="filter in filterList"
              :key="filter.id"
              type="button"
              class="flex flex-col items-center gap-1 p-1 rounded-lg transition-all shrink-0 cursor-pointer focus:outline-none group"
              @click="currentFilterId = filter.id"
            >
              <div
                class="relative w-12 h-12 rounded-lg overflow-hidden border-2 transition-all bg-slate-900 dark:bg-theme-card"
                :class="currentFilterId === filter.id
                  ? 'border-theme-primary ring-2 ring-theme-primary/30 shadow-sm'
                  : 'border-slate-200 dark:border-theme-border group-hover:border-slate-300 dark:group-hover:border-slate-600'"
              >
                <img
                  v-if="imageSrc"
                  :src="imageSrc"
                  alt=""
                  class="w-full h-full object-cover select-none pointer-events-none"
                  :style="{ filter: filter.css }"
                />
              </div>
              <span
                class="text-[11px] leading-tight transition-colors whitespace-nowrap"
                :class="currentFilterId === filter.id
                  ? 'font-semibold text-theme-primary '
                  : 'font-normal text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'"
              >
                {{ filter.name }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>Use mouse wheel or drag handles to zoom and position image.</span>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-2.5">
        <UiButton variant="outline" rounded="rounded-lg" :disabled="loading || isProcessing" @click="emit('close')">
          Cancel
        </UiButton>
        <UiButton variant="primary" rounded="rounded-lg" :loading="loading || isProcessing" :disabled="loading || isProcessing" @click="handleCropSubmit">
          {{ confirmText }}
        </UiButton>
      </div>
    </template>
  </UiModal>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { Cropper, CircleStencil, RectangleStencil } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'

interface FilterOption {
  id: string
  name: string
  css: string
  canvas: string
}

const filterList: FilterOption[] = [
  { id: 'normal', name: 'Normal', css: 'none', canvas: 'none' },
  { id: 'bw', name: 'B&W', css: 'grayscale(100%) contrast(105%)', canvas: 'grayscale(100%) contrast(105%)' },
  { id: 'warm', name: 'Warm', css: 'sepia(35%) saturate(125%) brightness(105%)', canvas: 'sepia(35%) saturate(125%) brightness(105%)' },
  { id: 'sepia', name: 'Sepia', css: 'sepia(80%) contrast(110%)', canvas: 'sepia(80%) contrast(110%)' },
  { id: 'cool', name: 'Cool', css: 'hue-rotate(20deg) saturate(95%)', canvas: 'hue-rotate(20deg) saturate(95%)' },
  { id: 'vivid', name: 'Vivid', css: 'contrast(120%) saturate(125%)', canvas: 'contrast(120%) saturate(125%)' }
]

const props = withDefaults(defineProps<{
  open: boolean
  imageSrc: string | null
  title?: string
  description?: string
  confirmText?: string
  shape?: 'circle' | 'rectangle'
  aspectRatio?: number
  maxDimension?: number
  quality?: number
  loading?: boolean
}>(), {
  title: 'Crop Image',
  description: 'Adjust and crop your image before saving.',
  confirmText: 'Crop & Save',
  shape: 'circle',
  aspectRatio: 1,
  maxDimension: 500,
  quality: 0.85,
  loading: false
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'crop', compressedBase64: string): void
}>()

const isFilterOpen = ref(false)
const filterContainerRef = ref<HTMLElement | null>(null)
const currentFilterId = ref('normal')

watch(isFilterOpen, (opened) => {
  if (!opened) return
  nextTick(() => {
    setTimeout(() => {
      filterContainerRef.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, 220)
  })
})
const defaultFilter = filterList[0]!
const selectedFilter = computed<FilterOption>(() => filterList.find(f => f.id === currentFilterId.value) ?? defaultFilter)

const cropperRef = ref<any>(null)
const isProcessing = ref(false)

function defaultSize({ visibleArea, imageSize }: { visibleArea?: any; imageSize?: any }) {
  const area = visibleArea || imageSize
  if (props.aspectRatio) {
    const maxW = area.width * 0.85
    const maxH = area.height * 0.85
    let width = maxW
    let height = width / props.aspectRatio
    if (height > maxH) {
      height = maxH
      width = height * props.aspectRatio
    }
    return {
      width: Math.round(width),
      height: Math.round(height)
    }
  }
  return {
    width: Math.round(area.width * 0.8),
    height: Math.round(area.height * 0.8)
  }
}

function sizeRestrictionsAlgorithm({ imageSize }: { imageSize: { width: number; height: number } }) {
  const minSide = Math.min(imageSize.width, imageSize.height)
  const minDimension = Math.min(minSide, Math.max(60, Math.round(minSide * 0.15)))
  return {
    minWidth: minDimension,
    minHeight: minDimension,
    maxWidth: imageSize.width,
    maxHeight: imageSize.height
  }
}

function handleRotate(angle: number) {
  cropperRef.value?.rotate(angle)
}

function handleFlipHorizontal() {
  cropperRef.value?.flip(true, false)
}

function handleFlipVertical() {
  cropperRef.value?.flip(false, true)
}

function handleReset() {
  cropperRef.value?.reset()
  currentFilterId.value = 'normal'
}

async function handleCropSubmit() {
  if (!cropperRef.value) return
  isProcessing.value = true

  try {
    const result = cropperRef.value.getResult()
    const canvas: HTMLCanvasElement | null = result?.canvas

    if (!canvas) {
      isProcessing.value = false
      return
    }

    let finalCanvas = canvas
    const hasFilter = selectedFilter.value.canvas && selectedFilter.value.canvas !== 'none'
    const needsResize = canvas.width > props.maxDimension || canvas.height > props.maxDimension

    if (needsResize || hasFilter) {
      const ratio = needsResize ? Math.min(props.maxDimension / canvas.width, props.maxDimension / canvas.height) : 1
      const targetWidth = Math.round(canvas.width * ratio)
      const targetHeight = Math.round(canvas.height * ratio)
      const processed = document.createElement('canvas')
      processed.width = targetWidth
      processed.height = targetHeight
      const ctx = processed.getContext('2d')
      if (ctx) {
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        if (hasFilter) {
          ctx.filter = selectedFilter.value.canvas
        }
        ctx.drawImage(canvas, 0, 0, targetWidth, targetHeight)
        finalCanvas = processed
      }
    }

    const compressedBase64 = finalCanvas.toDataURL('image/jpeg', props.quality)
    emit('crop', compressedBase64)
  } catch (error) {
    console.error('Cropper image processing failed:', error)
  } finally {
    isProcessing.value = false
  }
}
</script>

<style scoped>
.ui-cropper-container :deep(.vue-advanced-cropper) {
  height: 100%;
  width: 100%;
}

.ui-cropper-container :deep(.vue-advanced-cropper__cropper-wrapper),
.ui-cropper-container :deep(.vue-advanced-cropper__image),
.ui-cropper-container :deep(.vue-advanced-cropper__image-wrapper),
.ui-cropper-container :deep(.vue-advanced-cropper__background),
.ui-cropper-container :deep(.vue-advanced-cropper img) {
  filter: var(--active-filter, none) !important;
  transition: filter 150ms ease;
}
</style>

