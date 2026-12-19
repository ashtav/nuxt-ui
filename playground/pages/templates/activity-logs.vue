<template>
  <UiPageContainer @refresh="handleRefresh">
    <UiPageHeader
      title="Activity Logs"
      subtitle="Audit workspace events, permission changes, sign-ins, and API activity in real time."
      icon="activity-01"
      :actions="headerActions"
    />

    <!-- 1. KPI Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
      <UiCard hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">Total Events</span>
          <Icon name="activity-01" class="text-slate-400" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ logs.length }}</span>
          <span class="text-xs text-slate-500 dark:text-slate-400">last 24 hours</span>
        </div>
      </UiCard>

      <UiCard hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">Security &amp; Auth</span>
          <Icon name="security-check" class="text-emerald-500" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ authCount }}</span>
          <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">verified</span>
        </div>
      </UiCard>

      <UiCard hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">Warnings</span>
          <Icon name="alert-02" class="text-amber-500" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ warningCount }}</span>
          <span class="text-xs text-slate-500 dark:text-slate-400">require review</span>
        </div>
      </UiCard>

      <UiCard hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">Failed Actions</span>
          <Icon name="cancel-circle" class="text-rose-500" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ failedCount }}</span>
          <span class="text-xs text-rose-500 font-semibold">blocked</span>
        </div>
      </UiCard>
    </div>

    <!-- 2. Activity Analytics Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6 items-stretch">
      <div class="lg:col-span-8">
        <UiCard
          class="h-full"
          title="Event Activity (Last 7 Days)"
          subtitle="Daily workspace events across all modules"
        >
          <div class="w-full h-64">
            <UiAreaChart
              :data="activityTrend"
              index="day"
              :categories="['success']"
              :colors="['#10b981']"
              y-prefix=""
              @select="(e) => toast.info(`${e.item.day}: ${e.value} events`)"
            />
          </div>
        </UiCard>
      </div>

      <div class="lg:col-span-4">
        <UiCard
          class="h-full"
          title="Category Breakdown"
          subtitle="Distribution across workspace modules"
          body-class="p-5 flex items-center justify-center"
        >
          <UiPieChart
            :data="categoryBreakdown"
            donut
            center-label="Events"
            @select="(e) => { categoryTab = e.item.label }"
          />
        </UiCard>
      </div>
    </div>

    <!-- 2. Tabs + Search & Status Filter -->
    <div class="space-y-3">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="flex-1 min-w-0">
          <UiTabs v-model="categoryTab" :options="categoryTabOptions" />
        </div>

        <div class="flex items-center gap-2 w-full lg:w-auto shrink-0">
          <div class="flex-1 lg:w-64">
            <FormSearch v-model="searchQuery" placeholder="Search actor, event, IP..." />
          </div>
          <div class="w-36 shrink-0">
            <FormSelect v-model="statusFilter" :options="statusFilterOptions" placeholder="All Status" />
          </div>
        </div>
      </div>

      <UiActiveFilters
        v-if="activeFilterItems.length > 0"
        :items="activeFilterItems"
        @clear="clearFilter"
        @clear-all="resetFilters"
      />
    </div>

    <!-- 3. Audit Trail Table -->
    <div class="mt-3">
      <Table
        fixed
        responsive
        :columns="columns"
        :data="paginatedLogs"
        row-key="id"
        :loading="loading"
        :current-page="currentPage"
        :total-pages="totalPages"
        :hide-on-mobile="['index']"
        empty-title="No activity logs found"
        empty-subtitle="Try clearing your search query or changing the category filter."
        @paginate="currentPage = $event"
        @row-click="openLogDetail"
      >
        <!-- Mobile Card View -->
        <template #responsive="{ item, isExpanded, toggleExpand }">
          <div class="space-y-2.5 cursor-pointer select-none" @click="openLogDetail(item)">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <button type="button" class="p-0.5 text-slate-400" @click.stop="toggleExpand">
                  <Icon
                    name="arrow-right-01"
                    class="text-xs transition-transform duration-200"
                    :class="{ 'rotate-90 text-emerald-500': isExpanded }"
                  />
                </button>
                <UiAvatar :name="item.actor" size="xs" />
                <span class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ item.actor }}</span>
              </div>
              <UiBadge :color="statusColor(item.status)" size="xs" dot>{{ item.status }}</UiBadge>
            </div>

            <div>
              <p class="text-xs font-semibold text-slate-800 dark:text-slate-100">{{ item.event }}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ item.resource }}</p>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-theme-border text-[11px] text-slate-400">
              <span class="font-mono">{{ item.ip }}</span>
              <span>{{ item.timestamp }}</span>
            </div>
          </div>
        </template>

        <!-- Expandable Metadata Sub-Row -->
        <template #expand="{ item }">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pl-2">
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Request Context</p>
              <p class="font-mono text-[11px] text-slate-700 dark:text-slate-300">ID: {{ item.requestId }}</p>
              <p class="text-[11px] text-slate-500 truncate">{{ item.userAgent }}</p>
            </div>
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Resource</p>
              <p class="font-medium text-slate-800 dark:text-slate-200">{{ item.resource }}</p>
              <p class="text-[11px] text-slate-500">Location: {{ item.location }}</p>
            </div>
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Summary</p>
                <p class="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">{{ item.summary }}</p>
              </div>
              <UiButton size="xs" variant="outline" @click="openLogDetail(item)">Inspect</UiButton>
            </div>
          </div>
        </template>

        <template #cell-actor="{ item }">
          <div class="flex items-center gap-2.5 min-w-0">
            <UiAvatar :name="item.actor" size="sm" />
            <div class="min-w-0">
              <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ item.actor }}</p>
              <p class="text-[11px] font-mono text-slate-400 truncate">{{ item.ip }}</p>
            </div>
          </div>
        </template>

        <template #cell-event="{ item }">
          <div class="min-w-0">
            <p class="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{{ item.event }}</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ item.resource }}</p>
          </div>
        </template>

        <template #cell-category="{ item }">
          <UiBadge color="slate" size="xs">{{ item.category }}</UiBadge>
        </template>

        <template #cell-status="{ item }">
          <UiBadge :color="statusColor(item.status)" size="xs" dot>{{ item.status }}</UiBadge>
        </template>
      </Table>
    </div>

    <!-- 4. Log Inspection Drawer (Slide Right) -->
    <UiModal
      v-model:open="detailModal.open"
      variant="right"
      :title="detailModal.log?.event || 'Event Details'"
      :description="detailModal.log?.timestamp"
      size="sm"
    >
      <div v-if="detailModal.log" class="space-y-4">
        <div class="p-3.5 rounded-xl border border-theme-border bg-theme-app/60 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <UiAvatar :name="detailModal.log.actor" size="sm" />
            <div class="min-w-0">
              <p class="text-xs font-bold text-slate-900 dark:text-white truncate">{{ detailModal.log.actor }}</p>
              <p class="text-[11px] text-slate-500 truncate">{{ detailModal.log.location }}</p>
            </div>
          </div>
          <UiBadge :color="statusColor(detailModal.log.status)" size="xs" dot>{{ detailModal.log.status }}</UiBadge>
        </div>

        <div class="divide-y divide-theme-border rounded-xl border border-theme-border bg-white dark:bg-theme-card text-xs">
          <div class="px-4 py-2.5 flex items-center justify-between gap-2">
            <span class="text-slate-500">Request ID</span>
            <span class="font-mono text-slate-800 dark:text-slate-200">{{ detailModal.log.requestId }}</span>
          </div>
          <div class="px-4 py-2.5 flex items-center justify-between gap-2">
            <span class="text-slate-500">IP Address</span>
            <span class="font-mono text-slate-800 dark:text-slate-200">{{ detailModal.log.ip }}</span>
          </div>
          <div class="px-4 py-2.5 flex items-center justify-between gap-2">
            <span class="text-slate-500">Resource</span>
            <span class="font-medium text-slate-800 dark:text-slate-200 truncate">{{ detailModal.log.resource }}</span>
          </div>
          <div class="px-4 py-2.5 space-y-1">
            <span class="text-slate-500 block">User Agent</span>
            <span class="font-mono text-[11px] text-slate-700 dark:text-slate-300 break-all">{{ detailModal.log.userAgent }}</span>
          </div>
        </div>

        <div class="space-y-1.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Event Payload</span>
          <pre class="p-3 rounded-xl border border-theme-border bg-theme-app text-[11px] font-mono text-slate-700 dark:text-slate-200 overflow-x-auto leading-relaxed">{{ JSON.stringify(detailModal.log.payload, null, 2) }}</pre>
        </div>
      </div>

      <template #footer>
        <UiButton variant="outline" class="flex-1 sm:flex-initial" icon="copy-01" @click="copyRequestId">
          Copy Request ID
        </UiButton>
        <UiButton variant="primary" class="flex-1 sm:flex-initial" @click="detailModal.open = false">Close</UiButton>
      </template>
    </UiModal>
  </UiPageContainer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'Activity Logs', layout: 'template' })

type LogStatus = 'Success' | 'Warning' | 'Failed'
type LogCategory = 'Auth' | 'Roles' | 'Billing' | 'System'

interface ActivityLogItem {
  id: number
  actor: string
  event: string
  resource: string
  category: LogCategory
  status: LogStatus
  ip: string
  location: string
  timestamp: string
  requestId: string
  userAgent: string
  summary: string
  payload: Record<string, unknown>
}

const loading = ref(false)
const categoryTab = ref('All')
const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = 6

const logs = ref<ActivityLogItem[]>([
  {
    id: 1,
    actor: 'John Doe',
    event: 'role.permissions.updated',
    resource: 'Role: Operations Manager',
    category: 'Roles',
    status: 'Success',
    ip: '103.24.18.92',
    location: 'Jakarta, ID',
    timestamp: '2 mins ago',
    requestId: 'req_98f21a04',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X) Safari/605.1',
    summary: 'Enabled billing.export & security.webhooks',
    payload: { role: 'Operations Manager', added: ['billing.export', 'security.webhooks'], removed: [] }
  },
  {
    id: 2,
    actor: 'Sarah Kusuma',
    event: 'auth.login.2fa',
    resource: 'Workspace Session',
    category: 'Auth',
    status: 'Success',
    ip: '182.1.44.119',
    location: 'Bandung, ID',
    timestamp: '14 mins ago',
    requestId: 'req_98f218c1',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0',
    summary: 'Authenticated via TOTP authenticator',
    payload: { method: 'totp', mfaVerified: true }
  },
  {
    id: 3,
    actor: 'Unknown Actor',
    event: 'auth.login.failed',
    resource: 'Account: bima@acme.id',
    category: 'Auth',
    status: 'Failed',
    ip: '45.134.26.17',
    location: 'Frankfurt, DE',
    timestamp: '41 mins ago',
    requestId: 'req_98f2109e',
    userAgent: 'curl/8.7.1',
    summary: 'Blocked after 5 invalid password attempts',
    payload: { reason: 'invalid_credentials', attempts: 5, blocked: true }
  },
  {
    id: 4,
    actor: 'Raka Putra',
    event: 'billing.invoice.exported',
    resource: 'Q4 Financial Statement',
    category: 'Billing',
    status: 'Warning',
    ip: '103.24.18.95',
    location: 'Jakarta, ID',
    timestamp: '1 hour ago',
    requestId: 'req_98f1f44b',
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Firefox/133.0',
    summary: 'Large CSV export (14,200 rows)',
    payload: { format: 'csv', rows: 14200 }
  },
  {
    id: 5,
    actor: 'Nadia Lestari',
    event: 'user.invited',
    resource: 'dina@acme.id (Viewer)',
    category: 'Roles',
    status: 'Success',
    ip: '114.122.9.80',
    location: 'Surabaya, ID',
    timestamp: '3 hours ago',
    requestId: 'req_98f1d210',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Mobile Safari',
    summary: 'Sent workspace invitation email',
    payload: { email: 'dina@acme.id', role: 'Viewer', department: 'Sales' }
  },
  {
    id: 6,
    actor: 'System Scheduler',
    event: 'system.apikey.rotated',
    resource: 'CI Deploy Token',
    category: 'System',
    status: 'Success',
    ip: '10.0.4.12',
    location: 'Singapore, SG',
    timestamp: '6 hours ago',
    requestId: 'req_98f19aa2',
    userAgent: 'NuxtUI-CronWorker/1.0',
    summary: 'Scheduled 90-day token rotation completed',
    payload: { keyId: 'key_prod_04', expiresInDays: 90 }
  },
  {
    id: 7,
    actor: 'Bima Santoso',
    event: 'billing.refund.attempted',
    resource: 'Invoice #INV-2048',
    category: 'Billing',
    status: 'Failed',
    ip: '36.79.112.40',
    location: 'Yogyakarta, ID',
    timestamp: 'Yesterday',
    requestId: 'req_98f102fe',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0) Edge/131.0',
    summary: 'Denied: missing billing.refund permission',
    payload: { requiredPermission: 'billing.refund', role: 'Viewer' }
  }
])

const authCount = computed(() => logs.value.filter((l) => l.category === 'Auth').length)
const warningCount = computed(() => logs.value.filter((l) => l.status === 'Warning').length)
const failedCount = computed(() => logs.value.filter((l) => l.status === 'Failed').length)

const activityTrend = [
  { day: 'Mon', success: 142, failed: 4 },
  { day: 'Tue', success: 178, failed: 7 },
  { day: 'Wed', success: 164, failed: 3 },
  { day: 'Thu', success: 215, failed: 9 },
  { day: 'Fri', success: 248, failed: 6 },
  { day: 'Sat', success: 120, failed: 2 },
  { day: 'Sun', success: 186, failed: 5 }
]

const categoryBreakdown = computed(() => [
  { label: 'Auth', value: logs.value.filter((l) => l.category === 'Auth').length, color: '#10b981' },
  { label: 'Roles', value: logs.value.filter((l) => l.category === 'Roles').length, color: '#3b82f6' },
  { label: 'Billing', value: logs.value.filter((l) => l.category === 'Billing').length, color: '#f59e0b' },
  { label: 'System', value: logs.value.filter((l) => l.category === 'System').length, color: '#8b5cf6' }
])

const categoryTabOptions = computed(() => [
  { label: 'All', value: 'All', count: logs.value.length },
  { label: 'Auth', value: 'Auth', count: logs.value.filter((l) => l.category === 'Auth').length },
  { label: 'Roles', value: 'Roles', count: logs.value.filter((l) => l.category === 'Roles').length },
  { label: 'Billing', value: 'Billing', count: logs.value.filter((l) => l.category === 'Billing').length },
  { label: 'System', value: 'System', count: logs.value.filter((l) => l.category === 'System').length }
])

const statusFilterOptions = [
  { label: 'All Status', value: '' },
  { label: 'Success', value: 'Success' },
  { label: 'Warning', value: 'Warning' },
  { label: 'Failed', value: 'Failed' }
]

const activeFilterItems = computed(() => {
  const items: { key: string; label: string; value: string }[] = []
  if (searchQuery.value.trim()) items.push({ key: 'search', label: 'Search', value: searchQuery.value.trim() })
  if (statusFilter.value) items.push({ key: 'status', label: 'Status', value: statusFilter.value })
  if (categoryTab.value !== 'All') items.push({ key: 'category', label: 'Category', value: categoryTab.value })
  return items
})

const clearFilter = (key: string) => {
  if (key === 'search') searchQuery.value = ''
  if (key === 'status') statusFilter.value = ''
  if (key === 'category') categoryTab.value = 'All'
}

const resetFilters = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  categoryTab.value = 'All'
}

const filteredLogs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return logs.value.filter((l) => {
    if (categoryTab.value !== 'All' && l.category !== categoryTab.value) return false
    if (statusFilter.value && l.status !== statusFilter.value) return false
    if (q) {
      return (
        l.actor.toLowerCase().includes(q) ||
        l.event.toLowerCase().includes(q) ||
        l.resource.toLowerCase().includes(q) ||
        l.ip.toLowerCase().includes(q)
      )
    }
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredLogs.value.length / pageSize)))
const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredLogs.value.slice(start, start + pageSize)
})

watch([categoryTab, searchQuery, statusFilter], () => {
  currentPage.value = 1
})

const columns = [
  { key: 'actor', label: 'Actor', width: '24%' },
  { key: 'event', label: 'Event & Resource', width: '32%' },
  { key: 'category', label: 'Category', width: '14%' },
  { key: 'status', label: 'Status', width: '14%' },
  { key: 'timestamp', label: 'Time', width: '16%' }
]

const statusColor = (status: LogStatus) => {
  if (status === 'Success') return 'emerald'
  if (status === 'Warning') return 'amber'
  return 'rose'
}

const detailModal = reactive<{ open: boolean; log: ActivityLogItem | null }>({ open: false, log: null })
const openLogDetail = (item: ActivityLogItem) => {
  detailModal.log = item
  detailModal.open = true
}

const copyRequestId = async () => {
  if (!detailModal.log) return
  try {
    await navigator.clipboard.writeText(detailModal.log.requestId)
    toast.success(`Copied ${detailModal.log.requestId}`)
  } catch {
    toast.info(detailModal.log.requestId)
  }
}

const headerActions = [
  {
    label: 'Export CSV',
    icon: 'download-01',
    variant: 'secondary' as const,
    onClick: () => toast.success(`Exported ${filteredLogs.value.length} audit events`)
  }
]

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    toast.success('Activity logs refreshed')
  }, 400)
}
</script>

