import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const playgroundDir = dirname(fileURLToPath(import.meta.url))

export default defineNuxtConfig({
  extends: ['..'],
  compatibilityDate: '2025-07-15',
  ssr: false,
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

