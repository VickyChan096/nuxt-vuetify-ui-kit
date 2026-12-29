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

/**
 * 日期欄位，可打字也可從月曆（flatpickr）選。欄位參數與 BaseInput 一致，另有：
 * - mode：single（預設）v-model 為字串；range 為 [起, 迄]，選完兩個日期才更新；multiple 為多個日期
 * - use-roc-year：欄位與月曆以民國年顯示、輸入（v-model 仍為西元）
 * - min-date、max-date：可選範圍（含當天）；enable：只開放指定的日期；disable：指定的日期不能選
 * - enable-time：加上時間；month-plugin：只選月份（v-model 為該月 1 日）
 * - native-on-mobile：觸控裝置改用手機原生選擇器；民國年、range、multiple、有 enable 或 disable 時仍用 flatpickr
 * v-model 為含時區的 ISO 字串（2026-01-10T00:00:00+08:00），傳入 2026-01-10 也可以。
 * 觸控裝置點欄位時不跳鍵盤（鍵盤會擋住月曆），從月曆選。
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
    enable?: (string | Date | ((date: Date) => boolean))[]
    disable?: (string | Date | ((date: Date) => boolean))[]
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

// 觸控裝置要等掛載後才知道，避免與伺服器產生的畫面不一致
const isTouch = ref(false)
const useNative = computed(
  () =>
    props.nativeOnMobile &&
    isTouch.value &&
    props.mode === 'single' &&
    !props.enable &&
    !props.disable &&
    !props.useRocYear &&
    !props.disabled &&
    !props.readonly
)
// 用原生選擇器時，標籤改指向原生欄位，文字欄位只負責顯示
const textId = computed(() => (useNative.value ? `${innerId.value}-text` : innerId.value))

const textTop = computed(() => fieldTextTop(props.variant, props.density))
const hasTooltip = computed(() => Boolean(props.tooltip || slots.default))
const tooltipVisible = ref(false)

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

// 規則裡的字串（2026-01-10）轉成當地日期
const toRules = (rules: NonNullable<typeof props.enable>) =>
  rules
    .map((rule) => (typeof rule === 'string' ? fromModelText(rule, 'date') : rule))
    .filter((rule) => rule !== undefined)
const enabledRules = computed(() => toRules(props.enable ?? [() => true]))
const disabledRules = computed(() => toRules(props.disable ?? []))

const matchesRule = (rules: ReturnType<typeof toRules>, date: Date) =>
  rules.some((rule) => (typeof rule === 'function' ? rule(date) : rule.toDateString() === date.toDateString()))
// flatpickr 有 enable 時會忽略 disable，所以合併成一個條件傳給它的 enable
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

// 只選月份的外掛不會跟著打字、年份輸入更新，自己標示已選取、區間與不可選的月份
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
  isTouch.value = window.matchMedia('(pointer: coarse)').matches
  document.addEventListener('pointerdown', commitTime, true)
})
onBeforeUnmount(() => {
  destroyFlatpickr()
  document.removeEventListener('pointerdown', commitTime, true)
})

// 這些設定只在建立時讀取，變動時重建
watch(
  [() => props.mode, kind, () => props.useRocYear, () => props.readonly, useNative],
  () => {
    destroyFlatpickr()
    createFlatpickr()
  },
  { flush: 'post' }
)
// 可選範圍變動時同步（例：迄日下限跟著起日）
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

function openCalendar() {
  if (!props.disabled && !props.readonly) flatpickrInstance.value?.open()
}

// 按 ↓ 打開月曆並把焦點移到日期上（選取的日期 → 今天 → 第一個可選的日期），之後用方向鍵選、Enter 確定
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

// ── 手機原生選擇器 ──
const nativeTypes: Record<DateKind, string> = { date: 'date', month: 'month', datetime: 'datetime-local' }
const nativeValue = computed(() => toNativeText(dates.value[0], kind.value) ?? '')

function changeNative(event: Event) {
  if (!(event.target instanceof HTMLInputElement)) return
  const { value } = event.target
  if (!value) {
    model.value = emptyValue.value
    return
  }
  // 年份還沒打完（0002）時不處理
  if (Number.parseInt(value) < 1000) return
  const date = fromModelText(value, kind.value)
  if (date && isAllowed(date)) setDates([date])
}

// 有些手機選得到範圍外的日期；離開時還原，選的過程中不打斷
function blurNative(event: FocusEvent) {
  if (event.target instanceof HTMLInputElement) event.target.value = nativeValue.value
  isFocused.value = false
  blur()
}

function focusNative() {
  isFocused.value = true
  focus()
}

// ── 欄位事件 ──
const isFocused = ref(false)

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
  // 還在輸入或月曆開著時，Enter 只套用日期，不送出表單
  if (flatpickrInstance.value?.isOpen || (text.value ?? '') !== displayText.value) event.preventDefault()
  // flatpickr 也會處理 Enter（重新解析並讓欄位失焦）；用 capture 搶在它之前處理完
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
  // 清除後焦點回到欄位會打開月曆，收起來
  nextTick(() => {
    flatpickrInstance.value?.close()
    if (useNative.value) inputRef.value?.blur()
  })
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
        :clearable="clearable && !readonly && !disabled"
        :persistent-clear="clearable && !readonly && !disabled"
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
            :tabindex="useNative ? -1 : undefined"
            :aria-hidden="useNative ? true : undefined"
            class="field-icon-button"
            @click="openCalendar"
          >
            <VIcon icon="mdi:calendar-month" aria-hidden="true" />
          </button>
          <!-- 透明蓋住整個欄位；擋下 mousedown，否則 Vuetify 會把焦點移到文字欄位 -->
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
  /* 小於 16px 時 iOS 會放大畫面 */
  font-size: 16px;
  cursor: pointer;
}

/* 清除按鈕要在原生欄位上面才點得到 */
.native-field :deep(.v-field__clearable) {
  position: relative;
  z-index: 2;
}
</style>
