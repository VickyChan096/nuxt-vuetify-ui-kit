<script lang="ts" setup>
import type { RadioValue } from '@/types/common/radio/RadioOption'

/**
 * 單一選項，放在 BaseRadioGroup 的 default slot 裡。
 * 一般選項直接用 BaseRadioGroup 的 items；需要客製 label（例如放連結）或個別 readonly 時才用 BaseRadio。
 * 密度、顏色、disabled、readonly 沒有指定時跟著群組（Vuetify 由群組提供預設值）。
 * 用法：<BaseRadio :value="2">客製化，<NuxtLink to="/">返回首頁</NuxtLink></BaseRadio>
 */
withDefaults(
  defineProps<{
    value: RadioValue
    label?: string
    color?: string
    disabled?: boolean
    readonly?: boolean
    invisibleLabel?: boolean
  }>(),
  // boolean 預設 undefined：未指定時才會吃到群組的 disabled、readonly（指定 false 會蓋掉群組設定）
  { label: undefined, color: undefined, disabled: undefined, readonly: undefined }
)
const slots = useSlots()
</script>

<template>
  <VRadio :value="value" :color="color" :disabled="disabled" :readonly="readonly" class="base-radio">
    <template v-if="label || slots.default" #label>
      <span v-if="invisibleLabel" class="sr-only">{{ label }}</span>
      <slot v-else>{{ label }}</slot>
    </template>
  </VRadio>
</template>
