<script setup lang="ts">
import type { AlertProps } from '@/types/common/alert/AlertOption'

/**
 * 提示訊息。預設為浮在右上角的提示；加上 inline 則放在頁面內容中。
 * - variant：tonal（預設，淺底加外框）、flat（深色底）
 * - icon：不傳時依 type 顯示；傳 false 隱藏
 * - timer：自動關閉並顯示倒數條，滑鼠移上去或聚焦時暫停；timeout 為毫秒，預設 5 秒。
 *   type="error" 預設不自動關閉，需要時自行指定 timeout
 */
const emit = defineEmits<{ 'close-event': [] }>()
const props = withDefaults(defineProps<AlertProps & { inline?: boolean; variant?: 'flat' | 'tonal' }>(), {
  title: undefined,
  text: undefined,
  icon: undefined,
  type: undefined,
  timer: true,
  timeout: undefined,
  variant: 'tonal',
})

const modelValue = defineModel<boolean>({ default: true })

const colorTokens = [
  'bg-color',
  'on-bg-color',
  'text-color',
  'underlay-color',
  'border-color',
  'border-start-color',
  'on-bg-border-start-color',
]
const colorStyles = computed(() => {
  if (!props.type) return
  return Object.fromEntries(
    colorTokens.map((token) => [`--alert-${token}`, `var(--component-VAlert-color-${props.type}-${token})`])
  )
})

const autoCloseTimeout = computed(() => {
  if (!props.timer) return -1
  return props.timeout ?? (props.type === 'error' ? -1 : 5000)
})
// 浮動的錯誤訊息不會自動關閉，一定要有關閉按鈕
const showClose = computed(() => props.closable || (!props.inline && props.timer && autoCloseTimeout.value <= 0))
</script>

<template>
  <Transition name="base-alert" appear @after-leave="emit('close-event')">
    <VAlert
      v-if="modelValue"
      v-model="modelValue"
      :title="title"
      :text="text"
      :closable="showClose"
      :timer="autoCloseTimeout > 0"
      :timeout="autoCloseTimeout"
      :type="type"
      :color="type ? (variant === 'flat' ? 'var(--alert-bg-color)' : 'var(--alert-text-color)') : undefined"
      :icon="icon"
      :variant="variant"
      :style="colorStyles"
      :transition="false"
      border="start"
      close-label="關閉訊息"
      class="base-alert"
      :class="{ 'base-alert--floating': !inline }"
    >
      <template v-if="$slots.text" #text>
        <slot name="text" />
      </template>
    </VAlert>
  </Transition>
</template>

<style scoped>
.base-alert {
  --alert-stripe: var(--alert-border-start-color, var(--color-stroke-default));
  /* 字級依 Figma Alert 指定，不跟全站 body1 連動 */
  --alert-title-size: 1.25rem;
  --alert-text-size: 1rem;

  border-radius: var(--foundation-rounded-md);
  color: var(--alert-text-color, var(--color-text-primary));
  background-color: var(--alert-underlay-color, var(--color-surface));
  overflow-wrap: anywhere;
}

/* 四邊外框是依專案需求客製，Vuetify 的 tonal 原本沒有。用 outline 不佔空間，高度與 flat 一致 */
.base-alert.v-alert--variant-tonal {
  outline: var(--foundation-border-width-root) solid var(--alert-border-color, var(--color-stroke-light));
  outline-offset: calc(-1 * var(--foundation-border-width-root));
}

.base-alert.v-alert--variant-flat {
  --alert-stripe: var(--alert-on-bg-border-start-color, var(--color-stroke-default));

  color: var(--alert-on-bg-color, var(--color-on-surface));
  background-color: var(--alert-bg-color, var(--color-surface));
}

.base-alert :deep(.v-alert__content) {
  display: grid;
  gap: 0.375rem;
  font-size: var(--alert-text-size);
  line-height: 1.5;
}

.base-alert :deep(.v-alert-title) {
  font-size: var(--alert-title-size);
}

.base-alert :deep(.v-alert__border) {
  border-color: var(--alert-stripe);
  opacity: 1;
}

.base-alert :deep(.v-alert__underlay) {
  opacity: 0;
}

.base-alert--floating {
  position: fixed;
  inset-block-start: 1.25rem;
  inset-inline-end: 1.25rem;
  z-index: 1000;
  width: min(31.25rem, calc(100vw - 2.5rem));
}

@media (prefers-reduced-motion: no-preference) {
  .base-alert-enter-active,
  .base-alert-leave-active {
    transition:
      opacity 0.2s ease,
      translate 0.2s ease;
  }

  .base-alert-enter-from,
  .base-alert-leave-to {
    opacity: 0;
    translate: 0 -0.5rem;
  }
}
</style>
