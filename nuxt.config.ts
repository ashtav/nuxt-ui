import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const currentDir = dirname(fileURLToPath(import.meta.url))
const withOpacity = (cssVar: string) =>
  `color-mix(in srgb, var(${cssVar}) calc(<alpha-value> * 100%), transparent)`

// https://nuxt.com/docs/getting-started/layers
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: [
    join(currentDir, 'modules/theme'),
    '@nuxtjs/tailwindcss'
  ],
  components: [
    {
      path: join(currentDir, 'components/form'),
      prefix: 'Form',
      pathPrefix: false
    },
    {
      path: join(currentDir, 'components/ui'),
      prefix: 'Ui',
      pathPrefix: false
    },
    {
      path: join(currentDir, 'components'),
      pathPrefix: false
    }
  ],
  css: [
    join(currentDir, 'assets/css/hgi-stroke-rounded.css'),
    join(currentDir, 'assets/scss/main.scss')
  ],
  // @ts-ignore
  tailwindcss: {
    config: {
      darkMode: 'class',
      content: [
        join(currentDir, 'components/**/*.{vue,js,ts}'),
        join(currentDir, 'pages/**/*.vue'),
        join(currentDir, 'app.vue'),
        join(currentDir, 'app/**/*.vue')
      ],
      theme: {
        extend: {
          colors: {
            'theme-app': withOpacity('--bg-app'),
            'theme-card': withOpacity('--bg-card'),
            'theme-hover': withOpacity('--bg-hover'),
            'theme-input': withOpacity('--bg-input'),
            'theme-border': withOpacity('--border-default'),
            'theme-border-input': withOpacity('--border-input'),
            'theme-range-bg': withOpacity('--date-range-bg'),
            'theme-range-text': withOpacity('--date-range-text'),
            'theme-primary': withOpacity('--primary'),
            'theme-primary-hover': withOpacity('--primary-hover'),
            'theme-primary-soft': withOpacity('--primary-soft')
          },
          borderColor: {
            'theme-border': withOpacity('--border-default'),
            'theme-default': withOpacity('--border-default'),
            'theme-card': withOpacity('--border-default'),
            'theme-input': withOpacity('--border-input')
          },
          divideColor: {
            'theme-border': withOpacity('--border-default'),
            'theme-default': withOpacity('--border-default'),
            'theme-card': withOpacity('--border-default'),
            'theme-input': withOpacity('--border-input')
          },
          borderRadius: {
            'sm': 'calc(var(--radius, 0.75rem) - 4px)',
            'md': 'calc(var(--radius, 0.75rem) - 2px)',
            'lg': 'var(--radius, 0.75rem)',
            'xl': 'calc(var(--radius, 0.75rem) + 4px)',
            '2xl': 'calc(var(--radius, 0.75rem) + 8px)',
            '3xl': 'calc(var(--radius, 0.75rem) + 16px)',
            'theme': 'var(--radius, 0.75rem)',
            'theme-card': 'calc(var(--radius, 0.75rem) + 4px)',
            'theme-input': 'var(--radius, 0.75rem)',
            'theme-btn': 'var(--radius, 0.75rem)'
          }
        }
      }
    }
  }
})
