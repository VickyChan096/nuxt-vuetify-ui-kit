<script setup lang="ts">
import ToTopButton from '@/components/common/button/ToTopButton.vue'
import { changelog } from '@/data/changelog'

useSeoMeta({ title: 'UI Kit' })
</script>

<template>
  <main class="home">
    <div class="hero">
      <h1 class="showcase-text-title">歡迎來到 UI Kit</h1>
      <NuxtLink to="/example" class="showcase-text-lead">前往元件展示 →</NuxtLink>
    </div>

    <section class="changelog" aria-labelledby="changelog-title">
      <h2 id="changelog-title" class="showcase-text-subtitle">更新日誌</h2>
      <article v-for="entry in changelog" :key="entry.date" class="changelog-entry">
        <h3 class="showcase-text-body-medium">
          <time :datetime="entry.date">{{ entry.date }}</time>
        </h3>
        <ul class="showcase-notes showcase-text-body">
          <li v-for="item in entry.items" :key="item">{{ item }}</li>
        </ul>
      </article>
    </section>
    <ToTopButton />
  </main>
</template>

<style scoped>
.home {
  display: grid;
  min-height: 100dvh;
  justify-items: center;
  align-content: start;
  gap: 3rem;
  padding: 4rem 1rem;
  color: var(--color-text-primary);
}

.hero {
  display: grid;
  justify-items: center;
  gap: 1rem;
  text-align: center;
}

.changelog {
  display: grid;
  gap: 1rem;
  inline-size: 100%;
  max-inline-size: 40rem;
}

.changelog-entry {
  display: grid;
  gap: 0.5rem;
  padding: 1rem;
  border-radius: 4px;
  background-color: var(--color-background-secondary);
}

a {
  color: var(--color-primary-emphasis);
  text-underline-offset: 0.2em;
}

a:focus-visible {
  outline: var(--focus-visible);
  outline-offset: 2px;
}
</style>
