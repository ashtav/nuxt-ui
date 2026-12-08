<template>
  <UiPageContainer>
    <div class="max-w-5xl mx-auto py-2 pb-20">
      <!-- Page Title -->
      <div class="pb-6 border-b border-theme-border">
        <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Account Settings</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal profile, security preferences, and workspace notifications.
        </p>
      </div>

      <!-- Editorial 2-Column Layout: Left Nav Rail + Right Clean Content -->
      <div class="mt-8 flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
        <!-- Left Navigation Rail -->
        <nav class="w-full md:w-52 shrink-0 flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
          <button
            v-for="item in navItems"
            :key="item.value"
            type="button"
            class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer text-left"
            :class="activeTab === item.value
              ? 'bg-slate-200/70 dark:bg-theme-card text-slate-900 dark:text-white font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-theme-hover/50'"
            @click="activeTab = item.value"
          >
            <Icon :name="item.icon" class="text-base shrink-0" :class="activeTab === item.value ? 'text-emerald-500' : 'text-slate-400'" />
            <span>{{ item.label }}</span>
          </button>
        </nav>

        <!-- Right Content Area -->
        <div class="flex-1 min-w-0 w-full">
          <!-- SECTION 1: PROFILE -->
          <div v-if="activeTab === 'profile'" class="divide-y divide-theme-border">
            <!-- Row 1: Photo -->
            <div class="pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Profile photo</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Displayed on your profile, comments, and workspace activity.
                </p>
              </div>
              <div class="lg:col-span-8 flex items-center gap-5">
                <UiAvatar
                  :src="profile.avatar"
                  :name="profile.fullName"
                  size="xl"
                  status="online"
                />
                <div class="space-y-1.5">
                  <div class="flex items-center gap-2">
                    <UiButton variant="outline" size="xs" icon="camera-01" @click="triggerAvatarUpload">
                      Upload photo
                    </UiButton>
                    <UiButton
                      v-if="profile.avatar"
                      variant="ghost"
                      size="xs"
                      class="text-rose-500 hover:text-rose-600"
                      @click="profile.avatar = ''"
                    >
                      Remove
                    </UiButton>
                  </div>
                  <p class="text-[11px] text-slate-400">JPG, PNG or WebP. Recommended 400×400px.</p>
                </div>
                <input ref="avatarInputRef" type="file" accept="image/*" class="hidden" @change="onAvatarFileChange" />
              </div>
            </div>

            <!-- Row 2: Personal Details -->
            <div class="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Personal details</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Your real name, handle, and primary contact information.
                </p>
              </div>
              <div class="lg:col-span-8 space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput v-model="profile.fullName" label="Full name" required />
                  <FormInput v-model="profile.username" label="Username" prefix="@" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput v-model="profile.email" label="Email address" type="email" required />
                  <FormPhoneInput
                    v-model="profile.phone"
                    v-model:country-code="profile.countryCode"
                    label="Phone / WhatsApp"
                  />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput v-model="profile.jobTitle" label="Role / Title" />
                  <FormInput v-model="profile.location" label="Location" />
                </div>
                <FormTextarea v-model="profile.bio" label="Bio" :rows="3" placeholder="A short sentence about you..." />
              </div>
            </div>

            <!-- Row 3: Regional -->
            <div class="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Regional preferences</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Used for timestamps, calendars, and email summaries.
                </p>
              </div>
              <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormSelect v-model="profile.timezone" label="Timezone" :options="timezoneOptions" />
                <FormSelect v-model="profile.language" label="Language" :options="languageOptions" />
              </div>
            </div>

            <!-- Footer Save Bar -->
            <div class="pt-6 flex items-center justify-end gap-2">
              <UiButton variant="ghost" size="sm" @click="toast.info('Changes reverted')">Cancel</UiButton>
              <UiButton variant="primary" size="sm" :loading="saving" @click="saveProfile">Save changes</UiButton>
            </div>
          </div>

          <!-- SECTION 2: SECURITY -->
          <div v-else-if="activeTab === 'security'" class="divide-y divide-theme-border">
            <!-- Password -->
            <div class="pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Password</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Choose a strong password of at least 8 characters.
                </p>
              </div>
              <div class="lg:col-span-8 space-y-4">
                <FormPassword v-model="security.currentPassword" label="Current password" placeholder="••••••••" />
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormPassword v-model="security.newPassword" label="New password" placeholder="••••••••" />
                  <FormPassword v-model="security.confirmPassword" label="Confirm password" placeholder="••••••••" />
                </div>
                <div class="flex justify-end">
                  <UiButton variant="primary" size="sm" @click="updatePassword">Update password</UiButton>
                </div>
              </div>
            </div>

            <!-- Two-Factor Auth -->
            <div class="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Two-factor auth</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Require a verification code from your authenticator app.
                </p>
              </div>
              <div class="lg:col-span-8 flex items-center justify-between gap-4">
                <div class="flex items-center gap-2.5">
                  <UiBadge :color="security.twoFactor ? 'emerald' : 'slate'" size="xs">
                    {{ security.twoFactor ? 'Enabled' : 'Disabled' }}
                  </UiBadge>
                  <span class="text-xs text-slate-500 dark:text-slate-400">Authenticator app (TOTP)</span>
                </div>
                <FormSwitch v-model="security.twoFactor" size="sm" />
              </div>
            </div>

            <!-- Active Sessions -->
            <div class="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Active sessions</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Devices currently logged into your account.
                </p>
              </div>
              <div class="lg:col-span-8 divide-y divide-theme-border">
                <div
                  v-for="s in sessions"
                  :key="s.id"
                  class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <Icon :name="s.icon" class="text-lg text-slate-400 shrink-0" />
                    <div class="min-w-0">
                      <div class="flex items-center gap-2">
                        <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ s.device }}</p>
                        <UiBadge v-if="s.current" color="emerald" size="xs">This device</UiBadge>
                      </div>
                      <p class="text-[11px] text-slate-400">{{ s.location }} • {{ s.lastActive }}</p>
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

            <!-- Danger Zone -->
            <div class="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div class="lg:col-span-4">
                <h2 class="text-sm font-semibold text-rose-600 dark:text-rose-400">Deactivate account</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Temporarily disable your account across all workspaces.
                </p>
              </div>
              <div class="lg:col-span-8 flex justify-start lg:justify-end">
                <UiButton variant="danger" size="sm" @click="confirmDeactivate">Deactivate account</UiButton>
              </div>
            </div>
          </div>

          <!-- SECTION 3: NOTIFICATIONS -->
          <div v-else class="divide-y divide-theme-border">
            <div
              v-for="pref in notificationPrefs"
              :key="pref.key"
              class="py-5 first:pt-0 last:pb-0 flex items-center justify-between gap-6"
            >
              <div>
                <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ pref.title }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ pref.desc }}</p>
              </div>
              <FormSwitch v-model="pref.enabled" size="sm" />
            </div>
          </div>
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
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import { ui } from '../../../composables/ui'

definePageMeta({ title: 'Account Settings', layout: 'template' })

const activeTab = ref<'profile' | 'security' | 'notifications'>('profile')
const saving = ref(false)

const navItems = [
  { label: 'Profile', value: 'profile' as const, icon: 'user' },
  { label: 'Security', value: 'security' as const, icon: 'shield-01' },
  { label: 'Notifications', value: 'notifications' as const, icon: 'notification-01' }
]

const profile = ref({
  avatar: '',
  fullName: 'Budi Santoso',
  username: 'budisantoso',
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

const saveProfile = async () => {
  saving.value = true
  await new Promise(r => setTimeout(r, 400))
  saving.value = false
  toast.success('Profile saved')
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
  toast.success('Password updated')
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
  { key: 'security', title: 'Security & login alerts', desc: 'Get notified immediately when a new device signs in to your account.', enabled: true },
  { key: 'mentions', title: 'Direct mentions & comments', desc: 'Receive notifications when teammates mention you in discussions.', enabled: true },
  { key: 'digest', title: 'Weekly activity digest', desc: 'A calm Monday morning summary of workspace metrics and updates.', enabled: false },
  { key: 'releases', title: 'Product changelog', desc: 'Occasional updates about new components and platform improvements.', enabled: true }
])
</script>
