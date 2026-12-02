<script setup lang="ts">
/**
 * 圓圈 L / D 徽章（淺色 / 深色模式）。
 * 字母用 SVG 筆畫畫出來，不依賴字型，換字型或瀏覽器都會維持置中。
 */
const props = defineProps<{ mode: 'L' | 'D' }>()

const label = computed(() => (props.mode === 'L' ? '淺色模式' : '深色模式'))
</script>

<template>
  <svg class="mode-badge" viewBox="0 0 16 16" role="img" :aria-label="label">
    <title>{{ label }}</title>
    <circle cx="8" cy="8" r="7.25" />
    <!-- L：寬 4、高 7，以圓心為中心 -->
    <path v-if="mode === 'L'" d="M6.25 4.5V11.5H10.25" />
    <!-- D：寬約 4.75、高 7，往左偏一點讓視覺重心置中 -->
    <path v-else d="M5.75 4.5H7.25A3.5 3.5 0 0 1 7.25 11.5H5.75Z" />
  </svg>
</template>

<style scoped>
.mode-badge {
  display: inline-block;
  flex: none;
  inline-size: 1.1em;
  block-size: 1.1em;
  margin-inline: 0.25em;
  overflow: visible;
  vertical-align: -0.15em;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.1;
  stroke-linejoin: round;
}
</style>
