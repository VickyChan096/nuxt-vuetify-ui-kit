<script setup lang="ts">
useSeoMeta({ title: 'UI Kit' })
</script>

<template>
  <main class="home">
    <h1 class="showcase-text-title">歡迎來到 UI Kit</h1>
    <NuxtLink to="/example" class="showcase-text-lead">前往元件展示 →</NuxtLink>
  </main>
</template>

<style scoped>
.home {
  display: grid;
  min-height: 100dvh;
  align-content: center;
  justify-items: center;
  gap: 1rem;
  padding: 2rem 1rem;
  color: var(--color-text-primary);
  text-align: center;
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
