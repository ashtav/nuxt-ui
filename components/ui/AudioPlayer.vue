<template>
  <!-- 1. Minimal / Compact Inline Player (Card & Modal Grid Friendly) -->
  <div
    v-if="minimal"
    tabindex="0"
    @keydown="handleKeydown"
    class="w-full rounded-2xl px-3 py-2.5 bg-white dark:bg-theme-card border border-slate-200/90 dark:border-theme-border flex items-center gap-3 select-none transition-all shadow-sm hover:border-slate-300 dark:hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-theme-primary/30"
  >
    <audio
      ref="audioRef"
      :src="src"
      preload="metadata"
      @loadedmetadata="onLoadedMetadata"
      @durationchange="onDurationChange"
      @timeupdate="onTimeUpdate"
      @play="onPlay"
      @pause="onPause"
      @waiting="isLoading = true"
      @playing="isLoading = false; isPlaying = true"
      @ended="onEnded"
      @error="onError"
    />

    <!-- Play/Pause Pill Button -->
    <button
      type="button"
      class="w-9 h-9 rounded-full bg-theme-primary hover:bg-theme-primary-hover text-white flex items-center justify-center shrink-0 transition-all duration-200 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      :class="isPlaying ? 'shadow-md shadow-theme-primary/30 ring-4 ring-theme-primary/15' : 'shadow-xs'"
      :disabled="isLoading || !src || isPlayDisabled"
      :title="isPlaying ? (allowPause ? 'Pause' : 'Playing') : 'Play'"
      @click="togglePlay"
    >
      <Icon v-if="isLoading" name="loading-03" class="text-sm animate-spin" />
      <Icon v-else-if="isPlaying" :name="allowPause ? 'pause' : 'volume-high'" class="text-sm" />
      <Icon v-else name="play" class="text-sm translate-x-[1px]" />
    </button>

    <!-- Scrubber & Time -->
    <div v-if="showSeeker" class="flex-1 min-w-0 flex flex-col gap-1">
      <div
        ref="scrubberRef"
        class="relative h-4 flex items-center group touch-none"
        :class="seekable ? 'cursor-pointer' : 'cursor-default'"
        @mousedown="seekable && startSeek($event)"
        @touchstart="seekable && startTouchSeek($event)"
        @mousemove="seekable && onScrubberHover($event)"
        @mouseleave="hoverPercent = null"
      >
        <!-- Hover Time Pill -->
        <div
          v-if="seekable && hoverPercent !== null && duration > 0"
          class="absolute -top-6 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-mono pointer-events-none shadow-md z-20"
          :style="{ left: `${hoverPercent}%` }"
        >
          {{ formatTime((hoverPercent / 100) * duration) }}
        </div>

        <div class="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-theme-input relative overflow-hidden">
          <div
            v-if="seekable && hoverPercent !== null"
            class="absolute inset-y-0 left-0 bg-theme-primary/20 rounded-full pointer-events-none"
            :style="{ width: `${hoverPercent}%` }"
          />
          <div
            class="relative h-full bg-gradient-to-r from-theme-primary to-teal-400 rounded-full"
            :style="{ width: progressPercent > 0 ? (seekable ? `calc((100% - 12px) * ${progressPercent / 100} + 6px)` : `${progressPercent}%`) : '0px' }"
          />
        </div>
        <div
          v-if="seekable"
          class="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-theme-primary shadow-sm pointer-events-none transition-transform duration-150"
          :class="isSeeking ? 'scale-125' : 'scale-0 group-hover:scale-100'"
          :style="{ left: `calc((100% - 12px) * ${progressPercent / 100})` }"
        />
      </div>

      <div class="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500 leading-none">
        <span class="text-slate-600 dark:text-slate-300 font-medium">{{ formatTime(currentTime) }}</span>
        <span>{{ formattedDuration }}</span>
      </div>
    </div>
    <div v-else class="flex-1 min-w-0 flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
      <span>{{ isPlaying ? 'Playing audio...' : (isLimitReached ? 'Playback completed' : 'Ready to play') }}</span>
      <span>{{ formatTime(currentTime) }} / {{ formattedDuration }}</span>
    </div>

    <!-- Speed & Mute Controls -->
    <div v-if="showSpeed || showVolume || maxPlays > 0" class="inline-flex items-center gap-1 shrink-0">
      <span
        v-if="maxPlays > 0"
        class="px-2 py-0.5 rounded-md text-[10px] font-semibold"
        :class="isLimitReached
          ? 'bg-rose-500/10 text-rose-500'
          : 'bg-theme-primary/10 text-theme-primary '"
      >
        {{ remainingPlays }}/{{ maxPlays }}
      </span>
      <button
        v-if="showSpeed"
        type="button"
        class="h-7 px-2 rounded-lg text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-theme-app hover:bg-slate-200/80 dark:hover:bg-theme-hover transition-colors cursor-pointer"
        title="Playback Speed"
        @click="cyclePlaybackRate"
      >
        {{ playbackRate }}x
      </button>

      <button
        v-if="showVolume"
        type="button"
        class="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors cursor-pointer"
        :title="isMuted ? 'Unmute' : 'Mute'"
        @click="toggleMute"
      >
        <Icon :name="isMuted ? 'volume-off' : 'volume-high'" class="text-sm" />
      </button>
    </div>
  </div>

  <!-- 2. Standard / Full Premium Audio Player Card -->
  <div
    v-else
    tabindex="0"
    @keydown="handleKeydown"
    class="relative overflow-hidden bg-white dark:bg-theme-card border border-slate-200/90 dark:border-theme-border rounded-2xl select-none transition-all shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-theme-primary/30 flex flex-col"
    :class="compact ? 'p-3.5 gap-2.5' : 'p-4 gap-3'"
  >
    <!-- Subtle ambient emerald glow when playing -->
    <div
      class="pointer-events-none absolute -top-12 -left-12 w-36 h-36 rounded-full bg-theme-primary/15 blur-2xl transition-opacity duration-500"
      :class="isPlaying ? 'opacity-100' : 'opacity-0'"
    />

    <audio
      ref="audioRef"
      class="hidden"
      :src="src"
      preload="metadata"
      @loadedmetadata="onLoadedMetadata"
      @durationchange="onDurationChange"
      @timeupdate="onTimeUpdate"
      @play="onPlay"
      @pause="onPause"
      @waiting="isLoading = true"
      @playing="isLoading = false; isPlaying = true"
      @ended="onEnded"
      @error="onError"
    />

    <!-- Header: Animated Equalizer Badge + Track Info + Close -->
    <div v-if="title || showClose" class="relative flex items-center justify-between gap-3 min-w-0">
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300"
          :class="isPlaying
            ? 'bg-theme-primary text-white shadow-md shadow-theme-primary/25'
            : 'bg-theme-primary/10 text-theme-primary border border-theme-primary/20'"
        >
          <!-- Animated 3-bar Equalizer when playing -->
          <div v-if="isPlaying" class="flex items-end gap-[2.5px] h-3.5">
            <span class="w-[2.5px] bg-white rounded-full eq-bar-1" />
            <span class="w-[2.5px] bg-white rounded-full eq-bar-2" />
            <span class="w-[2.5px] bg-white rounded-full eq-bar-3" />
          </div>
          <Icon v-else name="music-note-03" class="text-lg" />
        </div>
        <div class="flex flex-col min-w-0 flex-1">
          <span class="text-sm font-bold text-slate-900 dark:text-white truncate leading-tight" :title="title">
            {{ title }}
          </span>
          <span v-if="subtitle" class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {{ subtitle }}
          </span>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <span
          v-if="maxPlays > 0"
          class="px-2 py-0.5 rounded-full text-[10px] font-bold border"
          :class="isLimitReached
            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
            : 'bg-theme-primary/10 text-theme-primary border-theme-primary/20'"
        >
          {{ isLimitReached ? 'Limit reached' : `${remainingPlays} of ${maxPlays} left` }}
        </span>
        <button
          v-if="showClose"
          type="button"
          class="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors cursor-pointer shrink-0"
          title="Close"
          @click="emit('close')"
        >
          <Icon name="cancel-01" class="text-sm" />
        </button>
      </div>
    </div>

    <!-- Scrubber Track with Hover Preview Tooltip (optional via showSeeker) -->
    <div v-if="showSeeker" class="relative space-y-1.5">
      <div
        ref="scrubberRef"
        class="relative h-4 flex items-center group touch-none"
        :class="seekable ? 'cursor-pointer' : 'cursor-default'"
        @mousedown="seekable && startSeek($event)"
        @touchstart="seekable && startTouchSeek($event)"
        @mousemove="seekable && onScrubberHover($event)"
        @mouseleave="hoverPercent = null"
      >
        <div
          v-if="seekable && hoverPercent !== null && duration > 0"
          class="absolute -top-6 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-mono pointer-events-none shadow-md z-20"
          :style="{ left: `${hoverPercent}%` }"
        >
          {{ formatTime((hoverPercent / 100) * duration) }}
        </div>

        <div
          class="w-full h-1.5 transition-all duration-150 rounded-full bg-slate-200/80 dark:bg-theme-input relative overflow-hidden"
          :class="seekable ? 'group-hover:h-2' : ''"
        >
          <div
            v-if="seekable && hoverPercent !== null"
            class="absolute inset-y-0 left-0 bg-theme-primary/20 rounded-full pointer-events-none"
            :style="{ width: `${hoverPercent}%` }"
          />
          <div
            class="relative h-full bg-gradient-to-r from-theme-primary to-teal-400 rounded-full"
            :style="{ width: progressPercent > 0 ? (seekable ? `calc((100% - 14px) * ${progressPercent / 100} + 7px)` : `${progressPercent}%`) : '0px' }"
          />
        </div>

        <div
          v-if="seekable"
          class="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-theme-primary shadow-sm pointer-events-none transition-transform duration-150"
          :class="isSeeking ? 'scale-125' : 'scale-90 group-hover:scale-110'"
          :style="{ left: `calc((100% - 14px) * ${progressPercent / 100})` }"
        />
      </div>

      <div class="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 leading-none">
        <span class="text-slate-700 dark:text-slate-300 font-semibold">{{ formatTime(currentTime) }}</span>
        <span>{{ formattedDuration }}</span>
      </div>
    </div>

    <!-- Bottom Controls Bar -->
    <div class="relative flex items-center justify-between gap-2 pt-0.5">
      <!-- Left: Speed Pill (or time when seeker is hidden) -->
      <div class="flex items-center min-w-[44px]">
        <button
          v-if="showSpeed"
          type="button"
          class="h-7 px-2.5 rounded-lg text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-theme-app hover:bg-slate-200/80 dark:hover:bg-theme-hover border border-slate-200/60 dark:border-theme-border transition-colors cursor-pointer"
          title="Playback speed"
          @click="cyclePlaybackRate"
        >
          {{ playbackRate }}x
        </button>
        <span v-else-if="!showSeeker" class="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {{ formatTime(currentTime) }} / {{ formattedDuration }}
        </span>
      </div>

      <!-- Center: Transport Controls (-5s, Play/Pause, +5s) -->
      <div class="flex items-center gap-2">
        <button
          v-if="seekable"
          type="button"
          class="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-theme-hover transition-all active:scale-90 cursor-pointer"
          title="Rewind 5s"
          @click="skip(-5)"
        >
          <Icon name="backward-01" class="text-sm" />
        </button>

        <button
          type="button"
          class="w-10 h-10 rounded-full bg-theme-primary hover:bg-theme-primary-hover text-white flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          :class="isPlaying ? 'shadow-lg shadow-theme-primary/30 ring-4 ring-theme-primary/15' : 'shadow-sm'"
          :disabled="isLoading || !src || isPlayDisabled"
          :title="isPlaying ? (allowPause ? 'Pause' : 'Playing') : 'Play'"
          @click="togglePlay"
        >
          <Icon v-if="isLoading" name="loading-03" class="text-base animate-spin" />
          <Icon v-else-if="isPlaying" :name="allowPause ? 'pause' : 'volume-high'" class="text-base" />
          <Icon v-else name="play" class="text-base translate-x-[1px]" />
        </button>

        <button
          v-if="seekable"
          type="button"
          class="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-theme-hover transition-all active:scale-90 cursor-pointer"
          title="Forward 5s"
          @click="skip(5)"
        >
          <Icon name="forward-01" class="text-sm" />
        </button>
      </div>

      <!-- Right: Volume Mute + Inline Slider -->
      <div class="flex items-center gap-1.5 min-w-[44px] justify-end">
        <template v-if="showVolume">
          <button
            type="button"
            class="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors cursor-pointer"
            :title="isMuted ? 'Unmute' : 'Mute'"
            @click="toggleMute"
          >
            <Icon :name="isMuted || volume === 0 ? 'volume-off' : 'volume-high'" class="text-sm" />
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            :value="isMuted ? 0 : volume"
            @input="onVolumeInput"
            class="hidden sm:block w-14 h-1 accent-theme-primary cursor-pointer rounded-full"
            aria-label="Volume"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    title?: string
    subtitle?: string
    autoplay?: boolean
    compact?: boolean
    minimal?: boolean
    showClose?: boolean
    stopOtherOnPlay?: boolean
    /** Show or hide the scrubber bar entirely (e.g. strict listen-only exam mode) */
    showSeeker?: boolean
    /** Allow clicking/dragging scrubber and ±5s skip buttons */
    seekable?: boolean
    /** Allow pausing once playback has started */
    allowPause?: boolean
    /** Maximum number of full plays allowed (0 = unlimited, e.g. 1 for single-listen exam) */
    maxPlays?: number
    /** Show playback speed selector */
    showSpeed?: boolean
    /** Show mute/volume controls */
    showVolume?: boolean
  }>(),
  {
    title: '',
    subtitle: '',
    autoplay: false,
    compact: false,
    minimal: false,
    showClose: false,
    stopOtherOnPlay: true,
    showSeeker: true,
    seekable: true,
    allowPause: true,
    maxPlays: 0,
    showSpeed: true,
    showVolume: true
  }
)

const emit = defineEmits<{
  (e: 'play'): void
  (e: 'pause'): void
  (e: 'ended'): void
  (e: 'close'): void
  (e: 'limit-reached'): void
}>()

const instanceId = `audio_player_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`

const audioRef = ref<HTMLAudioElement | null>(null)
const scrubberRef = ref<HTMLDivElement | null>(null)

const isPlaying = ref(false)
const isLoading = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const isMuted = ref(false)
const volume = ref(1)
const playbackRate = ref(1)
const isSeeking = ref(false)
const hoverPercent = ref<number | null>(null)
const playCount = ref(0)

const isLimitReached = computed(() => props.maxPlays > 0 && playCount.value >= props.maxPlays)
const remainingPlays = computed(() => (props.maxPlays > 0 ? Math.max(0, props.maxPlays - playCount.value) : 0))
const isPlayDisabled = computed(() => (isPlaying.value && !props.allowPause) || (!isPlaying.value && isLimitReached.value))

const onScrubberHover = (e: MouseEvent) => {
  if (!props.seekable || !scrubberRef.value) return
  const rect = scrubberRef.value.getBoundingClientRect()
  const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
  hoverPercent.value = pct
}

const onVolumeInput = (e: Event) => {
  const val = Number((e.target as HTMLInputElement).value)
  volume.value = val
  if (audioRef.value) {
    audioRef.value.volume = val
    audioRef.value.muted = val === 0
    isMuted.value = val === 0
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.code === 'Space') {
    e.preventDefault()
    if (!isPlayDisabled.value) togglePlay()
  } else if (e.code === 'ArrowLeft' && props.seekable) {
    e.preventDefault()
    skip(-5)
  } else if (e.code === 'ArrowRight' && props.seekable) {
    e.preventDefault()
    skip(5)
  }
}

const progressPercent = computed(() => {
  if (!duration.value || duration.value <= 0 || !isFinite(duration.value)) return 0
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
})

const formatTime = (seconds: number) => {
  if (!seconds || isNaN(seconds) || !isFinite(seconds) || seconds < 0) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const m = String(mins).padStart(2, '0')
  const s = String(secs).padStart(2, '0')
  return `${m}:${s}`
}

const formattedDuration = computed(() => {
  if (!isFinite(duration.value) || duration.value <= 0) {
    return currentTime.value > 0 ? formatTime(currentTime.value) : '00:00'
  }
  return formatTime(duration.value)
})

const notifyOtherAudios = () => {
  if (props.stopOtherOnPlay && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('jb:audio-play', {
        detail: { id: instanceId }
      })
    )

    // Also pause any native <audio> elements on the page
    document.querySelectorAll('audio').forEach((el) => {
      if (el !== audioRef.value && !el.paused) {
        try {
          el.pause()
        } catch (_) {}
      }
    })
  }
}

const onOtherAudioPlay = (e: Event) => {
  if (!props.stopOtherOnPlay) return
  const customEvent = e as CustomEvent<{ id: string }>
  if (customEvent.detail?.id !== instanceId && isPlaying.value) {
    if (audioRef.value && !audioRef.value.paused) {
      audioRef.value.pause()
    }
    isPlaying.value = false
  }
}

const togglePlay = () => {
  if (!audioRef.value || isPlayDisabled.value) return
  if (isPlaying.value) {
    if (!props.allowPause) return
    audioRef.value.pause()
  } else {
    if (isLimitReached.value) return
    notifyOtherAudios()
    audioRef.value.play().catch(() => {})
  }
}

const skip = (seconds: number) => {
  if (!audioRef.value) return
  const maxDur = isFinite(duration.value) && duration.value > 0 ? duration.value : 3600
  const target = Math.max(0, Math.min(maxDur, audioRef.value.currentTime + seconds))
  audioRef.value.currentTime = target
  currentTime.value = target
}

const toggleMute = () => {
  if (!audioRef.value) return
  audioRef.value.muted = !audioRef.value.muted
  isMuted.value = audioRef.value.muted
}

const speedOptions = [1, 1.25, 1.5, 2]
const cyclePlaybackRate = () => {
  if (!audioRef.value) return
  const currentIndex = speedOptions.indexOf(playbackRate.value)
  const nextRate = speedOptions[(currentIndex + 1) % speedOptions.length] ?? 1
  playbackRate.value = nextRate
  audioRef.value.playbackRate = nextRate
}

// Scrubber dragging and seeking
const updateSeekPosition = (clientX: number) => {
  if (!scrubberRef.value || !audioRef.value || !isFinite(duration.value) || duration.value <= 0) return
  const rect = scrubberRef.value.getBoundingClientRect()
  const offsetX = Math.max(0, Math.min(rect.width, clientX - rect.left))
  const percent = offsetX / rect.width
  const targetTime = percent * duration.value
  currentTime.value = targetTime
  audioRef.value.currentTime = targetTime
}

const startSeek = (e: MouseEvent) => {
  isSeeking.value = true
  updateSeekPosition(e.clientX)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

const onMouseMove = (e: MouseEvent) => {
  if (isSeeking.value) {
    updateSeekPosition(e.clientX)
  }
}

const onMouseUp = () => {
  isSeeking.value = false
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
}

const startTouchSeek = (e: TouchEvent) => {
  const touch = e.touches[0]
  if (!touch) return
  isSeeking.value = true
  updateSeekPosition(touch.clientX)
  window.addEventListener('touchmove', onTouchMove)
  window.addEventListener('touchend', onTouchEnd)
}

const onTouchMove = (e: TouchEvent) => {
  const touch = e.touches[0]
  if (isSeeking.value && touch) {
    updateSeekPosition(touch.clientX)
  }
}

const onTouchEnd = () => {
  isSeeking.value = false
  window.removeEventListener('touchmove', onTouchMove)
  window.removeEventListener('touchend', onTouchEnd)
}

// Audio Event Listeners
const onLoadedMetadata = () => {
  if (audioRef.value) {
    const rawDuration = audioRef.value.duration
    if (isFinite(rawDuration) && rawDuration > 0) {
      duration.value = rawDuration
    } else if (rawDuration === Infinity) {
      // Fix for WebM blobs generated by MediaRecorder having Infinity duration in Chrome
      duration.value = 0
      const el = audioRef.value
      const onSeekEnd = () => {
        el.removeEventListener('timeupdate', onSeekEnd)
        if (isFinite(el.duration) && el.duration > 0) {
          duration.value = el.duration
        }
        el.currentTime = 0
      }
      el.addEventListener('timeupdate', onSeekEnd, { once: true })
      el.currentTime = 1e101
    } else {
      duration.value = 0
    }

    currentTime.value = audioRef.value.currentTime || 0
    isLoading.value = false
    if (props.autoplay) {
      notifyOtherAudios()
      audioRef.value.play().catch(() => {})
    }
  }
}

const onDurationChange = () => {
  if (audioRef.value) {
    const raw = audioRef.value.duration
    if (isFinite(raw) && raw > 0) {
      duration.value = raw
    }
  }
}

const onTimeUpdate = () => {
  if (audioRef.value && !isSeeking.value) {
    currentTime.value = audioRef.value.currentTime || 0
    const raw = audioRef.value.duration
    if (isFinite(raw) && raw > 0) {
      duration.value = raw
    } else if (currentTime.value > duration.value) {
      duration.value = currentTime.value
    }
  }
}

const onPlay = () => {
  isPlaying.value = true
  isLoading.value = false
  notifyOtherAudios()
  emit('play')
}

const onPause = () => {
  isPlaying.value = false
  emit('pause')
}

const onEnded = () => {
  if (currentTime.value > duration.value || !isFinite(duration.value)) {
    duration.value = currentTime.value
  }
  isPlaying.value = false
  currentTime.value = 0
  playCount.value += 1
  if (isLimitReached.value) {
    emit('limit-reached')
  }
  emit('ended')
}

watch(() => props.src, () => {
  playCount.value = 0
})

const onError = () => {
  isLoading.value = false
  isPlaying.value = false
}

// Watch for src changes
watch(
  () => props.src,
  (newSrc) => {
    currentTime.value = 0
    duration.value = 0
    isPlaying.value = false
    if (audioRef.value && newSrc) {
      audioRef.value.load()
      if (props.autoplay) {
        notifyOtherAudios()
        audioRef.value.play().catch(() => {})
      }
    }
  }
)

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('jb:audio-play', onOtherAudioPlay)
  }
  if (audioRef.value && props.src) {
    audioRef.value.load()
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('jb:audio-play', onOtherAudioPlay)
  }
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
  window.removeEventListener('touchmove', onTouchMove)
  window.removeEventListener('touchend', onTouchEnd)
})
</script>

<style scoped>
@keyframes eq-bounce {
  0%, 100% { height: 4px; }
  50% { height: 14px; }
}
.eq-bar-1 {
  animation: eq-bounce 0.7s ease-in-out infinite;
}
.eq-bar-2 {
  animation: eq-bounce 0.55s ease-in-out 0.15s infinite;
}
.eq-bar-3 {
  animation: eq-bounce 0.8s ease-in-out 0.3s infinite;
}
</style>

<style scoped></style>
