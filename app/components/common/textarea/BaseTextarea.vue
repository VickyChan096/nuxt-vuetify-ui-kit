<script lang="ts" setup>
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldTextTop'

/**
 * 多行輸入，參數與 BaseInput 一致，另有：
 * - rows：預設行數；auto-grow：隨內容長高，max-rows 為長高的上限（超過後在欄位內捲動）
 * - counter：顯示字數，有 maxlength 時顯示「字數 / 上限」
 * 頭尾空白在離開欄位時去除。v-model 不要加 .trim：輸入中就去空白，剛按下的換行可能被吃掉（例如 auto-grow 時）。
 * 驗證由頁面負責，錯誤用 error-messages 傳入。
 */
const emit = defineEmits<{
  (e: 'focus' | 'blur', value: string | null | undefined): void
}>()
const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    placeholder?: string
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    rows?: number
    autoGrow?: boolean
    maxRows?: number
    counter?: boolean
    unit?: string
    hint?: string
    tooltip?: string
    labelInfo?: string
    maxlength?: number
    minlength?: number
    required?: boolean
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
    errorMessages?: string | null
    hideDetails?: boolean
    inlineLabel?: boolean
    invisibleLabel?: boolean
    column?: string
  }>(),
  {
    id: undefined,
    label: undefined,
    placeholder: undefined,
    variant: 'outlined',
    density: 'compact',
    rows: 2,
    maxRows: undefined,
    unit: undefined,
    hint: undefined,
    tooltip: undefined,
    labelInfo: undefined,
    maxlength: undefined,
    minlength: undefined,
    errorMessages: undefined,
    hideDetails: true,
    column: undefined,
  }
)
const model = defineModel<string | null>()
const slots = useSlots()

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)
const tooltipVisible = ref(false)

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
const placeholderText = computed(() => props.placeholder || (props.label ? `輸入${props.label}` : '輸入'))
// 字數顯示在訊息區，有 counter 時訊息區必須保留
const computedHideDetails = computed(() => !props.errorMessages && !props.counter && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})

const focus = () => {
  if (props.tooltip || slots.default) tooltipVisible.value = true
  emit('focus', model.value)
}
const blur = () => {
  tooltipVisible.value = false
  const trimmed = model.value?.trim()
  if (!props.readonly && trimmed !== model.value) model.value = trimmed
  emit('blur', trimmed)
}
</script>

<template>
  <FieldWrap
    :label="label"
    :inline-label="inlineLabel && !invisibleLabel"
    :column="column"
    align="start"
    :style="{ '--field-text-top': textTop }"
  >
    <template v-if="label" #label>
      <div
        class="field-label-row label-regular"
        :class="{ 'field-label-row--inline': inlineLabel && !invisibleLabel, 'field-label-row--hidden': invisibleLabel }"
      >
        <BaseLabel :for="innerId" :label="label" :required="required" :invisible-label="invisibleLabel" />
        <InfoTooltip v-if="labelInfo" :text="labelInfo" />
      </div>
    </template>
    <div class="field-control">
      <TooltipBubble v-if="tooltip || slots.default" v-model="tooltipVisible" :tooltip="tooltip">
        <slot />
      </TooltipBubble>
      <VTextarea
        :id="innerId"
        v-model="model"
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :rows="rows"
        :auto-grow="autoGrow"
        :max-rows="maxRows"
        :counter="counter || undefined"
        :persistent-counter="counter"
        :maxlength="maxlength"
        :minlength="minlength"
        :disabled="disabled"
        :readonly="readonly"
        :clearable="clearable"
        :persistent-clear="clearable"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        :aria-required="required ? true : undefined"
        :aria-invalid="errorMessages ? true : undefined"
        :aria-describedby="describedBy"
        @focus="focus"
        @blur="blur"
      />
      <span v-if="unit" class="field-unit label-medium">{{ unit }}</span>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>
