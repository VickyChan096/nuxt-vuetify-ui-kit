<script lang="ts" setup>
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'

withDefaults(
  defineProps<{
    text: string
    placement?: 'top' | 'bottom' | 'left' | 'right'
  }>(),
  {
    placement: 'top',
  }
)
const visible = ref(false)
</script>

<template>
  <div class="info-tooltip" @mouseenter="visible = true" @mouseleave="visible = false">
    <button
      type="button"
      :aria-label="text"
      class="info-tooltip-button"
      @focus="visible = true"
      @blur="visible = false"
      @keydown.esc="visible = false"
    >
      <VIcon icon="mdi:information-outline" size="1.25rem" aria-hidden="true" />
    </button>
    <TooltipBubble v-model="visible" :tooltip="text" :placement="placement" />
  </div>
</template>

<style lang="scss" scoped>
/* 外層定位 TooltipBubble；按鈕 padding 加大可點範圍，負 margin 抵銷，不撐高所在的行 */
.info-tooltip {
  position: relative;
  display: inline-flex;
  vertical-align: middle;
}

.info-tooltip-button {
  display: flex;
  margin: -0.125rem;
  padding: 0.125rem;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--color-text-secondary);
  /* 中文字形在行高內略偏下，圖示下移 1px 與文字視覺置中 */
  translate: 0 1px;

  &:focus-visible {
    outline: var(--focus-visible);
  }
}
</style>
