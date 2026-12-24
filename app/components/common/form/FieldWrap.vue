<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label?: string
    inlineLabel?: boolean
    justify?: 'normal' | 'start' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
    align?: 'start' | 'center' | 'stretch' | 'end'
    column?: string
  }>(),
  {
    label: undefined,
    justify: 'normal',
    align: 'start',
    column: undefined,
  }
)
const slots = useSlots()

const inline = computed(() => props.inlineLabel && Boolean(props.label || slots.label))
</script>

<template>
  <div
    class="field-wrap"
    :class="{ 'field-wrap--inline': inline }"
    :style="inline && column ? { gridTemplateColumns: column } : undefined"
  >
    <slot name="label" />
    <slot />
  </div>
</template>

<style scoped>
.field-wrap {
  display: grid;
  width: 100%;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--component-Common-details-padding-top) var(--component-Common-details-padding-inline);
  text-align: start;
}

.field-wrap--inline {
  grid-template-columns: var(--field-label-width, auto) minmax(0, 1fr);
  align-items: v-bind(align);
  justify-content: v-bind(justify);
}

.field-wrap--inline > :first-child {
  justify-self: var(--field-label-align, start);
  text-align: var(--field-label-align, start);
}
</style>
