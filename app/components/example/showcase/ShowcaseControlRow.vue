<script setup lang="ts">
defineProps<{ label: string }>()

const labelId = useId()
</script>

<template>
  <div class="showcase-control-row" role="group" :aria-labelledby="labelId">
    <span :id="labelId" class="row-label showcase-text-body-medium">{{ label }}</span>
    <div class="row-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.showcase-control-row {
  display: grid;
  grid-template-columns: 8rem minmax(0, 1fr);
  align-items: center;
  gap: 0.25rem 1rem;
}

.row-label {
  color: var(--color-text-secondary);
}

.row-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.5rem;
  min-inline-size: 0;
}

.row-content > :deep(.v-input),
.row-content > :deep(.field-wrap) {
  flex: 0 1 auto;
  width: auto;
  max-inline-size: 100%;
}

@container (max-width: 40rem) {
  .showcase-control-row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
