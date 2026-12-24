<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    for?: string | number
    label?: string
    required?: boolean
    invisibleLabel?: boolean
    tag?: 'label' | 'p'
    color?: string
  }>(),
  {
    for: undefined,
    label: undefined,
    tag: 'label',
    color: undefined,
  }
)

const controlId = computed(() => props.for?.toString())
</script>

<template>
  <component
    :is="tag"
    :id="controlId ? `${controlId}-label` : undefined"
    :for="tag === 'label' ? controlId : undefined"
    class="base-label component-default-regular"
    :class="{ 'sr-only': invisibleLabel }"
    :style="{ color }"
  >
    {{ label }}<span v-if="required" class="required-mark" aria-hidden="true">*</span>
  </component>
</template>

<style scoped>
.base-label {
  margin: 0;
  overflow-wrap: anywhere;
  color: var(--color-text-secondary);
}

.required-mark {
  margin-inline-start: 0.125rem;
  color: var(--color-error);
}
</style>
