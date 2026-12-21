<script setup lang="ts" generic="T extends string">
import BaseCheckboxGroup from '@/components/common/checkbox/BaseCheckboxGroup.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import type { CheckboxValue } from '@/types/common/checkbox/CheckboxOption'

/**
 * 展示頁用的複選控制項，放在 ShowcaseCard 的 #controls 裡，自成一行。
 * 用法：<ShowcaseCheckboxGroup v-model="options" label="選項 Options" :options="['block', 'to']" />
 */
const props = defineProps<{ label: string; options: readonly T[] }>()

const model = defineModel<T[]>({ required: true })
const items = computed(() => props.options.map((option) => ({ text: option, value: option })))

const select = (values: CheckboxValue[] | null | undefined) => {
  model.value = props.options.filter((option) => values?.includes(option))
}
</script>

<template>
  <ShowcaseControlRow :label="label">
    <!-- 左欄已顯示項目名稱，群組標籤只給讀螢幕軟體 -->
    <BaseCheckboxGroup :model-value="model" :label="label" invisible-label :items="items" @update:model-value="select" />
  </ShowcaseControlRow>
</template>
