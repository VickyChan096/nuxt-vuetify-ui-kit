<script setup lang="ts">
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'

const props = withDefaults(
  defineProps<{
    for?: string
    label?: string
    required?: boolean
    inline?: boolean
    invisible?: boolean
    info?: string
    tag?: 'label' | 'p'
  }>(),
  {
    for: undefined,
    label: undefined,
    info: undefined,
    tag: 'label',
  }
)
</script>

<template>
  <div
    class="field-label-row"
    :class="{ 'field-label-row--inline': inline && !invisible, 'field-label-row--hidden': invisible }"
  >
    <BaseLabel :tag="tag" :for="props.for" :label="label" :required="required" :invisible-label="invisible" />
    <InfoTooltip v-if="info" :text="info" />
  </div>
</template>

<style scoped>
.field-label-row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.field-label-row--hidden {
  display: contents;
}
.field-label-row--hidden > .info-tooltip {
  justify-self: start;
}

.field-label-row--inline {
  min-height: var(--field-label-min-height, calc(var(--field-text-top, 8px) * 2 + 24px));
}
</style>
