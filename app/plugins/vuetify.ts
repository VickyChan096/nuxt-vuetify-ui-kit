import { h, type FunctionalComponent } from 'vue'
import { createVuetify } from 'vuetify'
import type { IconProps } from 'vuetify'
import { zhHant } from 'vuetify/locale'
import { Icon } from '#components'
import { defaultTheme, themes } from '@/assets/vuetify.theme.json'

const IconifyIcon: FunctionalComponent<IconProps> = ({ icon, tag }, { attrs }) =>
  h(tag, attrs, typeof icon === 'string' ? [h(Icon, { name: icon.replace(/^mdi-/, 'mdi:'), 'aria-hidden': true })] : [])

IconifyIcon.inheritAttrs = false

export default defineNuxtPlugin((nuxtApp) => {
  const vuetify = createVuetify({
    ssr: true,
    // 元件內建文字（月曆、aria-label 等）與日期格式使用繁體中文
    locale: { locale: 'zhHant', messages: { zhHant } },
    theme: { defaultTheme, themes },
    icons: {
      defaultSet: 'iconify',
      sets: { iconify: { component: IconifyIcon } },
    },
  })

  nuxtApp.vueApp.use(vuetify)

  // Match the token selector on <html> so aliases and teleported UI inherit the same values.
  useHead(() => ({
    htmlAttrs: { 'data-theme': vuetify.theme.name.value },
  }))
})
