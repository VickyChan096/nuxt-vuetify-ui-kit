<script setup lang="ts">
defineProps<{ title: string; description?: string }>()

defineSlots<{ default?: () => unknown; head?: () => unknown }>()

const titleId = useId()
</script>

<template>
  <section class="showcase" :aria-labelledby="titleId">
    <header class="showcase-head">
      <h2 :id="titleId" class="showcase-text-title">{{ title }}</h2>
      <p v-if="description" class="showcase-text-body">{{ description }}</p>
      <div v-if="$slots.head" class="showcase-head-extra">
        <slot name="head" />
      </div>
    </header>
    <div class="showcase-grid">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.showcase {
  display: grid;
  gap: 1rem;
}

.showcase-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.25rem;
  padding: 1.25rem 1.5rem;
  border-radius: 4px;
  background-color: var(--color-surface);
  overflow-wrap: anywhere;
}

.showcase-head p {
  color: var(--color-text-secondary);
}

.showcase-head-extra {
  margin-block-start: 0.75rem;
}

.showcase-grid {
  container-type: inline-size;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  gap: 1rem;
}
</style>
