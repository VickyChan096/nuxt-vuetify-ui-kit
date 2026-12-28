<script lang="ts" setup>
import { VAutocomplete, VSelect } from 'vuetify/components'
import FieldControl from '@/components/common/form/FieldControl.vue'
import FieldLabel from '@/components/common/form/FieldLabel.vue'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldMetrics'

type SelectItem = { text: string | null; value: number | string | null }
type SelectValue = SelectItem['value'] | SelectItem['value'][]

defineOptions({ inheritAttrs: false })

const emit = defineEmits<{
  (e: 'focus' | 'blur', value: SelectValue | undefined): void
  (e: 'autocomplete-search', value: string): void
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
    component?: 'select' | 'autocomplete'
    placeholder?: string
    items?: SelectItem[]
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    prependInnerIcon?: string
    multiple?: boolean
    chips?: boolean
    allText?: string
    nullOption?: boolean
    nullText?: string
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
    component: 'select',
    placeholder: undefined,
    items: () => [],
    variant: 'outlined',
    density: 'compact',
    prependInnerIcon: undefined,
    allText: '全部',
    nullText: '全部',
    menuLocation: 'bottom',
    autocomplete: 'off',
    openOnClear: true,
    errorMessages: undefined,
    hideDetails: true,
    unit: undefined,
    hint: undefined,
  }
)
const model = defineModel<SelectValue>()
const slots = useSlots()
const attrs = useAttrs()
const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const inputAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'))
)

const componentMap = { select: VSelect, autocomplete: VAutocomplete }
const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const hasTooltip = computed(() => Boolean(props.tooltip || slots.default))
const tooltipVisible = ref(false)

const placeholderText = computed(() => props.placeholder || (props.label ? `選擇${props.label}` : '請選擇'))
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
const options = computed(() =>
  props.nullOption && !props.multiple ? [{ text: props.nullText, value: null }, ...props.items] : props.items
)
const selectedValues = computed(() => (Array.isArray(model.value) ? model.value : []))
const selectedCount = computed(() => selectedValues.value.length)
const allSelected = computed(
  () => props.items.length > 0 && props.items.every((item) => selectedValues.value.includes(item.value))
)
const othersText = computed(() =>
  !allSelected.value && selectedCount.value > 1 ? `(+${selectedCount.value - 1})` : ''
)

function focus() {
  if (hasTooltip.value) tooltipVisible.value = true
  emit('focus', model.value)
}

function blur() {
  tooltipVisible.value = false
  emit('blur', model.value)
}

function onMenuKeydown(event: KeyboardEvent) {
  if (!props.multiple || !event.isTrusted) return
  const menu = event.currentTarget as HTMLElement
  const selectAll = menu.querySelector<HTMLElement>('.select-all-item')
  const list = menu.querySelector<HTMLElement>('.v-list')
  if (!selectAll || !list) return
  const target = event.target as HTMLElement
  const option = target.closest('[aria-posinset]')
  const position = Number(option?.getAttribute('aria-posinset'))
  const isFirst = position === 1
  const isLast = Boolean(option) && position === Number(option?.getAttribute('aria-setsize'))
  const onSelectAll = selectAll.contains(target)

  let action: (() => void) | undefined
  if (event.key === 'Home' || (event.key === 'ArrowUp' && isFirst) || (event.key === 'ArrowDown' && isLast)) {
    action = () => {
      list.scrollTop = 0
      selectAll.focus()
    }
  } else if (onSelectAll && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    const key = event.key === 'ArrowDown' ? 'Home' : 'End'
    action = () => list.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  }
  if (!action) return
  event.preventDefault()
  event.stopPropagation()
  action()
}

function onMenuFocusin(event: FocusEvent) {
  const option = (event.target as HTMLElement).closest<HTMLElement>('[aria-posinset]')
  const selectAll = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('.select-all')
  if (!option || !selectAll) return
  requestAnimationFrame(() => {
    const list = selectAll.parentElement
    const hidden = selectAll.getBoundingClientRect().bottom - option.getBoundingClientRect().top
    if (list && hidden > 0) list.scrollTop -= hidden
  })
}

function toggleSelectAll() {
  model.value = allSelected.value ? [] : props.items.map((item) => item.value)
}

const menuProps = computed(() => ({
  location: props.menuLocation,
  contentProps: { onKeydownCapture: onMenuKeydown, onFocusin: onMenuFocusin },
}))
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
      <component
        :is="componentMap[component]"
        v-bind="inputAttrs"
        :id="innerId"
        v-model="modelValue"
        :items="options"
        item-title="text"
        item-value="value"
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :prepend-inner-icon="prependInnerIcon"
        :multiple="multiple"
        :chips="chips"
        :menu-props="menuProps"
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
        no-data-text="無資料"
        @focus="focus"
        @blur="blur"
        @update:search="emit('autocomplete-search', $event)"
      >
        <template v-if="multiple && items.length" #prepend-item>
          <div class="select-all">
            <VListItem class="select-all-item" :title="allText" :aria-selected="allSelected" @click="toggleSelectAll">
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
          </div>
        </template>
        <template v-if="multiple && !chips" #selection="{ internalItem, index }">
          <span v-if="index === 0" class="multiple-selection">
            <span class="multiple-selection-text">{{ allSelected ? allText : internalItem.title }}</span>
            <span v-if="othersText" class="option-others component-small-regular">{{ othersText }}</span>
          </span>
        </template>
      </component>
    </FieldControl>
  </FieldWrap>
</template>

<style scoped>
.select-all {
  position: sticky;
  top: -8px;
  margin-top: -8px;
  padding-top: 8px;
  z-index: 1;
  background: inherit;
}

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
  margin-inline-start: 4px;
  color: var(--color-text-secondary);
}
</style>
