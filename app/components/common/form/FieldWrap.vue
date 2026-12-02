<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label?: string
    inlineLabel?: boolean
    justify?: 'normal' | 'start' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
    align?: 'start' | 'center' | 'stretch' | 'end'
    column?: string
  }>(),
  {
    label: undefined,
    justify: 'normal',
    align: 'center',
    column: undefined,
  }
)
const slots = useSlots()

const inline = computed(() => props.inlineLabel && Boolean(props.label || slots.label))
</script>

<template>
  <div
    class="field-wrap"
    :class="{ 'field-wrap--inline': inline }"
    :style="inline && column ? { gridTemplateColumns: column } : undefined"
  >
    <slot name="label" />
    <slot />
  </div>
</template>

<style scoped>
.field-wrap {
  display: grid;
  width: 100%;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  /* 列間距：與訊息區（錯誤訊息、hint）和輸入框的間距一致 */
  gap: var(--component-Common-details-padding-top) 0.75rem;
  /* 欄位內容一律靠左，不繼承外層（例如置中的表格儲存格）的 text-align */
  text-align: start;
}

/* 行內標籤：標籤欄寬讀外層的 --field-label-width（未設定為 auto），多個欄位設同一個值即可對齊；column 參數可個別覆蓋 */
.field-wrap--inline {
  grid-template-columns: var(--field-label-width, auto) minmax(0, 1fr);
  align-items: v-bind(align);
  justify-content: v-bind(justify);
}

/* 標籤在標籤欄內的對齊：讀外層的 --field-label-align（start 靠左、end 靠右，未設定為 start） */
.field-wrap--inline > :first-child {
  justify-self: var(--field-label-align, start);
  text-align: var(--field-label-align, start);
}
</style>
