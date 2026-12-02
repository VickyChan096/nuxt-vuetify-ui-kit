<script setup lang="ts" generic="T extends string">
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'

/**
 * 展示頁用的複選控制項，放在 ShowcaseCard 的 #controls 裡，自成一行。
 * 用法：<ShowcaseCheckboxGroup v-model="options" label="選項 Options" :options="['block', 'to']" />
 */
defineProps<{ label: string; options: readonly T[] }>()

const model = defineModel<T[]>({ required: true })
</script>

<template>
  <ShowcaseControlRow :label="label">
    <VCheckbox
      v-for="option in options"
      :key="option"
      v-model="model"
      :label="option"
      :value="option"
      hide-details
      density="compact"
      color="primary"
      class="showcase-checkbox"
    />
  </ShowcaseControlRow>
</template>

<style scoped>
.showcase-checkbox {
  flex: 0 0 auto;
}
</style>
