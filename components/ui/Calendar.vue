<template>
  <div
    class="flex flex-col rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-hidden select-none"
    :style="{ height: height }"
  >
    <!-- Top Calendar Header -->
    <div class="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 border-b border-theme-border bg-slate-50/70 dark:bg-theme-app/60 shrink-0">
      <!-- Left: Sidebar Toggle + Today + Prev/Next + Title -->
      <div class="flex items-center gap-2 min-w-0">
        <UiButton
          v-if="showSidebar"
          variant="ghost"
          size="xs"
          icon="sidebar-left"
          title="Toggle Sidebar"
          @click="sidebarOpen = !sidebarOpen"
        />
        <UiButton variant="outline" size="xs" @click="goToday">Today</UiButton>
        <UiButtonGroup>
          <UiButton variant="outline" size="xs" icon="arrow-left-01" class="!px-2" @click="goPrev" />
          <UiButton variant="outline" size="xs" icon="arrow-right-01" class="!px-2" @click="goNext" />
        </UiButtonGroup>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate ml-1">
          {{ headerTitle }}
        </h3>
      </div>

      <!-- Right: FormSearch + View Switcher + Settings + Create -->
      <div class="flex items-center gap-2 flex-wrap">
        <div class="w-44 sm:w-52">
          <FormSearch v-model="searchQuery" placeholder="Search events..." />
        </div>

        <UiButtonGroup>
          <UiButton
            v-for="m in (['month', 'week', 'day'] as const)"
            :key="m"
            size="xs"
            :variant="currentView === m ? 'primary' : 'outline'"
            class="capitalize"
            @click="setView(m)"
          >
            {{ m }}
          </UiButton>
        </UiButtonGroup>

        <!-- Calendar Settings Popover -->
        <div ref="settingsRef" class="relative">
          <UiButton
            variant="outline"
            size="xs"
            icon="settings-02"
            title="Calendar Settings"
            @click="settingsOpen = !settingsOpen"
          />
          <Transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="opacity-0 scale-95 -translate-y-1"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 -translate-y-1"
          >
            <div
              v-if="settingsOpen"
              class="absolute right-0 mt-2 w-64 rounded-xl border border-theme-border bg-white dark:bg-theme-card shadow-xl p-3.5 z-50 space-y-3.5"
            >
              <div class="flex items-center justify-between border-b border-theme-border pb-2">
                <span class="text-xs font-bold text-slate-900 dark:text-white">Calendar Settings</span>
                <button
                  type="button"
                  class="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  @click="resetSettings"
                >
                  Reset
                </button>
              </div>

              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-slate-600 dark:text-slate-300">Show Weekends</span>
                <FormSwitch v-model="showWeekends" size="sm" />
              </div>

              <div class="flex items-center justify-between gap-2">
                <span class="text-xs text-slate-600 dark:text-slate-300">Dim Past Events</span>
                <FormSwitch v-model="dimPastEvents" size="sm" />
              </div>

              <div class="space-y-1.5">
                <span class="text-xs text-slate-600 dark:text-slate-300 block">Time Format</span>
                <UiButtonGroup block>
                  <UiButton size="xs" :variant="timeFormat === '24h' ? 'primary' : 'outline'" @click="timeFormat = '24h'">24h</UiButton>
                  <UiButton size="xs" :variant="timeFormat === '12h' ? 'primary' : 'outline'" @click="timeFormat = '12h'">12h</UiButton>
                </UiButtonGroup>
              </div>

              <div class="space-y-1.5">
                <span class="text-xs text-slate-600 dark:text-slate-300 block">Row Density</span>
                <UiButtonGroup block>
                  <UiButton size="xs" :variant="slotHeight === 44 ? 'primary' : 'outline'" @click="slotHeight = 44">Compact</UiButton>
                  <UiButton size="xs" :variant="slotHeight === 56 ? 'primary' : 'outline'" @click="slotHeight = 56">Normal</UiButton>
                  <UiButton size="xs" :variant="slotHeight === 72 ? 'primary' : 'outline'" @click="slotHeight = 72">Relaxed</UiButton>
                </UiButtonGroup>
              </div>
            </div>
          </Transition>
        </div>

        <UiButton
          v-if="creatable"
          variant="primary"
          size="xs"
          icon="add-01"
          @click="emit('create-click', currentDate.format('YYYY-MM-DD'))"
        >
          <span class="hidden sm:inline">New Event</span>
        </UiButton>
      </div>
    </div>

    <!-- Body: Smooth Collapsible Left Sidebar + Main Calendar Grid -->
    <div class="flex-1 flex min-h-0 overflow-hidden relative">
      <!-- Left Sidebar with Smooth Width & Opacity Transition -->
      <aside
        v-if="showSidebar"
        class="shrink-0 bg-slate-50/40 dark:bg-theme-app/30 overflow-hidden transition-all duration-300 ease-out hidden md:flex flex-col"
        :class="sidebarOpen ? 'w-60 opacity-100 border-r border-theme-border' : 'w-0 opacity-0 border-r-0 pointer-events-none'"
      >
        <div class="w-60 p-3 flex flex-col gap-4 overflow-y-auto h-full">
          <!-- Mini Month Calendar -->
          <div class="space-y-2">
            <div class="flex items-center justify-between px-1">
              <span class="text-xs font-bold text-slate-800 dark:text-slate-200">
                {{ miniMonth.format('MMMM YYYY') }}
              </span>
              <div class="flex items-center gap-0.5">
                <button
                  type="button"
                  class="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-theme-hover text-slate-500 cursor-pointer"
                  @click="miniMonth = miniMonth.subtract(1, 'month')"
                >
                  <Icon name="arrow-left-01" class="text-xs" />
                </button>
                <button
                  type="button"
                  class="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-theme-hover text-slate-500 cursor-pointer"
                  @click="miniMonth = miniMonth.add(1, 'month')"
                >
                  <Icon name="arrow-right-01" class="text-xs" />
                </button>
              </div>
            </div>

            <div class="grid grid-cols-7 text-center text-[10px] font-semibold text-slate-400">
              <span v-for="d in ['S', 'M', 'T', 'W', 'T', 'F', 'S']" :key="d" class="py-1">{{ d }}</span>
            </div>

            <div class="grid grid-cols-7 gap-y-0.5 text-center">
              <button
                v-for="cell in miniMonthDays"
                :key="cell.dateStr"
                type="button"
                class="h-7 w-7 mx-auto rounded-full text-[11px] flex items-center justify-center transition-colors cursor-pointer relative"
                :class="[
                  cell.dateStr === currentDate.format('YYYY-MM-DD')
                    ? 'bg-emerald-500 text-white font-bold shadow-xs'
                    : cell.isToday
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold'
                      : cell.isCurrentMonth
                        ? 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-theme-hover'
                        : 'text-slate-400/60 dark:text-slate-600'
                ]"
                @click="selectDate(cell.dateStr)"
              >
                {{ cell.day }}
                <span
                  v-if="hasEventsOn(cell.dateStr) && cell.dateStr !== currentDate.format('YYYY-MM-DD')"
                  class="absolute bottom-0.5 w-1 h-1 rounded-full bg-emerald-500"
                />
              </button>
            </div>
          </div>

          <!-- Category Filters using our FormCheckbox -->
          <div v-if="categories.length > 0" class="space-y-2.5 pt-3 border-t border-theme-border">
            <div class="flex items-center justify-between px-1">
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Calendars</span>
              <button
                type="button"
                class="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                @click="toggleAllCategories"
              >
                {{ activeCategories.length === categories.length ? 'None' : 'All' }}
              </button>
            </div>

            <div class="space-y-1.5 px-1">
              <div
                v-for="cat in categories"
                :key="cat.id"
                class="flex items-center justify-between gap-2"
              >
                <FormCheckbox
                  :model-value="activeCategories.includes(cat.id)"
                  :label="cat.label"
                  size="sm"
                  @update:model-value="toggleCategory(cat.id)"
                />
                <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: cat.color }" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main Canvas -->
      <div class="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <!-- 1. MONTH VIEW (Header sticky inside same scroll container for exact alignment) -->
        <div v-if="currentView === 'month'" class="flex-1 overflow-y-auto flex flex-col min-h-0">
          <div
            class="sticky top-0 z-20 grid border-b border-theme-border bg-slate-50 dark:bg-theme-app shrink-0"
            :style="{ gridTemplateColumns: `repeat(${monthHeaders.length}, minmax(0, 1fr))` }"
          >
            <div
              v-for="dayName in monthHeaders"
              :key="dayName"
              class="py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-r border-theme-border last:border-r-0"
            >
              {{ dayName }}
            </div>
          </div>

          <div
            class="flex-1 grid auto-rows-fr"
            :style="{ gridTemplateColumns: `repeat(${monthHeaders.length}, minmax(0, 1fr))` }"
          >
            <div
              v-for="cell in monthGridDays"
              :key="cell.dateStr"
              class="min-h-[96px] p-1.5 border-r border-b border-theme-border last:border-r-0 flex flex-col gap-1 transition-colors cursor-pointer"
              :class="[
                cell.isCurrentMonth
                  ? 'bg-white dark:bg-theme-card hover:bg-slate-50/80 dark:hover:bg-theme-hover/40'
                  : 'bg-slate-50/50 dark:bg-theme-app/40 text-slate-400'
              ]"
              @click="emit('slot-click', { date: cell.dateStr, hour: 9 })"
            >
              <div class="flex items-center justify-between">
                <span
                  class="w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center"
                  :class="cell.isToday
                    ? 'bg-emerald-500 text-white'
                    : cell.isCurrentMonth
                      ? 'text-slate-700 dark:text-slate-200'
                      : 'text-slate-400 dark:text-slate-600'"
                >
                  {{ cell.day }}
                </span>
                <span v-if="eventsForDate(cell.dateStr).length > 3" class="text-[10px] font-medium text-slate-400">
                  +{{ eventsForDate(cell.dateStr).length - 3 }} more
                </span>
              </div>

              <div class="space-y-1 overflow-hidden">
                <button
                  v-for="ev in eventsForDate(cell.dateStr).slice(0, 3)"
                  :key="ev.id"
                  type="button"
                  class="w-full text-left px-1.5 py-0.5 rounded text-[11px] font-medium truncate flex items-center gap-1 transition-opacity hover:opacity-85 cursor-pointer"
                  :class="{ 'opacity-45': dimPastEvents && isPastEvent(ev) }"
                  :style="getEventPillStyle(ev)"
                  @click.stop="emit('event-click', ev)"
                >
                  <span class="w-1.5 h-1.5 rounded-full shrink-0" :style="{ backgroundColor: getEventColor(ev) }" />
                  <span class="font-mono text-[10px] opacity-75 shrink-0">{{ formatTime(ev.startTime) }}</span>
                  <span class="truncate">{{ ev.title }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. WEEK / DAY TIME GRID VIEW (Header sticky inside same scroll container so borders ALWAYS align 100%) -->
        <div v-else class="flex-1 overflow-y-auto relative">
          <!-- Sticky Day Column Headers -->
          <div class="sticky top-0 z-20 flex border-b border-theme-border bg-slate-50 dark:bg-theme-app">
            <div class="w-16 shrink-0 border-r border-theme-border" />
            <div class="flex-1 grid" :style="{ gridTemplateColumns: `repeat(${visibleDays.length}, minmax(0, 1fr))` }">
              <div
                v-for="day in visibleDays"
                :key="day.dateStr"
                class="py-2 px-2 text-center border-r border-theme-border last:border-r-0"
              >
                <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">{{ day.dayName }}</div>
                <div
                  class="mt-0.5 w-7 h-7 mx-auto rounded-full text-xs font-bold flex items-center justify-center"
                  :class="day.isToday ? 'bg-emerald-500 text-white' : 'text-slate-800 dark:text-slate-200'"
                >
                  {{ day.dayNum }}
                </div>
              </div>
            </div>
          </div>

          <!-- Hourly Grid -->
          <div class="flex relative" :style="{ height: `${hours.length * slotHeight}px` }">
            <!-- Time Gutter -->
            <div class="w-16 shrink-0 border-r border-theme-border relative">
              <div
                v-for="(h, idx) in hours"
                :key="h"
                class="absolute left-0 right-0 pr-2 text-right text-[10px] font-mono text-slate-400 -translate-y-2"
                :style="{ top: `${idx * slotHeight}px` }"
              >
                {{ idx > 0 ? formatHourLabel(h) : '' }}
              </div>
            </div>

            <!-- Day Columns -->
            <div
              class="flex-1 grid relative"
              :style="{ gridTemplateColumns: `repeat(${visibleDays.length}, minmax(0, 1fr))` }"
            >
              <div
                v-for="day in visibleDays"
                :key="day.dateStr"
                class="relative border-r border-theme-border last:border-r-0"
              >
                <!-- Hourly clickable slots -->
                <div
                  v-for="h in hours"
                  :key="h"
                  class="border-b border-slate-100 dark:border-theme-border/60 hover:bg-emerald-500/5 transition-colors cursor-pointer"
                  :style="{ height: `${slotHeight}px` }"
                  @click="emit('slot-click', { date: day.dateStr, hour: h })"
                />

                <!-- Positioned Events -->
                <button
                  v-for="ev in eventsForDate(day.dateStr)"
                  :key="ev.id"
                  type="button"
                  class="absolute left-1 right-1 rounded-lg px-2 py-1 text-left overflow-hidden border-l-[3px] shadow-xs transition-all hover:brightness-95 dark:hover:brightness-110 cursor-pointer z-10"
                  :class="{ 'opacity-45': dimPastEvents && isPastEvent(ev) }"
                  :style="getTimeGridEventStyle(ev)"
                  @click.stop="emit('event-click', ev)"
                >
                  <p class="text-[11px] font-bold truncate leading-tight">{{ ev.title }}</p>
                  <p class="text-[10px] font-mono opacity-80 truncate">{{ formatTime(ev.startTime) }} – {{ formatTime(ev.endTime) }}</p>
                  <p v-if="ev.location && slotHeight >= 52" class="text-[10px] opacity-75 truncate mt-0.5">{{ ev.location }}</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import dayjs from 'dayjs'

export interface CalendarCategory {
  id: string
  label: string
  color: string
}

export interface CalendarEvent {
  id: string | number
  title: string
  /** YYYY-MM-DD */
  date: string
  /** HH:mm */
  startTime: string
  /** HH:mm */
  endTime: string
  categoryId?: string
  color?: string
  location?: string
  description?: string
}

const props = withDefaults(defineProps<{
  events: CalendarEvent[]
  modelValue?: string
  view?: 'month' | 'week' | 'day'
  categories?: CalendarCategory[]
  showSidebar?: boolean
  creatable?: boolean
  startHour?: number
  endHour?: number
  hourHeight?: number
  height?: string
}>(), {
  modelValue: () => dayjs().format('YYYY-MM-DD'),
  view: 'week',
  categories: () => [],
  showSidebar: true,
  creatable: true,
  startHour: 7,
  endHour: 20,
  hourHeight: 56,
  height: '640px'
})

const emit = defineEmits<{
  (e: 'update:modelValue', date: string): void
  (e: 'update:view', view: 'month' | 'week' | 'day'): void
  (e: 'event-click', event: CalendarEvent): void
  (e: 'slot-click', payload: { date: string; hour: number }): void
  (e: 'create-click', date: string): void
}>()

const currentDate = ref(dayjs(props.modelValue))
const miniMonth = ref(dayjs(props.modelValue).startOf('month'))
const currentView = ref<'month' | 'week' | 'day'>(props.view)
const sidebarOpen = ref(true)
const searchQuery = ref('')
const activeCategories = ref<string[]>(props.categories.map(c => c.id))

// Calendar Settings State
const settingsOpen = ref(false)
const settingsRef = ref<HTMLElement | null>(null)
const showWeekends = ref(true)
const dimPastEvents = ref(false)
const timeFormat = ref<'24h' | '12h'>('24h')
const slotHeight = ref(props.hourHeight)

const resetSettings = () => {
  showWeekends.value = true
  dimPastEvents.value = false
  timeFormat.value = '24h'
  slotHeight.value = props.hourHeight
}

const handleClickOutside = (e: MouseEvent) => {
  if (settingsOpen.value && settingsRef.value && !settingsRef.value.contains(e.target as Node)) {
    settingsOpen.value = false
  }
}

onMounted(() => {
  if (import.meta.client) document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  if (import.meta.client) document.removeEventListener('click', handleClickOutside)
})

watch(() => props.modelValue, (v) => {
  if (v) {
    currentDate.value = dayjs(v)
    miniMonth.value = dayjs(v).startOf('month')
  }
})

watch(() => props.view, (v) => {
  currentView.value = v
})

watch(() => props.categories, (cats) => {
  activeCategories.value = cats.map(c => c.id)
})

const hours = computed(() => {
  const list: number[] = []
  for (let h = props.startHour; h <= props.endHour; h++) list.push(h)
  return list
})

const formatHourLabel = (h: number) => {
  if (timeFormat.value === '24h') return `${String(h).padStart(2, '0')}:00`
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hr = h % 12 || 12
  return `${hr} ${suffix}`
}

const formatTime = (time: string) => {
  if (timeFormat.value === '24h') return time
  const [h, m] = time.split(':').map(Number)
  const hr = (h || 0) % 12 || 12
  const suffix = (h || 0) >= 12 ? 'PM' : 'AM'
  return `${hr}:${String(m || 0).padStart(2, '0')} ${suffix}`
}

const isPastEvent = (ev: CalendarEvent) => {
  return dayjs(`${ev.date} ${ev.endTime}`).isBefore(dayjs())
}

const headerTitle = computed(() => {
  if (currentView.value === 'day') return currentDate.value.format('dddd, D MMMM YYYY')
  if (currentView.value === 'week') {
    const start = currentDate.value.startOf('week')
    const end = currentDate.value.endOf('week')
    return start.month() === end.month()
      ? `${start.format('D')} – ${end.format('D MMMM YYYY')}`
      : `${start.format('D MMM')} – ${end.format('D MMM YYYY')}`
  }
  return currentDate.value.format('MMMM YYYY')
})

const setView = (v: 'month' | 'week' | 'day') => {
  currentView.value = v
  emit('update:view', v)
}

const selectDate = (dateStr: string) => {
  currentDate.value = dayjs(dateStr)
  miniMonth.value = currentDate.value.startOf('month')
  emit('update:modelValue', dateStr)
}

const goToday = () => selectDate(dayjs().format('YYYY-MM-DD'))

const goPrev = () => {
  const unit = currentView.value === 'month' ? 'month' : currentView.value === 'week' ? 'week' : 'day'
  selectDate(currentDate.value.subtract(1, unit).format('YYYY-MM-DD'))
}

const goNext = () => {
  const unit = currentView.value === 'month' ? 'month' : currentView.value === 'week' ? 'week' : 'day'
  selectDate(currentDate.value.add(1, unit).format('YYYY-MM-DD'))
}

const toggleCategory = (id: string) => {
  const idx = activeCategories.value.indexOf(id)
  if (idx > -1) activeCategories.value.splice(idx, 1)
  else activeCategories.value.push(id)
}

const toggleAllCategories = () => {
  activeCategories.value = activeCategories.value.length === props.categories.length
    ? []
    : props.categories.map(c => c.id)
}

const filteredEvents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return props.events.filter(ev => {
    if (props.categories.length > 0 && ev.categoryId && !activeCategories.value.includes(ev.categoryId)) {
      return false
    }
    if (q && !ev.title.toLowerCase().includes(q) && !(ev.location || '').toLowerCase().includes(q)) {
      return false
    }
    return true
  })
})

const eventsForDate = (dateStr: string) => {
  return filteredEvents.value
    .filter(e => e.date === dateStr)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
}

const hasEventsOn = (dateStr: string) => filteredEvents.value.some(e => e.date === dateStr)

const buildMonthCells = (base: dayjs.Dayjs, includeWeekends: boolean) => {
  const start = base.startOf('month').startOf('week')
  const todayStr = dayjs().format('YYYY-MM-DD')
  const cells = []
  for (let i = 0; i < 42; i++) {
    const d = start.add(i, 'day')
    if (!includeWeekends && (d.day() === 0 || d.day() === 6)) continue
    const dateStr = d.format('YYYY-MM-DD')
    cells.push({
      dateStr,
      day: d.date(),
      isCurrentMonth: d.month() === base.month(),
      isToday: dateStr === todayStr
    })
  }
  return cells
}

const miniMonthDays = computed(() => buildMonthCells(miniMonth.value, true))
const monthHeaders = computed(() => showWeekends.value ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])
const monthGridDays = computed(() => buildMonthCells(currentDate.value, showWeekends.value))

const visibleDays = computed(() => {
  const todayStr = dayjs().format('YYYY-MM-DD')
  if (currentView.value === 'day') {
    const d = currentDate.value
    return [{ dateStr: d.format('YYYY-MM-DD'), dayName: d.format('ddd'), dayNum: d.date(), isToday: d.format('YYYY-MM-DD') === todayStr }]
  }
  const start = currentDate.value.startOf('week')
  const days = []
  for (let i = 0; i < 7; i++) {
    const d = start.add(i, 'day')
    if (!showWeekends.value && (d.day() === 0 || d.day() === 6)) continue
    const dateStr = d.format('YYYY-MM-DD')
    days.push({ dateStr, dayName: d.format('ddd'), dayNum: d.date(), isToday: dateStr === todayStr })
  }
  return days
})

const getEventColor = (ev: CalendarEvent): string => {
  if (ev.color) return ev.color
  const cat = props.categories.find(c => c.id === ev.categoryId)
  return cat?.color || '#10b981'
}

const getEventPillStyle = (ev: CalendarEvent) => {
  const color = getEventColor(ev)
  return {
    backgroundColor: `${color}1f`,
    color
  }
}

const timeToMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

const getTimeGridEventStyle = (ev: CalendarEvent) => {
  const startMin = timeToMinutes(ev.startTime) - props.startHour * 60
  const endMin = timeToMinutes(ev.endTime) - props.startHour * 60
  const top = Math.max(0, (startMin / 60) * slotHeight.value)
  const height = Math.max(26, ((endMin - startMin) / 60) * slotHeight.value - 2)
  const color = getEventColor(ev)
  return {
    top: `${top}px`,
    height: `${height}px`,
    backgroundColor: `${color}22`,
    borderLeftColor: color,
    color
  }
}
</script>
