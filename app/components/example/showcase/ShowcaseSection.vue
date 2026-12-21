<script setup lang="ts">
/**
 * 元件展示頁的外框：標題列 + 卡片網格。
 * 卡片請用 ShowcaseCard；#head slot 可在副標下方放額外的控制項（例如預覽文字輸入框）。
 */
defineProps<{ title: string; description?: string }>()

defineSlots<{ default?: () => unknown; head?: () => unknown }>()

const titleId = useId()
</script>

<template>
  <section class="showcase" :aria-labelledby="titleId">
    <header class="showcase-head">
      <h2 :id="titleId" class="head2-bold">{{ title }}</h2>
      <p v-if="description" class="label-regular">{{ description }}</p>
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

.showcase-head h2,
.showcase-head p {
  margin: 0;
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
