import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const playgroundDir = dirname(fileURLToPath(import.meta.url))

export default defineNuxtConfig({
  extends: ['..'],
  compatibilityDate: '2025-07-15',
  ssr: false,
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Nuxt UI — Component Library & Design System',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#1e2128', media: '(prefers-color-scheme: dark)' },
        {
          name: 'description',
          content: 'Production-ready Nuxt 3/4 UI Layer built with Vue 3 and Tailwind CSS: forms, modals, enterprise data table, pure-SVG charts, calendar, and theming.'
        }
      ]
    }
  },
  devtools: { enabled: false },
  devServer: {
    host: '0.0.0.0',
    port: 3000
  },
  // @ts-ignore
  tailwindcss: {
    config: {
      content: [
        join(playgroundDir, 'components/**/*.{vue,js,ts}'),
        join(playgroundDir, 'layouts/**/*.vue'),
        join(playgroundDir, 'pages/**/*.vue'),
        join(playgroundDir, 'app.vue')
      ]
    }
  }
})

