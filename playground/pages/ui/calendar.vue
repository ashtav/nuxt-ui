<template>
  <div class="space-y-8 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiCalendar</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;UiCalendar /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Full-page interactive schedule calendar with Month, Week, and Day views, collapsible mini-calendar sidebar, category filters, live search, and slot/event click hooks.
      </p>
    </div>

    <!-- Live Calendar Demo -->
    <UiCalendar
      v-model="selectedDate"
      v-model:view="viewMode"
      :events="events"
      :categories="categories"
      height="660px"
      @event-click="openEventDetail"
      @slot-click="openQuickCreate"
      @create-click="(date) => openQuickCreate({ date, hour: 10 })"
    />

    <!-- Event Detail Modal -->
    <UiModal
      v-model:open="detailOpen"
      :title="selectedEvent?.title || 'Event Details'"
      size="sm"
    >
      <div v-if="selectedEvent" class="space-y-3 text-xs">
        <div class="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <Icon name="calendar-03" class="text-emerald-500 text-sm" />
          <span class="font-medium">{{ selectedEvent.date }} • {{ selectedEvent.startTime }} – {{ selectedEvent.endTime }}</span>
        </div>
        <div v-if="selectedEvent.location" class="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <Icon name="location-01" class="text-rose-500 text-sm" />
          <span>{{ selectedEvent.location }}</span>
        </div>
        <p v-if="selectedEvent.description" class="text-slate-500 dark:text-slate-400 leading-relaxed pt-1 border-t border-theme-border">
          {{ selectedEvent.description }}
        </p>
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UiButton variant="danger" size="sm" icon="delete-02" @click="deleteSelectedEvent">Delete</UiButton>
          <UiButton variant="outline" size="sm" @click="detailOpen = false">Close</UiButton>
        </div>
      </template>
    </UiModal>

    <!-- Quick Create Modal (Using our custom Form components) -->
    <UiModal
      v-model:open="createOpen"
      title="Create Schedule Event"
      description="Schedule a new meeting, demo, or release milestone directly on the calendar."
      size="md"
    >
      <div class="space-y-4">
        <FormInput
          v-model="draft.title"
          label="Event Title"
          placeholder="e.g. Sprint Review & Retrospective"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FormDatePicker v-model="draft.date" label="Date" />
          <FormTimePicker v-model="draft.startTime" label="Start Time" />
          <FormTimePicker v-model="draft.endTime" label="End Time" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormSelect
            v-model="draft.categoryId"
            label="Calendar Category"
            :options="categories.map(c => ({ label: c.label, value: c.id }))"
          />
          <FormInput
            v-model="draft.location"
            label="Location / Meeting Link"
            placeholder="Google Meet / Room A"
          />
        </div>

        <FormTextarea
          v-model="draft.description"
          label="Notes & Agenda"
          placeholder="Add agenda, participants, or preparation notes..."
          :rows="3"
        />
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UiButton variant="outline" size="sm" @click="createOpen = false">Cancel</UiButton>
          <UiButton variant="primary" size="sm" icon="add-01" @click="saveDraftEvent">Add Event</UiButton>
        </div>
      </template>
    </UiModal>

    <!-- Code Example -->
    <DocCodeBlock :code="exampleCode" title="UiCalendar Usage" />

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
              <th class="px-4 py-3 font-bold">Prop / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">events</td><td class="px-4 py-3 font-mono text-slate-500">CalendarEvent[]</td><td class="px-4 py-3 font-mono">required</td><td class="px-4 py-3">Array of events (<code class="font-mono">id, title, date, startTime, endTime, categoryId, color, location, description</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">modelValue (v-model)</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono">today</td><td class="px-4 py-3">Active focused date in <code class="font-mono">YYYY-MM-DD</code> format.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">view (v-model:view)</td><td class="px-4 py-3 font-mono text-slate-500">'month' | 'week' | 'day'</td><td class="px-4 py-3 font-mono">'week'</td><td class="px-4 py-3">Current calendar display mode.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">categories</td><td class="px-4 py-3 font-mono text-slate-500">CalendarCategory[]</td><td class="px-4 py-3 font-mono">[]</td><td class="px-4 py-3">Optional color-coded calendar categories rendered as <code class="font-mono">FormCheckbox</code> filters in the sidebar.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">showSidebar / creatable</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono">true</td><td class="px-4 py-3">Shows collapsible mini-calendar sidebar and the <code class="font-mono">New Event</code> button.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">startHour / endHour / hourHeight</td><td class="px-4 py-3 font-mono text-slate-500">number</td><td class="px-4 py-3 font-mono">7 / 20 / 56</td><td class="px-4 py-3">Time range and default pixel height per hour row in Week/Day views.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">height</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono">'640px'</td><td class="px-4 py-3">Total CSS height of the calendar container.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@event-click / @slot-click / @create-click</td><td class="px-4 py-3 font-mono text-slate-500">events</td><td class="px-4 py-3 font-mono">—</td><td class="px-4 py-3">Emitted when clicking an event, an empty time/day slot, or the New Event button.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import dayjs from 'dayjs'
import { toast } from 'vue-sonner'
import type { CalendarEvent, CalendarCategory } from '../../../components/ui/Calendar.vue'

definePageMeta({ title: 'UiCalendar Showcase' })

const today = dayjs()
const selectedDate = ref(today.format('YYYY-MM-DD'))
const viewMode = ref<'month' | 'week' | 'day'>('week')

const categories: CalendarCategory[] = [
  { id: 'meeting', label: 'Team Meetings', color: '#10b981' },
  { id: 'product', label: 'Product & Design', color: '#6366f1' },
  { id: 'client', label: 'Client Demos', color: '#f59e0b' },
  { id: 'release', label: 'Release & Ops', color: '#f43f5e' }
]

const events = ref<CalendarEvent[]>([
  { id: 1, title: 'Daily Engineering Standup', date: today.format('YYYY-MM-DD'), startTime: '09:00', endTime: '09:45', categoryId: 'meeting', location: 'Google Meet', description: 'Quick sync on sprint blockers and PR reviews.' },
  { id: 2, title: 'UI System Design Review', date: today.format('YYYY-MM-DD'), startTime: '11:00', endTime: '12:30', categoryId: 'product', location: 'Meeting Room B', description: 'Reviewing new Table, ButtonGroup, and Calendar primitives.' },
  { id: 3, title: 'Client Demo — Enterprise Portal', date: today.format('YYYY-MM-DD'), startTime: '14:00', endTime: '15:30', categoryId: 'client', location: 'Zoom Room 2', description: 'Walkthrough of Q4 payroll and reporting features.' },
  { id: 4, title: 'Sprint Planning', date: today.add(1, 'day').format('YYYY-MM-DD'), startTime: '10:00', endTime: '11:30', categoryId: 'meeting', location: 'Main Hall', description: 'Prioritizing backlog items for the upcoming 2-week sprint.' },
  { id: 5, title: 'Production Release v2.4', date: today.add(2, 'day').format('YYYY-MM-DD'), startTime: '16:00', endTime: '17:30', categoryId: 'release', location: 'Cloudflare / CI', description: 'Deploy release candidate and verify smoke tests.' },
  { id: 6, title: 'Architecture Deep Dive', date: today.subtract(1, 'day').format('YYYY-MM-DD'), startTime: '13:30', endTime: '15:00', categoryId: 'product', location: 'Meeting Room A', description: 'Discussing caching strategy and API rate limiting.' }
])

const detailOpen = ref(false)
const selectedEvent = ref<CalendarEvent | null>(null)

const openEventDetail = (ev: CalendarEvent) => {
  selectedEvent.value = ev
  detailOpen.value = true
}

const deleteSelectedEvent = () => {
  if (!selectedEvent.value) return
  events.value = events.value.filter(e => e.id !== selectedEvent.value?.id)
  toast.success(`Deleted "${selectedEvent.value.title}"`)
  detailOpen.value = false
}

const createOpen = ref(false)
const draft = ref({
  title: '',
  date: today.format('YYYY-MM-DD'),
  startTime: '10:00',
  endTime: '11:00',
  categoryId: 'meeting',
  location: '',
  description: ''
})

const openQuickCreate = ({ date, hour }: { date: string; hour: number }) => {
  draft.value = {
    title: '',
    date,
    startTime: `${String(hour).padStart(2, '0')}:00`,
    endTime: `${String(Math.min(23, hour + 1)).padStart(2, '0')}:00`,
    categoryId: 'meeting',
    location: '',
    description: ''
  }
  createOpen.value = true
}

const saveDraftEvent = () => {
  if (!draft.value.title.trim()) {
    toast.error('Please enter an event title')
    return
  }
  events.value.push({
    id: Date.now(),
    ...draft.value
  })
  toast.success(`Added "${draft.value.title}"`)
  createOpen.value = false
}

const exampleCode = `<UiCalendar
  v-model="selectedDate"
  v-model:view="viewMode"
  :events="events"
  :categories="categories"
  height="660px"
  @event-click="openEventDetail"
  @slot-click="openQuickCreate"
/>`
</script>

