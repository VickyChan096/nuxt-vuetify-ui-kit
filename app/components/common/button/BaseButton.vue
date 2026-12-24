<script lang="ts" setup>
const emit = defineEmits<{ (e: 'click', event: MouseEvent): void }>()
const props = withDefaults(
  defineProps<{
    text?: string
    prependIcon?: string
    appendIcon?: string
    ariaLabel?: string
    variant?: 'flat' | 'tonal' | 'outlined' | 'text'
    color?: 'primary' | 'secondary' | 'error' | (string & Record<never, never>)
    density?: 'compact' | 'comfortable' | 'default'
    block?: boolean
    stacked?: boolean
    width?: string
    height?: string
    to?: string
    target?: '_blank'
    type?: 'button' | 'submit' | 'reset'
    active?: boolean
    loading?: boolean
    disabled?: boolean
  }>(),
  {
    text: undefined,
    prependIcon: undefined,
    appendIcon: undefined,
    ariaLabel: undefined,
    variant: 'flat',
    color: 'primary',
    density: 'compact',
    width: undefined,
    height: undefined,
    to: undefined,
    target: undefined,
    type: 'button',
  }
)

const isExternalLink = computed(() => props.to?.startsWith('http') ?? false)
</script>

<template>
  <VBtn
    :prepend-icon="prependIcon"
    :append-icon="appendIcon"
    :aria-label="ariaLabel"
    :title="ariaLabel"
    :variant="variant"
    :color="color"
    size="default"
    :density="density"
    :block="block"
    :stacked="stacked"
    :width="width"
    :height="height"
    elevation="0"
    :to="isExternalLink ? undefined : to"
    :href="isExternalLink ? to : undefined"
    :target="target"
    :rel="target === '_blank' ? 'noopener noreferrer' : undefined"
    :type="to ? undefined : type"
    :active="active"
    :loading="loading"
    :disabled="disabled"
    class="base-button"
    @click="emit('click', $event)"
  >
    <slot>{{ text }}</slot>
  </VBtn>
</template>

<style scoped lang="scss">
.base-button:not(.v-btn--stacked):not(.v-btn--block) {
  min-width: 100px;
}
.base-button:not(.v-btn--stacked) :deep(.v-btn__content) {
  @include component-text-style('component-default-medium');
}
.base-button.v-btn--stacked :deep(.v-btn__content) {
  @include component-text-style('component-small-medium');
}
/* BaseButton 高度客製，與表單輸入元件一致，並排時可以對齊 */
.base-button.v-btn--density-default:not(.v-btn--stacked) {
  height: var(--component-Common-control-height-default);
}
.base-button.v-btn--density-comfortable:not(.v-btn--stacked) {
  height: var(--component-Common-control-height-comfortable);
}
.base-button.v-btn--density-compact:not(.v-btn--stacked) {
  height: var(--component-Common-control-height-compact);
}
</style>
