import { ref } from 'vue'

export interface ThemeColorPreset {
  key: string
  label: string
  primary: string
  hover: string
  soft: string
}

export const THEME_COLOR_PRESETS: ThemeColorPreset[] = [
  { key: 'emerald', label: 'Emerald', primary: '#047857', hover: '#065f46', soft: 'rgba(16, 185, 129, 0.12)' },
  { key: 'teal', label: 'Teal', primary: '#14b8a6', hover: '#0d9488', soft: 'rgba(20, 184, 166, 0.12)' },
  { key: 'blue', label: 'Blue', primary: '#3b82f6', hover: '#2563eb', soft: 'rgba(59, 130, 246, 0.12)' },
  { key: 'indigo', label: 'Indigo', primary: '#6366f1', hover: '#4f46e5', soft: 'rgba(99, 102, 241, 0.12)' },
  { key: 'violet', label: 'Violet', primary: '#8b5cf6', hover: '#7c3aed', soft: 'rgba(139, 92, 246, 0.12)' },
  { key: 'rose', label: 'Rose', primary: '#f43f5e', hover: '#e11d48', soft: 'rgba(244, 63, 94, 0.12)' },
  { key: 'amber', label: 'Amber', primary: '#f59e0b', hover: '#d97706', soft: 'rgba(245, 158, 11, 0.12)' },
  { key: 'slate', label: 'Slate', primary: '#334155', hover: '#1e293b', soft: 'rgba(51, 65, 85, 0.12)' }
]

const isDark = ref(false)
const radius = ref('0.55rem')
const primaryColor = ref('emerald')

export function useTheme() {
  const getConfigDefaults = () => {
    try {
      const config = useRuntimeConfig?.()
      return config?.public?.nuxtUi || { radius: '0.55rem', defaultTheme: 'system' }
    } catch {
      return { radius: '0.55rem', defaultTheme: 'system' }
    }
  }

  const applyPrimaryCssVars = (keyOrColor: string) => {
    if (!import.meta.client) return
    const html = document.documentElement
    const preset = THEME_COLOR_PRESETS.find(p => p.key === keyOrColor)
    if (preset) {
      html.style.setProperty('--primary', preset.primary)
      html.style.setProperty('--primary-hover', preset.hover)
      html.style.setProperty('--primary-soft', preset.soft)
      return
    }
    // Support custom hex / CSS color values (e.g. '#ff5500')
    if (keyOrColor && (keyOrColor.startsWith('#') || keyOrColor.startsWith('rgb') || keyOrColor.startsWith('hsl'))) {
      html.style.setProperty('--primary', keyOrColor)
      html.style.setProperty('--primary-hover', `color-mix(in srgb, ${keyOrColor} 85%, black)`)
      html.style.setProperty('--primary-soft', `color-mix(in srgb, ${keyOrColor} 12%, transparent)`)
    }
  }

  const setPrimaryColor = (key: string) => {
    primaryColor.value = key
    if (!import.meta.client) return
    applyPrimaryCssVars(key)
    localStorage.setItem('theme-primary', key)
  }

  const applyThemeColorMeta = (dark: boolean) => {
    if (!import.meta.client) return
    const html = document.documentElement
    html.style.colorScheme = dark ? 'dark' : 'light'

    // Force style recalc so CSS custom properties reflect the new .dark class immediately
    void html.offsetHeight
    const computedBg = getComputedStyle(html).getPropertyValue('--bg-card').trim()
    const color = computedBg || (dark ? '#22252e' : '#ffffff')

    // Remove any media-qualified theme-color tags (e.g. prefers-color-scheme defaults) so manual toggle always wins
    document.querySelectorAll('meta[name="theme-color"][media]').forEach((el) => el.remove())

    // Update a single persistent <meta name="theme-color"> synchronously (no blank frame)
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'theme-color'
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', color)
  }

  const syncThemeColorMeta = (dark: boolean) => {
    if (!import.meta.client) return
    applyThemeColorMeta(dark)
  }

  const setTheme = (dark: boolean, saveBackend = false) => {
    if (!import.meta.client) return
    isDark.value = dark
    const html = document.documentElement
    if (dark) {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
    syncThemeColorMeta(dark)

    if (saveBackend) {
      try {
        const nuxtApp = useNuxtApp?.()
        ;(nuxtApp?.hooks as any)?.callHook('theme:change', dark)
      } catch (err) {}
    }
  }

  const toggleTheme = (saveBackend: boolean | unknown = false) => {
    if (!import.meta.client) return
    const shouldSave = typeof saveBackend === 'boolean' ? saveBackend : false
    setTheme(!isDark.value, shouldSave)
  }

  const setRadius = (val: string) => {
    if (!import.meta.client) return
    radius.value = val
    document.documentElement.style.setProperty('--radius', val)
    localStorage.setItem('theme-radius', val)
  }

  const initTheme = () => {
    if (!import.meta.client) return
    const defaults = getConfigDefaults()
    const savedTheme = localStorage.getItem('theme')
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

    const html = document.documentElement
    const shouldBeDark =
      savedTheme === 'dark' ||
      (!savedTheme && (defaults.defaultTheme === 'dark' || (defaults.defaultTheme === 'system' && systemPrefersDark)))

    if (shouldBeDark) {
      isDark.value = true
      html.classList.add('dark')
    } else {
      isDark.value = false
      html.classList.remove('dark')
    }
    syncThemeColorMeta(shouldBeDark)

    const activeRadius = localStorage.getItem('theme-radius') || defaults.radius || '0.55rem'
    radius.value = activeRadius
    html.style.setProperty('--radius', activeRadius)

    const savedPrimary = localStorage.getItem('theme-primary') || (defaults as any).primaryColor || 'emerald'
    primaryColor.value = savedPrimary
    applyPrimaryCssVars(savedPrimary)
  }

  return {
    isDark,
    radius,
    primaryColor,
    colorPresets: THEME_COLOR_PRESETS,
    toggleTheme,
    setTheme,
    setRadius,
    setPrimaryColor,
    initTheme
  }
}
