<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseDatepicker from '@/components/common/date/BaseDatepicker.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]
type Era = (typeof eras)[number]

const variants = ['outlined', 'underlined'] as const
const states = ['Default', 'Filled', 'Disabled', 'Readonly'] as const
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
const matrix = reactive<Record<string, string | string[] | null | undefined>>(
  Object.fromEntries(
    rows.flatMap((row) => variants.map((variant) => [`${row}-${variant}`, initialValues[row] ?? null]))
  )
)

const era = ref<Era>('西元')
const density = ref<Density>('compact')
const labelType = ref<LabelType>('上方')
const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))

// 驗證由頁面負責，錯誤用 error-messages 傳入
const [checkRequired] = isRequired()
const errors = ref<Record<string, string | undefined>>({})

const weekdays = [(date: Date) => date.getDay() !== 0 && date.getDay() !== 6]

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

const period = reactive<{ start: string | string[] | null; end: string | string[] | null }>({
  start: sample,
  end: null,
})
const asText = (value: string | string[] | null) => (typeof value === 'string' ? value : null)
</script>

<template>
  <ShowcaseSection title="日期 Datepicker">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li><code>v-model</code> 一律為西元，例如 <code>2026-01-10T00:00:00+08:00</code></li>
        <li>可直接打字：2026/1/10、2026-01-10、20260110；民國模式為 115/1/10、1150110</li>
        <li>離開欄位或按 Enter 時套用，格式不對或超出範圍會還原成原本的值</li>
        <li>月曆上方可直接輸入年份，或用上下箭頭調整</li>
      </ul>
    </template>

    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validate">
      <ShowcaseCard subtitle="BaseDatepicker" title="狀態 / 樣式" :rows="rows" :columns="variants" span="full">
        <template #controls>
          <ShowcaseRadioGroup v-model="era" label="Year" :options="eras" />
          <ShowcaseRadioGroup v-model="density" label="Density" :options="densities" />
          <ShowcaseRadioGroup v-model="labelType" label="Label" :options="labelTypes" />
        </template>
        <template #row="{ row, label }">
          {{ label }}
          <template v-if="rowNotes[row]"><br />{{ rowNotes[row] }}</template>
        </template>
        <template #column="{ column, label }">
          <span class="column-head">
            {{ label }}
            <InfoTooltip v-if="column === 'underlined'" text="underlined 固定使用 compact" />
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
/* 2.5rem = 卡片左右內距 */
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
}

.period {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
}
</style>
