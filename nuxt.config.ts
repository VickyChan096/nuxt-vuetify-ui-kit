// https://nuxt.com/docs/api/configuration/nuxt-config
import vuetify from 'vite-plugin-vuetify'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/fonts', '@nuxt/icon', '@nuxt/image'],
  css: ['vuetify/styles', '@/assets/css/tokens.css', '@/assets/scss/main.scss'],
  app: {
    // GitHub Pages 網址帶 repo 名稱，由部署 workflow 傳入；本機開發維持 '/'
    baseURL: process.env.PAGES_BASE_URL || '/',
    head: {
      htmlAttrs: { lang: 'zh-Hant-TW' },
      style: [
        {
          // 先宣告 Vuetify 的 CSS layer 順序。若元件 CSS（如 VBtn.css）比 vuetify/styles 早載入，
          // vuetify-components 會被排到最低優先，reset 的 `button { font-size: inherit }` 就會蓋過按鈕字級。
          key: 'vuetify-layer-order',
          innerHTML: '@layer vuetify-core, vuetify-components, vuetify-overrides, vuetify-utilities, vuetify-final;',
          tagPriority: 'critical',
        },
      ],
    },
  },
  vite: {
    plugins: [vuetify({ autoImport: true })],
    css: {
      preprocessorOptions: {
        scss: {
          // 每個 SCSS 樣式區塊都自動載入 preprocess（text-style、breakpoint 等 mixin），元件不用自己寫 @use
          additionalData: '@use "@/assets/scss/preprocess.scss" as *;',
        },
      },
    },
  },
  fonts: {
    // 英文用 Roboto、中文用 Noto Sans TC；明確列出才會兩個都下載（只靠 CSS 偵測時，排第二的字型不會載入）
    families: [
      { name: 'Roboto', weights: [400, 500, 700], global: true },
      { name: 'Noto Sans TC', weights: [400, 500, 700], global: true },
    ],
  },
  icon: {
    serverBundle: { collections: ['mdi'] },
    // GitHub Pages 是純靜態，沒有 icon API 可呼叫；把用到的 icon 直接打包進前端
    clientBundle: { scan: true },
  },
  nitro: {
    // 靜態產生時預先輸出的頁面（GitHub Pages 部署用）
    // concurrency 1：Windows 上同時寫入同一頁的 payload 快取會 EPERM 失敗
    prerender: { routes: ['/', '/example'], concurrency: 1 },
  },
  build: {
    transpile: ['vuetify'],
  },
})
