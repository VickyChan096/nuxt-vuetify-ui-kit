<script lang="ts" setup>
import FieldControl from '@/components/common/form/FieldControl.vue'
import FieldLabel from '@/components/common/form/FieldLabel.vue'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldMetrics'

defineOptions({ inheritAttrs: false })

const emit = defineEmits<{
  (e: 'focus' | 'blur', value: string | null | undefined): void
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
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    prependInnerIcon?: string
    appendInnerIcon?: string
    appendInnerIconLabel?: string
    rows?: number
    autoGrow?: boolean
    maxRows?: number
    counter?: boolean
    maxlength?: number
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
    variant: 'outlined',
    density: 'compact',
    prependInnerIcon: undefined,
    appendInnerIcon: undefined,
    appendInnerIconLabel: undefined,
    rows: 5,
    maxRows: undefined,
    maxlength: undefined,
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
const counterId = computed(() => `${innerId.value}-counter`)

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const hasTooltip = computed(() => Boolean(props.tooltip || slots.default))
const tooltipVisible = ref(false)

const placeholderText = computed(() => props.placeholder || (props.label ? `輸入${props.label}` : '輸入'))
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
const counterText = computed(() => {
  if (!props.counter) return undefined
  const length = model.value?.length ?? 0
  return props.maxlength ? `${length} / ${props.maxlength}` : String(length)
})
const counterWithHint = computed(() => Boolean(props.hint))
const counterInDetails = computed(() => Boolean(counterText.value) && !counterWithHint.value)
const computedHideDetails = computed(() => !props.errorMessages && !counterInDetails.value && props.hideDetails)
const describedBy = computed(() => {
  const ids = [
    props.errorMessages ? `${innerId.value}-messages` : undefined,
    props.hint ? hintId.value : undefined,
    props.counter && !(props.errorMessages && counterInDetails.value) ? counterId.value : undefined,
  ]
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
      <template v-if="counterText && counterWithHint" #hint-end>
        <span :id="counterId" class="field-counter">{{ counterText }}</span>
      </template>
      <TooltipBubble v-if="hasTooltip" v-model="tooltipVisible" :tooltip="tooltip">
        <slot />
      </TooltipBubble>
      <VTextarea
        v-bind="inputAttrs"
        :id="innerId"
        v-model="model"
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :prepend-inner-icon="prependInnerIcon"
        :rows="rows"
        :auto-grow="autoGrow"
        :max-rows="maxRows"
        :maxlength="maxlength"
        :disabled="disabled"
        :readonly="readonly"
        :clearable="clearable && !readonly && !disabled"
        :persistent-clear="clearable && !readonly && !disabled"
        :no-resize="disabled || readonly"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        :aria-required="required ? true : undefined"
        :aria-invalid="errorMessages ? true : undefined"
        :aria-describedby="describedBy"
        @focus="focus"
        @blur="blur"
      >
        <template v-if="counterInDetails" #details>
          <span :id="counterId" class="field-counter component-small-regular">{{ counterText }}</span>
        </template>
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
      </VTextarea>
    </FieldControl>
  </FieldWrap>
</template>

<style scoped>
.field-counter {
  flex: none;
  margin-inline-start: auto;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.v-input__details .field-counter {
  align-self: flex-start;
  padding-inline-start: 1rem;
}
</style>
