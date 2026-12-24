<script setup lang="ts" generic="T extends string">
import BaseRadioGroup from '@/components/common/radio/BaseRadioGroup.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import type { RadioValue } from '@/types/common/radio/RadioOption'

const props = defineProps<{ label: string; options: readonly T[] }>()

const model = defineModel<T>({ required: true })
const items = computed(() => props.options.map((option) => ({ text: option, value: option })))

function select(value: RadioValue | undefined) {
  const option = props.options.find((item) => item === value)
  if (option !== undefined) model.value = option
}
</script>

<template>
  <ShowcaseControlRow :label="label">
    <BaseRadioGroup :model-value="model" :label="label" invisible-label :items="items" @update:model-value="select" />
  </ShowcaseControlRow>
</template>
