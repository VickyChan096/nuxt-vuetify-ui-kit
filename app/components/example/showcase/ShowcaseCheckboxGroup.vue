<script setup lang="ts" generic="T extends string">
import BaseCheckboxGroup from '@/components/common/checkbox/BaseCheckboxGroup.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import type { CheckboxValue } from '@/types/common/checkbox/CheckboxOption'

const props = defineProps<{ label: string; options: readonly T[] }>()

const model = defineModel<T[]>({ required: true })
const items = computed(() => props.options.map((option) => ({ text: option, value: option })))

function select(values: CheckboxValue[] | null | undefined) {
  model.value = props.options.filter((option) => values?.includes(option))
}
</script>

<template>
  <ShowcaseControlRow :label="label">
    <BaseCheckboxGroup
      :model-value="model"
      :label="label"
      :items="items"
      invisible-label
      @update:model-value="select"
    />
  </ShowcaseControlRow>
</template>
