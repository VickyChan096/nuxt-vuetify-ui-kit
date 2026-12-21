<script setup lang="ts">
/**
 * 展示卡片選項區的一行：左欄是項目名稱，右側放該項目的控制項（radio、checkbox、input…）。
 * 放在 ShowcaseCard 的 #controls 裡，每個大項目一行。
 * 用法：<ShowcaseControlRow label="文字 Text"><BaseInput … /></ShowcaseControlRow>
 */
defineProps<{ label: string }>()

const labelId = useId()
</script>

<template>
  <div class="showcase-control-row" role="group" :aria-labelledby="labelId">
    <span :id="labelId" class="row-label label-medium">{{ label }}</span>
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

/* Vuetify 的 v-input、BaseRadioGroup 的 FieldWrap 預設會撐滿剩餘空間，這裡讓 radio / checkbox 群組只佔自身寬度，後面的輸入框才會緊接在旁；放不下時縮到整行寬，選項自動換行 */
.row-content > :deep(.v-input),
.row-content > :deep(.field-wrap) {
  flex: 0 1 auto;
  width: auto;
  max-inline-size: 100%;
}

/* 卡片較窄時：項目名稱改到上方 */
@container (max-width: 40rem) {
  .showcase-control-row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
