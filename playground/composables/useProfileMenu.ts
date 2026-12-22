import { computed } from 'vue'
import { toast } from 'vue-sonner'

export function useProfileMenu(options: {
  openThemeSettings: () => void
  openSearchModal: () => void
}) {
  const router = useRouter()
  const config = useRuntimeConfig()
  const { isDark, toggleTheme } = useTheme()
  const appVersion = config.public.appVersion || '1.0.0'
  const buildNumber = config.public.buildNumber || 'local'

  return computed(() => [
    { label: 'Profile', icon: 'user', onClick: () => router.push('/templates/profile') },
    {
      label: 'Dark Mode',
      icon: isDark.value ? 'moon-02' : 'sun-03',
      switch: true,
      switchValue: isDark.value,
      onClick: () => toggleTheme()
    },
    { label: 'Theme Settings', icon: 'settings-02', onClick: options.openThemeSettings },
    {},
    { label: 'Documentation & Guide', icon: 'book-open-01', onClick: () => router.push('/docs') },
    { label: 'Quick Search', icon: 'search-01', badge: 'Ctrl K', onClick: options.openSearchModal },
    { label: 'About', icon: 'information-circle', onClick: () => toast.info('Nuxt UI Layer — Built with Vue 3 & Tailwind CSS') },
    {},
    { label: 'Privacy Policy', icon: 'shield-01', onClick: () => toast.info('Opening Privacy Policy...') },
    { label: 'Terms of Service', icon: 'file-02', onClick: () => toast.info('Opening Terms of Service...') },
    {},
    { label: 'Log Out', icon: 'logout-01', danger: true, onClick: () => { toast.success('Signed out (demo)'); router.push('/') } },
    { message: `Version. ${appVersion} ${buildNumber}` }
  ])
}

