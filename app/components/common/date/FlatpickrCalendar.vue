<script lang="ts" setup>
import 'flatpickr/dist/flatpickr.css'
import 'flatpickr/dist/plugins/monthSelect/style.css'
import flatpickr from 'flatpickr'
import { MandarinTraditional } from 'flatpickr/dist/l10n/zh-tw.js'
import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect/index.js'
import { type DateKind, ROC_OFFSET, formatDateLabel, fromModelText } from '@/utils/common/date/dateText'

/**
 * flatpickr 月曆面板，由 BaseDatepicker 放在彈出層裡，每次打開時重新建立。
 * 使用 inline 模式：定位、點外面關閉由彈出層負責，這裡只處理選日期。
 */
const emit = defineEmits<{
  (e: 'pick', dates: Date[]): void
  (e: 'close' | 'leave'): void
}>()
const props = defineProps<{
  dates: Date[]
  mode: 'single' | 'multiple' | 'range'
  kind: DateKind
  useRocYear: boolean
  min?: Date
  max?: Date
  enable?: (string | Date | ((date: Date) => boolean))[]
}>()

const root = useTemplateRef('root')
let instance: flatpickr.Instance | undefined

const locale: Partial<flatpickr.CustomLocale> = {
  ...MandarinTraditional,
  weekdays: { ...MandarinTraditional.weekdays, shorthand: ['日', '一', '二', '三', '四', '五', '六'] },
  yearAriaLabel: '年份',
  monthAriaLabel: '月份',
  hourAriaLabel: '時',
  minuteAriaLabel: '分',
}

/**
 * 用自己的輸入框取代 flatpickr 的年份輸入框，才能以民國年顯示與輸入。
 * 輸入框留在原本的外框裡，上下箭頭仍由 flatpickr 處理
 */
function replaceYearInput(calendar: flatpickr.Instance) {
  const original = calendar.currentYearElement
  const wrapper = original.parentElement
  const input = original.cloneNode()
  if (!wrapper || !(input instanceof HTMLInputElement)) return
  const offset = props.useRocYear ? ROC_OFFSET : 0
  const showYear = () => (input.value = String(calendar.currentYear - offset))

  input.tabIndex = 0
  input.min = props.min ? String(props.min.getFullYear() - offset) : ''
  input.max = props.max ? String(props.max.getFullYear() - offset) : ''
  input.addEventListener('input', () => {
    const year = Number(input.value) + offset
    // 西元年要打滿四位數才跳轉，避免打到一半跳到西元 1 年
    if (Number.isInteger(year) && year >= 1000 && Number(input.value) > 0) calendar.changeYear(year)
  })
  input.addEventListener('blur', showYear)
  keepNativeKeys(input)
  original.replaceWith(input)
  if (props.useRocYear) {
    const era = document.createElement('span')
    era.className = 'calendar-era'
    era.textContent = '民國'
    wrapper.before(era)
    input.setAttribute('aria-label', '民國年份')
  }
  calendar.config.onYearChange.push(showYear)
  showYear()
}

// flatpickr 會攔截月曆內所有方向鍵；年份、月份欄位保留瀏覽器原本的操作
function keepNativeKeys(element: HTMLElement) {
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' && event.key !== 'Tab') event.stopPropagation()
  })
}

// 在「時」「分」之間按 Tab 由 flatpickr 移動焦點；不往外傳，否則彈出層會以為焦點離開而關閉
function keepOpenOnTab(event: KeyboardEvent) {
  if (event.defaultPrevented) event.stopPropagation()
}

onMounted(() => {
  if (!root.value) return
  const anchor = document.createElement('input')
  anchor.style.display = 'none'
  root.value.append(anchor)
  // flatpickr 關閉或按 Shift+Tab 時會把焦點還給它綁定的輸入框，轉交給真正的欄位
  anchor.focus = () => emit('leave')

  const ariaDateFormat = 'label'
  instance = flatpickr(anchor, {
    inline: true,
    disableMobile: true,
    locale,
    mode: props.mode,
    defaultDate: props.dates,
    minDate: props.min,
    maxDate: props.max,
    ...(props.enable && { enable: props.enable }),
    enableTime: props.kind === 'datetime',
    time_24hr: true,
    defaultHour: 0,
    ariaDateFormat,
    // enable 的字串（2026-01-10）以當地日期解析
    parseDate: (text) => fromModelText(text, 'date'),
    formatDate: (date, format) =>
      format === ariaDateFormat ? formatDateLabel(date, props.kind, props.useRocYear) : date.toISOString(),
    plugins: props.kind === 'month' ? [monthSelectPlugin({ dateFormat: 'Y/m' })] : [],
    onReady: (_dates, _text, calendar) => {
      replaceYearInput(calendar)
      calendar.prevMonthNav.title = props.kind === 'month' ? '上一年' : '上個月'
      calendar.nextMonthNav.title = props.kind === 'month' ? '下一年' : '下個月'
      if (props.kind !== 'month') {
        calendar.monthsDropdownContainer.tabIndex = 0
        keepNativeKeys(calendar.monthsDropdownContainer)
      }
    },
    onValueUpdate: (dates) => emit('pick', [...dates]),
    onClose: () => emit('close'),
  })
})
onBeforeUnmount(() => instance?.destroy())

// 月曆開著時欄位的值變了（打字、清除），同步到月曆
const timesOf = (dates: Date[]) =>
  dates
    .map((date) => date.getTime())
    .toSorted((a, b) => a - b)
    .join()
watch(
  () => props.dates,
  (dates) => {
    if (instance && timesOf(dates) !== timesOf(instance.selectedDates)) instance.setDate(dates, false)
  }
)

/** 焦點移到選取的日期；沒有就是今天，再沒有就是第一個可選的日期 */
function focusDay() {
  const items = [...(root.value?.querySelectorAll<HTMLElement>('.flatpickr-day, .flatpickr-monthSelect-month') ?? [])]
  const enabled = items.filter((item) => !item.matches('.flatpickr-disabled, .prevMonthDay, .nextMonthDay'))
  const target =
    enabled.find((item) => item.matches('.selected')) ?? enabled.find((item) => item.matches('.today')) ?? enabled[0]
  target?.focus()
}
defineExpose({ focusDay })
</script>

<template>
  <div ref="root" class="calendar-panel" @keydown.tab="keepOpenOnTab" />
</template>

<!-- 內容由 flatpickr 產生，無法使用 scoped；統一包在 .calendar-panel 底下 -->
<style lang="scss">
.calendar-panel {
  // 滑過與區間的底色；由主色混出來，深色模式才看得出區間
  --calendar-highlight: color-mix(in srgb, var(--color-primary) 20%, var(--color-surface));

  inline-size: min(19.25rem, 100vw - 1.5rem);
  color: var(--color-text-primary);

  .flatpickr-calendar {
    top: 0;
    inline-size: 100%;
    border-radius: 0;
    background: var(--color-surface);
    box-shadow: none;

    // 移除小三角
    &::before,
    &::after {
      content: none;
    }
  }

  // ── 上方：年、月、左右箭頭 ──
  .flatpickr-months {
    align-items: center;
    padding-block: 0.5rem;
    background-color: var(--color-primary);

    .flatpickr-month {
      block-size: 2.25rem;
      color: var(--color-on-primary);
      fill: var(--color-on-primary);
    }

    .flatpickr-prev-month,
    .flatpickr-next-month {
      top: 0.5rem;
      display: flex;
      align-items: center;
      block-size: 2.25rem;
      padding: 0 0.875rem;
      color: var(--color-on-primary);
      fill: var(--color-on-primary);

      &:hover svg {
        fill: currentcolor;
        opacity: 0.7;
      }

      &.flatpickr-disabled {
        display: none;
      }
    }
  }

  // 年在前、月在後
  .flatpickr-current-month {
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    block-size: 100%;
    padding: 0;
    font-size: var(--typography-font-size-body2);

    .flatpickr-monthDropdown-months {
      margin: 0;
      padding: 0.25rem;
      font-weight: 400;

      &:hover {
        background: rgb(255 255 255 / 12%);
      }

      &:focus-visible {
        outline: 2px solid currentcolor;
      }

      .flatpickr-monthDropdown-month {
        background-color: var(--color-surface);
        color: var(--color-text-primary);
      }
    }

    .numInputWrapper {
      inline-size: 4.5rem;

      &:hover {
        background: rgb(255 255 255 / 12%);
      }

      span {
        border-color: rgb(255 255 255 / 30%);
        opacity: 1;

        &.arrowUp::after {
          border-bottom-color: var(--color-on-primary);
        }

        &.arrowDown::after {
          border-top-color: var(--color-on-primary);
        }
      }
    }

    input.cur-year {
      padding: 0.25rem 1.25rem 0.25rem 0.25rem;
      font-weight: 400;

      &:focus-visible {
        outline: 2px solid currentcolor;
      }

      &[disabled],
      &[disabled]:hover {
        color: inherit;
      }
    }
  }

  // row-reverse 之下 DOM 順序在年份前面的「民國」要排到最左邊
  .calendar-era {
    order: 1;
  }

  // ── 日期 ──
  .flatpickr-weekdays {
    block-size: 2.25rem;
  }

  span.flatpickr-weekday {
    color: var(--color-text-secondary);
    font-weight: 500;
  }

  .flatpickr-innerContainer,
  .flatpickr-rContainer,
  .flatpickr-days,
  .dayContainer {
    inline-size: 100%;
    min-inline-size: 0;
    max-inline-size: none;
  }

  .flatpickr-days {
    padding-block-end: 0.25rem;
  }

  .flatpickr-day,
  .flatpickr-monthSelect-month {
    color: var(--color-text-primary);

    &:hover,
    &:focus,
    &.inRange,
    &.today.inRange {
      border-color: var(--calendar-highlight);
      background: var(--calendar-highlight);
      color: var(--color-text-primary);
    }

    &.today {
      border-color: var(--color-primary);
    }

    &:focus-visible {
      outline: var(--focus-visible);
      outline-offset: 1px;
      z-index: 1;
    }

    &.prevMonthDay,
    &.nextMonthDay {
      color: var(--color-text-placeholder);
    }

    &.flatpickr-disabled,
    &.flatpickr-disabled:hover {
      border-color: transparent;
      background: none;
      color: var(--color-text-placeholder);
      opacity: 0.5;
    }

    &.selected,
    &.startRange,
    &.endRange,
    &.selected:hover,
    &.selected:focus {
      border-color: var(--color-primary);
      background: var(--color-primary);
      color: var(--color-on-primary);
    }
  }

  .flatpickr-day.inRange {
    box-shadow:
      -5px 0 0 var(--calendar-highlight),
      5px 0 0 var(--calendar-highlight);
  }

  // 區間只有相鄰兩天時，補滿頭尾之間的空隙
  .flatpickr-day.startRange + .endRange:not(:nth-child(7n + 1)) {
    box-shadow: -10px 0 0 var(--color-primary);
  }

  .flatpickr-monthSelect-months {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.25rem;
    margin: 0;
    padding: 0.5rem;
  }

  .flatpickr-monthSelect-month {
    inline-size: auto;
    margin: 0;
  }

  // ── 下方：時間 ──
  .flatpickr-calendar.hasTime .flatpickr-time {
    border-block-start: 1px solid var(--color-stroke-light);
  }

  .flatpickr-time {
    input,
    .flatpickr-time-separator {
      color: var(--color-text-primary);
    }

    input:hover,
    input:focus,
    .numInputWrapper:hover {
      background: var(--calendar-highlight);
    }

    .numInputWrapper span {
      border-color: var(--color-stroke-light);
      opacity: 1;

      &.arrowUp::after {
        border-bottom-color: var(--color-text-primary);
      }

      &.arrowDown::after {
        border-top-color: var(--color-text-primary);
      }
    }
  }
}
</style>
