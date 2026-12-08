<template>
  <UiPageContainer>
    <div class="max-w-5xl mx-auto pb-16">
      <!-- Main Profile Surface -->
      <div class="rounded-2xl border border-theme-border bg-white dark:bg-theme-card p-6 sm:p-10 shadow-2xs">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          <!-- LEFT COLUMN: Portrait Photo + Work + Skills -->
          <div class="md:col-span-4 space-y-8">
            <!-- Square Portrait Photo -->
            <div class="relative group aspect-square w-full max-w-[260px] mx-auto md:mx-0 rounded-xl overflow-hidden border border-theme-border bg-gradient-to-br from-slate-100 to-slate-200 dark:from-theme-app dark:to-slate-900">
              <img
                v-if="profile.avatar"
                :src="profile.avatar"
                :alt="profile.fullName"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                <span class="text-5xl font-black tracking-tight text-slate-300 dark:text-slate-600 select-none">
                  {{ getInitials(profile.fullName) }}
                </span>
              </div>

              <!-- Subtle Hover Upload Overlay -->
              <button
                type="button"
                class="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-white cursor-pointer"
                @click="triggerAvatarUpload"
              >
                <Icon name="camera-01" class="text-xl" />
                <span class="text-xs font-semibold">Change Photo</span>
              </button>
              <input ref="avatarInputRef" type="file" accept="image/*" class="hidden" @change="onAvatarFileChange" />
            </div>

            <!-- WORK Section -->
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <span class="text-[11px] font-bold uppercase tracking-widest text-slate-400 shrink-0">Work</span>
                <div class="h-px flex-1 bg-theme-border" />
              </div>

              <div class="space-y-5">
                <div v-for="w in profile.work" :key="w.company" class="space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-sm font-bold text-slate-900 dark:text-white">{{ w.company }}</h3>
                    <UiBadge :color="w.primary ? 'emerald' : 'slate'" size="xs">
                      {{ w.primary ? 'Primary' : 'Secondary' }}
                    </UiBadge>
                  </div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {{ w.address }}<br />
                    {{ w.city }}
                  </p>
                </div>
              </div>
            </div>

            <!-- SKILLS Section -->
            <div class="space-y-3">
              <div class="flex items-center gap-3">
                <span class="text-[11px] font-bold uppercase tracking-widest text-slate-400 shrink-0">Skills</span>
                <div class="h-px flex-1 bg-theme-border" />
              </div>

              <ul class="space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <li v-for="skill in profile.skills" :key="skill">{{ skill }}</li>
              </ul>
            </div>
          </div>

          <!-- RIGHT COLUMN: Header + Rankings + Actions + Tabs (Timeline / About) -->
          <div class="md:col-span-8 space-y-7">
            <!-- Name, Location, Role & Bookmark -->
            <div class="flex items-start justify-between gap-4">
              <div>
                <div class="flex items-center gap-3 flex-wrap">
                  <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {{ profile.fullName }}
                  </h1>
                  <span class="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Icon name="location-01" class="text-xs" />
                    <span>{{ profile.location }}</span>
                  </span>
                </div>
                <p class="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {{ profile.role }}
                </p>
              </div>

              <button
                type="button"
                class="inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer shrink-0 pt-1"
                :class="bookmarked ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'"
                @click="toggleBookmark"
              >
                <Icon name="bookmark-02" class="text-sm" />
                <span>{{ bookmarked ? 'Bookmarked' : 'Bookmark' }}</span>
              </button>
            </div>

            <!-- Rankings -->
            <div class="space-y-1">
              <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Rankings</span>
              <div class="flex items-center gap-3">
                <span class="text-xl font-bold text-slate-900 dark:text-white">{{ profile.ratingLabel }}</span>
                <FormRating :model-value="4" readonly size="sm" />
              </div>
            </div>

            <!-- Action Row -->
            <div class="flex flex-wrap items-center gap-2.5">
              <UiButton variant="ghost" size="sm" icon="bubble-chat" @click="toast.info(`Opening chat with ${profile.fullName}`)">
                Send message
              </UiButton>
              <UiButton
                :variant="inContacts ? 'primary' : 'outline'"
                size="sm"
                :icon="inContacts ? 'tick-02' : 'add-01'"
                @click="toggleContact"
              >
                {{ inContacts ? 'Contacts' : 'Add to Contacts' }}
              </UiButton>
              <UiButton variant="ghost" size="sm" class="text-slate-400 hover:text-rose-500" @click="reportUser">
                Report user
              </UiButton>
            </div>

            <!-- Tabs: Timeline / About -->
            <div class="pt-1">
              <UiTabs v-model="activeTab" :options="tabOptions" variant="underline" />
            </div>

            <!-- TAB: ABOUT -->
            <div v-if="activeTab === 'about'" class="space-y-8 pt-1">
              <!-- Contact Information -->
              <div class="space-y-4">
                <h2 class="text-[11px] font-bold uppercase tracking-widest text-slate-400">Contact Information</h2>
                <dl class="space-y-3.5 text-xs sm:text-sm">
                  <div class="grid grid-cols-12 gap-2">
                    <dt class="col-span-4 sm:col-span-3 font-semibold text-slate-700 dark:text-slate-300">Phone:</dt>
                    <dd class="col-span-8 sm:col-span-9 text-emerald-600 dark:text-emerald-400 font-medium">
                      <a :href="`tel:${profile.phone}`" class="hover:underline">{{ profile.phone }}</a>
                    </dd>
                  </div>
                  <div class="grid grid-cols-12 gap-2">
                    <dt class="col-span-4 sm:col-span-3 font-semibold text-slate-700 dark:text-slate-300">Address:</dt>
                    <dd class="col-span-8 sm:col-span-9 text-slate-600 dark:text-slate-300 leading-relaxed">
                      {{ profile.addressLine1 }}<br />
                      {{ profile.addressLine2 }}
                    </dd>
                  </div>
                  <div class="grid grid-cols-12 gap-2">
                    <dt class="col-span-4 sm:col-span-3 font-semibold text-slate-700 dark:text-slate-300">E-mail:</dt>
                    <dd class="col-span-8 sm:col-span-9 text-emerald-600 dark:text-emerald-400 font-medium">
                      <a :href="`mailto:${profile.email}`" class="hover:underline">{{ profile.email }}</a>
                    </dd>
                  </div>
                  <div class="grid grid-cols-12 gap-2">
                    <dt class="col-span-4 sm:col-span-3 font-semibold text-slate-700 dark:text-slate-300">Site:</dt>
                    <dd class="col-span-8 sm:col-span-9 text-emerald-600 dark:text-emerald-400 font-medium">
                      <a :href="`https://${profile.site}`" target="_blank" rel="noopener noreferrer" class="hover:underline">
                        {{ profile.site }}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              <!-- Basic Information -->
              <div class="space-y-4">
                <h2 class="text-[11px] font-bold uppercase tracking-widest text-slate-400">Basic Information</h2>
                <dl class="space-y-3.5 text-xs sm:text-sm">
                  <div class="grid grid-cols-12 gap-2">
                    <dt class="col-span-4 sm:col-span-3 font-semibold text-slate-700 dark:text-slate-300">Birthday:</dt>
                    <dd class="col-span-8 sm:col-span-9 text-slate-600 dark:text-slate-300">{{ profile.birthday }}</dd>
                  </div>
                  <div class="grid grid-cols-12 gap-2">
                    <dt class="col-span-4 sm:col-span-3 font-semibold text-slate-700 dark:text-slate-300">Gender:</dt>
                    <dd class="col-span-8 sm:col-span-9 text-slate-600 dark:text-slate-300">{{ profile.gender }}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- TAB: TIMELINE -->
            <div v-else class="space-y-5 pt-1">
              <div
                v-for="(act, idx) in timeline"
                :key="idx"
                class="flex items-start gap-3.5"
              >
                <div class="mt-1.5 w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <div class="min-w-0 space-y-0.5">
                  <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ act.title }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ act.desc }}</p>
                  <p class="text-[11px] text-slate-400">{{ act.time }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Avatar Cropper Modal -->
    <UiImageCropperModal
      v-model:open="cropperOpen"
      :image-src="rawAvatarSrc"
      title="Update Profile Photo"
      @crop="onAvatarCropped"
    />
  </UiPageContainer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import { ui } from '../../../composables/ui'

definePageMeta({ title: 'User Profile', layout: 'template' })

const activeTab = ref('about')
const bookmarked = ref(false)
const inContacts = ref(true)

const tabOptions = [
  { label: 'Timeline', value: 'timeline', icon: 'eye' },
  { label: 'About', value: 'about', icon: 'user' }
]

const profile = ref({
  avatar: '',
  fullName: 'Budi Santoso',
  location: 'Denpasar, Bali',
  role: 'Product Designer',
  ratingLabel: '8,6',
  phone: '+62 812 3456 7890',
  addressLine1: 'Jl. Sunset Road No. 88',
  addressLine2: 'Kuta, Bali 80361 • Indonesia',
  email: 'hello@budisantoso.id',
  site: 'www.budisantoso.id',
  birthday: 'June 5, 1994',
  gender: 'Male',
  work: [
    { company: 'Studio Karya Bali', primary: true, address: 'Jl. Sunset Road No. 88', city: 'Kuta, Bali 80361' },
    { company: 'Nusantara Digital Lab', primary: false, address: 'Jl. Sudirman Kav. 52', city: 'Jakarta Selatan 12190' }
  ],
  skills: ['Branding', 'UI / UX Design', 'Web Design', 'Design Systems', 'Prototyping & Editorial']
})

const timeline = [
  { title: 'Published Nuxt UI Design System v2.4', desc: 'Released new Table, Calendar, and Carousel components.', time: '2 hours ago' },
  { title: 'Completed Product Management Redesign', desc: 'Updated KPI metrics cards and right-panel drawers.', time: 'Yesterday' },
  { title: 'Joined Studio Karya Bali as Lead Designer', desc: 'Leading product architecture and visual direction.', time: 'March 2026' }
]

const toggleBookmark = () => {
  bookmarked.value = !bookmarked.value
  toast.success(bookmarked.value ? 'Added to bookmarks' : 'Removed from bookmarks')
}

const toggleContact = () => {
  inContacts.value = !inContacts.value
  toast.success(inContacts.value ? 'Added to contacts' : 'Removed from contacts')
}

const reportUser = async () => {
  const ok = await ui.confirm({
    title: 'Report User',
    message: `Are you sure you want to report ${profile.value.fullName}? Our moderation team will review this profile.`,
    confirmText: 'Report',
    variant: 'danger'
  })
  if (ok) toast.info('Report submitted')
}

// Avatar upload & crop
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
</script>
