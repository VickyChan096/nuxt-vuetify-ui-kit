<script lang="ts" setup>
import FieldControl from '@/components/common/form/FieldControl.vue'
import FieldLabel from '@/components/common/form/FieldLabel.vue'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldMetrics'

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
    labelInfo?: string
    inlineLabel?: boolean
    invisibleLabel?: boolean
    column?: string
    tooltip?: string
    placeholder?: string
    items?: string[]
    maxlength?: number
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    menuLocation?: 'bottom' | 'top' | 'start' | 'end'
    autocomplete?: 'on' | 'off'
    required?: boolean
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
    openOnClear?: boolean
    errorMessages?: string | null
    hideDetails?: boolean
    unit?: string
    hint?: string
  }>(),
  {
    id: undefined,
    label: undefined,
    labelInfo: undefined,
    column: undefined,
    tooltip: undefined,
    placeholder: undefined,
    items: () => [],
    maxlength: undefined,
    variant: 'outlined',
    density: 'compact',
    menuLocation: 'bottom',
    autocomplete: 'off',
    openOnClear: true,
    errorMessages: undefined,
    hideDetails: true,
    unit: undefined,
    hint: undefined,
  }
)
const model = defineModel<string | null>()
const slots = useSlots()

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const hasTooltip = computed(() => Boolean(props.tooltip || slots.default))
const tooltipVisible = ref(false)

const placeholderText = computed(() => props.placeholder || (props.label ? `選擇或輸入${props.label}` : '請選擇或輸入'))
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})
const modelValue = computed(() => (model.value === '' ? null : model.value))

function focus() {
  if (hasTooltip.value) tooltipVisible.value = true
  emit('focus', model.value)
}

function blur() {
  tooltipVisible.value = false
  emit('blur', model.value)
}
</script>

<template>
  <FieldWrap
    :label="label"
    :inline-label="inlineLabel && !invisibleLabel"
    :column="column"
    :style="{ '--field-text-top': textTop }"
  >
    <template v-if="label" #label>
      <FieldLabel
        :for="innerId"
        :label="label"
        :required="required"
        :inline="inlineLabel"
        :invisible="invisibleLabel"
        :info="labelInfo"
      />
    </template>
    <FieldControl :unit="unit" :hint="hint" :hint-id="hintId">
      <TooltipBubble v-if="hasTooltip" v-model="tooltipVisible" :tooltip="tooltip">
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
        :clearable="clearable && !readonly && !disabled"
        :persistent-clear="clearable && !readonly && !disabled"
        :open-on-clear="openOnClear"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        :aria-required="required ? true : undefined"
        :aria-invalid="errorMessages ? true : undefined"
        :aria-describedby="describedBy"
        @focus="focus"
        @blur="blur"
        @update:model-value="model = $event"
      />
    </FieldControl>
  </FieldWrap>
</template>
