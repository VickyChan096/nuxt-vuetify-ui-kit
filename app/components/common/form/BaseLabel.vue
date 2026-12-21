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

// for：對應控制項的 id。標籤自身的 id 一律是 `${for}-label`，供控制項的 aria-labelledby 使用；
// tag 為 p 時（例如 radio 群組，<label> 不能指向群組）只產生 id、不輸出 for 屬性
const controlId = computed(() => props.for?.toString())
</script>

<template>
  <component
    :is="tag"
    :id="controlId ? `${controlId}-label` : undefined"
    :for="tag === 'label' ? controlId : undefined"
    class="base-label label-medium"
    :class="{ 'sr-only': invisibleLabel }"
    :style="{ color }"
  >
    {{ label }}<span v-if="required" class="required-mark" aria-hidden="true">*</span>
  </component>
</template>

<style scoped>
.base-label {
  /* tag 為 p 時去掉瀏覽器預設的上下 margin */
  margin: 0;
  color: var(--color-text-secondary);
}

.required-mark {
  margin-inline-start: 0.125rem;
  color: var(--color-error);
}
</style>
