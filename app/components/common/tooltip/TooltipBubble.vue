<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    tooltip?: string
    placement?: 'top' | 'bottom' | 'left' | 'right'
    offset?: string
  }>(),
  {
    tooltip: undefined,
    placement: 'top',
    offset: '8px',
  }
)
const model = defineModel<boolean>()

const anchor = useTemplateRef('anchor')
const position = ref({ x: 0, y: 0 })

function updatePosition() {
  const rect = anchor.value?.parentElement?.getBoundingClientRect()
  if (!rect) return
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  const points = {
    top: { x: centerX, y: rect.top },
    bottom: { x: centerX, y: rect.bottom },
    left: { x: rect.left, y: centerY },
    right: { x: rect.right, y: centerY },
  }
  position.value = points[props.placement]
}

function stopTracking() {
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
}

watch([model, () => props.placement], ([open]) => {
  stopTracking()
  if (!open) return
  updatePosition()
  window.addEventListener('scroll', updatePosition, true)
  window.addEventListener('resize', updatePosition)
})

onBeforeUnmount(stopTracking)
</script>

<template>
  <span ref="anchor" hidden />
  <Teleport to="#teleports">
    <Transition :name="`tooltip-fade-${placement}`">
      <div
        v-if="model"
        class="tooltip component-default-regular"
        :class="`tooltip--${placement}`"
        :style="{ left: `${position.x}px`, top: `${position.y}px` }"
        role="tooltip"
      >
        <slot>{{ tooltip }}</slot>
      </div>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
$arrow: 6px;
$offset: v-bind(offset);
$gap: calc($offset + $arrow);
$background-color: var(--color-surface-variant);

.tooltip {
  position: fixed;
  padding: 8px 12px;
  width: max-content;
  max-width: 300px;
  overflow-wrap: anywhere;
  color: var(--color-on-surface-variant);
  background-color: $background-color;
  border-radius: var(--foundation-rounded-md);
  pointer-events: none;
  z-index: 2000;

  &::after {
    content: '';
    position: absolute;
    width: 0;
    height: 0;
  }

  &--top {
    translate: -50% calc(-100% - $gap);

    &::after {
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      border-left: $arrow solid transparent;
      border-right: $arrow solid transparent;
      border-top: $arrow solid $background-color;
    }
  }
  &--bottom {
    translate: -50% $gap;

    &::after {
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      border-left: $arrow solid transparent;
      border-right: $arrow solid transparent;
      border-bottom: $arrow solid $background-color;
    }
  }
  &--left {
    translate: calc(-100% - $gap) -50%;

    &::after {
      left: 100%;
      top: 50%;
      transform: translateY(-50%);
      border-top: $arrow solid transparent;
      border-bottom: $arrow solid transparent;
      border-left: $arrow solid $background-color;
    }
  }
  &--right {
    translate: $gap -50%;

    &::after {
      right: 100%;
      top: 50%;
      transform: translateY(-50%);
      border-top: $arrow solid transparent;
      border-bottom: $arrow solid transparent;
      border-right: $arrow solid $background-color;
    }
  }
}

.tooltip-fade-top-enter-active,
.tooltip-fade-bottom-enter-active,
.tooltip-fade-left-enter-active,
.tooltip-fade-right-enter-active {
  transition: all 0.2s ease-out;
}
.tooltip-fade-top-leave-active,
.tooltip-fade-bottom-leave-active,
.tooltip-fade-left-leave-active,
.tooltip-fade-right-leave-active {
  transition: all 0.2s ease-in;
}

.tooltip-fade-top-enter-from,
.tooltip-fade-top-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
.tooltip-fade-bottom-enter-from,
.tooltip-fade-bottom-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
.tooltip-fade-left-enter-from,
.tooltip-fade-left-leave-to {
  opacity: 0;
  transform: translateX(6px);
}
.tooltip-fade-right-enter-from,
.tooltip-fade-right-leave-to {
  opacity: 0;
  transform: translateX(-6px);
}
</style>
