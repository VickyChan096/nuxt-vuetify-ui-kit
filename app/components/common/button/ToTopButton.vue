<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    container?: HTMLElement | null
    label?: string
    threshold?: number
  }>(),
  {
    container: null,
    label: '回到頁面上方',
    threshold: 200,
  }
)

const visible = ref(false)
const scroller = computed<HTMLElement | Window | null>(() => (import.meta.client ? (props.container ?? window) : null))

function update() {
  const top = props.container ? props.container.scrollTop : window.scrollY
  visible.value = top > props.threshold
}

function toTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  scroller.value?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

watch(
  scroller,
  (current, previous) => {
    previous?.removeEventListener('scroll', update)
    current?.addEventListener('scroll', update, { passive: true })
    if (current) update()
  },
  { immediate: true }
)

onBeforeUnmount(() => scroller.value?.removeEventListener('scroll', update))
</script>

<template>
  <Transition name="to-top">
    <button v-if="visible" type="button" class="to-top" :aria-label="label" :title="label" @click="toTop">
      <VIcon icon="mdi:arrow-up" size="1.5rem" aria-hidden="true" />
    </button>
  </Transition>
</template>

<style scoped>
.to-top {
  position: fixed;
  inset-block-end: 1.5rem;
  inset-inline-end: 1.5rem;
  z-index: 10;
  display: grid;
  place-items: center;
  inline-size: 3rem;
  block-size: 3rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: var(--color-on-primary);
  background-color: var(--color-primary);
  box-shadow: 0 2px 6px rgb(0 0 0 / 20%);
  cursor: pointer;
}

.to-top:hover {
  background-color: var(--color-primary-emphasis);
}

.to-top:focus-visible {
  outline: var(--focus-visible);
  outline-offset: 2px;
}

.to-top-enter-active,
.to-top-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.to-top-enter-from,
.to-top-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .to-top-enter-active,
  .to-top-leave-active {
    transition: none;
  }
}
</style>
