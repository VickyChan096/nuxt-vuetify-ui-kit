<script setup lang="ts">
import type { AlertProps } from '@/types/common/alert/AlertOption'

const emit = defineEmits<{ 'close-event': [] }>()
const props = withDefaults(defineProps<AlertProps & { inline?: boolean; variant?: 'outlined' | 'flat' | 'tonal' }>(), {
  title: undefined,
  text: undefined,
  icon: undefined,
  type: undefined,
  timer: true,
  variant: 'outlined',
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

onMounted(() => {
  watch(
    [modelValue, () => props.timer],
    ([visible, timed], _, onCleanup) => {
      if (!visible || !timed) return
      const timeout = setTimeout(() => {
        modelValue.value = false
      }, 1500)
      onCleanup(() => clearTimeout(timeout))
    },
    { immediate: true }
  )
})
</script>

<template>
  <Transition name="base-alert" appear @after-leave="emit('close-event')">
    <VAlert
      v-if="modelValue"
      :title="title"
      :closable="closable"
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
      @click:close="modelValue = false"
    >
      <slot name="text">
        <p v-if="text">{{ text }}</p>
      </slot>
    </VAlert>
  </Transition>
</template>

<style scoped>
.base-alert {
  --alert-stripe: var(--alert-border-start-color, var(--color-stroke-default));

  border-radius: var(--foundation-rounded-md);
  color: var(--alert-text-color, var(--color-text-primary));
  background-color: var(--alert-underlay-color, var(--color-surface));
  overflow-wrap: anywhere;
}

.base-alert.v-alert--variant-outlined {
  border-color: var(--alert-border-color, var(--color-stroke-light));
}

.base-alert.v-alert--variant-flat {
  --alert-stripe: var(--alert-on-bg-border-start-color, var(--color-stroke-default));

  color: var(--alert-on-bg-color, var(--color-on-surface));
  background-color: var(--alert-bg-color, var(--color-surface));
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
