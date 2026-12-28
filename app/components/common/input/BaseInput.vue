<script lang="ts" setup>
import FieldControl from '@/components/common/form/FieldControl.vue'
import FieldLabel from '@/components/common/form/FieldLabel.vue'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldMetrics'

defineOptions({ inheritAttrs: false })

const emit = defineEmits<{
  (e: 'focus' | 'blur', value: number | string | null | undefined): void
  (e: 'click:append-inner'): void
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
    type?: 'text' | 'number' | 'url' | 'password' | 'email' | 'tel' | 'datetime-local'
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    prependInnerIcon?: string
    appendInnerIcon?: string
    appendInnerIconLabel?: string
    maxlength?: number
    max?: number
    min?: number
    autocomplete?: string
    hideSpinButtons?: boolean
    required?: boolean
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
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
    type: 'text',
    variant: 'outlined',
    density: 'compact',
    prependInnerIcon: undefined,
    appendInnerIcon: undefined,
    appendInnerIconLabel: undefined,
    maxlength: undefined,
    max: undefined,
    min: undefined,
    autocomplete: 'off',
    hideSpinButtons: true,
    errorMessages: undefined,
    hideDetails: true,
    unit: undefined,
    hint: undefined,
  }
)
const model = defineModel<number | string | null>()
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

const placeholderText = computed(() => props.placeholder || (props.label ? `輸入${props.label}` : '輸入'))
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})

function focus() {
  if (hasTooltip.value) tooltipVisible.value = true
  emit('focus', model.value)
}

function blur() {
  tooltipVisible.value = false
  emit('blur', model.value)
}

function updateValue(value: number | string | null | undefined) {
  if (props.type !== 'number' || value === '' || value == null) return
  const number = Number(value)
  if (props.max !== undefined && number > props.max) model.value = props.max
  else if (props.min !== undefined && number < props.min) model.value = props.min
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
      <VTextField
        v-bind="inputAttrs"
        :id="innerId"
        v-model.trim="model"
        :placeholder="placeholderText"
        :type="type"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :prepend-inner-icon="prependInnerIcon"
        :maxlength="maxlength"
        :max="max"
        :min="min"
        :autocomplete="autocomplete"
        :hide-spin-buttons="hideSpinButtons"
        :disabled="disabled"
        :readonly="readonly"
        :clearable="clearable && !readonly && !disabled"
        :persistent-clear="clearable && !readonly && !disabled"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        :aria-required="required ? true : undefined"
        :aria-invalid="errorMessages ? true : undefined"
        :aria-describedby="describedBy"
        @focus="focus"
        @blur="blur"
        @update:model-value="updateValue"
      >
        <template v-if="appendInnerIcon" #append-inner>
          <button
            type="button"
            :aria-label="appendInnerIconLabel"
            :title="appendInnerIconLabel"
            :disabled="disabled"
            class="field-icon-button"
            @click="emit('click:append-inner')"
          >
            <VIcon :icon="appendInnerIcon" aria-hidden="true" />
          </button>
        </template>
      </VTextField>
    </FieldControl>
  </FieldWrap>
</template>
