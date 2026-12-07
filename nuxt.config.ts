// https://nuxt.com/docs/api/configuration/nuxt-config
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

/** Tranh nền và khung chạm khắc: hầu như không đổi. */
const CACHE_DECOR = 'public, max-age=604800, stale-while-revalidate=2592000'
/** Ảnh dự án, sự kiện: có thể được thay cùng tên, nên hạn ngắn hơn. */
const CACHE_CONTENT = 'public, max-age=86400, stale-while-revalidate=604800'

/** Thư mục nội dung có trang chi tiết riêng `[slug]`, kèm tiền tố đường dẫn của trang đó. */
const DETAIL_COLLECTIONS = [
  { dir: 'stages', prefix: '/stage' },
  { dir: 'gallery', prefix: '/gallery' },
  { dir: 'journal', prefix: '/journal' },
] as const

/**
 * Liệt kê mọi trang chi tiết để prerender. Không trông vào crawler: các link tới trang chi tiết
 * nằm trong slide chưa hiển thị ở HTML tĩnh, nên crawler không thấy. Thiếu bản prerender,
 * trình duyệt phải tải cả SQLite WASM (~400 KB) mới mở được trang chi tiết.
 */
function detailRoutes(): string[] {
  const contentDir = fileURLToPath(new URL('./content/', import.meta.url))
  const locales = [{ code: 'vi', prefix: '' }, { code: 'en', prefix: '/en' }]

  return locales.flatMap(locale => DETAIL_COLLECTIONS.flatMap(({ dir, prefix }) => {
    try {
      return readdirSync(`${contentDir}${locale.code}/${dir}`)
        .filter(file => file.endsWith('.md'))
        .map(file => `${locale.prefix}${prefix}/${file.replace(/\.md$/, '')}`)
    }
    catch {
      return []
    }
  }))
}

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

  // Vercel mặc định bắt file trong public/ hỏi lại server mỗi lần (max-age=0), nên mỗi lần đổi cánh
  // tranh nền phải chờ thêm một lượt mạng (~1s đo trên production). Tên file không có hash,
  // nên giữ hạn vừa phải và dùng stale-while-revalidate để ảnh được thay vẫn tự cập nhật.
  routeRules: {
    '/paintings/**': { headers: { 'cache-control': CACHE_DECOR } },
    '/picture-frame/**': { headers: { 'cache-control': CACHE_DECOR } },
    '/i-portrait/**': { headers: { 'cache-control': CACHE_CONTENT } },
    '/ii-stage/**': { headers: { 'cache-control': CACHE_CONTENT } },
    '/iii-gallery/**': { headers: { 'cache-control': CACHE_CONTENT } },
  },

  compatibilityDate: '2025-07-15',

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/en', ...detailRoutes()],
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
