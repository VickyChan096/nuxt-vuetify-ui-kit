<script lang="ts" setup>
import './flatpickrLocalize'
import 'flatpickr/dist/flatpickr.css'
import 'flatpickr/dist/plugins/monthSelect/style.css'
import flatpickr from 'flatpickr'
import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect/index.js'
import FieldControl from '@/components/common/form/FieldControl.vue'
import FieldLabel from '@/components/common/form/FieldLabel.vue'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldMetrics'
import {
  type DateKind,
  ROC_OFFSET,
  formatDateLabel,
  formatDateText,
  fromModelText,
  parseDateText,
  toModelText,
  toNativeText,
} from '@/utils/common/date/dateText'

type DateValue = string | string[] | null
type DateRule = string | Date | ((date: Date) => boolean)

const emit = defineEmits<{
  (e: 'focus' | 'blur', value: DateValue | undefined): void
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
    mode?: 'single' | 'multiple' | 'range'
    useRocYear?: boolean
    minDate?: string | null
    maxDate?: string | null
    enable?: DateRule[]
    disable?: DateRule[]
    enableTime?: boolean
    monthPlugin?: boolean
    nativeOnMobile?: boolean
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    prependInnerIcon?: string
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
    mode: 'single',
    minDate: undefined,
    maxDate: undefined,
    enable: undefined,
    disable: undefined,
    variant: 'outlined',
    density: 'compact',
    prependInnerIcon: undefined,
    errorMessages: undefined,
    hideDetails: true,
    unit: undefined,
    hint: undefined,
  }
)
const model = defineModel<DateValue>()
const slots = useSlots()

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)

const isEditable = computed(() => !props.disabled && !props.readonly)
const isTouch = ref(false)
const useNative = computed(
  () =>
    props.nativeOnMobile &&
    isTouch.value &&
    props.mode === 'single' &&
    !props.enable &&
    !props.disable &&
    !props.useRocYear &&
    isEditable.value
)
const textId = computed(() => (useNative.value ? `${innerId.value}-text` : innerId.value))

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const hasTooltip = computed(() => Boolean(props.tooltip || slots.default))
const tooltipVisible = ref(false)
const isFocused = ref(false)

const kind = computed<DateKind>(() => {
  if (props.monthPlugin) return 'month'
  return props.enableTime ? 'datetime' : 'date'
})
const placeholderText = computed(() => {
  if (props.placeholder) return props.placeholder
  const year = props.useRocYear ? '民國年' : '年'
  const format = { date: `${year}/月/日`, month: `${year}/月`, datetime: `${year}/月/日 時:分` }[kind.value]
  return props.mode === 'range' ? `${format} 至 ${format}` : format
})
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${textId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})

const separator = computed(() => (props.mode === 'range' ? ' 至 ' : ', '))
const emptyValue = computed(() => (props.mode === 'multiple' ? [] : null))
const min = computed(
  () => fromModelText(props.minDate, kind.value) ?? (props.useRocYear ? new Date(1912, 0, 1) : undefined)
)
const max = computed(() => {
  const date = fromModelText(props.maxDate, kind.value)
  if (date && kind.value === 'datetime' && !date.getHours() && !date.getMinutes()) date.setHours(23, 59)
  return date
})
const toDates = (value: DateValue | undefined) =>
  (Array.isArray(value) ? value : [value])
    .map((item) => fromModelText(item, kind.value))
    .filter((date) => date !== undefined)
const dates = computed(() => toDates(model.value))

const toText = (values: Date[]) =>
  values.map((date) => formatDateText(date, kind.value, props.useRocYear)).join(separator.value)
const displayText = computed(() => toText(dates.value))
const text = ref<string | null>(displayText.value)

const inputRef = shallowRef<HTMLInputElement | null>(null)
const flatpickrInstance = shallowRef<flatpickr.Instance | null>(null)

const timesOf = (values: Date[]) =>
  values
    .map((date) => date.getTime())
    .toSorted((a, b) => a - b)
    .join()

function showDates(values: Date[]) {
  const instance = flatpickrInstance.value
  if (instance && timesOf(values) !== timesOf(instance.selectedDates)) instance.setDate(values, false)
  text.value = toText(values)
  if (inputRef.value) inputRef.value.value = text.value
}
watch(displayText, () => showDates(dates.value))

function setDates(values: Date[]) {
  const sorted = values.toSorted((a, b) => a.getTime() - b.getTime())
  const result = sorted.map(toModelText)
  model.value = props.mode === 'single' ? (result[0] ?? null) : result.length ? result : emptyValue.value
  showDates(sorted)
}

const toRules = (rules: DateRule[]) =>
  rules
    .map((rule) => (typeof rule === 'string' ? fromModelText(rule, 'date') : rule))
    .filter((rule) => rule !== undefined)
const enabledRules = computed(() => toRules(props.enable ?? [() => true]))
const disabledRules = computed(() => toRules(props.disable ?? []))

function isSameDate(a: Date, b: Date) {
  if (kind.value !== 'month') return a.toDateString() === b.toDateString()
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

const matchesRule = (rules: ReturnType<typeof toRules>, date: Date) =>
  rules.some((rule) => (typeof rule === 'function' ? rule(date) : isSameDate(rule, date)))
const isSelectable = (date: Date) => matchesRule(enabledRules.value, date) && !matchesRule(disabledRules.value, date)

function isAllowed(date: Date) {
  if ((min.value && date < min.value) || (max.value && date > max.value)) return false
  return isSelectable(date)
}

function parseText(value: string) {
  const separators = { single: undefined, range: /\s*[至~]\s*/, multiple: /\s*[,，、]\s*/ }[props.mode]
  const parts = separators ? value.split(separators) : [value]
  if (props.mode === 'range' && parts.length !== 2) return undefined
  const parsed = parts
    .map((part) => parseDateText(part, kind.value, props.useRocYear))
    .filter((date) => date !== undefined)
  return parsed.length === parts.length && parsed.every(isAllowed) ? parsed : undefined
}

function commitText() {
  if (props.readonly) return
  const value = text.value?.trim() ?? ''
  if (value === displayText.value) return
  if (!value) {
    model.value = emptyValue.value
    return
  }
  const parsed = parseText(value)
  if (parsed) setDates(parsed)
  else showDates(dates.value)
}

let isSyncing = false

function closeAfterMonth(values: Date[]) {
  const instance = flatpickrInstance.value
  if (!instance?.calendarContainer.contains(document.activeElement)) return
  if (props.mode === 'multiple' || (props.mode === 'range' && values.length !== 2)) return
  inputRef.value?.focus()
  instance.close()
}

function pickDates(values: Date[]) {
  if (isSyncing) return
  if (props.monthPlugin) closeAfterMonth(values)
  if (timesOf(values) === timesOf(dates.value)) return
  if (props.mode !== 'multiple' && !values.length) {
    nextTick(() => showDates(dates.value))
    return
  }
  if (props.mode === 'range' && values.length !== 2) return
  setDates(values)
}

function onCalendarClose(selected: Date[]) {
  const isHalfRange = props.mode === 'range' && selected.length === 1
  nextTick(() => {
    if (isHalfRange || (text.value ?? '') === displayText.value) showDates(dates.value)
  })
}

function keepNativeKeys(element: HTMLElement) {
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' && event.key !== 'Tab') event.stopPropagation()
  })
}

function createYearProxy(instance: flatpickr.Instance) {
  const original = instance.currentYearElement
  const wrapper = original.parentElement
  const proxy = original.cloneNode() as HTMLInputElement
  if (!wrapper) return
  const offset = props.useRocYear ? ROC_OFFSET : 0
  function showYear() {
    proxy.value = String(instance.currentYear - offset)
    proxy.min = min.value ? String(min.value.getFullYear() - offset) : ''
    proxy.max = max.value ? String(max.value.getFullYear() - offset) : ''
    proxy.disabled = original.disabled
  }

  proxy.tabIndex = 0
  proxy.addEventListener('input', () => {
    const year = Number(proxy.value) + offset
    if (Number.isInteger(year) && year >= 1000 && Number(proxy.value) > 0) instance.changeYear(year)
  })
  proxy.addEventListener('blur', showYear)
  keepNativeKeys(proxy)
  original.replaceWith(proxy)
  if (props.useRocYear) {
    const era = document.createElement('span')
    era.className = 'calendar-era'
    era.textContent = '民國'
    wrapper.before(era)
    proxy.setAttribute('aria-label', '民國年份')
  }
  instance.config.onYearChange.push(showYear)
  instance.config.onOpen.push(showYear)
  showYear()
}

function refreshMonths(instance: flatpickr.Instance) {
  const [start, end] = props.mode === 'range' ? instance.selectedDates : []
  instance.calendarContainer.querySelectorAll('.flatpickr-monthSelect-month').forEach((element, index) => {
    const month = new Date(instance.currentYear, index, 1)
    const isSelected = instance.selectedDates.some((date) => date.getTime() === month.getTime())
    element.classList.toggle('selected', isSelected)
    element.classList.toggle('startRange', month.getTime() === start?.getTime())
    element.classList.toggle('endRange', month.getTime() === end?.getTime())
    element.classList.toggle('inRange', Boolean(start && end && month > start && month < end))
    element.classList.toggle('flatpickr-disabled', !isAllowed(month))
  })
}

function toggleMonth(event: Event) {
  const instance = flatpickrInstance.value
  if (!instance || !(event.target instanceof Element)) return
  if (event instanceof KeyboardEvent && event.key !== 'Enter') return
  const element = event.target.closest('.flatpickr-monthSelect-month')
  if (!element) return
  event.preventDefault()
  event.stopPropagation()
  if (element.matches('.flatpickr-disabled')) return

  const index = [...instance.calendarContainer.querySelectorAll('.flatpickr-monthSelect-month')].indexOf(element)
  const month = new Date(instance.currentYear, index, 1)
  const others = instance.selectedDates.filter((date) => date.getTime() !== month.getTime())
  const isSelected = others.length < instance.selectedDates.length
  instance.selectedDates = isSelected ? others : [...others, month]
  setDates(instance.selectedDates)
  refreshMonths(instance)
}

function positionInDialog(instance: flatpickr.Instance, container: Element) {
  const field = instance.input.getBoundingClientRect()
  const parent = container.getBoundingClientRect()
  const calendar = instance.calendarContainer
  const { offsetWidth: width, offsetHeight: height } = calendar
  const fitsBelow = field.bottom + height + 2 <= window.innerHeight || field.top < height
  const top = fitsBelow ? field.bottom + 2 : field.top - height - 2
  const left = Math.max(0, Math.min(field.left, window.innerWidth - width))
  calendar.style.top = `${top - parent.top + container.scrollTop}px`
  calendar.style.left = `${left - parent.left + container.scrollLeft}px`
}

function createFlatpickr() {
  const input = document.getElementById(textId.value)
  if (!(input instanceof HTMLInputElement)) return
  inputRef.value = input
  if (useNative.value) return
  const field = input.closest<HTMLElement>('.v-field')
  const dialog = input.closest<HTMLElement>('.v-overlay__content')
  const ariaDateFormat = 'label'

  flatpickrInstance.value = flatpickr(input, {
    allowInput: true,
    disableMobile: true,
    clickOpens: !props.readonly,
    mode: props.mode,
    defaultDate: dates.value,
    minDate: min.value,
    maxDate: max.value,
    enable: [isSelectable],
    enableTime: props.enableTime,
    time_24hr: true,
    defaultHour: 0,
    ariaDateFormat,
    ignoredFocusElements: field ? [field] : [],
    ...(dialog && { appendTo: dialog, position: (instance: flatpickr.Instance) => positionInDialog(instance, dialog) }),
    errorHandler: () => {},
    parseDate: (value) => parseDateText(value, kind.value, props.useRocYear) ?? new Date(NaN),
    formatDate: (date, format) =>
      (format === ariaDateFormat ? formatDateLabel : formatDateText)(date, kind.value, props.useRocYear),
    plugins: props.monthPlugin ? [monthSelectPlugin({ dateFormat: 'Y/m' })] : [],
    onReady: (_dates, _text, instance) => {
      instance.calendarContainer.classList.add('base-calendar')
      createYearProxy(instance)
      if (!props.monthPlugin) {
        instance.monthsDropdownContainer.tabIndex = 0
        keepNativeKeys(instance.monthsDropdownContainer)
      } else if (props.mode === 'multiple') {
        instance.calendarContainer.addEventListener('click', toggleMonth, true)
        instance.calendarContainer.addEventListener('keydown', toggleMonth, true)
      }
      instance.calendarContainer.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') event.stopPropagation()
      })
    },
    onOpen: (_dates, _text, instance) => refreshMonths(instance),
    onYearChange: (_dates, _text, instance) => refreshMonths(instance),
    onValueUpdate: pickDates,
    onClose: onCalendarClose,
  })
  input.readOnly = props.readonly
  showDates(dates.value)
}

function destroyFlatpickr() {
  flatpickrInstance.value?.destroy()
  flatpickrInstance.value = null
}

function commitTime(event: PointerEvent) {
  const calendar = flatpickrInstance.value?.calendarContainer
  const active = document.activeElement
  if (!calendar || !(active instanceof HTMLElement) || !(event.target instanceof Node)) return
  if (active.closest('.flatpickr-time') && calendar.contains(active) && !calendar.contains(event.target)) active.blur()
}

function openCalendar() {
  if (isEditable.value) flatpickrInstance.value?.open()
}

function focusCalendar() {
  openCalendar()
  const instance = flatpickrInstance.value
  if (!instance?.isOpen) return
  const days = '.flatpickr-day:not(.prevMonthDay, .nextMonthDay), .flatpickr-monthSelect-month'
  const enabled = [...instance.calendarContainer.querySelectorAll<HTMLElement>(days)].filter(
    (day) => !day.matches('.flatpickr-disabled')
  )
  const target =
    enabled.find((day) => day.matches('.selected')) ?? enabled.find((day) => day.matches('.today')) ?? enabled[0]
  target?.focus()
}

function focus() {
  if (hasTooltip.value) tooltipVisible.value = true
  emit('focus', model.value)
}

function blur() {
  tooltipVisible.value = false
  commitText()
  emit('blur', model.value)
}

function enter(event: KeyboardEvent) {
  if (flatpickrInstance.value?.isOpen || (text.value ?? '') !== displayText.value) event.preventDefault()
  event.stopImmediatePropagation()
  commitText()
  flatpickrInstance.value?.close()
}

function escape(event: KeyboardEvent) {
  if (!flatpickrInstance.value?.isOpen) return
  event.stopPropagation()
  flatpickrInstance.value.close()
}

function clear() {
  model.value = emptyValue.value
  nextTick(() => {
    flatpickrInstance.value?.close()
    if (useNative.value) inputRef.value?.blur()
  })
}

const nativeTypes: Record<DateKind, string> = { date: 'date', month: 'month', datetime: 'datetime-local' }
const nativeValue = computed(() => toNativeText(dates.value[0], kind.value) ?? '')

function changeNative(event: Event) {
  if (!(event.target instanceof HTMLInputElement)) return
  const { value } = event.target
  if (!value) {
    model.value = emptyValue.value
    return
  }
  if (Number.parseInt(value) < 1000) return
  const date = fromModelText(value, kind.value)
  if (date && isAllowed(date)) setDates([date])
}

function blurNative(event: FocusEvent) {
  if (event.target instanceof HTMLInputElement) event.target.value = nativeValue.value
  isFocused.value = false
  blur()
}

function focusNative() {
  isFocused.value = true
  focus()
}

onMounted(() => {
  createFlatpickr()
  isTouch.value = window.matchMedia('(pointer: coarse)').matches
  document.addEventListener('pointerdown', commitTime, true)
})
onBeforeUnmount(() => {
  destroyFlatpickr()
  document.removeEventListener('pointerdown', commitTime, true)
})

watch(
  [() => props.mode, kind, () => props.useRocYear, () => props.readonly, useNative],
  () => {
    destroyFlatpickr()
    createFlatpickr()
  },
  { flush: 'post' }
)
watch([min, max, enabledRules, disabledRules], () => {
  const instance = flatpickrInstance.value
  if (!instance) return
  isSyncing = true
  instance.set('minDate', min.value)
  instance.set('maxDate', max.value)
  instance.set('enable', [isSelectable])
  isSyncing = false
  showDates(dates.value)
})

defineExpose({
  input: inputRef,
  flatpickr: flatpickrInstance,
})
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
      <VTextField
        :id="textId"
        v-model="text"
        v-model:focused="isFocused"
        :class="{ 'native-field': useNative }"
        :inputmode="isTouch ? 'none' : undefined"
        :tabindex="useNative ? -1 : undefined"
        :aria-hidden="useNative ? true : undefined"
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        :prepend-inner-icon="prependInnerIcon"
        autocomplete="off"
        :disabled="disabled"
        :readonly="readonly"
        :clearable="clearable && isEditable"
        :persistent-clear="clearable && isEditable"
        :error-messages="errorMessages"
        :hide-details="computedHideDetails"
        :aria-required="required ? true : undefined"
        :aria-invalid="errorMessages ? true : undefined"
        :aria-describedby="describedBy"
        @focus="focus"
        @blur="blur"
        @keydown.enter.capture="enter"
        @keydown.esc="escape"
        @keydown.down.prevent="focusCalendar"
        @click:clear="clear"
      >
        <template #append-inner>
          <button
            type="button"
            :aria-label="`開啟${label ?? ''}月曆`"
            :disabled="!isEditable"
            :tabindex="useNative ? -1 : undefined"
            :aria-hidden="useNative ? true : undefined"
            class="field-icon-button"
            @click="openCalendar"
          >
            <VIcon icon="mdi:calendar-month" aria-hidden="true" />
          </button>
          <input
            v-if="useNative"
            :id="innerId"
            class="native-input"
            :type="nativeTypes[kind]"
            :value="nativeValue"
            :min="toNativeText(min, kind)"
            :max="toNativeText(max, kind)"
            :aria-label="label"
            :aria-required="required ? true : undefined"
            :aria-invalid="errorMessages ? true : undefined"
            :aria-describedby="describedBy"
            @mousedown.stop
            @change="changeNative"
            @focus="focusNative"
            @blur="blurNative"
          />
        </template>
      </VTextField>
    </FieldControl>
  </FieldWrap>
</template>

<style scoped>
.native-input {
  position: absolute;
  inset: 0;
  z-index: 1;
  inline-size: 100%;
  block-size: 100%;
  min-inline-size: 0;
  opacity: 0;
  appearance: none;
  font-size: 16px;
  cursor: pointer;
}

.native-field :deep(.v-field__clearable) {
  position: relative;
  z-index: 2;
}
</style>
