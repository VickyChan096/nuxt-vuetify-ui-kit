<script lang="ts" setup>
import FieldControl from '@/components/common/form/FieldControl.vue'
import FieldLabel from '@/components/common/form/FieldLabel.vue'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldMetrics'

defineOptions({ inheritAttrs: false })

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
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    prependInnerIcon?: string
    maxlength?: number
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
    variant: 'outlined',
    density: 'compact',
    prependInnerIcon: undefined,
    maxlength: undefined,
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
const attrs = useAttrs()
const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const inputAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'))
)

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
const modelValue = computed({
  get: () => (model.value === '' ? null : model.value),
  set: (value) => (model.value = value),
})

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
    v-bind="rootAttrs"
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
        v-bind="inputAttrs"
        :id="innerId"
        v-model="modelValue"
        :items="items"
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :prepend-inner-icon="prependInnerIcon"
        :maxlength="maxlength"
        trim-values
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
      />
    </FieldControl>
  </FieldWrap>
</template>
