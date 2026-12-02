<script setup lang="ts">
import type { ChipColor } from '@/types/common/chip/ChipColor'

const props = withDefaults(
  defineProps<{
    text?: string
    prependIcon?: string
    color?: ChipColor
    variant?: 'flat' | 'outlined' | 'tonal'
    size?: 'x-small' | 'small' | 'default' | 'large'
    disabled?: boolean
  }>(),
  {
    text: undefined,
    prependIcon: undefined,
    color: undefined,
    variant: 'tonal',
    size: 'default',
  }
)

// 各色讀 --component-VChip-color-{color}-*，沒給 color 時維持 Vuetify 預設樣式
const colorTokens = ['bg-color', 'on-bg-color', 'text-color', 'border-color', 'underlay-color']
const colorStyles = computed(() => {
  if (!props.color) return
  return Object.fromEntries(
    colorTokens.map((token) => [`--chip-${token}`, `var(--component-VChip-color-${props.color}-${token})`])
  )
})
</script>

<template>
  <VChip
    :prepend-icon="prependIcon"
    :variant="variant"
    :size="size"
    :disabled="disabled"
    :style="colorStyles"
    class="base-chip"
    :class="{ 'base-chip--colored': color }"
  >
    <slot>{{ text }}</slot>
  </VChip>
</template>

<style scoped>
.base-chip--colored {
  color: var(--chip-text-color);
}

.base-chip--colored.v-chip--variant-flat {
  color: var(--chip-on-bg-color);
  background-color: var(--chip-bg-color);
}

.base-chip--colored.v-chip--variant-outlined {
  border-color: var(--chip-border-color);
}

/* tonal：底色直接用 underlay token，關掉 Vuetify 以文字色疊出的半透明底 */
.base-chip--colored.v-chip--variant-tonal {
  background-color: var(--chip-underlay-color);
}

.base-chip--colored.v-chip--variant-tonal :deep(.v-chip__underlay) {
  opacity: 0;
}

.base-chip.v-chip--disabled {
  opacity: var(--component-VChip-disabled-opacity);
}
</style>
