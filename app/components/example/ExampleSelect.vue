<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCombobox from '@/components/common/select/BaseCombobox.vue'
import BaseSelect from '@/components/common/select/BaseSelect.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

const variants = ['outlined', 'underlined'] as const
const states = ['Default', 'Filled', 'Disabled'] as const
// 選項列：每一列套用一個 BaseSelect 選項，接在狀態列下方
const selectOptions = ['required', 'clearable', 'multiple', 'chips', 'null-option', 'unit', 'tooltip'] as const
// 兩大區塊：Select 有完整矩陣與選項區塊；Autocomplete 只留預設與多選，不放選項區塊（維持預設密度、標籤）
const selectRows = [...states, ...selectOptions]
const autocompleteRows = ['Default', 'multiple', 'chips'] as const
const comboboxRows = ['Default', 'Filled', 'Disabled', 'clearable', 'maxlength'] as const
// 合併示範：列名下方補上一起示範的選項（required 帶 hint、Filled 帶 label info、null-option 帶 null text）
const rowNotes: Record<string, string | undefined> = {
  required: 'hint',
  Filled: 'label info',
  'null-option': 'null text',
}
const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const
type Component = 'select' | 'autocomplete'
type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]

const items = [
  { text: '選項一', value: 1 },
  { text: '選項二', value: 2 },
  { text: '選項三', value: 3 },
  { text: '選項四', value: 4 },
  { text: '這是一個很長的選項一共有十六個字', value: 5 },
]

// Combobox：選項是純文字，也可以輸入選項以外的內容
const comboboxItems = ['東華大學', '台灣大學', '中央研究院', '這是一個很長的選項一共有十六個字']
const comboboxValues = reactive<Record<string, string | null>>(
  Object.fromEntries(
    comboboxRows.flatMap((row) =>
      variants.map((variant) => [`${row}-${variant}`, row === 'Default' || row === 'maxlength' ? null : '東華大學'])
    )
  )
)
const comboboxProps = (row: string) => ({
  disabled: row === 'Disabled',
  clearable: row === 'clearable',
  maxlength: row === 'maxlength' ? 10 : undefined,
  hint: row === 'maxlength' ? '最多 10 個字' : undefined,
})

// 多欄位對齊：外層設 --field-label-width（固定欄寬）與 --field-label-align，行內標籤即可對齊
const alignColumns = ['標籤靠左', '標籤靠右'] as const
const alignments = ['start', 'end'] as const
const alignVariants = ['outlined', 'underlined'] as const
const alignFields = ['縣市', '鄉鎮市區', '調查樣區類型'] as const
const alignValues = reactive<Record<string, number[] | number | string | null>>({})

// 矩陣中每一格各自的值；Filled、Disabled、clearable 預先選取，多選列預選兩項
const prefilled = new Set<string>(['Filled', 'Disabled', 'clearable'])
const multipleRows = new Set<string>(['multiple', 'chips'])
const initialValue = (row: string) => {
  if (multipleRows.has(row)) return [1, 2]
  return prefilled.has(row) ? 1 : null
}
const blockRows: [Component, readonly string[]][] = [
  ['select', selectRows],
  ['autocomplete', autocompleteRows],
]
const matrix = reactive<Record<string, number[] | number | null>>(
  Object.fromEntries(
    blockRows.flatMap(([component, rows]) =>
      rows.flatMap((row) => variants.map((variant) => [`${component}-${row}-${variant}`, initialValue(row)]))
    )
  )
)

// Select 卡片控制項：密度（BaseSelect 預設 compact）、標籤配置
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
const cellProps = (component: Component, row: string, column: string) => ({
  component,
  disabled: row === 'Disabled',
  errorMessages: errors.value[`${component}-${row}-${column}`],
  // required 列同時帶 hint，示範提示與錯誤訊息並存
  required: row === 'required',
  clearable: row === 'clearable',
  multiple: multipleRows.has(row),
  chips: row === 'chips',
  nullOption: row === 'null-option',
  nullText: row === 'null-option' ? '全台灣' : undefined,
  unit: row === 'unit' ? '單位' : undefined,
  hint: hintFor(row),
  tooltip: row === 'tooltip' ? '聚焦時顯示的說明' : undefined,
  labelInfo: row === 'Filled' ? '滑鼠移上去顯示的說明' : undefined,
})

function hintFor(row: string) {
  if (row === 'required') return '提示文字'
  if (row === 'chips') return '選取項目放不下時會換行，欄位跟著長高'
  return undefined
}

function validate() {
  errors.value = Object.fromEntries(
    variants.map((variant) => {
      const key = `select-required-${variant}`
      const result = checkRequired?.(matrix[key])
      return [key, typeof result === 'string' ? result : undefined]
    })
  )
}
</script>

<template>
  <ShowcaseSection title="下拉選單 Select">
    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validate">
      <ShowcaseCard subtitle="Select" title="樣式 / 狀態" :rows="selectRows" :columns="variants" span="full">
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
            <BaseSelect
              v-model="matrix[`select-${row}-${column}`]"
              label="標籤"
              :items="items"
              :variant="variants[columnIndex]"
              :density="density"
              v-bind="{ ...labelProps, ...cellProps('select', row, column) }"
            />
            <BaseButton
              v-if="row === 'required' && columnIndex === 0"
              type="submit"
              text="驗證"
              :density="density"
            />
          </div>
        </template>
      </ShowcaseCard>
    </form>

    <ShowcaseCard title="行內標籤多欄位對齊" :rows="['欄寬 8rem']" :columns="alignColumns" span="full">
      <template #cell="{ columnIndex }">
        <div
          class="align-demo"
          :style="{ '--field-label-width': '8rem', '--field-label-align': alignments[columnIndex] }"
        >
          <BaseSelect
            v-for="field in alignFields"
            :key="field"
            v-model="alignValues[`${alignments[columnIndex]}-${field}`]"
            :items="items"
            :label="field"
            :variant="alignVariants[columnIndex]"
            inline-label
          />
        </div>
      </template>
    </ShowcaseCard>

    <ShowcaseCard subtitle="Autocomplete" title="樣式 / 狀態" :rows="autocompleteRows" :columns="variants" span="full">
      <template #column="{ column, label }">
        <span class="column-head">
          {{ label }}
          <InfoTooltip v-if="column === 'underlined'" text="underlined 固定使用 compact" placement="bottom" />
        </span>
      </template>
      <template #cell="{ row, column, columnIndex }">
        <div class="matrix-cell">
          <BaseSelect
            v-model="matrix[`autocomplete-${row}-${column}`]"
            label="標籤"
            :items="items"
            :variant="variants[columnIndex]"
            v-bind="cellProps('autocomplete', row, column)"
          />
        </div>
      </template>
    </ShowcaseCard>

    <ShowcaseCard subtitle="Combobox" title="樣式 / 狀態" :rows="comboboxRows" :columns="variants" span="full">
      <template #column="{ column, label }">
        <span class="column-head">
          {{ label }}
          <InfoTooltip v-if="column === 'underlined'" text="underlined 固定使用 compact" placement="bottom" />
        </span>
      </template>
      <template #cell="{ row, column, columnIndex }">
        <div class="matrix-cell">
          <BaseCombobox
            v-model="comboboxValues[`${row}-${column}`]"
            label="標籤"
            :items="comboboxItems"
            :variant="variants[columnIndex]"
            v-bind="comboboxProps(row)"
          />
        </div>
      </template>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.contents-form {
  display: contents;
}

/* 每格最小寬度：表格時不擠壓欄位；手機放不下時以卡片內寬（扣左右內距 2.5rem）為上限
   contain：寬度不受內容（chips）影響，各欄平均分配，chips 超出時換行 */
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
  contain: inline-size;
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

.align-demo {
  display: grid;
  gap: 1rem;
  min-inline-size: min(20rem, 100cqi - 2.5rem);
}

.column-head {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
</style>
