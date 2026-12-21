<script setup lang="ts">
import BaseInput from '@/components/common/input/BaseInput.vue'
import BaseRadioGroup from '@/components/common/radio/BaseRadioGroup.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import type { RadioValue } from '@/types/common/radio/RadioOption'

/**
 * 展示頁用的選色控制項，放在 ShowcaseCard 的 #controls 裡，自成一行。
 * 常用主題色用 radio 選；選 custom 時改用右側輸入框，可輸入：
 * - Vuetify 主題色名稱（vuetify.theme.json），例如 info、primary-emphasis
 * - CSS 變數名稱，例如 --color-text-secondary（自動包成 var(...)）
 * - 色票，例如 #7b1fa2、rgb(123 31 162)
 * v-model 拿到的是最終要傳給元件 color 的值；輸入框空白時退回 primary。
 */
withDefaults(defineProps<{ label?: string }>(), { label: '色彩 Color' })

const model = defineModel<string>({ required: true })

const presets = ['primary', 'secondary', 'error'] as const
const choices = [...presets, 'custom'] as const
type Choice = (typeof choices)[number]

const choiceItems = choices.map((option) => ({ text: option, value: option }))
const choice = ref<Choice>('primary')
const customInput = ref('#f3f3f3')

const select = (value: RadioValue | undefined) => {
  const option = choices.find((item) => item === value)
  if (option) choice.value = option
}

function resolveCustom(raw: string) {
  const value = raw.trim()
  if (!value) return 'primary'
  return value.startsWith('--') ? `var(${value})` : value
}

watchEffect(() => {
  model.value = choice.value === 'custom' ? resolveCustom(customInput.value ?? '') : choice.value
})

// 在輸入框打字就自動切到 custom
watch(customInput, (value) => {
  if (value) choice.value = 'custom'
})
</script>

<template>
  <ShowcaseControlRow :label="label">
    <BaseRadioGroup
      :model-value="choice"
      :label="label"
      invisible-label
      :items="choiceItems"
      @update:model-value="select"
    />
    <div class="custom-input">
      <BaseInput
        v-model="customInput"
        label="自訂色"
        invisible-label
        placeholder="info、--color-xxx 或 #7b1fa2"
        clearable
      />
    </div>
  </ShowcaseControlRow>
</template>

<style scoped>
.custom-input {
  inline-size: 16rem;
  max-inline-size: 100%;
}
</style>
