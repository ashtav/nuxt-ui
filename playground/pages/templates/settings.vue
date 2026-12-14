<template>
  <UiPageContainer>
    <div class="max-w-5xl mx-auto py-2 pb-24">
      <!-- Page Header -->
      <div class="pb-6 border-b border-theme-border flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Settings</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage workspace preferences, appearance, security, notifications, and developer API keys.
          </p>
        </div>
        <div v-if="isDirty" class="flex items-center gap-2">
          <UiBadge color="amber" size="xs" dot pulse>Unsaved changes</UiBadge>
          <UiButton variant="ghost" size="xs" @click="discardChanges">Discard</UiButton>
          <UiButton variant="primary" size="xs" icon="floppy-disk" :loading="saving" @click="saveSettings">
            Save Changes
          </UiButton>
        </div>
      </div>

      <!-- 2-Column Editorial Settings Layout -->
      <div class="mt-5 md:mt-8 flex flex-col md:flex-row gap-6 md:gap-8 lg:gap-12 items-start">
        <!-- Mobile Horizontal Tabs (Single unified scrollable bar) -->
        <div class="w-full md:hidden">
          <UiTabs v-model="activeSection" :options="mobileTabOptions" :truncate="false" variant="underline" />
        </div>

        <!-- Desktop Left Navigation Rail -->
        <nav class="hidden md:block w-56 shrink-0 space-y-5 sticky top-24">
          <div v-for="group in navGroups" :key="group.title" class="space-y-1">
            <p class="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {{ group.title }}
            </p>
            <div class="flex flex-col gap-1">
              <button
                v-for="item in group.items"
                :key="item.value"
                type="button"
                class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer text-left"
                :class="activeSection === item.value
                  ? 'bg-slate-200/70 dark:bg-theme-card text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-theme-hover/50'"
                @click="activeSection = item.value"
              >
                <Icon
                  :name="item.icon"
                  class="text-base shrink-0"
                  :class="activeSection === item.value ? 'text-emerald-500' : 'text-slate-400'"
                />
                <span>{{ item.label }}</span>
              </button>
            </div>
          </div>
        </nav>

        <!-- Right Content Canvas -->
        <div class="flex-1 min-w-0 w-full">
          <!-- 1. GENERAL WORKSPACE -->
          <div v-if="activeSection === 'general'" class="divide-y divide-theme-border">
            <!-- Workspace Identity -->
            <div class="pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Workspace identity</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Your organization name, URL slug, and primary contact email.
                </p>
              </div>
              <div class="lg:col-span-8 space-y-4">
                <FormInput v-model="settings.workspaceName" label="Workspace name" required @update:model-value="isDirty = true" />
                <FormInput v-model="settings.workspaceSlug" label="Workspace URL" prefix="app.company.id/" formatters="lower" @update:model-value="isDirty = true" />
                <FormInput v-model="settings.supportEmail" label="Billing & support email" type="email" @update:model-value="isDirty = true" />
              </div>
            </div>

            <!-- Localization -->
            <div class="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Localization</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Default currency, timezone, and language across reports and invoices.
                </p>
              </div>
              <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormSelect v-model="settings.currency" label="Default currency" :options="currencyOptions" @update:model-value="isDirty = true" />
                <FormSelect v-model="settings.timezone" label="Timezone" :options="timezoneOptions" @update:model-value="isDirty = true" />
              </div>
            </div>

            <!-- Danger Zone -->
            <div class="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-rose-600 dark:text-rose-400">Delete workspace</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Permanently remove this workspace and all associated records.
                </p>
              </div>
              <div class="lg:col-span-8 flex lg:justify-end">
                <UiButton variant="danger" size="sm" icon="delete-02" @click="confirmDeleteWorkspace">
                  Delete workspace
                </UiButton>
              </div>
            </div>
          </div>

          <!-- 2. APPEARANCE (Live wired to useTheme!) -->
          <div v-else-if="activeSection === 'appearance'" class="divide-y divide-theme-border">
            <!-- Theme Mode -->
            <div class="pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Interface theme</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Switch between light and dark appearance in real time.
                </p>
              </div>
              <div class="lg:col-span-8 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  class="p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-2.5"
                  :class="!isDark ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-white dark:bg-theme-card' : 'border-theme-border bg-white dark:bg-theme-card hover:border-slate-400'"
                  @click="setTheme(false)"
                >
                  <div class="h-14 rounded-lg bg-slate-100 border border-slate-200 p-2 flex flex-col justify-between">
                    <div class="w-12 h-2 rounded bg-slate-300" />
                    <div class="w-20 h-2 rounded bg-emerald-500/70" />
                  </div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
                    <span>Light</span>
                    <Icon v-if="!isDark" name="checkmark-circle-02" class="text-emerald-500" />
                  </div>
                </button>

                <button
                  type="button"
                  class="p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-2.5"
                  :class="isDark ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-white dark:bg-theme-card' : 'border-theme-border bg-white dark:bg-theme-card hover:border-slate-400'"
                  @click="setTheme(true)"
                >
                  <div class="h-14 rounded-lg bg-[#161922] border border-slate-700 p-2 flex flex-col justify-between">
                    <div class="w-12 h-2 rounded bg-slate-600" />
                    <div class="w-20 h-2 rounded bg-emerald-500" />
                  </div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
                    <span>Dark</span>
                    <Icon v-if="isDark" name="checkmark-circle-02" class="text-emerald-500" />
                  </div>
                </button>
              </div>
            </div>

            <!-- Accent Color -->
            <div class="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Accent color</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Choose a preset or pick a custom brand color.
                </p>
              </div>
              <div class="lg:col-span-8 flex flex-wrap items-center gap-2.5">
                <button
                  v-for="preset in colorPresets"
                  :key="preset.key"
                  type="button"
                  :title="preset.label"
                  class="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer"
                  :style="{ backgroundColor: preset.primary }"
                  :class="primaryColor === preset.key
                    ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-theme-app scale-105'
                    : 'opacity-85 hover:opacity-100 hover:scale-105'"
                  @click="setPrimaryColor(preset.key)"
                >
                  <Icon v-if="primaryColor === preset.key" name="tick-02" class="text-xs text-white" />
                </button>
              </div>
            </div>

            <!-- Border Radius -->
            <div class="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Border radius</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Controls corner roundness across buttons, inputs, and cards.
                </p>
              </div>
              <div class="lg:col-span-8 max-w-xs">
                <UiButtonGroup block>
                  <UiButton
                    v-for="r in radiusPresets"
                    :key="r.value"
                    size="xs"
                    :variant="radius === r.value ? 'primary' : 'outline'"
                    @click="setRadius(r.value)"
                  >
                    {{ r.label }}
                  </UiButton>
                </UiButtonGroup>
              </div>
            </div>
          </div>

          <!-- 3. SECURITY -->
          <div v-else-if="activeSection === 'security'" class="divide-y divide-theme-border">
            <div class="pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Password</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Update your password regularly to keep your account secure.
                </p>
              </div>
              <div class="lg:col-span-8 space-y-4">
                <FormPassword v-model="security.current" label="Current password" placeholder="••••••••" />
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormPassword v-model="security.next" label="New password" placeholder="••••••••" />
                  <FormPassword v-model="security.confirm" label="Confirm password" placeholder="••••••••" />
                </div>
                <div class="flex justify-end">
                  <UiButton variant="primary" size="sm" @click="updatePassword">Update password</UiButton>
                </div>
              </div>
            </div>

            <div class="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Two-factor authentication</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Require a 6-digit authenticator code on every new login.
                </p>
              </div>
              <div class="lg:col-span-8 flex items-center justify-between">
                <UiBadge :color="security.twoFactor ? 'emerald' : 'slate'" size="xs">
                  {{ security.twoFactor ? 'Protected (TOTP)' : 'Disabled' }}
                </UiBadge>
                <FormSwitch v-model="security.twoFactor" size="sm" />
              </div>
            </div>

            <div class="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Active sessions</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Manage devices currently signed in to your workspace.
                </p>
              </div>
              <div class="lg:col-span-8 divide-y divide-theme-border">
                <div v-for="s in sessions" :key="s.id" class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <Icon :name="s.icon" class="text-lg text-slate-400 shrink-0" />
                    <div class="min-w-0">
                      <div class="flex items-center gap-2">
                        <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ s.device }}</p>
                        <UiBadge v-if="s.current" color="emerald" size="xs">Current</UiBadge>
                      </div>
                      <p class="text-[11px] text-slate-400">{{ s.location }} • {{ s.lastActive }}</p>
                    </div>
                  </div>
                  <UiButton v-if="!s.current" variant="ghost" size="xs" class="text-rose-500" @click="revokeSession(s)">
                    Revoke
                  </UiButton>
                </div>
              </div>
            </div>
          </div>

          <!-- 4. NOTIFICATIONS -->
          <div v-else-if="activeSection === 'notifications'" class="divide-y divide-theme-border">
            <div v-for="pref in notifications" :key="pref.key" class="py-5 first:pt-0 flex items-center justify-between gap-6">
              <div>
                <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ pref.title }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ pref.desc }}</p>
              </div>
              <FormSwitch v-model="pref.enabled" size="sm" @update:model-value="isDirty = true" />
            </div>

            <div class="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Quiet hours</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Pause non-critical push alerts during off-hours.
                </p>
              </div>
              <div class="lg:col-span-8 grid grid-cols-2 gap-4 max-w-sm">
                <FormTimePicker v-model="quietHours.from" label="From" />
                <FormTimePicker v-model="quietHours.to" label="Until" />
              </div>
            </div>
          </div>

          <!-- 5. API KEYS -->
          <div v-else class="space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">API Keys</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Personal access tokens for CI/CD pipelines and external integrations.
                </p>
              </div>
              <UiButton variant="primary" size="xs" icon="add-01" @click="createKeyModalOpen = true">
                Create API Key
              </UiButton>
            </div>

            <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card divide-y divide-theme-border">
              <div v-for="k in apiKeys" :key="k.id" class="p-4 flex flex-wrap items-center justify-between gap-3">
                <div class="min-w-0 space-y-0.5">
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-slate-900 dark:text-white">{{ k.name }}</span>
                    <UiBadge color="slate" size="xs">{{ k.scope }}</UiBadge>
                  </div>
                  <p class="text-[11px] font-mono text-slate-400">{{ k.masked }} • Created {{ k.createdAt }}</p>
                </div>
                <div class="flex items-center gap-1.5">
                  <UiButton variant="outline" size="xs" icon="copy-01" @click="copyKey(k.masked)">Copy</UiButton>
                  <UiButton variant="ghost" size="xs" class="text-rose-500" @click="revokeKey(k)">Revoke</UiButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create API Key Modal -->
    <UiModal v-model:open="createKeyModalOpen" title="Create API Key" size="sm">
      <div class="space-y-4">
        <FormInput v-model="newKey.name" label="Key Name" placeholder="e.g. Production CI Deploy" required />
        <FormSelect
          v-model="newKey.scope"
          label="Permission Scope"
          :options="[
            { label: 'Read Only', value: 'Read Only' },
            { label: 'Read & Write', value: 'Read & Write' },
            { label: 'Full Admin', value: 'Full Admin' }
          ]"
        />
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UiButton variant="outline" size="sm" @click="createKeyModalOpen = false">Cancel</UiButton>
          <UiButton variant="primary" size="sm" icon="add-01" @click="createApiKey">Generate Key</UiButton>
        </div>
      </template>
    </UiModal>
  </UiPageContainer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { toast } from 'vue-sonner'
import { ui } from '../../../composables/ui'

definePageMeta({ title: 'Settings', layout: 'template' })

const route = useRoute()
const router = useRouter()
const { isDark, radius, primaryColor, colorPresets, setTheme, setRadius, setPrimaryColor } = useTheme()

type SectionId = 'general' | 'appearance' | 'security' | 'notifications' | 'api'
const VALID_SECTIONS: SectionId[] = ['general', 'appearance', 'security', 'notifications', 'api']

const resolveSection = (raw: unknown): SectionId => {
  const val = String(raw || '').toLowerCase() as SectionId
  return VALID_SECTIONS.includes(val) ? val : 'general'
}

const activeSection = ref<SectionId>(resolveSection(route.query.t))
const isDirty = ref(false)
const saving = ref(false)

watch(activeSection, (next) => {
  if (route.query.t !== next) {
    router.replace({ query: { ...route.query, t: next } })
  }
})

watch(() => route.query.t, (q) => {
  const resolved = resolveSection(q)
  if (activeSection.value !== resolved) {
    activeSection.value = resolved
  }
})

const navGroups = [
  {
    title: 'Workspace',
    items: [
      { label: 'General', value: 'general' as const, icon: 'settings-02' },
      { label: 'Appearance', value: 'appearance' as const, icon: 'paint-board' }
    ]
  },
  {
    title: 'Account',
    items: [
      { label: 'Security', value: 'security' as const, icon: 'shield-01' },
      { label: 'Notifications', value: 'notifications' as const, icon: 'notification-01' }
    ]
  },
  {
    title: 'Developer',
    items: [
      { label: 'API Keys', value: 'api' as const, icon: 'code-circle' }
    ]
  }
]

const mobileTabOptions = computed(() =>
  navGroups.flatMap(g => g.items.map(i => ({ label: i.label, value: i.value })))
)

const radiusPresets = [
  { label: '0', value: '0px' },
  { label: 'SM', value: '0.35rem' },
  { label: 'MD', value: '0.55rem' },
  { label: 'LG', value: '0.85rem' }
]

const settings = ref({
  workspaceName: 'Acme Digital Studio',
  workspaceSlug: 'acme-studio',
  supportEmail: 'ops@acme.id',
  currency: 'IDR',
  timezone: 'Asia/Makassar'
})

const currencyOptions = [
  { label: 'IDR — Indonesian Rupiah (Rp)', value: 'IDR' },
  { label: 'USD — US Dollar ($)', value: 'USD' },
  { label: 'SGD — Singapore Dollar (S$)', value: 'SGD' }
]

const timezoneOptions = [
  { label: 'WIB — Asia/Jakarta (UTC+7)', value: 'Asia/Jakarta' },
  { label: 'WITA — Asia/Makassar (UTC+8)', value: 'Asia/Makassar' },
  { label: 'WIT — Asia/Jayapura (UTC+9)', value: 'Asia/Jayapura' }
]

const discardChanges = () => {
  isDirty.value = false
  toast.info('Unsaved changes discarded')
}

const saveSettings = async () => {
  saving.value = true
  await new Promise(r => setTimeout(r, 400))
  saving.value = false
  isDirty.value = false
  toast.success('Settings saved successfully')
}

const confirmDeleteWorkspace = async () => {
  const ok = await ui.confirm({
    title: 'Delete Workspace',
    message: `Permanently delete "${settings.value.workspaceName}" and all data? This action cannot be undone.`,
    confirmText: 'Delete Forever',
    variant: 'danger'
  })
  if (ok) toast.error('Workspace deletion requested (demo)')
}

// Security
const security = ref({ current: '', next: '', confirm: '', twoFactor: true })
const updatePassword = () => {
  if (security.value.next.length < 8) return toast.error('Password must be at least 8 characters')
  if (security.value.next !== security.value.confirm) return toast.error('Passwords do not match')
  security.value.current = ''
  security.value.next = ''
  security.value.confirm = ''
  toast.success('Password updated')
}

const sessions = ref([
  { id: 1, device: 'Chrome on Windows 11', location: 'Denpasar, ID', lastActive: 'Active now', icon: 'computer', current: true },
  { id: 2, device: 'Safari on iPhone 16 Pro', location: 'Jakarta, ID', lastActive: '1 hour ago', icon: 'smart-phone-01', current: false }
])

const revokeSession = async (s: { id: number; device: string }) => {
  const ok = await ui.confirm({
    title: 'Revoke Session',
    message: `Sign out "${s.device}" immediately?`,
    confirmText: 'Revoke',
    variant: 'danger'
  })
  if (!ok) return
  sessions.value = sessions.value.filter(i => i.id !== s.id)
  toast.success(`Revoked ${s.device}`)
}

// Notifications
const notifications = ref([
  { key: 'security', title: 'Security & login alerts', desc: 'Immediate email when a new device signs in.', enabled: true },
  { key: 'billing', title: 'Billing & invoice receipts', desc: 'Send monthly PDF invoices to your billing email.', enabled: true },
  { key: 'digest', title: 'Weekly workspace digest', desc: 'Summary of team metrics every Monday at 08:00.', enabled: false }
])
const quietHours = ref({ from: '22:00', to: '07:00' })

// API Keys
const createKeyModalOpen = ref(false)
const newKey = ref({ name: '', scope: 'Read & Write' })
const apiKeys = ref([
  { id: 1, name: 'Production Web App', scope: 'Read & Write', masked: 'nui_live_••••••••8a4f', createdAt: '12 Nov 2026' },
  { id: 2, name: 'Analytics Export Bot', scope: 'Read Only', masked: 'nui_live_••••••••3c9e', createdAt: '01 Dec 2026' }
])

const copyKey = async (val: string) => {
  await copyToClipboard(val)
  toast.success('Copied token preview')
}

const createApiKey = () => {
  if (!newKey.value.name.trim()) return toast.error('Key name is required')
  const suffix = Math.random().toString(16).slice(2, 6)
  apiKeys.value.unshift({
    id: Date.now(),
    name: newKey.value.name.trim(),
    scope: newKey.value.scope,
    masked: `nui_live_••••••••${suffix}`,
    createdAt: 'Just now'
  })
  newKey.value.name = ''
  createKeyModalOpen.value = false
  toast.success('New API key generated')
}

const revokeKey = async (k: { id: number; name: string }) => {
  const ok = await ui.confirm({
    title: 'Revoke API Key',
    message: `Any integration using "${k.name}" will immediately stop working.`,
    confirmText: 'Revoke Key',
    variant: 'danger'
  })
  if (!ok) return
  apiKeys.value = apiKeys.value.filter(item => item.id !== k.id)
  toast.success(`Revoked "${k.name}"`)
}
</script>

