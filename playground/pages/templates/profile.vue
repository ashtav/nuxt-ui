<template>
  <UiPageContainer>
    <div class="max-w-5xl mx-auto space-y-6 pb-16">
      <!-- Minimalist Profile Hero Header -->
      <div class="relative rounded-2xl border border-theme-border bg-white dark:bg-theme-card overflow-hidden">
        <!-- Subtle Top Accent Banner -->
        <div class="h-24 sm:h-28 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-sky-500/15 dark:from-emerald-500/20 dark:via-teal-500/10 dark:to-slate-900 border-b border-theme-border" />

        <div class="px-5 sm:px-7 pb-6">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12">
            <!-- Avatar with Interactive Cropper Trigger -->
            <div class="flex items-end gap-4 min-w-0">
              <div class="relative group shrink-0">
                <div class="p-1 rounded-full bg-white dark:bg-theme-card shadow-sm">
                  <UiAvatar
                    :src="profile.avatar"
                    :name="profile.fullName"
                    size="2xl"
                    status="online"
                  />
                </div>
                <button
                  type="button"
                  title="Change profile photo"
                  class="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-slate-900 dark:bg-emerald-500 text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer border-2 border-white dark:border-theme-card"
                  @click="triggerAvatarUpload"
                >
                  <Icon name="camera-01" class="text-xs" />
                </button>
                <input
                  ref="avatarInputRef"
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="onAvatarFileChange"
                />
              </div>

              <div class="min-w-0 pb-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <h1 class="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                    {{ profile.fullName }}
                  </h1>
                  <UiBadge color="emerald" size="xs">{{ profile.role }}</UiBadge>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {{ profile.email }} • {{ profile.location }}
                </p>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="flex items-center gap-2 shrink-0">
              <UiButton
                variant="outline"
                size="sm"
                icon="copy-01"
                @click="copyProfileLink"
              >
                Share
              </UiButton>
              <UiButton
                variant="primary"
                size="sm"
                icon="floppy-disk"
                :loading="saving"
                @click="saveProfile"
              >
                Save Changes
              </UiButton>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <UiTabs v-model="activeTab" :options="tabOptions" variant="underline" />

      <!-- TAB 1: GENERAL PROFILE -->
      <div v-if="activeTab === 'general'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-5">
          <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 sm:p-6 space-y-5">
            <div>
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">Personal Information</h2>
              <p class="text-xs text-slate-400 mt-0.5">Update your public profile details and contact information.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput v-model="profile.fullName" label="Full Name" placeholder="Your full name" required />
              <FormInput v-model="profile.username" label="Username" prefix="@" placeholder="username" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput v-model="profile.email" label="Email Address" type="email" placeholder="you@company.com" required />
              <FormPhoneInput
                v-model="profile.phone"
                v-model:country-code="profile.countryCode"
                label="Phone / WhatsApp"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput v-model="profile.jobTitle" label="Job Title" placeholder="e.g. Lead Engineer" />
              <FormInput v-model="profile.location" label="Location" placeholder="e.g. Bali, Indonesia" />
            </div>

            <FormTextarea
              v-model="profile.bio"
              label="Bio"
              placeholder="Write a short introduction about yourself..."
              :rows="3"
            />
          </div>
        </div>

        <!-- Right Minimalist Preferences Column -->
        <div class="space-y-5">
          <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-4">
            <div>
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">Regional &amp; Workspace</h2>
              <p class="text-xs text-slate-400 mt-0.5">Customize timezone and display language.</p>
            </div>

            <FormSelect v-model="profile.timezone" label="Timezone" :options="timezoneOptions" />
            <FormSelect v-model="profile.language" label="Language" :options="languageOptions" />
          </div>

          <!-- Profile Completion Card -->
          <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-3">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-slate-900 dark:text-white">Profile Completion</span>
              <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ completionPct }}%</span>
            </div>
            <UiProgress :value="completionPct" size="sm" />
            <p class="text-[11px] text-slate-400 leading-relaxed">
              {{ profile.avatar ? 'Your profile looks great and is ready to share.' : 'Upload a profile photo to reach 100% completion.' }}
            </p>
          </div>
        </div>
      </div>

      <!-- TAB 2: SECURITY -->
      <div v-else-if="activeTab === 'security'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-5">
          <!-- Password Update -->
          <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 sm:p-6 space-y-4">
            <div>
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">Change Password</h2>
              <p class="text-xs text-slate-400 mt-0.5">Use a strong password of at least 8 characters.</p>
            </div>

            <FormPassword v-model="security.currentPassword" label="Current Password" placeholder="••••••••" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormPassword v-model="security.newPassword" label="New Password" placeholder="••••••••" />
              <FormPassword v-model="security.confirmPassword" label="Confirm New Password" placeholder="••••••••" />
            </div>

            <div class="flex justify-end pt-1">
              <UiButton variant="primary" size="sm" icon="lock-key" @click="updatePassword">
                Update Password
              </UiButton>
            </div>
          </div>

          <!-- Active Sessions -->
          <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-sm font-bold text-slate-900 dark:text-white">Active Sessions</h2>
                <p class="text-xs text-slate-400 mt-0.5">Devices currently signed in to your account.</p>
              </div>
              <UiBadge color="slate" size="xs">{{ sessions.length }} devices</UiBadge>
            </div>

            <div class="divide-y divide-theme-border">
              <div
                v-for="s in sessions"
                :key="s.id"
                class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-theme-app border border-theme-border flex items-center justify-center text-slate-500 shrink-0">
                    <Icon :name="s.icon" class="text-base" />
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ s.device }}</p>
                      <UiBadge v-if="s.current" color="emerald" size="xs">Current</UiBadge>
                    </div>
                    <p class="text-[11px] text-slate-400 truncate">{{ s.location }} • {{ s.lastActive }}</p>
                  </div>
                </div>
                <UiButton
                  v-if="!s.current"
                  variant="ghost"
                  size="xs"
                  class="text-rose-500 hover:text-rose-600"
                  @click="revokeSession(s)"
                >
                  Revoke
                </UiButton>
              </div>
            </div>
          </div>
        </div>

        <!-- 2FA & Danger Zone -->
        <div class="space-y-5">
          <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm font-bold text-slate-900 dark:text-white">Two-Factor Auth</span>
              <FormSwitch v-model="security.twoFactor" size="sm" />
            </div>
            <p class="text-xs text-slate-400 leading-relaxed">
              Add an extra layer of protection using an authenticator app when signing in from new devices.
            </p>
            <UiBadge :color="security.twoFactor ? 'emerald' : 'amber'" size="xs">
              {{ security.twoFactor ? 'Protected' : 'Recommended' }}
            </UiBadge>
          </div>

          <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/15 p-5 space-y-3">
            <h3 class="text-sm font-bold text-rose-700 dark:text-rose-400">Danger Zone</h3>
            <p class="text-xs text-rose-600/80 dark:text-rose-300/75 leading-relaxed">
              Deactivating your account will pause access to all workspaces until reactivated.
            </p>
            <UiButton variant="danger" size="xs" icon="delete-02" @click="confirmDeactivate">
              Deactivate Account
            </UiButton>
          </div>
        </div>
      </div>

      <!-- TAB 3: NOTIFICATIONS -->
      <div v-else class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-5 sm:p-6 divide-y divide-theme-border">
        <div
          v-for="pref in notificationPrefs"
          :key="pref.key"
          class="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
        >
          <div class="min-w-0">
            <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ pref.title }}</p>
            <p class="text-xs text-slate-400 mt-0.5">{{ pref.desc }}</p>
          </div>
          <FormSwitch v-model="pref.enabled" size="sm" />
        </div>
      </div>
    </div>

    <!-- Avatar Image Cropper Modal -->
    <UiImageCropperModal
      v-model:open="cropperOpen"
      :image-src="rawAvatarSrc"
      title="Crop Profile Photo"
      @crop="onAvatarCropped"
    />
  </UiPageContainer>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { ui } from '../../../composables/ui'

definePageMeta({ title: 'User Profile', layout: 'template' })

const activeTab = ref('general')
const saving = ref(false)

const tabOptions = [
  { label: 'General', value: 'general', icon: 'user' },
  { label: 'Security', value: 'security', icon: 'shield-01' },
  { label: 'Notifications', value: 'notifications', icon: 'notification-01' }
]

const profile = ref({
  avatar: '',
  fullName: 'Budi Santoso',
  username: 'budisantoso',
  role: 'Lead Engineer',
  email: 'budi.santoso@company.id',
  countryCode: '+62',
  phone: '81234567890',
  jobTitle: 'Principal Frontend Architect',
  location: 'Denpasar, Bali',
  bio: 'Building clean, resilient design systems and modern Nuxt applications.',
  timezone: 'Asia/Makassar',
  language: 'en'
})

const timezoneOptions = [
  { label: 'WIB — Asia/Jakarta (UTC+7)', value: 'Asia/Jakarta' },
  { label: 'WITA — Asia/Makassar (UTC+8)', value: 'Asia/Makassar' },
  { label: 'WIT — Asia/Jayapura (UTC+9)', value: 'Asia/Jayapura' }
]

const languageOptions = [
  { label: 'English (US)', value: 'en' },
  { label: 'Bahasa Indonesia', value: 'id' }
]

const completionPct = computed(() => {
  let score = 60
  if (profile.value.bio.trim()) score += 15
  if (profile.value.phone.trim()) score += 10
  if (profile.value.avatar) score += 15
  return Math.min(100, score)
})

// Avatar upload & cropper
const avatarInputRef = ref<HTMLInputElement | null>(null)
const cropperOpen = ref(false)
const rawAvatarSrc = ref('')

const triggerAvatarUpload = () => avatarInputRef.value?.click()

const onAvatarFileChange = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  rawAvatarSrc.value = URL.createObjectURL(file)
  cropperOpen.value = true
  ;(e.target as HTMLInputElement).value = ''
}

const onAvatarCropped = (blob: Blob) => {
  profile.value.avatar = URL.createObjectURL(blob)
  toast.success('Profile photo updated')
}

const copyProfileLink = async () => {
  await copyToClipboard(`https://app.company.id/@${profile.value.username}`)
  toast.success('Profile link copied to clipboard')
}

const saveProfile = async () => {
  saving.value = true
  await new Promise(r => setTimeout(r, 400))
  saving.value = false
  toast.success('Profile changes saved')
}

// Security
const security = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
  twoFactor: true
})

const updatePassword = () => {
  if (!security.value.newPassword || security.value.newPassword.length < 8) {
    toast.error('New password must be at least 8 characters')
    return
  }
  if (security.value.newPassword !== security.value.confirmPassword) {
    toast.error('Passwords do not match')
    return
  }
  security.value.currentPassword = ''
  security.value.newPassword = ''
  security.value.confirmPassword = ''
  toast.success('Password updated successfully')
}

const sessions = ref([
  { id: 1, device: 'Chrome on Windows 11', location: 'Denpasar, Indonesia', lastActive: 'Active now', icon: 'computer', current: true },
  { id: 2, device: 'Safari on iPhone 16 Pro', location: 'Jakarta, Indonesia', lastActive: '2 hours ago', icon: 'smart-phone-01', current: false },
  { id: 3, device: 'Firefox on macOS', location: 'Surabaya, Indonesia', lastActive: '3 days ago', icon: 'laptop', current: false }
])

const revokeSession = async (s: { id: number; device: string }) => {
  const ok = await ui.confirm({
    title: 'Revoke Session',
    message: `Sign out "${s.device}" from your account immediately?`,
    confirmText: 'Revoke',
    variant: 'danger'
  })
  if (!ok) return
  sessions.value = sessions.value.filter(item => item.id !== s.id)
  toast.success(`Revoked session on ${s.device}`)
}

const confirmDeactivate = async () => {
  const ok = await ui.confirm({
    title: 'Deactivate Account',
    message: 'Are you sure you want to deactivate your account? You can reactivate it anytime by contacting support.',
    confirmText: 'Deactivate',
    variant: 'danger'
  })
  if (ok) toast.error('Account deactivation requested (demo)')
}

// Notifications
const notificationPrefs = ref([
  { key: 'security', title: 'Security & Login Alerts', desc: 'Get notified immediately when a new device signs in to your account.', enabled: true },
  { key: 'mentions', title: 'Direct Mentions & Comments', desc: 'Receive notifications when teammates mention you in discussions.', enabled: true },
  { key: 'digest', title: 'Weekly Activity Digest', desc: 'A calm Monday morning summary of workspace metrics and updates.', enabled: false },
  { key: 'releases', title: 'Product Changelog', desc: 'Occasional updates about new components and platform improvements.', enabled: true }
])
</script>
