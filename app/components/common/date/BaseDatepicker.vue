<script lang="ts" setup>
import FieldWrap from '@/components/common/form/FieldWrap.vue'
import TooltipBubble from '@/components/common/tooltip/TooltipBubble.vue'
import BaseLabel from '@/components/common/form/BaseLabel.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import { fieldDensity, fieldTextTop } from '@/utils/common/form/fieldTextTop'
import {
  formatDateText,
  formatYear,
  formatYearOption,
  fromModelText,
  parseDateText,
  rangeSeparator,
  toModelText,
} from '@/utils/common/date/dateText'

type DateValue = string | string[] | null

/**
 * 日期欄位，可打字也可從月曆選。欄位參數與 BaseInput 一致，另有：
 * - mode：single（預設）v-model 為字串；range 為 [起, 迄]，選完兩個日期才更新
 * - use-roc-year：欄位與月曆以民國年顯示、輸入（v-model 仍為西元）
 * - min-date、max-date：可選範圍（含當天）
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
    mode?: 'single' | 'range'
    useRocYear?: boolean
    minDate?: string | null
    maxDate?: string | null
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
    mode: 'single',
    minDate: undefined,
    maxDate: undefined,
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
const placeholderText = computed(() => {
  if (props.placeholder) return props.placeholder
  const format = props.useRocYear ? '民國年/月/日' : '年/月/日'
  return props.mode === 'range' ? `${format}${rangeSeparator}${format}` : format
})
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})

// ── 值與顯示文字 ──
const isRange = computed(() => props.mode === 'range')
// 民國模式沒有指定下限時從民國元年開始，月曆才不會出現 0 或負的年份
const min = computed(() => fromModelText(props.minDate) ?? (props.useRocYear ? new Date(1912, 0, 1) : undefined))
const max = computed(() => fromModelText(props.maxDate))
const dates = computed(() => {
  const values = Array.isArray(model.value) ? model.value : [model.value]
  return values.map(fromModelText).filter((date) => date !== undefined)
})

const toText = (values: Date[]) => values.map((date) => formatDateText(date, props.useRocYear)).join(rangeSeparator)
const displayText = computed(() => toText(dates.value))
const text = ref<string | null>(displayText.value)
watch(displayText, (value) => (text.value = value))

function setDates(values: Date[]) {
  const sorted = values.toSorted((a, b) => a.getTime() - b.getTime()).map(toModelText)
  model.value = isRange.value ? sorted : (sorted[0] ?? null)
  text.value = toText(sorted.map(fromModelText).filter((date) => date !== undefined))
}

const isAllowed = (date: Date) => !(min.value && date < min.value) && !(max.value && date > max.value)

function parseText(value: string) {
  const parts = isRange.value ? value.split(/\s*[至~]\s*/) : [value]
  const parsed = parts.map((part) => parseDateText(part, props.useRocYear)).filter((date) => date !== undefined)
  return parsed.length === (isRange.value ? 2 : 1) && parsed.length === parts.length && parsed.every(isAllowed)
    ? parsed
    : undefined
}

function commitText() {
  if (props.readonly) return
  const value = text.value?.trim() ?? ''
  if (value === displayText.value) return
  if (!value) {
    model.value = null
    return
  }
  const parsed = parseText(value)
  if (parsed) setDates(parsed)
  else text.value = displayText.value
}

// ── 月曆 ──
const menuOpen = ref(false)
let focusOnOpen = false
const viewMode = ref<'month' | 'months' | 'year'>('month')
const viewMonth = ref(0)
const viewYear = ref(0)
// 區間只選了第一天時先記在這裡，選完兩天才更新 v-model
const draft = ref<Date[]>()
const pickerValue = computed(() => {
  if (isRange.value) return draft.value ?? dates.value
  return dates.value[0] ?? null
})

// 月曆打開時停在目前選取的日期，沒有值就是今天，並限制在可選範圍內
function initialDate() {
  const date = dates.value[0] ?? new Date()
  if (min.value && date < min.value) return min.value
  if (max.value && date > max.value) return max.value
  return date
}

function openMenu() {
  if (props.disabled || props.readonly) {
    focusOnOpen = false
    return
  }
  menuOpen.value = true
}

watch(
  menuOpen,
  (open) => {
    draft.value = undefined
    if (!open) return
    const target = initialDate()
    viewMode.value = 'month'
    viewMonth.value = target.getMonth()
    viewYear.value = target.getFullYear()
  },
  { flush: 'sync' }
)

// 按 ↓ 打開月曆並把焦點移到日期上，之後用方向鍵選、Enter 確定
const pickerRef = useTemplateRef('picker')

function focusCalendar() {
  if (!focusOnOpen) return
  focusOnOpen = false
  pickerRef.value?.focusDate(toModelText(initialDate()).slice(0, 10))
}

function openByKeyboard() {
  focusOnOpen = true
  if (menuOpen.value) focusCalendar()
  else openMenu()
}

function closeMenu() {
  // 焦點在月曆裡（鍵盤操作）時還給輸入框
  const focusInside = document.activeElement?.closest(`[id="${calendarId.value}"]`)
  menuOpen.value = false
  if (focusInside) document.getElementById(innerId.value)?.focus()
}

function pick(value: unknown) {
  const picked = (Array.isArray(value) ? value : [value]).filter((date) => date instanceof Date)
  const first = picked[0]
  const last = picked.at(-1)
  if (!first || !last) return
  if (isRange.value && picked.length < 2) {
    draft.value = picked
    return
  }
  setDates(isRange.value ? [first, last] : [first])
  closeMenu()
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
const enter = () => {
  commitText()
  menuOpen.value = false
}
const clear = () => {
  model.value = null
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
              <VDatePicker
                ref="picker"
                v-model:month="viewMonth"
                v-model:year="viewYear"
                v-model:view-mode="viewMode"
                :model-value="pickerValue"
                :multiple="isRange ? 'range' : false"
                :min="min"
                :max="max"
                color="primary"
                hide-header
                show-adjacent-months
                @update:model-value="pick"
              >
                <!-- 自訂控制列：Vuetify 內建的年份只能顯示西元 -->
                <template #controls="{ disabled: disabledControls, openMonths, openYears, prevMonth, nextMonth }">
                  <VBtn
                    icon="mdi:chevron-left"
                    aria-label="上個月"
                    :disabled="disabledControls.includes('prev-month')"
                    @click="prevMonth"
                  />
                  <div class="calendar-title">
                    <VBtn
                      append-icon="mdi:menu-down"
                      :aria-label="`${formatYear(viewYear, useRocYear)}，選擇年份`"
                      :text="formatYear(viewYear, useRocYear)"
                      @click="openYears"
                    />
                    <VBtn
                      append-icon="mdi:menu-down"
                      :aria-label="`${viewMonth + 1} 月，選擇月份`"
                      :text="`${viewMonth + 1} 月`"
                      @click="openMonths"
                    />
                  </div>
                  <VBtn
                    icon="mdi:chevron-right"
                    aria-label="下個月"
                    :disabled="disabledControls.includes('next-month')"
                    @click="nextMonth"
                  />
                </template>
                <template #year="{ year, props: yearProps }">
                  <VBtn v-bind="yearProps" :key="year.value" :text="formatYearOption(year.value, useRocYear)" />
                </template>
              </VDatePicker>
            </div>
          </VMenu>
        </template>
      </VTextField>
      <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    </div>
  </FieldWrap>
</template>

<style scoped>
/* 標籤列、hint、圖示按鈕等共用排版在 _field.scss（field-*） */
.calendar {
  max-inline-size: calc(100vw - 1.5rem);
  border: var(--foundation-border-width-root) solid var(--color-stroke-light);
  border-radius: var(--foundation-rounded-md);
  box-shadow: 0 0.25rem 1rem rgb(0 0 0 / 16%);
  overflow: hidden;
}

.calendar > .v-date-picker {
  max-inline-size: 100%;
}

.calendar-title {
  display: flex;
  flex: 1;
  justify-content: center;
}
</style>
