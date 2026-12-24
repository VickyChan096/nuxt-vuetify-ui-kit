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
    <div v-if="hint || $slots['hint-end']" class="field-footer component-small-regular">
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
      <slot name="hint-end" />
    </div>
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

.field-footer {
  display: flex;
  grid-column: 1;
  gap: 1rem;
  padding-block-end: var(--component-Common-details-padding-bottom);
  color: var(--color-text-secondary);
}
.field-control:has(.v-input--indent-details) .field-footer {
  padding-inline: var(--component-Common-details-padding-inline);
}
.field-control:not(:has(.v-input__details)) .field-footer {
  padding-block-start: var(--component-Common-details-padding-top);
}

.field-hint {
  flex: 1 1 auto;
  min-inline-size: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.field-control:has(.field-footer) :deep(.v-input__details) {
  padding-block-end: 0;
}
</style>
