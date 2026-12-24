<script setup lang="ts">
import BaseInput from '@/components/common/input/BaseInput.vue'
import BaseRadio from '@/components/common/radio/BaseRadio.vue'
import BaseRadioGroup from '@/components/common/radio/BaseRadioGroup.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import type { RadioValue } from '@/types/common/radio/RadioOption'

withDefaults(defineProps<{ label?: string }>(), { label: 'Color' })

type Choice = (typeof choices)[number]

const model = defineModel<string>({ required: true })

const presets = ['primary', 'secondary', 'error'] as const
const choices = [...presets, 'custom'] as const

const presetItems = presets.map((option) => ({ text: option, value: option }))
const choice = ref<Choice>('primary')
const customInput = ref('#f3f3f3')

function select(value: RadioValue | undefined) {
  const option = choices.find((item) => item === value)
  if (option) choice.value = option
}

function resolveCustom(raw: string) {
  const value = raw.trim()
  if (!value) return ''
  return value.startsWith('--') ? `var(${value})` : value
}

watchEffect(() => {
  model.value = choice.value === 'custom' ? resolveCustom(customInput.value ?? '') : choice.value
})
</script>

<template>
  <ShowcaseControlRow :label="label">
    <BaseRadioGroup
      :model-value="choice"
      :label="label"
      :items="presetItems"
      invisible-label
      @update:model-value="select"
    >
      <BaseRadio value="custom" class="custom-radio">
        <span class="custom-option">
          custom
          <span class="custom-input" @click.capture.prevent>
            <BaseInput
              v-model="customInput"
              label="自訂色"
              invisible-label
              placeholder="info、--color-xxx 或 #7b1fa2"
              clearable
            />
          </span>
        </span>
      </BaseRadio>
    </BaseRadioGroup>
  </ShowcaseControlRow>
</template>

<style scoped>
.custom-radio {
  flex: 0 1 auto;
  min-inline-size: 0;
  max-inline-size: 100%;
}

.custom-radio :deep(.v-label) {
  display: flex;
  flex: 1 1 auto;
  min-inline-size: 0;
}

.custom-option {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: 0.5rem;
  min-inline-size: 0;
  white-space: nowrap;
}

.custom-input {
  flex: 0 1 auto;
  inline-size: 16rem;
  min-inline-size: 6rem;
}
</style>
