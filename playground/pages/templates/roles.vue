<template>
  <UiPageContainer @refresh="handleRefresh">
    <UiPageHeader
      title="Roles & Permissions"
      subtitle="Configure workspace roles, access scopes, and granular module permissions."
      icon="security-check"
      :actions="headerActions"
    />

    <!-- 1. Role Cards Overview -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <UiCard
        v-for="role in roles"
        :key="role.id"
        :title="role.name"
        :subtitle="`${role.members} members`"
        :actions="getRoleCardActions(role)"
        :progress="getPermissionPercent(role)"
        :progress-color="role.color"
        :variant="role.isSystem ? 'ribbon' : 'default'"
        :ribbon-text="role.isSystem ? 'System' : ''"
        :ribbon-color="role.color"
        hoverable
        class="cursor-pointer transition-all"
        :class="selectedRoleId === role.id ? 'ring-2 ring-theme-primary/50 rounded-theme-card' : ''"
        @click="selectedRoleId = role.id"
      >
        <div class="space-y-3">
          <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 min-h-[2.25rem]">
            {{ role.description }}
          </p>

          <div class="flex items-center justify-between gap-2 pt-1">
            <UiAvatarGroup
              :items="role.sampleMembers.map((name) => ({ name }))"
              :total="role.members"
              :max="3"
              size="xs"
            />

            <UiBadge :color="role.badgeColor" size="xs">
              {{ getEnabledCount(role) }}/{{ totalPermissionsCount }} perms
            </UiBadge>
          </div>
        </div>

        <template #footer>
          <div class="w-full flex items-center justify-between gap-2">
            <span class="text-[11px] font-medium text-slate-400">
              {{ selectedRoleId === role.id ? 'Selected' : 'Click to inspect' }}
            </span>
            <UiButton
              size="xs"
              :variant="selectedRoleId === role.id ? 'primary' : 'outline'"
              @click.stop="selectedRoleId = role.id"
            >
              {{ selectedRoleId === role.id ? 'Editing Matrix' : 'Permissions' }}
            </UiButton>
          </div>
        </template>
      </UiCard>
    </div>

    <!-- 2. Granular Permission Matrix -->
    <UiCard
      v-if="selectedRole"
      :title="`Permission Matrix — ${selectedRole.name}`"
      :subtitle="selectedRole.description"
      :actions="matrixHeaderActions"
    >
      <div class="space-y-5">
        <UiAlert
          v-if="selectedRole.isSystem"
          variant="info"
          title="System Role Protected"
          message="Super Admin always retains full access across all modules and cannot be restricted or deleted."
        />

        <!-- Filter & Quick Actions Toolbar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="w-full sm:w-72">
            <FormSearch
              v-model="permissionQuery"
              placeholder="Search module or permission..."
            />
          </div>

          <div v-if="!selectedRole.isSystem" class="flex items-center gap-2 shrink-0">
            <UiButton size="xs" variant="outline" icon="checkmark-circle-02" @click="setAllPermissions(true)">
              Grant All
            </UiButton>
            <UiButton size="xs" variant="ghost" icon="cancel-01" @click="setAllPermissions(false)">
              Revoke All
            </UiButton>
          </div>
        </div>

        <!-- Module Groups -->
        <div v-if="filteredModules.length > 0" class="space-y-4">
          <div
            v-for="mod in filteredModules"
            :key="mod.key"
            class="rounded-xl border border-theme-border overflow-hidden"
          >
            <!-- Module Header -->
            <div class="px-4 py-3 bg-theme-app/60 border-b border-theme-border flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-8 h-8 rounded-lg bg-theme-primary/15 text-theme-primary dark:brightness-150 flex items-center justify-center shrink-0">
                  <Icon :name="mod.icon" class="text-base" />
                </div>
                <div class="min-w-0">
                  <h4 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">{{ mod.label }}</h4>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ mod.description }}</p>
                </div>
              </div>

              <FormCheckbox
                :model-value="isModuleAllChecked(mod)"
                :indeterminate="isModuleIndeterminate(mod)"
                :disabled="selectedRole.isSystem"
                label="All"
                @update:model-value="toggleModulePermissions(mod, Boolean($event))"
              />
            </div>

            <!-- Permissions List -->
            <div class="divide-y divide-theme-border bg-white dark:bg-theme-card">
              <div
                v-for="perm in mod.permissions"
                :key="perm.key"
                class="px-4 py-3 flex items-center justify-between gap-4 hover:bg-theme-hover/40 transition-colors"
              >
                <div class="min-w-0 space-y-0.5">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-xs font-semibold text-slate-800 dark:text-slate-100">{{ perm.label }}</span>
                    <UiBadge :color="scopeBadgeColor(perm.scope)" size="xs">{{ perm.scope }}</UiBadge>
                  </div>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ perm.description }}</p>
                </div>

                <FormSwitch
                  :model-value="hasPermission(selectedRole, perm.key)"
                  :disabled="selectedRole.isSystem"
                  size="sm"
                  @update:model-value="togglePermission(selectedRole, perm.key, $event)"
                />
              </div>
            </div>
          </div>
        </div>

        <UiEmptyState
          v-else
          icon="search-01"
          title="No matching permissions"
          description="Try clearing your search filter to view all modules."
        >
          <UiButton size="xs" variant="outline" @click="permissionQuery = ''">Clear Search</UiButton>
        </UiEmptyState>
      </div>

      <template #footer>
        <div class="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span class="text-xs text-slate-500 dark:text-slate-400">
            Showing {{ getEnabledCount(selectedRole) }} of {{ totalPermissionsCount }} permissions enabled for
            <strong class="text-slate-800 dark:text-white">{{ selectedRole.name }}</strong>.
          </span>
          <div class="flex items-center gap-2">
            <UiButton
              v-if="hasUnsavedChanges"
              size="sm"
              variant="ghost"
              class="flex-1 sm:flex-initial"
              @click="discardChanges"
            >
              Discard
            </UiButton>
            <UiButton
              size="sm"
              variant="primary"
              class="flex-1 sm:flex-initial"
              :disabled="!hasUnsavedChanges || selectedRole.isSystem"
              @click="savePermissions"
            >
              Save Changes
            </UiButton>
          </div>
        </div>
      </template>
    </UiCard>

    <!-- 3. Create / Edit Role Modal -->
    <UiModal
      v-model:open="roleModal.open"
      :title="roleModal.editingId ? 'Edit Role' : 'Create New Role'"
      description="Define the role name, description, and visual badge accent."
      size="sm"
    >
      <div class="space-y-4">
        <FormInput
          v-model="roleModal.name"
          label="Role Name"
          placeholder="e.g. Finance Auditor"
          required
          autofocus
        />
        <FormTextarea
          v-model="roleModal.description"
          label="Description"
          placeholder="Describe what members with this role can do..."
          :rows="3"
        />
        <FormSelect
          v-model="roleModal.color"
          label="Accent Color"
          :options="colorOptions"
        />
        <FormSwitch
          v-if="!roleModal.editingId"
          v-model="roleModal.copyFromSelected"
          label="Clone current role permissions"
          :subtitle="`Start with permissions copied from ${selectedRole?.name || 'selected role'}.`"
          position="right"
        />
      </div>

      <template #footer>
        <UiButton variant="ghost" class="flex-1 sm:flex-initial" @click="roleModal.open = false">Cancel</UiButton>
        <UiButton variant="primary" class="flex-1 sm:flex-initial" @click="submitRoleModal">
          {{ roleModal.editingId ? 'Update Role' : 'Create Role' }}
        </UiButton>
      </template>
    </UiModal>
  </UiPageContainer>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { toast } from 'vue-sonner'
import type { CardAccentColor, CardAction } from '../../../components/ui/Card.vue'

definePageMeta({ title: 'Roles & Permissions', layout: 'template' })

type PermissionScope = 'Read' | 'Write' | 'Admin'

interface PermissionItem {
  key: string
  label: string
  description: string
  scope: PermissionScope
}

interface PermissionModule {
  key: string
  label: string
  description: string
  icon: string
  permissions: PermissionItem[]
}

interface RoleItem {
  id: string
  name: string
  description: string
  members: number
  sampleMembers: string[]
  color: CardAccentColor
  badgeColor: 'emerald' | 'blue' | 'amber' | 'rose' | 'purple' | 'slate'
  isSystem?: boolean
  permissions: string[]
}

const ui = useUi()

const permissionModules: PermissionModule[] = [
  {
    key: 'users',
    label: 'Users & Team',
    description: 'Manage workspace members, invitations, and account status.',
    icon: 'user-group',
    permissions: [
      { key: 'users.view', label: 'View Team Members', description: 'Browse member directory and profile details.', scope: 'Read' },
      { key: 'users.invite', label: 'Invite Members', description: 'Send email invitations and resend pending invites.', scope: 'Write' },
      { key: 'users.roles', label: 'Assign Roles', description: 'Change assigned roles for non-admin members.', scope: 'Admin' },
      { key: 'users.suspend', label: 'Suspend & Remove Users', description: 'Deactivate or remove user accounts from workspace.', scope: 'Admin' }
    ]
  },
  {
    key: 'catalog',
    label: 'Content & Catalog',
    description: 'Control product listings, pricing, and inventory publishing.',
    icon: 'package',
    permissions: [
      { key: 'catalog.view', label: 'View Catalog', description: 'Access product catalog and stock availability.', scope: 'Read' },
      { key: 'catalog.create', label: 'Create Items', description: 'Add new products, variants, and media assets.', scope: 'Write' },
      { key: 'catalog.edit', label: 'Edit Pricing & Stock', description: 'Modify product prices, discounts, and warehouse stock.', scope: 'Write' },
      { key: 'catalog.delete', label: 'Archive & Delete Items', description: 'Permanently remove catalog records.', scope: 'Admin' }
    ]
  },
  {
    key: 'billing',
    label: 'Billing & Invoices',
    description: 'Subscription plans, payment methods, and financial exports.',
    icon: 'credit-card',
    permissions: [
      { key: 'billing.view', label: 'View Invoices', description: 'View billing history and download PDF receipts.', scope: 'Read' },
      { key: 'billing.manage', label: 'Manage Subscription', description: 'Upgrade, downgrade, or update payment cards.', scope: 'Admin' },
      { key: 'billing.export', label: 'Export Financial Reports', description: 'Download CSV/XLSX accounting statements.', scope: 'Write' },
      { key: 'billing.refund', label: 'Issue Refunds', description: 'Approve and process customer refund requests.', scope: 'Admin' }
    ]
  },
  {
    key: 'security',
    label: 'Security & Audit',
    description: 'API credentials, audit trails, and enterprise authentication.',
    icon: 'shield-01',
    permissions: [
      { key: 'security.audit', label: 'View Audit Logs', description: 'Inspect security events and login activity.', scope: 'Read' },
      { key: 'security.apikeys', label: 'Manage API Keys', description: 'Create and revoke personal or CI/CD access tokens.', scope: 'Admin' },
      { key: 'security.sso', label: 'Configure SSO / SAML', description: 'Set up identity provider and domain verification.', scope: 'Admin' },
      { key: 'security.webhooks', label: 'Manage Webhooks', description: 'Configure outbound event endpoints and secrets.', scope: 'Write' }
    ]
  }
]

const allPermissionKeys = computed(() =>
  permissionModules.flatMap((m) => m.permissions.map((p) => p.key))
)

const totalPermissionsCount = computed(() => allPermissionKeys.value.length)

const createInitialRoles = (): RoleItem[] => [
  {
    id: 'super-admin',
    name: 'Super Admin',
    description: 'Unrestricted access across billing, security, and all workspace modules.',
    members: 2,
    sampleMembers: ['John D', 'Sarah K'],
    color: 'emerald',
    badgeColor: 'emerald',
    isSystem: true,
    permissions: [...allPermissionKeys.value]
  },
  {
    id: 'manager',
    name: 'Operations Manager',
    description: 'Manages team members, catalog inventory, exports, and webhook integrations.',
    members: 5,
    sampleMembers: ['Raka P', 'Nadia L', 'Dimas A'],
    color: 'blue',
    badgeColor: 'blue',
    permissions: [
      'users.view', 'users.invite',
      'catalog.view', 'catalog.create', 'catalog.edit',
      'billing.view', 'billing.export',
      'security.audit', 'security.webhooks'
    ]
  },
  {
    id: 'editor',
    name: 'Content Editor',
    description: 'Creates and updates catalog items without access to billing or security.',
    members: 11,
    sampleMembers: ['Bima S', 'Tania W', 'kevin R'],
    color: 'violet',
    badgeColor: 'purple',
    permissions: ['users.view', 'catalog.view', 'catalog.create', 'catalog.edit']
  },
  {
    id: 'viewer',
    name: 'Viewer',
    description: 'Read-only visibility for stakeholders, analysts, and external auditors.',
    members: 18,
    sampleMembers: ['Dina M', 'Fajar H', 'Lia N'],
    color: 'slate',
    badgeColor: 'slate',
    permissions: ['users.view', 'catalog.view', 'billing.view', 'security.audit']
  }
]

const roles = ref<RoleItem[]>(createInitialRoles())
const savedSnapshot = ref<Record<string, string[]>>(
  Object.fromEntries(roles.value.map((r) => [r.id, [...r.permissions]]))
)

const selectedRoleId = ref<string>('manager')
const permissionQuery = ref('')

const selectedRole = computed(() =>
  roles.value.find((r) => r.id === selectedRoleId.value) || roles.value[0]
)

const hasUnsavedChanges = computed(() => {
  const role = selectedRole.value
  if (!role || role.isSystem) return false
  const saved = savedSnapshot.value[role.id] || []
  if (saved.length !== role.permissions.length) return true
  const savedSet = new Set(saved)
  return role.permissions.some((p) => !savedSet.has(p))
})

const filteredModules = computed(() => {
  const q = permissionQuery.value.trim().toLowerCase()
  if (!q) return permissionModules
  return permissionModules
    .map((mod) => {
      if (mod.label.toLowerCase().includes(q) || mod.description.toLowerCase().includes(q)) {
        return mod
      }
      const matchedPerms = mod.permissions.filter(
        (p) => p.label.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.scope.toLowerCase().includes(q)
      )
      return matchedPerms.length > 0 ? { ...mod, permissions: matchedPerms } : null
    })
    .filter((m): m is PermissionModule => m !== null)
})

const getEnabledCount = (role: RoleItem) =>
  role.isSystem ? totalPermissionsCount.value : role.permissions.length

const getPermissionPercent = (role: RoleItem) =>
  Math.round((getEnabledCount(role) / Math.max(1, totalPermissionsCount.value)) * 100)

const hasPermission = (role: RoleItem, key: string) =>
  role.isSystem || role.permissions.includes(key)

const togglePermission = (role: RoleItem, key: string, enabled: boolean) => {
  if (role.isSystem) return
  if (enabled) {
    if (!role.permissions.includes(key)) role.permissions.push(key)
  } else {
    role.permissions = role.permissions.filter((p) => p !== key)
  }
}

const isModuleAllChecked = (mod: PermissionModule) => {
  const role = selectedRole.value
  if (!role) return false
  return mod.permissions.every((p) => hasPermission(role, p.key))
}

const isModuleIndeterminate = (mod: PermissionModule) => {
  const role = selectedRole.value
  if (!role || role.isSystem) return false
  const count = mod.permissions.filter((p) => hasPermission(role, p.key)).length
  return count > 0 && count < mod.permissions.length
}

const toggleModulePermissions = (mod: PermissionModule, enabled: boolean) => {
  const role = selectedRole.value
  if (!role || role.isSystem) return
  for (const perm of mod.permissions) {
    togglePermission(role, perm.key, enabled)
  }
}

const setAllPermissions = (enabled: boolean) => {
  const role = selectedRole.value
  if (!role || role.isSystem) return
  role.permissions = enabled ? [...allPermissionKeys.value] : []
}

const savePermissions = () => {
  const role = selectedRole.value
  if (!role) return
  savedSnapshot.value[role.id] = [...role.permissions]
  toast.success(`Permissions saved for ${role.name}`)
}

const discardChanges = () => {
  const role = selectedRole.value
  if (!role) return
  role.permissions = [...(savedSnapshot.value[role.id] || [])]
  toast.info('Reverted unsaved permission changes')
}

const scopeBadgeColor = (scope: PermissionScope) => {
  if (scope === 'Admin') return 'rose'
  if (scope === 'Write') return 'amber'
  return 'slate'
}

// Role Modal (Create / Edit)
const roleModal = reactive({
  open: false,
  editingId: '' as string,
  name: '',
  description: '',
  color: 'emerald' as CardAccentColor,
  copyFromSelected: true
})

const colorOptions = [
  { label: 'Emerald', value: 'emerald' },
  { label: 'Blue', value: 'blue' },
  { label: 'Violet', value: 'violet' },
  { label: 'Amber', value: 'amber' },
  { label: 'Rose', value: 'rose' },
  { label: 'Slate', value: 'slate' }
]

const openCreateRole = () => {
  roleModal.editingId = ''
  roleModal.name = ''
  roleModal.description = ''
  roleModal.color = 'emerald'
  roleModal.copyFromSelected = true
  roleModal.open = true
}

const openEditRole = (role: RoleItem) => {
  roleModal.editingId = role.id
  roleModal.name = role.name
  roleModal.description = role.description
  roleModal.color = role.color
  roleModal.open = true
}

const duplicateRole = (role: RoleItem) => {
  const copyId = `${role.id}-copy-${Date.now()}`
  const duplicated: RoleItem = {
    id: copyId,
    name: `${role.name} (Copy)`,
    description: role.description,
    members: 0,
    sampleMembers: [],
    color: role.color,
    badgeColor: role.badgeColor,
    permissions: [...role.permissions]
  }
  roles.value.push(duplicated)
  savedSnapshot.value[copyId] = [...duplicated.permissions]
  selectedRoleId.value = copyId
  toast.success(`Duplicated "${role.name}"`)
}

const deleteRole = async (role: RoleItem) => {
  if (role.isSystem) return
  const ok = await ui.confirm({
    title: `Delete "${role.name}"?`,
    message: `Members currently assigned to this role (${role.members}) will need to be reassigned.`,
    type: 'danger',
    confirmText: 'Delete Role'
  })
  if (!ok) return
  roles.value = roles.value.filter((r) => r.id !== role.id)
  if (selectedRoleId.value === role.id) {
    selectedRoleId.value = roles.value[0]?.id || ''
  }
  toast.success(`Deleted role "${role.name}"`)
}

const submitRoleModal = () => {
  const name = roleModal.name.trim()
  if (!name) {
    toast.error('Role name is required')
    return
  }
  const badgeColor = (
    roleModal.color === 'primary'
      ? 'emerald'
      : roleModal.color === 'violet'
        ? 'purple'
        : roleModal.color
  ) as RoleItem['badgeColor']

  if (roleModal.editingId) {
    const target = roles.value.find((r) => r.id === roleModal.editingId)
    if (target) {
      target.name = name
      target.description = roleModal.description.trim() || target.description
      target.color = roleModal.color
      target.badgeColor = badgeColor
      toast.success(`Updated role "${name}"`)
    }
  } else {
    const newId = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
    const initialPerms = roleModal.copyFromSelected && selectedRole.value
      ? [...selectedRole.value.permissions]
      : ['users.view', 'catalog.view']
    roles.value.push({
      id: newId,
      name,
      description: roleModal.description.trim() || 'Custom workspace role.',
      members: 0,
      sampleMembers: [],
      color: roleModal.color,
      badgeColor,
      permissions: initialPerms
    })
    savedSnapshot.value[newId] = [...initialPerms]
    selectedRoleId.value = newId
    toast.success(`Created role "${name}"`)
  }
  roleModal.open = false
}

const getRoleCardActions = (role: RoleItem): CardAction[] => [
  {
    icon: 'pencil-edit-02',
    tooltip: 'Edit Role',
    onClick: (e) => {
      e.stopPropagation()
      openEditRole(role)
    }
  },
  {
    icon: 'more-vertical',
    tooltip: 'More Actions',
    children: [
      { label: 'Duplicate Role', icon: 'copy-01', onClick: () => duplicateRole(role) },
      ...(role.isSystem
        ? []
        : [{ label: 'Delete Role', icon: 'delete-02', danger: true, onClick: () => deleteRole(role) }])
    ]
  }
]

const matrixHeaderActions = computed<CardAction[]>(() => {
  const role = selectedRole.value
  if (!role || role.isSystem) return []
  return [
    { icon: 'pencil-edit-02', tooltip: 'Edit Role Info', onClick: () => openEditRole(role) },
    { icon: 'delete-02', tooltip: 'Delete Role', variant: 'danger', onClick: () => deleteRole(role) }
  ]
})

const headerActions = [
  { label: 'Create Role', icon: 'add-01', variant: 'primary' as const, onClick: openCreateRole }
]

const handleRefresh = () => {
  toast.success('Roles & permissions refreshed')
}
</script>

