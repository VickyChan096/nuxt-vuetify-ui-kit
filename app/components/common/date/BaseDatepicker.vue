<script lang="ts" setup>
import './flatpickrLocalize'
import 'flatpickr/dist/flatpickr.css'
import 'flatpickr/dist/plugins/monthSelect/style.css'
import flatpickr from 'flatpickr'
import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect/index.js'
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldTextTop'
import {
  type DateKind,
  ROC_OFFSET,
  formatDateLabel,
  formatDateText,
  fromModelText,
  parseDateText,
  toModelText,
} from '@/utils/common/date/dateText'

type DateValue = string | string[] | null

/**
 * 日期欄位，可打字也可從月曆（flatpickr）選。欄位參數與 BaseInput 一致，另有：
 * - mode：single（預設）v-model 為字串；range 為 [起, 迄]，選完兩個日期才更新；multiple 為多個日期
 * - use-roc-year：欄位與月曆以民國年顯示、輸入（v-model 仍為西元）
 * - min-date、max-date：可選範圍（含當天）；enable：只開放指定的日期
 * - enable-time：加上時間；month-plugin：只選月份（v-model 為該月 1 日）
 * v-model 為含時區的 ISO 字串（2026-01-10T00:00:00+08:00），傳入 2026-01-10 也可以。
 * 打字在離開欄位或按 Enter 時套用；格式不對或超出範圍會還原成原本的值。
 * 驗證由頁面負責，錯誤用 error-messages 傳入。
 */
const emit = defineEmits<{
  (e: 'focus' | 'blur', value: DateValue | undefined): void
}>()
const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    placeholder?: string
    unit?: string
    mode?: 'single' | 'multiple' | 'range'
    useRocYear?: boolean
    minDate?: string | null
    maxDate?: string | null
    enable?: (string | Date | ((date: Date) => boolean))[]
    enableTime?: boolean
    monthPlugin?: boolean
    variant?: 'outlined' | 'underlined'
    density?: 'compact' | 'comfortable' | 'default'
    hint?: string
    tooltip?: string
    labelInfo?: string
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
    unit: undefined,
    mode: 'single',
    minDate: undefined,
    maxDate: undefined,
    enable: undefined,
    variant: 'outlined',
    density: 'compact',
    hint: undefined,
    tooltip: undefined,
    labelInfo: undefined,
    errorMessages: undefined,
    hideDetails: true,
    column: undefined,
  }
)
const model = defineModel<DateValue>()
const slots = useSlots()

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)
const tooltipVisible = ref(false)

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const computedDensity = computed(() => fieldDensity(props.variant, props.density))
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
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})

// ── 值與顯示文字 ──
const separator = computed(() => (props.mode === 'range' ? ' 至 ' : ', '))
const emptyValue = computed(() => (props.mode === 'multiple' ? [] : null))
// 民國模式沒有指定下限時從民國元年開始，月曆才不會出現 0 或負的年份
const min = computed(
  () => fromModelText(props.minDate, kind.value) ?? (props.useRocYear ? new Date(1912, 0, 1) : undefined)
)
const max = computed(() => {
  const date = fromModelText(props.maxDate, kind.value)
  // 可選時間的欄位，上限沒有指定時間時開放到當天最後一分鐘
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

/** 把日期顯示到輸入框與月曆 */
function showDates(values: Date[]) {
  const instance = flatpickrInstance.value
  if (instance && timesOf(values) !== timesOf(instance.selectedDates)) instance.setDate(values, false)
  text.value = toText(values)
  // flatpickr 會直接改輸入框的文字（例如超出範圍時清空），這裡一併蓋回
  if (inputRef.value) inputRef.value.value = text.value
}
watch(displayText, () => showDates(dates.value))

function setDates(values: Date[]) {
  const sorted = values.toSorted((a, b) => a.getTime() - b.getTime())
  const result = sorted.map(toModelText)
  model.value = props.mode === 'single' ? (result[0] ?? null) : result.length ? result : emptyValue.value
  showDates(sorted)
}

// enable 的字串（2026-01-10）轉成當地日期
const enabledRules = computed(() =>
  (props.enable ?? [() => true])
    .map((rule) => (typeof rule === 'string' ? fromModelText(rule, 'date') : rule))
    .filter((rule) => rule !== undefined)
)

function isAllowed(date: Date) {
  if ((min.value && date < min.value) || (max.value && date > max.value)) return false
  return enabledRules.value.some((rule) =>
    typeof rule === 'function' ? rule(date) : rule.toDateString() === date.toDateString()
  )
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

// ── 月曆（flatpickr）──
// 由程式更新 flatpickr 設定時，忽略它觸發的事件，避免改到 v-model
let isSyncing = false

// 只選月份的外掛選完後不會把焦點還給輸入框，用鍵盤選也不會關閉，這裡補上
function closeAfterMonth(values: Date[]) {
  const instance = flatpickrInstance.value
  if (!instance?.calendarContainer.contains(document.activeElement)) return
  if (props.mode === 'multiple' || (props.mode === 'range' && values.length !== 2)) return
  inputRef.value?.focus()
  instance.close()
}

// 使用者在月曆上選了日期
function pickDates(values: Date[]) {
  if (isSyncing) return
  if (props.monthPlugin) closeAfterMonth(values)
  if (timesOf(values) === timesOf(dates.value)) return
  if (props.mode !== 'multiple' && !values.length) {
    // 不是使用者選的：flatpickr 重新解析輸入框時把超出範圍的值清掉，還原
    nextTick(() => showDates(dates.value))
    return
  }
  // 區間要選完兩天才更新
  if (props.mode === 'range' && values.length !== 2) return
  setDates(values)
}

function onCalendarClose(selected: Date[]) {
  const isHalfRange = props.mode === 'range' && selected.length === 1
  nextTick(() => {
    // 還沒套用的文字留給 blur 處理
    if (isHalfRange || (text.value ?? '') === displayText.value) showDates(dates.value)
  })
}

/**
 * 用自己的輸入框取代 flatpickr 的年份輸入框，才能以民國年顯示與輸入。
 * 輸入框留在原本的外框裡，上下箭頭仍由 flatpickr 處理
 */
function createYearProxy(instance: flatpickr.Instance) {
  const original = instance.currentYearElement
  const wrapper = original.parentElement
  const proxy = original.cloneNode()
  if (!wrapper || !(proxy instanceof HTMLInputElement)) return
  const offset = props.useRocYear ? ROC_OFFSET : 0
  const showYear = () => {
    proxy.value = String(instance.currentYear - offset)
    proxy.min = min.value ? String(min.value.getFullYear() - offset) : ''
    proxy.max = max.value ? String(max.value.getFullYear() - offset) : ''
    proxy.disabled = original.disabled
  }

  proxy.tabIndex = 0
  proxy.addEventListener('input', () => {
    const year = Number(proxy.value) + offset
    // 西元年要打滿四位數才跳轉，避免打到一半跳到西元 1 年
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

// flatpickr 會攔截月曆內所有方向鍵；年份、月份欄位保留瀏覽器原本的操作
function keepNativeKeys(element: HTMLElement) {
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' && event.key !== 'Tab') event.stopPropagation()
  })
}

// 只選月份的外掛不會跟著打字、年份輸入更新，自己標示已選取與不可選的月份
function refreshMonths(instance: flatpickr.Instance) {
  instance.calendarContainer.querySelectorAll('.flatpickr-monthSelect-month').forEach((element, index) => {
    const month = new Date(instance.currentYear, index, 1)
    const isSelected = instance.selectedDates.some((date) => date.getTime() === month.getTime())
    element.classList.toggle('selected', isSelected)
    element.classList.toggle('flatpickr-disabled', !isAllowed(month))
  })
}

// 在 Dialog 裡時月曆放在 Dialog 內容中，位置以 Dialog 為基準；下方放不下就改到上方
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
  const input = document.getElementById(innerId.value)
  if (!(input instanceof HTMLInputElement)) return
  inputRef.value = input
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
    enable: enabledRules.value,
    enableTime: props.enableTime,
    time_24hr: true,
    defaultHour: 0,
    ariaDateFormat,
    ignoredFocusElements: field ? [field] : [],
    ...(dialog && { appendTo: dialog, position: (instance: flatpickr.Instance) => positionInDialog(instance, dialog) }),
    // 打錯的文字由 commitText 還原，不需要 flatpickr 的警告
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
      }
      // 在月曆裡按 Esc 只關月曆，不要連 Dialog 一起關
      instance.calendarContainer.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') event.stopPropagation()
      })
    },
    onOpen: (_dates, _text, instance) => refreshMonths(instance),
    onYearChange: (_dates, _text, instance) => refreshMonths(instance),
    onValueUpdate: pickDates,
    onClose: onCalendarClose,
  })
  showDates(dates.value)
}

function destroyFlatpickr() {
  flatpickrInstance.value?.destroy()
  flatpickrInstance.value = null
}

// 時、分打到一半就點外面：先讓欄位失焦把時間寫入，否則 flatpickr 會用舊的時間蓋掉
function commitTime(event: PointerEvent) {
  const calendar = flatpickrInstance.value?.calendarContainer
  const active = document.activeElement
  if (!calendar || !(active instanceof HTMLElement) || !(event.target instanceof Node)) return
  if (active.closest('.flatpickr-time') && calendar.contains(active) && !calendar.contains(event.target)) active.blur()
}

onMounted(() => {
  createFlatpickr()
  document.addEventListener('pointerdown', commitTime, true)
})
onBeforeUnmount(() => {
  destroyFlatpickr()
  document.removeEventListener('pointerdown', commitTime, true)
})

// 這些設定只在建立時讀取，變動時重建
watch(
  [() => props.mode, kind, () => props.useRocYear, () => props.readonly],
  () => {
    destroyFlatpickr()
    createFlatpickr()
  },
  { flush: 'post' }
)
// 可選範圍變動時同步（例：迄日下限跟著起日）
watch([min, max, enabledRules], () => {
  const instance = flatpickrInstance.value
  if (!instance) return
  isSyncing = true
  instance.set('minDate', min.value)
  instance.set('maxDate', max.value)
  instance.set('enable', enabledRules.value)
  isSyncing = false
  showDates(dates.value)
})

defineExpose({
  input: inputRef,
  flatpickr: flatpickrInstance,
})

const openCalendar = () => {
  if (!props.disabled && !props.readonly) flatpickrInstance.value?.open()
}

// 按 ↓ 打開月曆並把焦點移到日期上（選取的日期 → 今天 → 第一個可選的日期），之後用方向鍵選、Enter 確定
const focusCalendar = () => {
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

// ── 欄位事件 ──
const focus = () => {
  if (props.tooltip || slots.default) tooltipVisible.value = true
  emit('focus', model.value)
}
const blur = () => {
  tooltipVisible.value = false
  commitText()
  emit('blur', model.value)
}
const enter = (event: KeyboardEvent) => {
  // 還在輸入或月曆開著時，Enter 只套用日期，不送出表單
  if (flatpickrInstance.value?.isOpen || (text.value ?? '') !== displayText.value) event.preventDefault()
  // flatpickr 也會處理 Enter（重新解析並讓欄位失焦）；用 capture 搶在它之前處理完
  event.stopImmediatePropagation()
  commitText()
  flatpickrInstance.value?.close()
}
const escape = (event: KeyboardEvent) => {
  if (!flatpickrInstance.value?.isOpen) return
  event.stopPropagation()
  flatpickrInstance.value.close()
}
const clear = () => {
  model.value = emptyValue.value
  // 清除後焦點回到欄位會打開月曆，收起來
  nextTick(() => flatpickrInstance.value?.close())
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
      <VTextField
        :id="innerId"
        v-model="text"
        :placeholder="placeholderText"
        :variant="variant"
        :density="computedDensity"
        color="primary"
        autocomplete="off"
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
        @keydown.enter.capture="enter"
        @keydown.esc="escape"
        @keydown.down.prevent="focusCalendar"
        @click:clear="clear"
      >
        <template #append-inner>
          <button
            type="button"
            :aria-label="`開啟${label ?? ''}月曆`"
            :disabled="disabled || readonly"
            class="field-icon-button"
            @click="openCalendar"
          >
            <VIcon icon="mdi:calendar-month" size="1.25em" aria-hidden="true" />
          </button>
        </template>
      </VTextField>
      <span v-if="unit" class="field-unit label-medium">{{ unit }}</span>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>
