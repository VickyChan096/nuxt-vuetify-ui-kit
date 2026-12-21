<script lang="ts" setup>
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import BaseRadio from '@/components/common/radio/BaseRadio.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import type { RadioItem, RadioValue } from '@/types/common/radio/RadioOption'

/**
 * 單選群組。選項兩種寫法可混用（items 在前、slot 在後）：
 * - items：<BaseRadioGroup v-model="value" label="選擇" :items="[{ text: '選項一', value: 1 }]" />
 * - slot：需要客製 label 或個別 readonly 時放 <BaseRadio>
 * 驗證由頁面負責，錯誤用 error-messages 傳入。
 */
const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    items?: RadioItem[]
    inline?: boolean // 選項水平排列（預設）；false 為垂直排列
    density?: 'compact' | 'comfortable' | 'default'
    color?: string
    hint?: string
    labelInfo?: string
    required?: boolean
    disabled?: boolean
    readonly?: boolean
    errorMessages?: string | null
    hideDetails?: boolean
    inlineLabel?: boolean
    invisibleLabel?: boolean
    column?: string
  }>(),
  {
    id: undefined,
    label: undefined,
    items: () => [],
    inline: true,
    density: 'compact',
    color: 'primary',
    hint: undefined,
    labelInfo: undefined,
    errorMessages: undefined,
    hideDetails: true,
    column: undefined,
  }
)
const model = defineModel<RadioValue>()

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)

// Vuetify 選項列高（--v-selection-control-size），行內標籤用來對齊第一列選項
const controlSizes = { compact: '28px', comfortable: '36px', default: '40px' }
const isInlineLabel = computed(() => props.inlineLabel && !props.invisibleLabel)
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})
</script>

<template>
  <FieldWrap
    :label="label"
    :inline-label="isInlineLabel"
    :column="column"
    align="start"
    :style="{ '--radio-control-size': controlSizes[density] }"
  >
    <template v-if="label" #label>
      <div
        class="field-label-row label-regular"
        :class="{ 'radio-label-row--inline': isInlineLabel, 'field-label-row--hidden': invisibleLabel }"
      >
        <BaseLabel tag="p" :for="innerId" :label="label" :required="required" :invisible-label="invisibleLabel" />
        <InfoTooltip v-if="labelInfo" :text="labelInfo" />
      </div>
    </template>
    <div class="field-control">
      <VRadioGroup
        :id="innerId"
        v-model="model"
        :inline="inline"
        :density="density"
        :color="color"
        :disabled="disabled"
        :readonly="readonly"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        :aria-labelledby="label ? `${innerId}-label` : undefined"
        :aria-describedby="describedBy"
        :aria-required="required ? true : undefined"
        :aria-invalid="errorMessages ? true : undefined"
        class="base-radio-group"
      >
        <BaseRadio
          v-for="item in items"
          :key="String(item.value)"
          :value="item.value"
          :label="item.text"
          :disabled="item.disabled"
          :readonly="item.readonly"
        />
        <slot />
      </VRadioGroup>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>

<style scoped>
/* 標籤列、hint 等共用排版在 _field.scss（field-*） */

/* 行內標籤：與第一列選項文字垂直置中對齊（選項文字在列高內置中，見 Vuetify .v-selection-control__content） */
.radio-label-row--inline {
  padding-block-start: calc((var(--radio-control-size) - 1lh) / 2);
}

/* 水平排列：選項之間留間距，換行時上下不留空隙（列高已含留白） */
.base-radio-group :deep(.v-selection-control-group--inline) {
  column-gap: 1rem;
}

/* radio 圖示往左對齊欄位邊緣：圖示（24px）在列高內置中，左側會多出 (列高 - 24px) / 2 的留白 */
.base-radio-group :deep(.v-selection-control-group) {
  margin-inline-start: calc((24px - var(--radio-control-size)) / 2);
}
</style>
