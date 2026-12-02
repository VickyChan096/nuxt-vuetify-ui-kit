<script setup lang="ts">
import BaseLabel from '@/components/common/form/BaseLabel.vue'

const props = withDefaults(defineProps<{ id?: string; label?: string; disabled?: boolean }>(), {
  id: undefined,
  label: undefined,
})

const model = defineModel<boolean>({ required: true })
const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
</script>

<template>
  <div class="base-switch">
    <BaseLabel v-if="label" :for="innerId" :label="label" />
    <VSwitch
      :id="innerId"
      v-model="model"
      :aria-labelledby="label ? `${innerId}-label` : undefined"
      role="switch"
      :disabled="disabled"
      color="primary"
      :thumb-color="
        model ? 'var(--component-VSwitch-thumb-color-checked)' : 'var(--component-VSwitch-thumb-color-unchecked)'
      "
      hide-details
      density="compact"
      inset
      class="base-switch__control"
    />
  </div>
</template>

<style scoped>
.base-switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.base-switch__control {
  flex: 0 0 auto;
}

.base-switch__control :deep(.v-selection-control) {
  min-height: 0;
}

.base-switch__control :deep(.v-selection-control__wrapper) {
  height: 24px;
}

.base-switch__control :deep(.v-switch__track) {
  opacity: 1;
}

.base-switch__control :deep(.v-selection-control:not(.v-selection-control--dirty) .v-switch__track) {
  border: var(--foundation-border-width-root) solid var(--component-VSwitch-track-border-color);
  background-color: var(--component-VSwitch-track-color);
}
</style>
