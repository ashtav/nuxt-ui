<template>
  <UiPageContainer @refresh="handleRefresh">
    <UiPageHeader
      title="User Management"
      subtitle="Manage workspace members, invitations, role assignments, and account security."
      icon="user-group"
      :actions="headerActions"
    />

    <!-- 1. KPI Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
      <UiCard hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">Total Users</span>
          <Icon name="user-group" class="text-slate-400" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ users.length }}</span>
          <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{{ activeUsersCount }} active</span>
        </div>
      </UiCard>

      <UiCard hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">Pending Invites</span>
          <Icon name="mail-01" class="text-amber-500" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ invitedUsersCount }}</span>
          <span class="text-xs text-slate-500 dark:text-slate-400">awaiting acceptance</span>
        </div>
      </UiCard>

      <UiCard hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">Suspended</span>
          <Icon name="user-block-01" class="text-rose-500" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ suspendedUsersCount }}</span>
          <span class="text-xs text-slate-500 dark:text-slate-400">access restricted</span>
        </div>
      </UiCard>

      <UiCard :progress="twoFactorRate" progress-color="emerald" hoverable>
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold uppercase tracking-wider text-slate-400">2FA Adoption</span>
          <Icon name="security-check" class="text-emerald-500" />
        </div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ twoFactorRate }}%</span>
          <span class="text-xs text-slate-500 dark:text-slate-400">{{ twoFactorCount }}/{{ users.length }} protected</span>
        </div>
      </UiCard>
    </div>

    <!-- 2. Tabs + Search & Role Filter -->
    <div class="space-y-3">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="flex-1 min-w-0">
          <UiTabs v-model="statusTab" :options="statusTabOptions" />
        </div>

        <div class="flex items-center gap-2 w-full lg:w-auto shrink-0">
          <div class="flex-1 lg:w-64">
            <FormSearch v-model="searchQuery" placeholder="Search name, email, role..." />
          </div>
          <div class="w-36 shrink-0">
            <FormSelect v-model="roleFilter" :options="roleFilterOptions" placeholder="All Roles" />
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

    <!-- 3. Users Data Table -->
    <div class="mt-3">
      <Table
        fixed
        responsive
        selectable
        :columns="columns"
        :data="paginatedUsers"
        row-key="id"
        :loading="loading"
        :sort-by="sortBy"
        :sort-direction="sortDirection"
        :current-page="currentPage"
        :total-pages="totalPages"
        :hide-on-mobile="['index']"
        :row-actions="getUserActions"
        empty-title="No users found"
        empty-subtitle="Try adjusting your search query or status filter."
        @sort="toggleSort"
        @paginate="currentPage = $event"
        @row-click="openDetailModal"
        @delete-selected="handleBulkDelete"
      >
        <!-- Mobile Card View -->
        <template #responsive="{ item, isExpanded, toggleExpand }">
          <div class="space-y-2.5 cursor-pointer select-none" @click="openDetailModal(item)">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <button type="button" class="p-0.5 text-slate-400" @click.stop="toggleExpand">
                  <Icon
                    name="arrow-right-01"
                    class="text-xs transition-transform duration-200"
                    :class="{ 'rotate-90 text-emerald-500': isExpanded }"
                  />
                </button>
                <UiAvatar :name="item.name" size="sm" :status="item.status === 'Active' ? 'online' : 'offline'" />
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">{{ item.name }}</p>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ item.email }}</p>
                </div>
              </div>
              <UiBadge :color="statusColor(item.status)" size="xs" dot>{{ item.status }}</UiBadge>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-theme-border text-xs">
              <UiBadge :color="roleBadgeColor(item.role)" size="xs">{{ item.role }}</UiBadge>
              <span class="text-slate-500 dark:text-slate-400">{{ item.department }} • {{ item.lastActive }}</span>
            </div>
          </div>
        </template>

        <!-- Expandable Row Details -->
        <template #expand="{ item }">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pl-2">
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Contact</p>
              <p class="font-medium text-slate-800 dark:text-slate-200">{{ item.email }}</p>
              <p class="text-slate-500">{{ item.phone || 'No phone number' }}</p>
            </div>
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Security</p>
              <p class="font-medium text-slate-800 dark:text-slate-200">
                2FA: <span :class="item.twoFactor ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'">
                  {{ item.twoFactor ? 'Enabled' : 'Not Configured' }}
                </span>
              </p>
              <p class="text-slate-500">Joined {{ item.joinedAt }}</p>
            </div>
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border flex items-center justify-between gap-2">
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Actions</p>
                <p class="text-slate-500 mt-0.5">Last seen {{ item.lastActive }}</p>
              </div>
              <UiButton size="xs" variant="outline" icon="pencil-edit-02" @click="openEditModal(item)">Edit</UiButton>
            </div>
          </div>
        </template>

        <template #cell-user="{ item }">
          <div class="flex items-center gap-3 min-w-0">
            <UiAvatar :name="item.name" size="sm" :status="item.status === 'Active' ? 'online' : 'offline'" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ item.name }}</span>
                <UiTooltip v-if="item.twoFactor" content="2FA Enabled" position="top">
                  <Icon name="security-check" class="text-xs text-emerald-500 shrink-0" />
                </UiTooltip>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ item.email }}</p>
            </div>
          </div>
        </template>

        <template #cell-role="{ item }">
          <UiBadge :color="roleBadgeColor(item.role)" size="xs">{{ item.role }}</UiBadge>
        </template>

        <template #cell-status="{ item }">
          <UiBadge :color="statusColor(item.status)" size="xs" dot>{{ item.status }}</UiBadge>
        </template>
      </Table>
    </div>

    <!-- 4. User Detail Drawer (Multi-Tab) -->
    <UiModal
      v-model:open="detailModal.open"
      v-model:activeTab="detailModal.activeTab"
      variant="right"
      :title="detailModal.user?.name || 'User Details'"
      :description="detailModal.user ? `${detailModal.user.jobTitle} • ${detailModal.user.email}` : ''"
      :tabs="detailTabs"
      :actions="detailHeaderActions"
      size="md"
    >
      <div v-if="detailModal.user" class="space-y-5">
        <!-- Profile Banner (shown across tabs or top of Biodata) -->
        <div class="flex items-center gap-3.5 p-4 rounded-xl border border-theme-border bg-theme-app/60">
          <UiAvatar
            :name="detailModal.user.name"
            size="lg"
            :status="detailModal.user.status === 'Active' ? 'online' : 'offline'"
          />
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <UiBadge :color="roleBadgeColor(detailModal.user.role)" size="xs">{{ detailModal.user.role }}</UiBadge>
              <UiBadge :color="statusColor(detailModal.user.status)" size="xs" dot>{{ detailModal.user.status }}</UiBadge>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              {{ detailModal.user.employeeId }} • Joined {{ detailModal.user.joinedAt }}
            </p>
          </div>
        </div>

        <!-- Tab 1: Biodata -->
        <div v-if="detailModal.activeTab === 'biodata'" class="divide-y divide-theme-border rounded-xl border border-theme-border bg-white dark:bg-theme-card text-xs">
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Full Name</span>
            <span class="font-semibold text-slate-800 dark:text-slate-100">{{ detailModal.user.name }}</span>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Gender</span>
            <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.gender }}</span>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Birthdate</span>
            <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.birthdate }}</span>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Email</span>
            <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.email }}</span>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Phone</span>
            <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.phone || '—' }}</span>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Emergency Contact</span>
            <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.emergencyContact }}</span>
          </div>
        </div>

        <!-- Tab 2: Address -->
        <div v-else-if="detailModal.activeTab === 'address'" class="space-y-4">
          <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-2 text-xs">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Residential Address</span>
            <p class="font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
              {{ detailModal.user.address.street }}
            </p>
            <p class="text-slate-500 dark:text-slate-400">
              {{ detailModal.user.address.city }}, {{ detailModal.user.address.province }} {{ detailModal.user.address.postalCode }}
            </p>
            <p class="text-slate-500 dark:text-slate-400">{{ detailModal.user.address.country }}</p>
          </div>

          <div class="divide-y divide-theme-border rounded-xl border border-theme-border bg-white dark:bg-theme-card text-xs">
            <div class="px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-slate-500 dark:text-slate-400">Office Hub</span>
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.officeHub }}</span>
            </div>
            <div class="px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-slate-500 dark:text-slate-400">Timezone</span>
              <span class="font-mono text-slate-800 dark:text-slate-200">{{ detailModal.user.timezone }}</span>
            </div>
          </div>
        </div>

        <!-- Tab 3: Work & Role -->
        <div v-else-if="detailModal.activeTab === 'employment'" class="space-y-4">
          <div class="divide-y divide-theme-border rounded-xl border border-theme-border bg-white dark:bg-theme-card text-xs">
            <div class="px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-slate-500 dark:text-slate-400">Job Title</span>
              <span class="font-semibold text-slate-800 dark:text-slate-100">{{ detailModal.user.jobTitle }}</span>
            </div>
            <div class="px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-slate-500 dark:text-slate-400">Department</span>
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.department }}</span>
            </div>
            <div class="px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-slate-500 dark:text-slate-400">Employment Type</span>
              <UiBadge color="blue" size="xs">{{ detailModal.user.employmentType }}</UiBadge>
            </div>
            <div class="px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-slate-500 dark:text-slate-400">Work Mode</span>
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.workMode }}</span>
            </div>
            <div class="px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-slate-500 dark:text-slate-400">Reports To</span>
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.manager }}</span>
            </div>
          </div>

          <div class="p-4 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-2.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Granted Role Scopes</span>
            <div class="flex flex-wrap gap-1.5">
              <UiBadge v-for="scope in detailModal.user.scopes" :key="scope" color="slate" size="xs">
                {{ scope }}
              </UiBadge>
            </div>
          </div>
        </div>

        <!-- Tab 4: Security -->
        <div v-else-if="detailModal.activeTab === 'security'" class="divide-y divide-theme-border rounded-xl border border-theme-border bg-white dark:bg-theme-card text-xs">
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Two-Factor Auth</span>
            <UiBadge :color="detailModal.user.twoFactor ? 'emerald' : 'amber'" size="xs">
              {{ detailModal.user.twoFactor ? 'Enabled' : 'Disabled' }}
            </UiBadge>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Last Active</span>
            <span class="font-medium text-slate-800 dark:text-slate-200">{{ detailModal.user.lastActive }}</span>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Last Sign-in IP</span>
            <span class="font-mono text-slate-800 dark:text-slate-200">{{ detailModal.user.lastIp }}</span>
          </div>
          <div class="px-4 py-3 flex items-center justify-between gap-3">
            <span class="text-slate-500 dark:text-slate-400">Active Sessions</span>
            <span class="font-semibold text-slate-800 dark:text-slate-200">{{ detailModal.user.activeSessions }} devices</span>
          </div>
        </div>

        <!-- Tab 5: Recent Activity -->
        <div v-else class="divide-y divide-theme-border rounded-xl border border-theme-border bg-white dark:bg-theme-card text-xs">
          <div
            v-for="(act, idx) in getUserActivities(detailModal.user)"
            :key="idx"
            class="px-4 py-3 flex items-start justify-between gap-3"
          >
            <div class="flex items-start gap-2.5 min-w-0">
              <div class="w-7 h-7 rounded-lg bg-theme-app flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-300 mt-0.5">
                <Icon :name="act.icon" class="text-sm" />
              </div>
              <div class="min-w-0">
                <p class="font-semibold text-slate-800 dark:text-slate-100">{{ act.title }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ act.detail }}</p>
              </div>
            </div>
            <span class="text-[11px] text-slate-400 shrink-0">{{ act.time }}</span>
          </div>
        </div>
      </div>

      <template #footer>
        <UiButton variant="primary" class="flex-1 sm:flex-initial" @click="detailModal.open = false">Done</UiButton>
      </template>
    </UiModal>

    <!-- 5. Invite / Edit User Modal -->
    <UiModal
      v-model:open="formModal.open"
      variant="right"
      :title="formModal.editingId ? 'Edit User' : 'Invite New User'"
      description="Assign workspace role, department, and security preferences."
      size="sm"
    >
      <div class="space-y-4">
        <FormInput v-model="formModal.name" label="Full Name" placeholder="e.g. Nadia Lestari" required autofocus />
        <FormInput v-model="formModal.email" label="Email Address" type="email" placeholder="nadia@company.com" required />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect v-model="formModal.role" label="Role" :options="roleSelectOptions" />
          <FormSelect v-model="formModal.department" label="Department" :options="departmentOptions" />
        </div>
        <FormPhoneInput v-model="formModal.phone" label="Phone Number" />
        <FormSwitch
          v-model="formModal.twoFactor"
          label="Require Two-Factor Auth"
          subtitle="Enforce authenticator verification on next sign-in."
          position="right"
        />
      </div>

      <template #footer>
        <UiButton variant="ghost" class="flex-1 sm:flex-initial" @click="formModal.open = false">Cancel</UiButton>
        <UiButton variant="primary" class="flex-1 sm:flex-initial" @click="submitUserForm">
          {{ formModal.editingId ? 'Save Changes' : 'Send Invite' }}
        </UiButton>
      </template>
    </UiModal>
  </UiPageContainer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'User Management', layout: 'template' })

type UserStatus = 'Active' | 'Invited' | 'Suspended'
type UserRole = 'Super Admin' | 'Operations Manager' | 'Content Editor' | 'Viewer'

interface UserRecord {
  id: number
  employeeId: string
  name: string
  email: string
  phone: string
  gender: string
  birthdate: string
  emergencyContact: string
  address: {
    street: string
    city: string
    province: string
    postalCode: string
    country: string
  }
  officeHub: string
  timezone: string
  jobTitle: string
  employmentType: string
  workMode: string
  manager: string
  scopes: string[]
  role: UserRole
  department: string
  status: UserStatus
  twoFactor: boolean
  lastActive: string
  lastIp: string
  activeSessions: number
  joinedAt: string
}

const ui = useUi()
const loading = ref(false)
const statusTab = ref('All')
const searchQuery = ref('')
const roleFilter = ref('')
const sortBy = ref('name')
const sortDirection = ref<'asc' | 'desc'>('asc')
const currentPage = ref(1)
const pageSize = 6

const users = ref<UserRecord[]>([
  {
    id: 1, employeeId: 'EMP-001', name: 'John Doe', email: 'john@acme.id', phone: '+6281234567890',
    gender: 'Male', birthdate: '15 Jun 1995', emergencyContact: 'Rina Pratama (+6281211112222)',
    address: { street: 'Jl. Kemang Raya No. 48', city: 'Jakarta Selatan', province: 'DKI Jakarta', postalCode: '12730', country: 'Indonesia' },
    officeHub: 'Jakarta HQ', timezone: 'Asia/Jakarta (UTC+7)', jobTitle: 'Principal Architect', employmentType: 'Full-time', workMode: 'Hybrid', manager: 'Board / Founders',
    scopes: ['users.*', 'catalog.*', 'billing.*', 'security.*'],
    role: 'Super Admin', department: 'Engineering', status: 'Active', twoFactor: true, lastActive: 'Just now', lastIp: '103.24.18.92', activeSessions: 3, joinedAt: 'Jan 12, 2024'
  },
  {
    id: 2, employeeId: 'EMP-004', name: 'Sarah Kusuma', email: 'sarah@acme.id', phone: '+6281398765432',
    gender: 'Female', birthdate: '22 Mar 1994', emergencyContact: 'Budi Kusuma (+6281322223333)',
    address: { street: 'Jl. Dago Pakar No. 19', city: 'Bandung', province: 'Jawa Barat', postalCode: '40198', country: 'Indonesia' },
    officeHub: 'Bandung Hub', timezone: 'Asia/Jakarta (UTC+7)', jobTitle: 'VP of Operations', employmentType: 'Full-time', workMode: 'Hybrid', manager: 'John Doe',
    scopes: ['users.*', 'catalog.*', 'billing.*', 'security.*'],
    role: 'Super Admin', department: 'Operations', status: 'Active', twoFactor: true, lastActive: '8m ago', lastIp: '182.1.44.119', activeSessions: 2, joinedAt: 'Feb 03, 2024'
  },
  {
    id: 3, employeeId: 'EMP-012', name: 'Raka Putra', email: 'raka@acme.id', phone: '+6285711223344',
    gender: 'Male', birthdate: '08 Nov 1996', emergencyContact: 'Dewi Putra (+6285744445555)',
    address: { street: 'Jl. Sudirman Kav. 52', city: 'Jakarta Pusat', province: 'DKI Jakarta', postalCode: '12190', country: 'Indonesia' },
    officeHub: 'Jakarta HQ', timezone: 'Asia/Jakarta (UTC+7)', jobTitle: 'Operations Lead', employmentType: 'Full-time', workMode: 'On-site', manager: 'Sarah Kusuma',
    scopes: ['users.view', 'users.invite', 'catalog.*', 'billing.export'],
    role: 'Operations Manager', department: 'Operations', status: 'Active', twoFactor: true, lastActive: '1h ago', lastIp: '103.24.18.95', activeSessions: 2, joinedAt: 'May 19, 2024'
  },
  {
    id: 4, employeeId: 'EMP-019', name: 'Nadia Lestari', email: 'nadia@acme.id', phone: '+6287844556677',
    gender: 'Female', birthdate: '30 Jan 1998', emergencyContact: 'Hendra Lestari (+6287855556666)',
    address: { street: 'Jl. Darmo Permai No. 11', city: 'Surabaya', province: 'Jawa Timur', postalCode: '60226', country: 'Indonesia' },
    officeHub: 'Remote ID', timezone: 'Asia/Jakarta (UTC+7)', jobTitle: 'Content Strategist', employmentType: 'Full-time', workMode: 'Remote', manager: 'Raka Putra',
    scopes: ['users.view', 'catalog.view', 'catalog.create', 'catalog.edit'],
    role: 'Content Editor', department: 'Marketing', status: 'Active', twoFactor: false, lastActive: '3h ago', lastIp: '114.122.9.80', activeSessions: 1, joinedAt: 'Aug 24, 2024'
  },
  {
    id: 5, employeeId: 'EMP-027', name: 'Dimas Anggara', email: 'dimas@acme.id', phone: '',
    gender: 'Male', birthdate: '11 Jul 1997', emergencyContact: '—',
    address: { street: 'Jl. Gatot Subroto No. 88', city: 'Jakarta Selatan', province: 'DKI Jakarta', postalCode: '12930', country: 'Indonesia' },
    officeHub: 'Jakarta HQ', timezone: 'Asia/Jakarta (UTC+7)', jobTitle: 'Finance Operations', employmentType: 'Contract', workMode: 'Hybrid', manager: 'Sarah Kusuma',
    scopes: ['users.view', 'billing.view', 'billing.export'],
    role: 'Operations Manager', department: 'Finance', status: 'Invited', twoFactor: false, lastActive: 'Pending', lastIp: '—', activeSessions: 0, joinedAt: 'Dec 15, 2026'
  },
  {
    id: 6, employeeId: 'EMP-022', name: 'Tania Wijaya', email: 'tania@acme.id', phone: '+6281922334455',
    gender: 'Female', birthdate: '04 Sep 1999', emergencyContact: 'Siti Wijaya (+6281912345678)',
    address: { street: 'Jl. Sunset Road No. 25', city: 'Badung', province: 'Bali', postalCode: '80361', country: 'Indonesia' },
    officeHub: 'Remote ID', timezone: 'Asia/Makassar (UTC+8)', jobTitle: 'Product Designer', employmentType: 'Full-time', workMode: 'Remote', manager: 'John Doe',
    scopes: ['users.view', 'catalog.view', 'catalog.create', 'catalog.edit'],
    role: 'Content Editor', department: 'Design', status: 'Active', twoFactor: true, lastActive: 'Yesterday', lastIp: '180.244.10.12', activeSessions: 2, joinedAt: 'Oct 02, 2024'
  },
  {
    id: 7, employeeId: 'EMP-015', name: 'Bima Santoso', email: 'bima@acme.id', phone: '+6281122334499',
    gender: 'Male', birthdate: '19 Apr 1993', emergencyContact: 'Anton Santoso (+6281199988877)',
    address: { street: 'Jl. Malioboro No. 7', city: 'Yogyakarta', province: 'DI Yogyakarta', postalCode: '55271', country: 'Indonesia' },
    officeHub: 'Yogyakarta Hub', timezone: 'Asia/Jakarta (UTC+7)', jobTitle: 'External Auditor', employmentType: 'Contract', workMode: 'Remote', manager: 'Sarah Kusuma',
    scopes: ['users.view', 'billing.view', 'security.audit'],
    role: 'Viewer', department: 'Finance', status: 'Suspended', twoFactor: false, lastActive: '14d ago', lastIp: '36.79.112.40', activeSessions: 0, joinedAt: 'Jun 11, 2024'
  },
  {
    id: 8, employeeId: 'EMP-029', name: 'Dina Maharani', email: 'dina@acme.id', phone: '+6282133445566',
    gender: 'Female', birthdate: '27 Dec 2000', emergencyContact: '—',
    address: { street: 'Jl. Thamrin No. 14', city: 'Jakarta Pusat', province: 'DKI Jakarta', postalCode: '10350', country: 'Indonesia' },
    officeHub: 'Jakarta HQ', timezone: 'Asia/Jakarta (UTC+7)', jobTitle: 'Account Executive', employmentType: 'Full-time', workMode: 'Hybrid', manager: 'Raka Putra',
    scopes: ['users.view', 'catalog.view'],
    role: 'Viewer', department: 'Sales', status: 'Invited', twoFactor: false, lastActive: 'Pending', lastIp: '—', activeSessions: 0, joinedAt: 'Dec 17, 2026'
  }
])

const activeUsersCount = computed(() => users.value.filter((u) => u.status === 'Active').length)
const invitedUsersCount = computed(() => users.value.filter((u) => u.status === 'Invited').length)
const suspendedUsersCount = computed(() => users.value.filter((u) => u.status === 'Suspended').length)
const twoFactorCount = computed(() => users.value.filter((u) => u.twoFactor).length)
const twoFactorRate = computed(() =>
  users.value.length ? Math.round((twoFactorCount.value / users.value.length) * 100) : 0
)

const statusTabOptions = computed(() => [
  { label: 'All', value: 'All', count: users.value.length },
  { label: 'Active', value: 'Active', count: activeUsersCount.value },
  { label: 'Invited', value: 'Invited', count: invitedUsersCount.value },
  { label: 'Suspended', value: 'Suspended', count: suspendedUsersCount.value }
])

const roleFilterOptions = [
  { label: 'All Roles', value: '' },
  { label: 'Super Admin', value: 'Super Admin' },
  { label: 'Operations Manager', value: 'Operations Manager' },
  { label: 'Content Editor', value: 'Content Editor' },
  { label: 'Viewer', value: 'Viewer' }
]

const roleSelectOptions = roleFilterOptions.slice(1)
const departmentOptions = [
  { label: 'Engineering', value: 'Engineering' },
  { label: 'Operations', value: 'Operations' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Finance', value: 'Finance' },
  { label: 'Design', value: 'Design' },
  { label: 'Sales', value: 'Sales' }
]

const activeFilterItems = computed(() => {
  const items: { key: string; label: string; value: string }[] = []
  if (searchQuery.value.trim()) items.push({ key: 'search', label: 'Search', value: searchQuery.value.trim() })
  if (roleFilter.value) items.push({ key: 'role', label: 'Role', value: roleFilter.value })
  if (statusTab.value !== 'All') items.push({ key: 'status', label: 'Status', value: statusTab.value })
  return items
})

const clearFilter = (key: string) => {
  if (key === 'search') searchQuery.value = ''
  if (key === 'role') roleFilter.value = ''
  if (key === 'status') statusTab.value = 'All'
}

const resetFilters = () => {
  searchQuery.value = ''
  roleFilter.value = ''
  statusTab.value = 'All'
}

const filteredUsers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return users.value
    .filter((u) => {
      if (statusTab.value !== 'All' && u.status !== statusTab.value) return false
      if (roleFilter.value && u.role !== roleFilter.value) return false
      if (q) {
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      const dir = sortDirection.value === 'asc' ? 1 : -1
      const valA = String((a as any)[sortBy.value] ?? '').toLowerCase()
      const valB = String((b as any)[sortBy.value] ?? '').toLowerCase()
      return valA.localeCompare(valB) * dir
    })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredUsers.value.length / pageSize)))
const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredUsers.value.slice(start, start + pageSize)
})

watch([statusTab, searchQuery, roleFilter], () => {
  currentPage.value = 1
})

const toggleSort = (col: { key: string | number }) => {
  const rawKey = String(col.key)
  const key = rawKey === 'user' ? 'name' : rawKey
  if (sortBy.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = key
    sortDirection.value = 'asc'
  }
}

const columns = [
  { key: 'user', label: 'Member', sortable: true, width: '28%' },
  { key: 'role', label: 'Role', sortable: true, width: '18%' },
  { key: 'department', label: 'Department', sortable: true, width: '15%' },
  { key: 'status', label: 'Status', sortable: true, width: '13%' },
  { key: 'lastActive', label: 'Last Active', sortable: false, width: '14%' }
]

const statusColor = (status: UserStatus) => {
  if (status === 'Active') return 'emerald'
  if (status === 'Invited') return 'amber'
  return 'rose'
}

const roleBadgeColor = (role: UserRole) => {
  if (role === 'Super Admin') return 'emerald'
  if (role === 'Operations Manager') return 'blue'
  if (role === 'Content Editor') return 'purple'
  return 'slate'
}

// Modals
const detailTabs = [
  { id: 'biodata', label: 'Biodata', icon: 'user' },
  { id: 'address', label: 'Address', icon: 'location-01' },
  { id: 'employment', label: 'Work & Role', icon: 'briefcase-02' },
  { id: 'security', label: 'Security', icon: 'security-check' },
  { id: 'activity', label: 'Activity', icon: 'activity-01', count: 3 }
]

const getUserActivities = (user: UserRecord) => [
  {
    icon: 'login-01',
    title: 'Signed in to workspace',
    detail: `IP ${user.lastIp} • ${user.officeHub}`,
    time: user.lastActive
  },
  {
    icon: 'shield-01',
    title: `Role verified (${user.role})`,
    detail: `${user.scopes.length} permission scopes active`,
    time: '2d ago'
  },
  {
    icon: 'user-check-01',
    title: 'Account onboarded',
    detail: `Joined ${user.department} department`,
    time: user.joinedAt
  }
]

const detailModal = reactive<{ open: boolean; activeTab: string; user: UserRecord | null }>({
  open: false,
  activeTab: 'biodata',
  user: null
})

const detailHeaderActions = computed(() => {
  const user = detailModal.user
  if (!user) return []
  return [
    {
      icon: 'pencil-edit-02',
      tooltip: 'Edit User',
      onClick: () => {
        openEditModal(user)
        detailModal.open = false
      }
    }
  ]
})

const openDetailModal = (user: UserRecord) => {
  detailModal.user = user
  detailModal.activeTab = 'biodata'
  detailModal.open = true
}

const formModal = reactive({
  open: false,
  editingId: null as number | null,
  name: '',
  email: '',
  phone: '',
  role: 'Content Editor' as UserRole,
  department: 'Engineering',
  twoFactor: false
})

const openInviteModal = () => {
  formModal.editingId = null
  formModal.name = ''
  formModal.email = ''
  formModal.phone = ''
  formModal.role = 'Content Editor'
  formModal.department = 'Engineering'
  formModal.twoFactor = false
  formModal.open = true
}

const openEditModal = (user: UserRecord) => {
  formModal.editingId = user.id
  formModal.name = user.name
  formModal.email = user.email
  formModal.phone = user.phone
  formModal.role = user.role
  formModal.department = user.department
  formModal.twoFactor = user.twoFactor
  formModal.open = true
}

const submitUserForm = () => {
  if (!formModal.name.trim() || !formModal.email.trim()) {
    toast.error('Name and email are required')
    return
  }
  if (formModal.editingId !== null) {
    const target = users.value.find((u) => u.id === formModal.editingId)
    if (target) {
      target.name = formModal.name.trim()
      target.email = formModal.email.trim()
      target.phone = formModal.phone
      target.role = formModal.role
      target.department = formModal.department
      target.twoFactor = formModal.twoFactor
      toast.success(`Updated ${target.name}`)
    }
  } else {
    users.value.unshift({
      id: Date.now(),
      employeeId: `EMP-${String(users.value.length + 30).padStart(3, '0')}`,
      name: formModal.name.trim(),
      email: formModal.email.trim(),
      phone: formModal.phone,
      gender: '—',
      birthdate: '—',
      emergencyContact: '—',
      address: { street: 'Pending onboarding', city: 'Jakarta', province: 'DKI Jakarta', postalCode: '—', country: 'Indonesia' },
      officeHub: 'Jakarta HQ',
      timezone: 'Asia/Jakarta (UTC+7)',
      jobTitle: formModal.role,
      employmentType: 'Full-time',
      workMode: 'Hybrid',
      manager: 'John Doe',
      scopes: ['users.view'],
      role: formModal.role,
      department: formModal.department,
      status: 'Invited',
      twoFactor: formModal.twoFactor,
      lastActive: 'Pending',
      lastIp: '—',
      activeSessions: 0,
      joinedAt: 'Today'
    })
    toast.success(`Invitation sent to ${formModal.email.trim()}`)
  }
  formModal.open = false
}

const toggleUserStatus = (user: UserRecord) => {
  if (user.status === 'Suspended') {
    user.status = 'Active'
    toast.success(`Reactivated ${user.name}`)
  } else {
    user.status = 'Suspended'
    toast.warning(`Suspended ${user.name}`)
  }
}

const deleteUser = async (user: UserRecord) => {
  const ok = await ui.confirm({
    title: `Remove ${user.name}?`,
    message: 'This member will immediately lose access to the workspace.',
    type: 'danger',
    confirmText: 'Remove User'
  })
  if (!ok) return
  users.value = users.value.filter((u) => u.id !== user.id)
  toast.success(`Removed ${user.name}`)
}

const handleBulkDelete = async (selectedItems: UserRecord[]) => {
  const ok = await ui.confirm({
    title: `Remove ${selectedItems.length} selected users?`,
    message: 'Selected members will immediately lose workspace access.',
    type: 'danger',
    confirmText: 'Remove Users'
  })
  if (!ok) return
  const idSet = new Set(selectedItems.map((u) => u.id))
  users.value = users.value.filter((u) => !idSet.has(u.id))
  toast.success(`Removed ${selectedItems.length} users`)
}

const getUserActions = (item: UserRecord) => [
  { label: 'View Profile', icon: 'eye', onClick: () => openDetailModal(item) },
  { label: 'Edit User', icon: 'pencil-edit-02', onClick: () => openEditModal(item) },
  ...(item.status === 'Invited'
    ? [{ label: 'Resend Invite', icon: 'mail-send-01', onClick: () => toast.info(`Resent invite to ${item.email}`) }]
    : [{
        label: item.status === 'Suspended' ? 'Reactivate' : 'Suspend',
        icon: item.status === 'Suspended' ? 'checkmark-circle-02' : 'user-block-01',
        onClick: () => toggleUserStatus(item)
      }]),
  { label: 'Remove User', icon: 'delete-02', danger: true, onClick: () => deleteUser(item) }
]

const headerActions = [
  { label: 'Invite User', icon: 'user-add-01', variant: 'primary' as const, onClick: openInviteModal }
]

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    toast.success('User directory synced')
  }, 400)
}
</script>

