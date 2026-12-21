<script lang="ts" setup>
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldTextTop'
import FlatpickrCalendar from '@/components/common/date/FlatpickrCalendar.vue'
import { type DateKind, formatDateText, fromModelText, parseDateText, toModelText } from '@/utils/common/date/dateText'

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
const calendarId = computed(() => `${innerId.value}-calendar`)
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
watch(displayText, (value) => (text.value = value))

function setDates(values: Date[]) {
  const sorted = values.toSorted((a, b) => a.getTime() - b.getTime())
  const result = sorted.map(toModelText)
  model.value = props.mode === 'single' ? (result[0] ?? null) : result.length ? result : emptyValue.value
  text.value = toText(sorted)
}

function isAllowed(date: Date) {
  if ((min.value && date < min.value) || (max.value && date > max.value)) return false
  if (!props.enable) return true
  return props.enable.some((rule) => {
    if (typeof rule === 'function') return rule(date)
    const allowed = typeof rule === 'string' ? fromModelText(rule, 'date') : rule
    return allowed?.toDateString() === date.toDateString()
  })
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
  else text.value = displayText.value
}

// ── 月曆 ──
const menuOpen = ref(false)
// 每次打開都重建月曆，讀取最新的設定，並丟掉上次只選一半的區間
const calendarKey = ref(0)
let focusOnOpen = false
const calendarRef = useTemplateRef('calendar')

function openMenu() {
  if (props.disabled || props.readonly || menuOpen.value) return
  calendarKey.value++
  menuOpen.value = true
}

function focusCalendar() {
  if (focusOnOpen) calendarRef.value?.focusDay()
  focusOnOpen = false
}

// 按 ↓ 打開月曆並把焦點移到日期上，之後用方向鍵選、Enter 確定
function openByKeyboard() {
  if (props.disabled || props.readonly) return
  focusOnOpen = true
  if (menuOpen.value) focusCalendar()
  else openMenu()
}

const focusField = () => document.getElementById(innerId.value)?.focus()

function closeMenu() {
  // 焦點在月曆裡（鍵盤操作）時還給輸入框
  if (document.activeElement?.closest(`[id="${calendarId.value}"]`)) focusField()
  menuOpen.value = false
}

function pick(values: Date[]) {
  // 區間要選完兩天才更新
  if (props.mode === 'range' && values.length !== 2) return
  setDates(values)
  // 多選與選時間可能還要繼續操作，不自動關閉
  if (props.mode !== 'multiple' && !props.enableTime) closeMenu()
}

// ── 欄位事件 ──
const focus = () => {
  if (props.tooltip || slots.default) tooltipVisible.value = true
  emit('focus', model.value)
}
const blur = (event: FocusEvent) => {
  tooltipVisible.value = false
  commitText()
  // 用 Tab 離開欄位時收起月曆；焦點移到月曆裡則保持開啟
  const next = event.relatedTarget
  if (next instanceof Element && !next.closest(`[id="${calendarId.value}"]`)) menuOpen.value = false
  emit('blur', model.value)
}
const enter = (event: KeyboardEvent) => {
  // 還在輸入或月曆開著時，Enter 只套用日期，不送出表單
  if (menuOpen.value || (text.value ?? '') !== displayText.value) event.preventDefault()
  commitText()
  menuOpen.value = false
}
const clear = () => {
  model.value = emptyValue.value
}
const activatorProps = {
  'aria-haspopup': undefined,
  'aria-expanded': undefined,
  'aria-controls': undefined,
  'aria-owns': undefined,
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
        role="combobox"
        aria-haspopup="dialog"
        :aria-expanded="menuOpen"
        :aria-controls="menuOpen ? calendarId : undefined"
        :aria-required="required ? true : undefined"
        :aria-invalid="errorMessages ? true : undefined"
        :aria-describedby="describedBy"
        @focus="focus"
        @blur="blur"
        @keydown.enter="enter"
        @keydown.down.prevent="openByKeyboard"
        @click:control="openMenu"
        @click:clear="clear"
      >
        <template #append-inner>
          <button
            type="button"
            :aria-label="`開啟${label ?? ''}月曆`"
            :disabled="disabled || readonly"
            class="field-icon-button"
            @click="openMenu"
          >
            <VIcon icon="mdi:calendar-month" size="1.25em" aria-hidden="true" />
          </button>
        </template>
        <template #default>
          <VMenu
            v-model="menuOpen"
            activator="parent"
            :activator-props="activatorProps"
            :disabled="disabled || readonly"
            :open-on-click="false"
            :open-on-arrow="false"
            :close-on-content-click="false"
            location="bottom start"
            min-width="0"
            @after-enter="focusCalendar"
          >
            <div :id="calendarId" role="dialog" :aria-label="`選擇${label ?? '日期'}`" class="calendar">
              <FlatpickrCalendar
                ref="calendar"
                :key="calendarKey"
                :dates="dates"
                :mode="mode"
                :kind="kind"
                :use-roc-year="useRocYear"
                :min="min"
                :max="max"
                :enable="enable"
                @pick="pick"
                @close="closeMenu"
                @leave="focusField"
              />
            </div>
          </VMenu>
        </template>
      </VTextField>
      <span v-if="unit" class="field-unit label-medium">{{ unit }}</span>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>

<style scoped>
/* 標籤列、hint、圖示按鈕等共用排版在 _field.scss（field-*） */
.calendar {
  border: var(--foundation-border-width-root) solid var(--color-stroke-light);
  border-radius: var(--foundation-rounded-md);
  box-shadow: 0 0.25rem 1rem rgb(0 0 0 / 16%);
  overflow: hidden;
}
</style>
