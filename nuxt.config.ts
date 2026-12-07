// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/hints',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxt/test-utils/module',
    '@nuxtjs/i18n',
    '@vueuse/nuxt',
  ],

  $development: {
    // Vite DevTools nạp script của Component Inspector tại `/@id/<module>` (đường dẫn cố định,
    // không tính `base`), nhưng Nuxt chỉ phục vụ Vite dưới `/_nuxt/`. Không có redirect này,
    // `/@id/vite-plugin-vue-tracer/client/vite-devtools` trả 404 và inspector không bật được.
    routeRules: {
      '/@id/**': { redirect: { to: '/_nuxt/@id/**', statusCode: 307 } },
    },
  },

  // Tên component chỉ lấy theo tên file (GildedFrame), không ghép tên thư mục.
  components: [{ path: '~/components', pathPrefix: false }],

  devtools: { enabled: true },

  app: {
    pageTransition: { name: 'room', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'vi' },
      meta: [
        { name: 'theme-color', content: '#0D1117' },
        { name: 'color-scheme', content: 'dark' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },

  css: ['~/assets/css/main.css'],

  content: {
    // Node 22.5+ có sẵn SQLite, không cần biên dịch better-sqlite3.
    experimental: { sqliteConnector: 'native' },
  },

  compatibilityDate: '2025-07-15',

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/en'],
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  fonts: {
    defaults: {
      subsets: ['latin', 'latin-ext', 'vietnamese'],
    },
    families: [
      { name: 'Playfair Display', provider: 'google', weights: [400, 500, 600, 700], styles: ['normal', 'italic'] },
      { name: 'Lora', provider: 'google', weights: [400, 500, 600], styles: ['normal', 'italic'] },
      { name: 'Cormorant Garamond', provider: 'google', weights: [400, 500, 600], styles: ['normal', 'italic'] },
      { name: 'Pinyon Script', provider: 'google', weights: [400], styles: ['normal'] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500], styles: ['normal'] },
    ],
  },

  i18n: {
    // Địa chỉ gốc của site, cần cho thẻ hreflang và canonical (SEO).
    baseUrl: 'https://phuc-khang-arte.vercel.app',
    defaultLocale: 'vi',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    locales: [
      { code: 'vi', language: 'vi-VN', name: 'Tiếng Việt', file: 'vi.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
  },

  icon: {
    serverBundle: { collections: ['ph'] },
  },
})
