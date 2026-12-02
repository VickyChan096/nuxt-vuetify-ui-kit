<script setup lang="ts">
import { progressColorsWithBg, type ProgressColor } from '@/types/common/progress/ProgressColor'

/**
 * 進度元件
 * - circular、linear：顏色讀 --component-VProgress{Circular|Linear}-color-{color}-*
 * - spinner：圓形載入，顏色固定讀 --component-Spinner-*，不吃 color
 * value 給進度（0–100），indeterminate 為不定進度
 */
const props = withDefaults(
  defineProps<{
    type?: 'circular' | 'linear' | 'spinner'
    color?: ProgressColor
    value?: number
    indeterminate?: boolean
    ariaLabel?: string
  }>(),
  {
    type: 'circular',
    color: 'primary',
    value: undefined,
    ariaLabel: '載入中',
  }
)

const colors = computed(() => {
  if (props.type === 'spinner') {
    return { color: 'var(--component-Spinner-foreground)', bgColor: 'var(--component-Spinner-background)' }
  }
  const component = props.type === 'linear' ? 'VProgressLinear' : 'VProgressCircular'
  return {
    color: `var(--component-${component}-color-${props.color}-text-color)`,
    // 沒有 bg-color token 的顏色，軌道維持 Vuetify 預設（進度色加透明度）
    bgColor: progressColorsWithBg.includes(props.color)
      ? `var(--component-${component}-color-${props.color}-bg-color)`
      : undefined,
  }
})
</script>

<template>
  <VProgressLinear
    v-if="type === 'linear'"
    :model-value="value"
    :indeterminate="indeterminate"
    :color="colors.color"
    :bg-color="colors.bgColor"
    height="8"
    :aria-label="ariaLabel"
  />
  <VProgressCircular
    v-else
    :model-value="value"
    :indeterminate="indeterminate"
    :color="colors.color"
    :bg-color="colors.bgColor"
    :aria-label="ariaLabel"
  />
</template>
