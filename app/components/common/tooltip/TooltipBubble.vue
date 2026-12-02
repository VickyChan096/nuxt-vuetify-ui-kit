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

// tooltip 移到頁面最外層（#teleports）並以 fixed 定位，不會被外層 overflow 裁切；
// 定位目標是放置 TooltipBubble 的父元素，打開時與捲動、縮放時重新計算
const anchor = ref<HTMLElement>()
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

watch(model, (open) => {
  if (open) {
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
  } else {
    window.removeEventListener('scroll', updatePosition, true)
    window.removeEventListener('resize', updatePosition)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
})
</script>

<template>
  <span ref="anchor" hidden />
  <Teleport to="#teleports">
    <Transition :name="`tooltip-fade-${placement}`">
      <div
        v-if="model"
        class="tooltip label-regular"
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
// tooltip 配色：surface-variant 反過來用，底色 on-surface-variant、文字 surface-variant
$background-color: var(--color-on-surface-variant);
$gap: calc($offset + $arrow);

/* left / top 為目標邊緣的點，translate 把 tooltip 移到該點外側；transform 留給進出場動畫 */
.tooltip {
  position: fixed;
  padding: 8px 12px;
  width: max-content;
  max-width: 300px;
  color: var(--color-surface-variant);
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
