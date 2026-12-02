<script lang="ts" setup>
import type { ComponentPublicInstance } from 'vue'
import { VAutocomplete, VSelect } from 'vuetify/components'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldTextTop'

type SelectValue = number[] | string[] | boolean[] | number | string | null
type SelectItem = { text: string | null; value: number | string | null }

const emit = defineEmits<{
  (e: 'focus' | 'blur', value: SelectValue | undefined): void
  (e: 'autocomplete-search', value: string): void
}>()
const props = withDefaults(
  defineProps<{
    component?: 'select' | 'autocomplete'
    id?: string
    label?: string
    placeholder?: string
    items?: SelectItem[]
    itemTitle?: string
    itemValue?: string
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    multiple?: boolean
    chips?: boolean
    allText?: string
    nullOption?: boolean
    nullText?: string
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
    component: 'select',
    id: undefined,
    label: undefined,
    placeholder: undefined,
    items: () => [],
    itemTitle: 'text',
    itemValue: 'value',
    variant: 'outlined',
    density: 'compact',
    allText: '全部',
    nullText: '全部',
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
const model = defineModel<SelectValue>()
const slots = useSlots()

const componentMap = { select: VSelect, autocomplete: VAutocomplete }
const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)
const tooltipVisible = ref(false)

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
const placeholderText = computed(() => props.placeholder || (props.label ? `選擇${props.label}` : '請選擇'))
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})
const modelValue = computed(() => (model.value === '' ? null : model.value))
const options = computed(() => (props.nullOption ? [{ text: props.nullText, value: null }, ...props.items] : props.items))
const selectedCount = computed(() => (Array.isArray(model.value) ? model.value.length : 0))
const allSelected = computed(() => selectedCount.value > 0 && selectedCount.value === props.items.length)

const focus = () => {
  if (props.tooltip || slots.default) tooltipVisible.value = true
  emit('focus', model.value)
}
const blur = () => {
  tooltipVisible.value = false
  emit('blur', model.value)
}
const toggleSelectAll = () => {
  model.value = allSelected.value ? [] : (props.items.map((item) => item.value) as number[] | string[])
}

// Vuetify 內藏的原生 select 沒有標題，a11y 檢測會判定缺 label
const selectRef = ref<ComponentPublicInstance | null>(null)
const nativeSelectLabel = computed(() => props.label || placeholderText.value)
const labelNativeSelect = () => {
  const select = (selectRef.value?.$el as HTMLElement | undefined)?.querySelector('select[hidden]')
  if (select) select.setAttribute('aria-label', nativeSelectLabel.value)
}
onMounted(labelNativeSelect)
watch(nativeSelectLabel, labelNativeSelect, { flush: 'post' })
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
      <component
        :is="componentMap[component]"
        :id="innerId"
        ref="selectRef"
        :model-value="modelValue"
        :items="options"
        :item-title="itemTitle"
        :item-value="itemValue"
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :multiple="multiple"
        :chips="chips"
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
        no-data-text="無資料"
        @focus="focus"
        @blur="blur"
        @update:model-value="model = $event"
        @update:search="emit('autocomplete-search', $event)"
      >
        <template v-if="multiple && items.length" #prepend-item>
          <VListItem :title="allText" @click="toggleSelectAll">
            <template #prepend>
              <VCheckboxBtn
                :model-value="allSelected"
                :indeterminate="selectedCount > 0 && !allSelected"
                tabindex="-1"
                color="primary"
              />
            </template>
          </VListItem>
          <VDivider />
        </template>
        <template v-if="multiple && !chips" #selection="{ internalItem, index }">
          <template v-if="index === 0">
            <span v-if="allSelected" class="multiple-selection">
              <span class="multiple-selection-text">{{ allText }}</span>
            </span>
            <span v-else class="multiple-selection">
              <span class="multiple-selection-text">{{ internalItem.title }}</span>
              <span v-if="selectedCount > 1" class="option-others">(+{{ selectedCount - 1 }})</span>
            </span>
          </template>
        </template>
      </component>
      <span v-if="unit" class="field-unit label-medium">{{ unit }}</span>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>

<style scoped>
/* 標籤列、單位、hint 等共用排版在 _field.scss（field-*） */
/* 多選的自訂顯示：選項文字超出以 … 呈現（比照 Vuetify 的 .v-select__selection-text），（+n）固定顯示 */
.multiple-selection {
  display: flex;
  align-items: baseline;
  min-width: 0;
}

.multiple-selection-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.option-others {
  flex: none;
  /* 比照國家公園：小一級字，前面留一個空白的距離；顏色用次要文字色，確保對比度 */
  margin-inline-start: 0.25rem;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}
</style>
