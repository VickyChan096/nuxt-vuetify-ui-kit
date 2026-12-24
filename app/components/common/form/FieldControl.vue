<script setup lang="ts">
withDefaults(
  defineProps<{
    unit?: string
    hint?: string
    hintId?: string
  }>(),
  {
    unit: undefined,
    hint: undefined,
    hintId: undefined,
  }
)
</script>

<template>
  <div class="field-control">
    <slot />
    <span v-if="unit" class="field-unit component-default-regular">{{ unit }}</span>
    <p v-if="hint" :id="hintId" class="field-hint component-small-regular">{{ hint }}</p>
  </div>
</template>

<style lang="scss" scoped>
.field-control {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  width: 100%;
}

.field-unit {
  margin-inline-start: 4px;
  padding-block-start: calc(var(--field-text-top, 8px) + (24px - 1lh) / 2);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.field-hint {
  grid-column: 1;
  margin: 0;
  padding-block-end: var(--component-Common-details-padding-bottom);
  overflow-wrap: anywhere;
  color: var(--color-text-secondary);
}
.field-control:has(.v-input--indent-details) .field-hint {
  padding-inline: var(--component-Common-details-padding-inline);
}
.field-control:not(:has(.v-input__details)) .field-hint {
  padding-block-start: var(--component-Common-details-padding-top);
}

.field-control:has(.field-hint) :deep(.v-input__details) {
  padding-block-end: 0;
}
</style>
