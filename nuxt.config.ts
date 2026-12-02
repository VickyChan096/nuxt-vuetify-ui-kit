// https://nuxt.com/docs/api/configuration/nuxt-config
import vuetify from 'vite-plugin-vuetify'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/fonts', '@nuxt/icon', '@nuxt/image'],
  css: ['vuetify/styles', '@/assets/css/tokens.css', '@/assets/scss/main.scss'],
  app: {
    head: {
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
  },
  icon: {
    serverBundle: { collections: ['mdi'] },
  },
  build: {
    transpile: ['vuetify'],
  },
})
