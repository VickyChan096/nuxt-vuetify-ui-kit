<script lang="ts" setup>
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldTextTop'

/**
 * 可從選項挑選，也可直接輸入新內容的欄位。欄位參數與 BaseSelect 一致，差別：
 * - items 是文字陣列，v-model 就是欄位裡的文字；打字時即時更新，頭尾空白在離開欄位時去除
 * - 只支援單選；需要「顯示文字 / 值」分開或多選時改用 BaseSelect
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
    items?: string[]
    maxlength?: number
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    unit?: string
    hint?: string
    tooltip?: string
    labelInfo?: string
    menuLocation?: 'bottom' | 'top' | 'start' | 'end'
    autocomplete?: 'on' | 'off'
    required?: boolean
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
    openOnClear?: boolean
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
    items: () => [],
    maxlength: undefined,
    variant: 'outlined',
    density: 'compact',
    unit: undefined,
    hint: undefined,
    tooltip: undefined,
    labelInfo: undefined,
    menuLocation: 'bottom',
    autocomplete: 'off',
    openOnClear: true,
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
const placeholderText = computed(() => props.placeholder || (props.label ? `選擇或輸入${props.label}` : '請選擇或輸入'))
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})
const modelValue = computed(() => (model.value === '' ? null : model.value))

const focus = () => {
  if (props.tooltip || slots.default) tooltipVisible.value = true
  emit('focus', model.value)
}
const blur = () => {
  tooltipVisible.value = false
  emit('blur', model.value)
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
        :class="{
          'field-label-row--inline': inlineLabel && !invisibleLabel,
          'field-label-row--hidden': invisibleLabel,
        }"
      >
        <BaseLabel :for="innerId" :label="label" :required="required" :invisible-label="invisibleLabel" />
        <InfoTooltip v-if="labelInfo" :text="labelInfo" />
      </div>
    </template>
    <div class="field-control">
      <TooltipBubble v-if="tooltip || slots.default" v-model="tooltipVisible" :tooltip="tooltip">
        <slot />
      </TooltipBubble>
      <VCombobox
        :id="innerId"
        :model-value="modelValue"
        :items="items"
        :maxlength="maxlength"
        trim-values
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :menu-props="{ location: menuLocation }"
        :autocomplete="autocomplete"
        :disabled="disabled"
        :readonly="readonly"
        :clearable="clearable"
        :persistent-clear="clearable"
        :open-on-clear="openOnClear"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        :aria-invalid="errorMessages ? true : undefined"
        :aria-describedby="describedBy"
        @focus="focus"
        @blur="blur"
        @update:model-value="model = $event"
      />
      <span v-if="unit" class="field-unit label-medium">{{ unit }}</span>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>
