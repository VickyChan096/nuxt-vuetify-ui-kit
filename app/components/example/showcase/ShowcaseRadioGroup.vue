<script setup lang="ts" generic="T extends string">
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'

/**
 * 展示頁用的單選控制項，放在 ShowcaseCard 的 #controls 裡，自成一行。
 * 用法：<ShowcaseRadioGroup v-model="density" label="密度 Density" :options="densities" />
 */
defineProps<{ label: string; options: readonly T[] }>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <ShowcaseControlRow :label="label">
    <VRadioGroup v-model="model" inline hide-details density="compact" color="primary">
      <VRadio v-for="option in options" :key="option" :label="option" :value="option" />
    </VRadioGroup>
  </ShowcaseControlRow>
</template>
