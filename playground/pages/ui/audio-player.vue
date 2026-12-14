<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiAudioPlayer</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiAudioPlayer /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Custom HTML5 audio player with interactive seek scrubber, playback speed cycling (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">0.75x–2x</code>), mute toggle, and both <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">minimal</code> and full card layouts.
      </p>
    </div>

    <!-- Usage Examples -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Examples</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocExampleCard
          title="1. Minimal Inline Player"
          description="Compact single-row player ideal for cards, tables, and modal lists."
          :code="exampleCodes.minimal"
        >
          <UiAudioPlayer :src="demoAudioUrl" minimal />
        </DocExampleCard>

        <DocExampleCard
          title="2. Full Audio Player Card"
          description="Includes title, subtitle, skip controls, scrubber, speed selector, and mute toggle."
          :code="exampleCodes.full"
        >
          <UiAudioPlayer
            :src="demoAudioUrl"
            title="Listening Section — Part 1"
            subtitle="Synthesized demo chime (4 seconds)"
          />
        </DocExampleCard>

        <DocExampleCard
          title="3. Test With Your Own Audio File"
          description="Upload any local MP3, WAV, M4A, or OGG file to test playback, seeking, speed, and volume."
          :code="exampleCodes.upload"
        >
          <div class="w-full space-y-4">
            <FormFile
              v-model="uploadedFileName"
              accept="audio/*"
              variant="dropzone"
              label="Upload Audio File"
              hint="Supports MP3, WAV, OGG, M4A (played locally in browser)"
              @select="handleAudioFileChange"
            />
            <UiAudioPlayer
              v-if="uploadedAudioUrl"
              :src="uploadedAudioUrl"
              :title="uploadedFile?.name || 'Uploaded Audio'"
              :subtitle="uploadedFileSubtitle"
              show-close
              @close="clearUploadedFile"
            />
          </div>
        </DocExampleCard>

        <DocExampleCard
          title="4. Exam / Single-Listen Mode"
          description="Hides seeker, disables pause & speed changes, and locks playback after 1 play (maxPlays=1)."
          :code="exampleCodes.exam"
        >
          <div class="w-full space-y-3">
            <UiAudioPlayer
              :key="examResetKey"
              :src="demoAudioUrl"
              title="IELTS Listening — Question 1"
              subtitle="Audio can only be played once. No seeking or pausing."
              :show-seeker="false"
              :seekable="false"
              :allow-pause="false"
              :show-speed="false"
              :max-plays="1"
              @limit-reached="toast.warning('Single-listen limit reached!')"
            />
            <UiButton size="xs" variant="secondary" icon="refresh" @click="examResetKey++">
              Reset Exam Demo
            </UiButton>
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
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">src</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">required</td><td class="px-4 py-3">Audio file URL or object URL.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">title / subtitle</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Track heading and metadata shown in full mode.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">minimal / compact</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Switches to single-row minimal bar or compact padding.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">showSeeker / seekable</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Hide the scrubber bar entirely or make it read-only (hides thumb &amp; ±5s skip buttons).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">allowPause / maxPlays</td><td class="px-4 py-3 font-mono text-slate-500">boolean / number</td><td class="px-4 py-3 font-mono text-slate-500">true / 0</td><td class="px-4 py-3">Lock pausing during playback and limit total plays (e.g. maxPlays=1 for exams, emits @limit-reached).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">showSpeed / showVolume</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">true</td><td class="px-4 py-3">Show or hide playback speed selector and volume/mute controls.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiAudioPlayer Showcase' })

const demoAudioUrl = ref('')
const examResetKey = ref(0)
const uploadedFileName = ref<string | null>(null)
const uploadedFile = ref<File | null>(null)
const uploadedAudioUrl = ref('')

const uploadedFileSubtitle = computed(() => {
  if (!uploadedFile.value) return ''
  const kb = uploadedFile.value.size / 1024
  const sizeStr = kb > 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`
  return `${uploadedFile.value.type || 'Audio file'} · ${sizeStr}`
})

const handleAudioFileChange = (payload: File | File[] | null) => {
  const file = Array.isArray(payload) ? (payload[0] ?? null) : payload
  uploadedFile.value = file
  if (uploadedAudioUrl.value) {
    URL.revokeObjectURL(uploadedAudioUrl.value)
    uploadedAudioUrl.value = ''
  }
  if (file) {
    uploadedAudioUrl.value = URL.createObjectURL(file)
  }
}

watch(uploadedFileName, (val) => {
  if (!val) {
    handleAudioFileChange(null)
  }
})

const clearUploadedFile = () => {
  uploadedFileName.value = null
  handleAudioFileChange(null)
}

// Generate a pleasant 4-second C-major arpeggio WAV locally so playback always works offline
function createDemoWavUrl(): string {
  const sampleRate = 22050
  const duration = 4
  const numSamples = sampleRate * duration
  const buffer = new ArrayBuffer(44 + numSamples * 2)
  const view = new DataView(buffer)

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
  }
  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + numSamples * 2, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, numSamples * 2, true)

  const notes = [261.63, 329.63, 392.0, 523.25]
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate
    const freq = notes[Math.min(Math.floor(t), notes.length - 1)] || 261.63
    const localT = t % 1
    const env = Math.exp(-3 * localT) * 0.25
    const sample = Math.sin(2 * Math.PI * freq * t) * env
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true)
  }

  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }))
}

onMounted(() => {
  demoAudioUrl.value = createDemoWavUrl()
})

onBeforeUnmount(() => {
  if (demoAudioUrl.value) URL.revokeObjectURL(demoAudioUrl.value)
  if (uploadedAudioUrl.value) URL.revokeObjectURL(uploadedAudioUrl.value)
})

const exampleCodes = {
  minimal: `<UiAudioPlayer :src="audioUrl" minimal />`,
  full: `<UiAudioPlayer\n  :src="audioUrl"\n  title="Listening Section — Part 1"\n  subtitle="Audio track"\n/>`,
  upload: `<FormFile v-model="file" accept="audio/*" variant="dropzone" @select="onSelect" />\n<UiAudioPlayer v-if="audioUrl" :src="audioUrl" :title="file.name" show-close @close="file = null" />`,
  exam: `<UiAudioPlayer\n  :src="audioUrl"\n  title="IELTS Listening — Question 1"\n  :show-seeker="false"\n  :seekable="false"\n  :allow-pause="false"\n  :show-speed="false"\n  :max-plays="1"\n  @limit-reached="onLimitReached"\n/>`
}
</script>

