<script lang="ts" setup>
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import { checkboxGroupKey, type CheckboxItem, type CheckboxValue } from '@/types/common/checkbox/CheckboxOption'

/**
 * 複選群組，v-model 為已勾選的 value 陣列。選項兩種寫法可混用（items 在前、slot 在後）：
 * - items：<BaseCheckboxGroup v-model="values" label="項目" :items="[{ text: '選項一', value: 1 }]" />
 * - slot：需要客製 label 時放 <BaseCheckbox :value="2">
 * select-all：在選項上方加「全選」，只作用於 items 中可操作的選項；停用、唯讀的選項與 slot 選項維持原值。
 * 驗證由頁面負責，錯誤用 error-messages 傳入。
 */
const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    items?: CheckboxItem[]
    inline?: boolean // 選項水平排列（預設）；false 為垂直排列
    selectAll?: boolean
    selectAllText?: string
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
    selectAllText: '全選',
    density: 'compact',
    color: 'primary',
    hint: undefined,
    labelInfo: undefined,
    errorMessages: undefined,
    hideDetails: true,
    column: undefined,
  }
)
const model = defineModel<CheckboxValue[] | null>()

provide(checkboxGroupKey, true)

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)
const requiredId = computed(() => `${innerId.value}-required`)

// Vuetify 選項列高（--v-selection-control-size），行內標籤用來對齊第一列選項
const controlSizes = { compact: '28px', comfortable: '36px', default: '40px' }
const isInlineLabel = computed(() => props.inlineLabel && !props.invisibleLabel)
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [
    props.required ? requiredId.value : undefined,
    props.errorMessages ? `${innerId.value}-messages` : undefined,
    props.hint ? hintId.value : undefined,
  ]
  return ids.filter(Boolean).join(' ') || undefined
})

// 全選：只看可操作的選項
const selectableValues = computed(() =>
  props.items.filter((item) => !item.disabled && !item.readonly).map((item) => item.value)
)
const selectedCount = computed(() => selectableValues.value.filter((value) => model.value?.includes(value)).length)
const allSelected = computed(() => selectedCount.value > 0 && selectedCount.value === selectableValues.value.length)
const someSelected = computed(() => selectedCount.value > 0 && !allSelected.value)

function toggleAll() {
  const others = (model.value ?? []).filter((value) => !selectableValues.value.includes(value))
  model.value = allSelected.value ? others : [...others, ...selectableValues.value]
}
</script>

<template>
  <FieldWrap
    :label="label"
    :inline-label="isInlineLabel"
    :column="column"
    align="start"
    :style="{ '--checkbox-control-size': controlSizes[density] }"
  >
    <template v-if="label" #label>
      <div
        class="field-label-row label-regular"
        :class="{ 'checkbox-label-row--inline': isInlineLabel, 'field-label-row--hidden': invisibleLabel }"
      >
        <BaseLabel tag="p" :for="innerId" :label="label" :required="required" :invisible-label="invisibleLabel" />
        <InfoTooltip v-if="labelInfo" :text="labelInfo" />
      </div>
    </template>
    <!-- role="group" 不支援 aria-required、aria-invalid，必填與錯誤訊息改由 aria-describedby 讀出 -->
    <div
      class="field-control"
      role="group"
      :aria-labelledby="label ? `${innerId}-label` : undefined"
      :aria-describedby="describedBy"
    >
      <VInput
        :id="innerId"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        class="base-checkbox-group"
      >
        <BaseCheckbox
          v-if="selectAll"
          :model-value="allSelected"
          :indeterminate="someSelected"
          :label="selectAllText"
          :density="density"
          :color="color"
          :disabled="disabled || !selectableValues.length"
          :readonly="readonly"
          @update:model-value="toggleAll"
        />
        <VSelectionControlGroup
          v-model="model"
          defaults-target="VCheckbox"
          type="checkbox"
          multiple
          :inline="inline"
          :density="density"
          :color="color"
          :disabled="disabled"
          :readonly="readonly"
          :error="Boolean(errorMessages)"
        >
          <BaseCheckbox
            v-for="item in items"
            :key="item.value"
            :value="item.value"
            :label="item.text"
            :disabled="item.disabled"
            :readonly="item.readonly"
          />
          <slot />
        </VSelectionControlGroup>
      </VInput>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
      <span v-if="required" :id="requiredId" class="sr-only">必填</span>
    </div>
  </FieldWrap>
</template>

<style scoped>
/* 標籤列、hint 等共用排版在 _field.scss（field-*） */

/* 行內標籤：與第一列選項文字垂直置中對齊 */
.checkbox-label-row--inline {
  padding-block-start: calc((var(--checkbox-control-size) - 1lh) / 2);
}

/* 全選在上、選項在下 */
.base-checkbox-group :deep(> .v-input__control) {
  flex-direction: column;
}

/* 水平排列：選項只佔自身寬度，之間留間距；換行時上下不留空隙（列高已含留白） */
.base-checkbox-group :deep(.v-selection-control-group--inline) {
  column-gap: 1rem;
}

.base-checkbox-group :deep(.v-selection-control-group--inline > .base-checkbox) {
  width: auto;
  max-width: 100%;
}
</style>
