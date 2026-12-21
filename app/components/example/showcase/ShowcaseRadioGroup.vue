<script setup lang="ts" generic="T extends string">
import BaseRadioGroup from '@/components/common/radio/BaseRadioGroup.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import type { RadioValue } from '@/types/common/radio/RadioOption'

/**
 * 展示頁用的單選控制項，放在 ShowcaseCard 的 #controls 裡，自成一行。
 * 用法：<ShowcaseRadioGroup v-model="density" label="密度 Density" :options="densities" />
 */
const props = defineProps<{ label: string; options: readonly T[] }>()

const model = defineModel<T>({ required: true })
const items = computed(() => props.options.map((option) => ({ text: option, value: option })))

// BaseRadioGroup 回傳的值一定是 options 其中之一
const select = (value: RadioValue | undefined) => {
  const option = props.options.find((item) => item === value)
  if (option !== undefined) model.value = option
}
</script>

<template>
  <ShowcaseControlRow :label="label">
    <!-- 左欄已顯示項目名稱，群組標籤只給讀螢幕軟體 -->
    <BaseRadioGroup :model-value="model" :label="label" invisible-label :items="items" @update:model-value="select" />
  </ShowcaseControlRow>
</template>
