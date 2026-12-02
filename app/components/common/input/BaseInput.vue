<script lang="ts" setup>
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldTextTop'

const emit = defineEmits<{
  (e: 'focus' | 'blur', value: number | string | null | undefined): void
  (e: 'toggle-append-inner'): void
}>()
const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    placeholder?: string
    type?: 'text' | 'number' | 'url' | 'password' | 'email' | 'tel' | 'datetime-local'
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    prependInnerIcon?: string
    appendInnerIcon?: string
    appendInnerIconLabel?: string
    unit?: string
    hint?: string
    tooltip?: string
    labelInfo?: string
    maxlength?: number
    minlength?: number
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
    inlineLabel?: boolean
    invisibleLabel?: boolean
    column?: string
  }>(),
  {
    id: undefined,
    label: undefined,
    placeholder: undefined,
    type: 'text',
    variant: 'outlined',
    density: 'compact',
    prependInnerIcon: undefined,
    appendInnerIcon: undefined,
    appendInnerIconLabel: undefined,
    unit: undefined,
    hint: undefined,
    tooltip: undefined,
    labelInfo: undefined,
    maxlength: undefined,
    minlength: undefined,
    max: undefined,
    min: undefined,
    autocomplete: 'off',
    hideSpinButtons: true,
    errorMessages: undefined,
    hideDetails: true,
    column: undefined,
  }
)
const model = defineModel<number | string | null>()
const slots = useSlots()

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)
const tooltipVisible = ref(false)

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
const placeholderText = computed(() => props.placeholder || (props.label ? `輸入${props.label}` : '輸入'))
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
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
  emit('blur', model.value)
}
const updateValue = () => {
  if (props.type !== 'number' || model.value === '' || model.value == null) return
  const value = Number(model.value)
  if (props.max !== undefined && value > props.max) model.value = props.max
  else if (props.min !== undefined && value < props.min) model.value = props.min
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
      <VTextField
        :id="innerId"
        v-model.trim="model"
        :placeholder="placeholderText"
        :type="type"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :prepend-inner-icon="prependInnerIcon"
        :maxlength="maxlength"
        :minlength="minlength"
        :max="max"
        :min="min"
        :autocomplete="autocomplete"
        :hide-spin-buttons="hideSpinButtons"
        :disabled="disabled"
        :readonly="readonly"
        :clearable="clearable"
        :persistent-clear="clearable"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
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
            class="input-icon-button"
            @click="emit('toggle-append-inner')"
          >
            <VIcon :icon="appendInnerIcon" size="1.25em" aria-hidden="true" />
          </button>
        </template>
        <template v-if="slots.append" #append>
          <slot name="append" />
        </template>
      </VTextField>
      <span v-if="unit" class="field-unit label-medium">{{ unit }}</span>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>

<style lang="scss" scoped>
/* 標籤列、單位、hint 等共用排版在 _field.scss（field-*） */
.input-icon-button {
  display: flex;
  align-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;

  /* 圖示顏色比照 Vuetify 清除圖示（.v-field__clearable）；只套在圖示，focus 外框維持原色 */
  .v-icon {
    opacity: var(--v-medium-emphasis-opacity);
  }

  &:focus-visible {
    outline: var(--focus-visible);
  }
}
</style>
