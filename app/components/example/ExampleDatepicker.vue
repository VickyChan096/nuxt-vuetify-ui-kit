<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseDatepicker from '@/components/common/date/BaseDatepicker.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

const variants = ['outlined', 'underlined'] as const
const states = ['Default', 'Filled', 'Disabled', 'Readonly'] as const
// 選項列：每一列套用一個 BaseDatepicker 選項，接在狀態列下方
const dateOptions = [
  'use-roc-year',
  'range',
  'multiple',
  'enable-time',
  'month-plugin',
  'min-max',
  'enable',
  'required',
  'clearable',
  'unit',
  'tooltip',
] as const
const rows = [...states, ...dateOptions]
// 合併示範：列名下方補上一起示範的選項
const rowNotes: Record<string, string | undefined> = {
  Filled: 'label info',
  range: 'use roc year',
  'min-max': '2026/01/05 – 01/20',
  enable: '只開放平日',
  required: 'hint',
}
const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const
const eras = ['西元', '民國'] as const
type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]
type Era = (typeof eras)[number]

const sample = '2026-01-10'
const initialValues: Record<string, string | string[] | null | undefined> = {
  Filled: sample,
  Disabled: sample,
  Readonly: sample,
  'use-roc-year': sample,
  range: [sample, '2026-01-24'],
  multiple: [sample, '2026-01-15'],
  'enable-time': '2026-01-10T14:30:00',
  'month-plugin': '2026-01',
  'min-max': sample,
  clearable: sample,
}
// 矩陣中每一格各自的值
const matrix = reactive<Record<string, string | string[] | null | undefined>>(
  Object.fromEntries(
    rows.flatMap((row) => variants.map((variant) => [`${row}-${variant}`, initialValues[row] ?? null]))
  )
)

// 卡片控制項：年份、密度（BaseDatepicker 預設 compact）、標籤配置
const era = ref<Era>('西元')
const density = ref<Density>('compact')
const labelType = ref<LabelType>('上方')
const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))

// 驗證由頁面負責：按 required 列 outlined 格的「驗證」才檢查必填欄位，用 error-messages 傳給欄位
const [checkRequired] = isRequired()
const errors = ref<Record<string, string | undefined>>({})

const weekdays = [(date: Date) => date.getDay() !== 0 && date.getDay() !== 6]

// 每一格對應的 props
const cellProps = (row: string, column: string) => ({
  mode: row === 'range' || row === 'multiple' ? row : ('single' as const),
  useRocYear: era.value === '民國' || row === 'use-roc-year' || row === 'range',
  minDate: row === 'min-max' ? '2026-01-05' : undefined,
  maxDate: row === 'min-max' ? '2026-01-20' : undefined,
  enableTime: row === 'enable-time',
  monthPlugin: row === 'month-plugin',
  enable: row === 'enable' ? weekdays : undefined,
  disabled: row === 'Disabled',
  readonly: row === 'Readonly',
  errorMessages: errors.value[`${row}-${column}`],
  // required 列同時帶 hint，示範提示與錯誤訊息並存
  required: row === 'required',
  hint: row === 'required' ? '提示文字' : undefined,
  clearable: row === 'clearable',
  tooltip: row === 'tooltip' ? '聚焦時顯示的說明' : undefined,
  unit: row === 'unit' ? '止' : undefined,
  labelInfo: row === 'Filled' ? '滑鼠移上去顯示的說明' : undefined,
})

function validate() {
  errors.value = Object.fromEntries(
    variants.map((variant) => {
      const key = `required-${variant}`
      const result = checkRequired?.(matrix[key])
      return [key, typeof result === 'string' ? result : undefined]
    })
  )
}

// 起訖分成兩個欄位：起日的上限跟著迄日、迄日的下限跟著起日
const period = reactive<{ start: string | string[] | null; end: string | string[] | null }>({
  start: sample,
  end: null,
})
const asText = (value: string | string[] | null) => (typeof value === 'string' ? value : null)
</script>

<template>
  <ShowcaseSection title="日期 Datepicker">
    <template #head>
      <ul class="date-notes label-regular">
        <li>可直接打字：2026/1/10、2026-01-10、20260110；民國模式為 115/1/10、1150110</li>
        <li>月曆上方可直接輸入年份，或用上下箭頭調整</li>
        <li>離開欄位或按 Enter 時套用，格式不對或超出範圍會還原成原本的值</li>
        <li><code>v-model</code> 一律為西元，例如 <code>2026-01-10T00:00:00+08:00</code></li>
      </ul>
    </template>

    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validate">
      <ShowcaseCard subtitle="BaseDatepicker" title="樣式 / 狀態" :rows="rows" :columns="variants" span="full">
        <template #controls>
          <ShowcaseRadioGroup v-model="era" label="年份 Year" :options="eras" />
          <ShowcaseRadioGroup v-model="density" label="密度 Density" :options="densities" />
          <ShowcaseRadioGroup v-model="labelType" label="標籤 Label" :options="labelTypes" />
        </template>
        <template #row="{ row, label }">
          {{ label }}
          <template v-if="rowNotes[row]"><br />{{ rowNotes[row] }}</template>
        </template>
        <template #column="{ column, label }">
          <span class="column-head">
            {{ label }}
            <InfoTooltip v-if="column === 'underlined'" text="underlined 固定使用 compact" placement="bottom" />
          </span>
        </template>
        <template #cell="{ row, column, columnIndex }">
          <div
            class="matrix-cell"
            :class="{
              'matrix-cell--validate': row === 'required' && columnIndex === 0,
              'matrix-cell--label-top': labelType === '上方',
            }"
          >
            <BaseDatepicker
              v-model="matrix[`${row}-${column}`]"
              label="標籤"
              :variant="variants[columnIndex]"
              :density="density"
              v-bind="{ ...labelProps, ...cellProps(row, column) }"
            />
            <BaseButton v-if="row === 'required' && columnIndex === 0" type="submit" text="驗證" :density="density" />
          </div>
        </template>
      </ShowcaseCard>
    </form>

    <ShowcaseCard title="起訖兩個欄位" span="full">
      <div class="period">
        <BaseDatepicker v-model="period.start" label="起日" use-roc-year clearable :max-date="asText(period.end)" />
        <BaseDatepicker v-model="period.end" label="迄日" use-roc-year clearable :min-date="asText(period.start)" />
      </div>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.contents-form {
  display: contents;
}

.date-notes {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding-inline-start: 1.25rem;
  list-style: disc;
  color: var(--color-text-secondary);
}

/* 每格最小寬度：表格時不擠壓欄位；手機放不下時以卡片內寬（扣左右內距 2.5rem）為上限 */
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
}

/* required 列的 outlined 格：欄位右側放「驗證」按鈕，按鈕密度跟著欄位 */
.matrix-cell--validate {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

/* 標籤在上方時，按鈕往下推一個標籤列（label 字級 × 行高，跟著 token）+ 列間距（FieldWrap），上緣對齊欄位 */
.matrix-cell--label-top > .base-button {
  margin-block-start: calc(
    var(--typography-font-size-label) * var(--typography-line-height-default) +
      var(--component-Common-details-padding-top)
  );
}

.column-head {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.period {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
}
</style>
