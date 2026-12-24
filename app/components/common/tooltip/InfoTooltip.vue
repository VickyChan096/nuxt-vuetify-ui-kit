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

const hovered = ref(false)
const focused = ref(false)
const dismissed = ref(false)
const visible = computed(() => (hovered.value || focused.value) && !dismissed.value)

function setHovered(value: boolean) {
  hovered.value = value
  if (value) dismissed.value = false
}

function setFocused(value: boolean) {
  focused.value = value
  if (value) dismissed.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') dismissed.value = true
}

watch(visible, (open) => {
  if (open) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="info-tooltip" @mouseenter="setHovered(true)" @mouseleave="setHovered(false)">
    <button
      type="button"
      :aria-label="text"
      class="info-tooltip-button"
      @focus="setFocused(true)"
      @blur="setFocused(false)"
    >
      <VIcon icon="mdi:information-outline" size="1.25rem" aria-hidden="true" />
    </button>
    <TooltipBubble :model-value="visible" :tooltip="text" :placement="placement" />
  </div>
</template>

<style lang="scss" scoped>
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
  color: var(--component-VInput-brand-color);

  &:focus-visible {
    outline: var(--focus-visible);
  }
}
</style>
