<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseTextarea from '@/components/common/textarea/BaseTextarea.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

const variants = ['outlined', 'underlined'] as const
const states = ['Default', 'Filled', 'Disabled', 'Readonly'] as const
// 選項列：每一列套用一個 BaseTextarea 選項，接在狀態列下方
const textareaOptions = ['required', 'clearable', 'counter', 'auto-grow', 'unit', 'tooltip'] as const
const rows = [...states, ...textareaOptions]
// 合併示範：列名下方補上一起示範的選項
const rowNotes: Record<string, string | undefined> = {
  Filled: 'label info',
  required: 'hint',
  counter: 'maxlength 20',
  'auto-grow': 'max rows 5',
}
const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const
type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]

// 矩陣中每一格各自的值，讓每個欄位都能輸入
const prefilled = new Set<string>(['Filled', 'Disabled', 'Readonly', 'clearable', 'counter'])
const matrix = reactive<Record<string, string | null | undefined>>(
  Object.fromEntries(
    rows.flatMap((row) =>
      variants.map((variant) => [`${row}-${variant}`, prefilled.has(row) ? '第一行內容\n第二行內容' : ''])
    )
  )
)

// 卡片控制項：密度（BaseTextarea 預設 compact）、標籤配置
const density = ref<Density>('compact')
const labelType = ref<LabelType>('上方')
const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))

// 驗證由頁面負責：按 required 列 outlined 格的「驗證」才檢查必填欄位，用 error-messages 傳給欄位
const [checkRequired] = isRequired()
const errors = ref<Record<string, string | undefined>>({})

// 每一格對應的 props
const cellProps = (row: string, column: string) => ({
  disabled: row === 'Disabled',
  readonly: row === 'Readonly',
  errorMessages: errors.value[`${row}-${column}`],
  // required 列同時帶 hint，示範提示與錯誤訊息並存
  required: row === 'required',
  hint: row === 'required' ? '提示文字' : undefined,
  clearable: row === 'clearable',
  counter: row === 'counter',
  maxlength: row === 'counter' ? 20 : undefined,
  autoGrow: row === 'auto-grow',
  maxRows: row === 'auto-grow' ? 5 : undefined,
  unit: row === 'unit' ? '單位' : undefined,
  tooltip: row === 'tooltip' ? '聚焦時顯示的說明' : undefined,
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
</script>

<template>
  <ShowcaseSection title="多行輸入 Textarea">
    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validate">
      <ShowcaseCard subtitle="BaseTextarea" title="樣式 / 狀態" :rows="rows" :columns="variants" span="full">
        <template #controls>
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
            <BaseTextarea
              v-model="matrix[`${row}-${column}`]"
              label="標籤"
              :variant="variants[columnIndex]"
              :density="density"
              placeholder="Placeholder"
              v-bind="{ ...labelProps, ...cellProps(row, column) }"
            />
            <BaseButton v-if="row === 'required' && columnIndex === 0" type="submit" text="驗證" :density="density" />
          </div>
        </template>
      </ShowcaseCard>
    </form>
  </ShowcaseSection>
</template>

<style scoped>
.contents-form {
  display: contents;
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
</style>
