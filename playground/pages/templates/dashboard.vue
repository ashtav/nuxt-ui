<template>
  <UiPageContainer>
    <div class="space-y-6 pb-12">
      <!-- Top Page Header -->
      <UiPageHeader
        title="Dashboard"
        subtitle="Overview of sales, user growth, traffic channels, and regional performance."
        :actions="headerActions"
      />

      <!-- Row 1: Welcome Banner + Total Users + Active Users -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Welcome Card (6 cols) -->
        <UiCard class="lg:col-span-6 h-full" hoverable>
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 h-full">
            <div class="space-y-5 flex-1 min-w-0">
              <div>
                <h2 class="text-lg font-bold text-slate-900 dark:text-white">
                  Welcome back, John
                </h2>
                <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-xs">
                  You have <span class="font-semibold text-slate-700 dark:text-slate-200">5 new messages</span> and
                  <span class="font-semibold text-slate-700 dark:text-slate-200">2 new notifications</span>.
                </p>
              </div>

              <div class="flex flex-wrap items-end gap-6 pt-1">
                <div class="w-28 space-y-1.5">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Today's Sales</span>
                  <div class="flex items-center gap-1.5">
                    <span class="text-base font-black text-slate-900 dark:text-white tabular-nums">
                      <UiCounter :value="6782" />
                    </span>
                    <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">7% ↑</span>
                  </div>
                  <UiProgress :value="68" size="xs" color="emerald" />
                </div>

                <div class="w-28 space-y-1.5">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Growth Rate</span>
                  <div class="flex items-center gap-1.5">
                    <span class="text-base font-black text-slate-900 dark:text-white tabular-nums">78.4%</span>
                    <span class="text-xs font-semibold text-rose-600 dark:text-rose-400">-1% ↓</span>
                  </div>
                  <UiProgress :value="78.4" size="xs" color="rose" />
                </div>
              </div>
            </div>

            <!-- Right Celebration Vector Illustration -->
            <div class="hidden sm:flex items-center justify-center shrink-0 pr-1">
              <svg viewBox="0 0 220 170" class="w-44 h-36 select-none" aria-hidden="true">
                <!-- Soft backdrop blob -->
                <path
                  d="M42 96c-12-30 6-66 36-76 34-11 72-8 98 18 24 24 24 66 2 92-24 28-64 34-98 22-22-8-30-34-38-56z"
                  class="fill-blue-50 dark:fill-blue-950/35"
                />
                <!-- Ground line -->
                <line x1="36" y1="148" x2="188" y2="148" class="stroke-slate-300 dark:stroke-slate-600" stroke-width="2" stroke-linecap="round" />
                <!-- Confetti accents -->
                <polygon points="94,16 102,22 92,26" class="fill-blue-500" />
                <circle cx="116" cy="18" r="2.5" class="fill-slate-700 dark:fill-slate-300" />
                <path d="M68 42c6-4 10 2 16-2" fill="none" class="stroke-blue-400" stroke-width="1.8" stroke-linecap="round" />
                <path d="M150 58c4 4-4 8 2 12" fill="none" class="stroke-blue-400" stroke-width="1.8" stroke-linecap="round" />
                <circle cx="88" cy="70" r="2" class="fill-blue-400" />
                <!-- Checkmark badge -->
                <circle cx="114" cy="48" r="16" class="fill-blue-600" />
                <path d="M107 48.5l4.5 4.5 9.5-9.5" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
                <!-- Left cheering figure -->
                <path d="M54 78l11 10 13-11" fill="none" stroke="#f5c6a5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="67" cy="72" r="6" fill="#f5c6a5" />
                <path d="M62 69c2-5 9-5 11 0-3 1-7 1-11 0z" class="fill-slate-800 dark:fill-slate-200" />
                <path d="M61 82h12l-2 24H63z" class="fill-slate-300 dark:fill-slate-500" />
                <path d="M63 106l-3 36M71 106l5 22-7 14" fill="none" class="stroke-blue-600" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
                <!-- Right kneeling figure -->
                <circle cx="122" cy="96" r="6" fill="#f5c6a5" />
                <path d="M117 93c2-4 8-4 10 0z" class="fill-slate-800 dark:fill-slate-200" />
                <path d="M114 104h14l4 18h-16z" class="fill-blue-600" />
                <path d="M114 122l-10 22h16l8-14" fill="none" class="stroke-slate-300 dark:fill-slate-500 stroke-slate-300 dark:stroke-slate-500" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
                <!-- Confetti cannon -->
                <g transform="rotate(-18 164 114)">
                  <rect x="150" y="92" width="24" height="36" rx="4" class="fill-slate-700 dark:fill-slate-500" />
                  <rect x="148" y="88" width="28" height="7" rx="2" class="fill-slate-500 dark:fill-slate-400" />
                </g>
                <rect x="166" y="122" width="8" height="24" rx="2" class="fill-slate-400 dark:fill-slate-500" />
                <circle cx="170" cy="124" r="5" class="fill-blue-600 stroke-white dark:stroke-theme-card" stroke-width="2" />
              </svg>
            </div>
          </div>
        </UiCard>

        <!-- Total Users Card (3 cols) -->
        <UiCard class="lg:col-span-3 h-full" no-padding hoverable>
          <div class="flex flex-col justify-between h-full">
            <div class="p-5 pb-2 space-y-1">
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Users</span>
              <div class="flex items-center gap-2">
                <span class="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                  <UiCounter :value="75782" />
                </span>
                <UiBadge color="emerald" size="xs">2% ↑</UiBadge>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                24,635 users increased from last month
              </p>
            </div>
            <div class="pt-2">
              <UiSparklineChart
                :data="totalUsersSeries"
                :height="68"
                color="#3b82f6"
                :show-end-dot="false"
              />
            </div>
          </div>
        </UiCard>

        <!-- Active Users Card (3 cols) -->
        <UiCard class="lg:col-span-3 h-full" hoverable>
          <div class="flex flex-col justify-between h-full gap-3">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Users</span>
              <div class="flex items-center gap-2 mt-1">
                <span class="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                  <UiCounter :value="25782" />
                </span>
                <UiBadge color="rose" size="xs">-1% ↓</UiBadge>
              </div>
            </div>

            <div class="flex items-center justify-center pt-1">
              <UiPieChart
                :data="activeUsersGauge"
                donut
                :size="112"
                :donut-thickness="13"
                center-label="Active"
                center-value="58%"
                :show-legend="false"
              />
            </div>
          </div>
        </UiCard>
      </div>

      <!-- Row 2: 4 KPI Cards with Range Dropdown -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <!-- Sales -->
        <UiCard class="h-full" hoverable>
          <div class="flex flex-col justify-between h-full gap-4">
            <div class="space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sales</span>
                <UiDropdownMenu :options="rangeOptions('sales')" align="right" teleport>
                  <button type="button" class="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                    <span>{{ selectedRange.sales }}</span>
                    <Icon name="arrow-down-01" class="text-xs" />
                  </button>
                </UiDropdownMenu>
              </div>
              <div class="text-2xl font-black text-slate-900 dark:text-white tabular-nums">75%</div>
            </div>

            <div class="space-y-2">
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-500 dark:text-slate-400">Conversion rate</span>
                <UiBadge color="emerald" size="xs">7% ↑</UiBadge>
              </div>
              <UiProgress :value="75" size="xs" color="blue" />
            </div>
          </div>
        </UiCard>

        <!-- Revenue -->
        <UiCard class="h-full" no-padding hoverable>
          <div class="flex flex-col justify-between h-full">
            <div class="p-5 pb-2 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Revenue</span>
                <UiDropdownMenu :options="rangeOptions('revenue')" align="right" teleport>
                  <button type="button" class="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                    <span>{{ selectedRange.revenue }}</span>
                    <Icon name="arrow-down-01" class="text-xs" />
                  </button>
                </UiDropdownMenu>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-2xl font-black text-slate-900 dark:text-white tabular-nums">$4,300</span>
                <UiBadge color="emerald" size="xs">8% ↑</UiBadge>
              </div>
            </div>
            <UiSparklineChart
              :data="revenueSeries"
              :height="54"
              color="#3b82f6"
              :show-end-dot="false"
            />
          </div>
        </UiCard>

        <!-- New Clients -->
        <UiCard class="h-full" no-padding hoverable>
          <div class="flex flex-col justify-between h-full">
            <div class="p-5 pb-2 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">New Clients</span>
                <UiDropdownMenu :options="rangeOptions('clients')" align="right" teleport>
                  <button type="button" class="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                    <span>{{ selectedRange.clients }}</span>
                    <Icon name="arrow-down-01" class="text-xs" />
                  </button>
                </UiDropdownMenu>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                  <UiCounter :value="6782" />
                </span>
                <UiBadge color="slate" size="xs">0% —</UiBadge>
              </div>
            </div>
            <UiSparklineChart
              :data="clientsSeries"
              :height="54"
              color="#3b82f6"
              :fill="false"
              :show-end-dot="false"
            />
          </div>
        </UiCard>

        <!-- Active Subscriptions -->
        <UiCard class="h-full" no-padding hoverable>
          <div class="flex flex-col justify-between h-full">
            <div class="p-5 pb-2 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Subscriptions</span>
                <UiDropdownMenu :options="rangeOptions('subscriptions')" align="right" teleport>
                  <button type="button" class="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer">
                    <span>{{ selectedRange.subscriptions }}</span>
                    <Icon name="arrow-down-01" class="text-xs" />
                  </button>
                </UiDropdownMenu>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                  <UiCounter :value="2986" />
                </span>
                <UiBadge color="emerald" size="xs">4% ↑</UiBadge>
              </div>
            </div>
            <UiSparklineChart
              :data="subscriptionSeries"
              :height="54"
              color="#2563eb"
              :smooth="false"
              :show-end-dot="true"
            />
          </div>
        </UiCard>
      </div>

      <!-- Row 3: 4 Mini Summary Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <UiCard v-for="stat in quickStats" :key="stat.label" hoverable>
          <div class="flex items-center gap-3.5">
            <div
              class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs"
              :class="stat.iconBg"
            >
              <Icon :name="stat.icon" class="text-xl" />
            </div>
            <div class="min-w-0">
              <div class="text-sm font-bold text-slate-900 dark:text-white truncate">
                <UiCounter :value="stat.value" /> {{ stat.label }}
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {{ stat.caption }}
              </p>
            </div>
          </div>
        </UiCard>
      </div>

      <!-- Row 4: Traffic Summary & Top Locations -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <UiCard
          class="lg:col-span-7 h-full"
          title="Traffic summary"
          subtitle="Daily channel distribution across Web, Social, and Other sources"
          hoverable
        >
          <UiBarChart
            :data="trafficData"
            index="day"
            :categories="['web', 'social', 'other']"
            :category-labels="{ web: 'Web', social: 'Social', other: 'Other' }"
            :colors="['#2563eb', '#60a5fa', '#22c55e']"
            stacked
            y-prefix=""
          />
        </UiCard>

        <UiCard
          class="lg:col-span-5 h-full"
          title="Locations"
          subtitle="Active user distribution by country"
          hoverable
        >
          <UiGeoChart
            :data="locationMapData"
            color="#2563eb"
            value-suffix=" users"
            :height="270"
            @select="e => e.value && toast.info(`${e.name}: ${e.value.toLocaleString('id-ID')} users`)"
          />
        </UiCard>
      </div>

      <!-- Row 5: Storage + Activity Feed & Development Activity -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Left Column: Storage + Activity Feed -->
        <div class="lg:col-span-6 flex flex-col gap-5">
          <!-- Storage Card -->
          <UiCard hoverable>
            <div class="space-y-3.5">
              <div class="text-sm text-slate-600 dark:text-slate-300">
                Using Storage <strong class="text-slate-900 dark:text-white">5760 MB</strong> of 8 GB
              </div>

              <!-- Multi-segment Progress Bar -->
              <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-theme-input overflow-hidden flex gap-0.5">
                <div
                  v-for="seg in storageSegments"
                  :key="seg.label"
                  class="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300"
                  :class="seg.barClass"
                  :style="{ width: `${(seg.mb / 8000) * 100}%` }"
                />
              </div>

              <!-- Legend -->
              <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <div v-for="seg in storageSegments" :key="seg.label" class="flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full shrink-0" :class="seg.dotClass" />
                  <span class="font-medium text-slate-700 dark:text-slate-200">{{ seg.label }}</span>
                  <span class="text-slate-400 dark:text-slate-500 tabular-nums">{{ seg.mb }}MB</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full shrink-0 bg-slate-200 dark:bg-slate-600" />
                  <span class="font-medium text-slate-700 dark:text-slate-200">Free</span>
                  <span class="text-slate-400 dark:text-slate-500 tabular-nums">2240MB</span>
                </div>
              </div>
            </div>
          </UiCard>

          <!-- Activity Feed Card -->
          <UiCard no-padding hoverable class="flex-1">
            <div class="max-h-[380px] overflow-y-auto divide-y divide-theme-border">
              <div
                v-for="item in activityFeed"
                :key="item.id"
                class="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-theme-hover/50 transition-colors"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <UiAvatar :name="item.name" :src="item.avatar" size="sm" class="shrink-0" />
                  <div class="min-w-0">
                    <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug">
                      <template v-if="item.prefix">{{ item.prefix }} </template>
                      <strong class="font-semibold text-slate-900 dark:text-white">{{ item.name }}</strong>
                      {{ item.action }}
                      <strong v-if="item.target" class="font-semibold text-slate-900 dark:text-white">{{ item.target }}</strong>
                    </p>
                    <span class="text-[11px] text-slate-400 dark:text-slate-500">{{ item.time }}</span>
                  </div>
                </div>
                <span
                  v-if="item.unread"
                  class="w-2 h-2 rounded-full bg-blue-600 shrink-0"
                  aria-label="Unread"
                />
              </div>
            </div>
          </UiCard>
        </div>

        <!-- Right Column: Development Activity -->
        <UiCard
          class="lg:col-span-6 h-full"
          title="Development activity"
          no-padding
          hoverable
        >
          <div class="flex flex-col h-full">
            <!-- Earning Summary + Mini Ring -->
            <div class="px-5 pt-4 pb-2 flex items-center gap-3.5">
              <div class="w-11 h-11 shrink-0 flex items-center justify-center">
                <UiPieChart
                  :data="devProgressRing"
                  donut
                  :size="44"
                  :donut-thickness="5"
                  center-label=""
                  center-value="35%"
                  :show-legend="false"
                />
              </div>
              <div class="min-w-0">
                <div class="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Today's Earning: <strong class="font-bold text-slate-900 dark:text-white">$4,262.40</strong>
                </div>
                <div class="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                  <Icon name="trade-up" class="text-sm" />
                  <span>+5% more than yesterday</span>
                </div>
              </div>
            </div>

            <!-- Area Chart -->
            <div class="pt-1 border-b border-theme-border">
              <UiSparklineChart
                :data="devActivitySeries"
                :height="110"
                color="#2563eb"
                :show-end-dot="false"
              />
            </div>

            <!-- Commits Table -->
            <div class="overflow-x-auto flex-1">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50/70 dark:bg-theme-app/60 border-b border-theme-border text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th class="px-5 py-2.5">User</th>
                    <th class="px-3 py-2.5">Commit</th>
                    <th class="px-5 py-2.5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-theme-border text-slate-700 dark:text-slate-300">
                  <tr v-for="commit in devCommits" :key="commit.id" class="hover:bg-theme-hover/40 transition-colors">
                    <td class="px-5 py-3 w-12">
                      <UiAvatar :name="commit.user" :src="commit.avatar" size="xs" />
                    </td>
                    <td class="px-3 py-3 font-medium text-slate-800 dark:text-slate-200">
                      {{ commit.message }}
                    </td>
                    <td class="px-5 py-3 text-right text-slate-400 dark:text-slate-500 whitespace-nowrap tabular-nums">
                      {{ commit.date }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </UiCard>
      </div>
    </div>

    <!-- Create New Report Modal -->
    <UiModal
      v-model="reportModalOpen"
      title="Create New Report"
      subtitle="Configure metrics and timeframe for your exportable dashboard report."
      size="md"
      scrollable
    >
      <div class="space-y-4">
        <FormInput
          v-model="reportForm.title"
          label="Report Name"
          placeholder="e.g. Monthly Growth & Traffic Summary"
          required
        />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect
            v-model="reportForm.dataset"
            label="Primary Dataset"
            :options="datasetOptions"
          />
          <FormSelect
            v-model="reportForm.format"
            label="Export Format"
            :options="formatOptions"
          />
        </div>
        <FormDateRange
          v-model="reportForm.dateRange"
          label="Reporting Period"
        />
      </div>

      <template #footer>
        <UiButton variant="ghost" @click="reportModalOpen = false">Cancel</UiButton>
        <UiButton variant="primary" icon="file-02" @click="submitReport">Generate Report</UiButton>
      </template>
    </UiModal>
  </UiPageContainer>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { toast } from 'vue-sonner'
import type { HeaderAction } from '../../../components/ui/PageHeader.vue'

definePageMeta({
  layout: 'template',
  title: 'Dashboard'
})

const reportModalOpen = ref(false)
const reportForm = reactive({
  title: '',
  dataset: 'all',
  format: 'pdf',
  dateRange: { start: '', end: '' }
})

const headerActions: HeaderAction[] = [
  {
    label: 'New view',
    variant: 'secondary',
    onClick: () => toast.info('Saved current dashboard layout as a new view')
  },
  {
    label: 'Create new report',
    icon: 'add-01',
    variant: 'primary',
    onClick: () => {
      reportModalOpen.value = true
    }
  }
]

const totalUsersSeries = [32, 36, 35, 42, 40, 48, 55, 51, 59, 66, 62, 74, 71, 78, 82, 76, 84]
const revenueSeries = [28, 31, 29, 34, 30, 38, 49, 41, 44, 39, 42, 47, 45, 52]
const clientsSeries = [44, 41, 45, 43, 47, 42, 51, 48, 40, 49, 53, 46, 50, 52]
const subscriptionSeries = [18, 22, 19, 25, 29, 24, 31, 35, 28, 42, 38, 44, 36, 40]

const activeUsersGauge = [
  { label: 'Active', value: 58, color: '#2563eb' },
  { label: 'Inactive', value: 42, color: '#e2e8f0' }
]

const selectedRange = reactive({
  sales: 'Last 7 days',
  revenue: 'Last 7 days',
  clients: 'Last 7 days',
  subscriptions: 'Last 7 days'
})

type RangeKey = keyof typeof selectedRange
const rangeOptions = (key: RangeKey) => [
  { label: 'Last 7 days', onClick: () => { selectedRange[key] = 'Last 7 days' } },
  { label: 'Last 30 days', onClick: () => { selectedRange[key] = 'Last 30 days' } },
  { label: 'Last 90 days', onClick: () => { selectedRange[key] = 'Last 90 days' } }
]

const quickStats = [
  {
    label: 'Sales',
    value: 132,
    caption: '12 waiting payments',
    icon: 'dollar-circle',
    iconBg: 'bg-blue-600'
  },
  {
    label: 'Orders',
    value: 78,
    caption: '32 shipped',
    icon: 'shopping-cart-01',
    iconBg: 'bg-emerald-600'
  },
  {
    label: 'Shares',
    value: 623,
    caption: '16 today',
    icon: 'share-01',
    iconBg: 'bg-slate-900 dark:bg-slate-700'
  },
  {
    label: 'Likes',
    value: 132,
    caption: '21 today',
    icon: 'thumbs-up',
    iconBg: 'bg-sky-600'
  }
]

const trafficData = [
  { day: '20 Jun', web: 2, social: 2, other: 1 },
  { day: '21 Jun', web: 1, social: 4, other: 9 },
  { day: '22 Jun', web: 3, social: 1, other: 1 },
  { day: '23 Jun', web: 1, social: 2, other: 7 },
  { day: '24 Jun', web: 1, social: 2, other: 8 },
  { day: '25 Jun', web: 1, social: 1, other: 3 },
  { day: '26 Jun', web: 1, social: 4, other: 6 },
  { day: '27 Jun', web: 1, social: 6, other: 5 },
  { day: '28 Jun', web: 1, social: 4, other: 5 },
  { day: '29 Jun', web: 1, social: 0, other: 4 },
  { day: '30 Jun', web: 2, social: 2, other: 6 },
  { day: '01 Jul', web: 12, social: 5, other: 4 },
  { day: '02 Jul', web: 5, social: 3, other: 1 },
  { day: '03 Jul', web: 8, social: 2, other: 9 },
  { day: '04 Jul', web: 22, social: 6, other: 3 },
  { day: '05 Jul', web: 6, social: 7, other: 6 },
  { day: '06 Jul', web: 8, social: 7, other: 7 },
  { day: '07 Jul', web: 6, social: 1, other: 5 },
  { day: '08 Jul', web: 4, social: 5, other: 2 },
  { day: '09 Jul', web: 1, social: 5, other: 8 },
  { day: '10 Jul', web: 8, social: 2, other: 4 },
  { day: '11 Jul', web: 24, social: 12, other: 9 },
  { day: '12 Jul', web: 29, social: 4, other: 1 },
  { day: '13 Jul', web: 51, social: 6, other: 2 },
  { day: '14 Jul', web: 40, social: 18, other: 6 },
  { day: '15 Jul', web: 47, social: 3, other: 7 },
  { day: '16 Jul', web: 23, social: 5, other: 5 },
  { day: '17 Jul', web: 26, social: 2, other: 1 },
  { day: '18 Jul', web: 50, social: 13, other: 8 },
  { day: '19 Jul', web: 26, social: 15, other: 3 },
  { day: '20 Jul', web: 41, social: 20, other: 2 },
  { day: '21 Jul', web: 22, social: 47, other: 3 },
  { day: '22 Jul', web: 46, social: 18, other: 4 },
  { day: '23 Jul', web: 47, social: 15, other: 9 },
  { day: '24 Jul', web: 81, social: 11, other: 7 },
  { day: '25 Jul', web: 46, social: 10, other: 1 },
  { day: '26 Jul', web: 6, social: 0, other: 6 }
]

const locationMapData = [
  { code: 'US', value: 29450 },
  { code: 'ID', value: 28450 },
  { code: 'CN', value: 24100 },
  { code: 'IN', value: 19800 },
  { code: 'DE', value: 18640 },
  { code: 'PL', value: 17500 },
  { code: 'BR', value: 16200 },
  { code: 'GB', value: 14900 },
  { code: 'SG', value: 14890 },
  { code: 'FR', value: 13400 },
  { code: 'AU', value: 12100 },
  { code: 'JP', value: 11200 },
  { code: 'CA', value: 10800 },
  { code: 'RU', value: 9400 },
  { code: 'MX', value: 9100 },
  { code: 'ES', value: 8900 },
  { code: 'SA', value: 7600 },
  { code: 'ZA', value: 6400 },
  { code: 'AR', value: 5800 }
]

const storageSegments = [
  { label: 'Regular', mb: 3520, barClass: 'bg-blue-600', dotClass: 'bg-blue-600' },
  { label: 'System', mb: 1520, barClass: 'bg-sky-500', dotClass: 'bg-sky-500' },
  { label: 'Shared', mb: 720, barClass: 'bg-emerald-600', dotClass: 'bg-emerald-600' }
]

const activityFeed = [
  {
    id: 1,
    name: 'Jeffie Lewzey',
    avatar: 'https://i.pravatar.cc/120?img=47',
    action: 'commented on your post:',
    target: 'Not everything is what it seems',
    time: '1 day ago',
    unread: true
  },
  {
    id: 2,
    prefix: "It's",
    name: 'Mallory Hulme',
    avatar: 'https://i.pravatar.cc/120?img=11',
    action: "'s birthday today",
    target: '',
    time: 'now',
    unread: true
  },
  {
    id: 3,
    name: 'Dunn Slane',
    avatar: 'https://i.pravatar.cc/120?img=12',
    action: 'posted a status:',
    target: 'Trying to figure things out one step at a time.',
    time: 'now',
    unread: true
  },
  {
    id: 4,
    name: 'Emmy Levet',
    avatar: 'https://i.pravatar.cc/120?img=44',
    action: 'created a new project:',
    target: 'Smart Morning Alarm',
    time: '4 days ago',
    unread: true
  },
  {
    id: 5,
    name: 'Maryjo Lebarree',
    avatar: 'https://i.pravatar.cc/120?img=32',
    action: 'liked your photo',
    target: '',
    time: 'now',
    unread: false
  },
  {
    id: 6,
    name: 'Egan Poetz',
    avatar: 'https://i.pravatar.cc/120?img=53',
    action: 'registered a new client:',
    target: 'Trilia Solutions',
    time: '1 day ago',
    unread: false
  }
]

const devProgressRing = [
  { label: 'Target', value: 35, color: '#2563eb' },
  { label: 'Remaining', value: 65, color: '#e2e8f0' }
]

const devActivitySeries = [
  4, 6, 5, 8, 7, 10, 8, 9, 12, 11, 24, 38, 22, 12, 15, 13, 14, 10, 12, 19, 15, 17, 36, 48, 26, 20, 24, 21, 19, 25, 38, 49, 62, 74, 71, 56, 61, 59, 68, 86
]

const devCommits = [
  { id: 1, user: 'Dunn Slane', avatar: 'https://i.pravatar.cc/120?img=12', message: 'Fix dart Sass compatibility (#29755)', date: '28 Nov 2025' },
  { id: 2, user: 'Jeffie Lewzey', avatar: 'https://i.pravatar.cc/120?img=47', message: 'Change deprecated html tags to text decoration classes (#29604)', date: '27 Nov 2025' },
  { id: 3, user: 'Mallory Hulme', avatar: 'https://i.pravatar.cc/120?img=11', message: 'justify-content:between => justify-content:space-between (#29734)', date: '26 Nov 2025' },
  { id: 4, user: 'Egan Poetz', avatar: 'https://i.pravatar.cc/120?img=53', message: 'Update change-version.js (#29736)', date: '26 Nov 2025' },
  { id: 5, user: 'Emmy Levet', avatar: 'https://i.pravatar.cc/120?img=44', message: 'Regenerate package-lock.json (#29730)', date: '25 Nov 2025' }
]

const datasetOptions = [
  { label: 'All Overview Metrics', value: 'all' },
  { label: 'Sales & Revenue', value: 'sales' },
  { label: 'Users & Retention', value: 'users' },
  { label: 'Traffic & Locations', value: 'traffic' }
]

const formatOptions = [
  { label: 'PDF Document', value: 'pdf' },
  { label: 'CSV Spreadsheet', value: 'csv' },
  { label: 'Excel (.xlsx)', value: 'xlsx' }
]

const submitReport = () => {
  if (!reportForm.title.trim()) {
    toast.error('Please enter a report name')
    return
  }
  reportModalOpen.value = false
  toast.success(`Report "${reportForm.title}" generated as ${reportForm.format.toUpperCase()}`)
  reportForm.title = ''
}
</script>

