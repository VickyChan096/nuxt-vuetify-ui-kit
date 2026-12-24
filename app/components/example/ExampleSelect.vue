<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCombobox from '@/components/common/select/BaseCombobox.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import BaseSelect from '@/components/common/select/BaseSelect.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type Density = (typeof densities)[number]
type Alignment = (typeof alignments)[number]
type LabelType = (typeof labelTypes)[number]
type Component = 'select' | 'autocomplete'

const variants = ['outlined', 'underlined'] as const
const states = ['Default', 'Filled', 'Disabled'] as const
const selectOptions = ['required', 'clearable', 'multiple', 'chips', 'null-option', 'unit', 'tooltip'] as const
const selectRows = [...states, ...selectOptions]
const autocompleteRows = ['Default', 'multiple', 'chips'] as const
const comboboxRows = ['Default', 'Filled', 'Disabled', 'clearable', 'maxlength'] as const
const rowNotes: Record<string, string | undefined> = {
  required: 'hint',
  Filled: 'label info',
  'null-option': 'null text',
}
const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const

const items = [
  { text: '選項一', value: 1 },
  { text: '選項二', value: 2 },
  { text: '選項三', value: 3 },
  { text: '選項四', value: 4 },
  { text: '這是一個很長的選項一共有十六個字', value: 5 },
]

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

// 多欄位對齊：外層設 --field-label-width、--field-label-align
const alignments = ['start', 'end'] as const
const alignFields = ['縣市', '鄉鎮市區', '調查樣區類型'] as const
const alignValues = reactive<Record<string, number[] | number | string | null>>({})
const labelWidth = ref<string | number | null>(8)
const labelAlign = ref<Alignment>('start')
const alignDensity = ref<Density>('compact')

const prefilled = new Set<string>(['Filled', 'Disabled', 'clearable'])
const multipleRows = new Set<string>(['multiple', 'chips'])
function initialValue(row: string) {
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

const density = ref<Density>('compact')
const labelType = ref<LabelType>('上方')
const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))

// 驗證由頁面負責，錯誤用 error-messages 傳入
const [checkRequired] = isRequired()
const errors = ref<Record<string, string | undefined>>({})

const cellProps = (component: Component, row: string, column: string) => ({
  component,
  disabled: row === 'Disabled',
  errorMessages: errors.value[`${component}-${row}-${column}`],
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
      <ShowcaseCard subtitle="Select" title="狀態 / 樣式" :rows="selectRows" :columns="variants" span="full">
        <template #controls>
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
            <BaseSelect
              v-model="matrix[`select-${row}-${column}`]"
              label="標籤"
              :items="items"
              :variant="variants[columnIndex]"
              :density="density"
              v-bind="{ ...labelProps, ...cellProps('select', row, column) }"
            />
            <BaseButton v-if="row === 'required' && columnIndex === 0" type="submit" text="驗證" :density="density" />
          </div>
        </template>
      </ShowcaseCard>
    </form>

    <ShowcaseCard title="行內標籤多欄位對齊" span="full">
      <template #controls>
        <ShowcaseRadioGroup v-model="alignDensity" label="Density" :options="densities" />
        <ShowcaseControlRow label="Label width">
          <div class="width-input">
            <BaseInput v-model="labelWidth" label="欄寬" type="number" :min="0" unit="rem" invisible-label />
          </div>
        </ShowcaseControlRow>
        <ShowcaseRadioGroup v-model="labelAlign" label="Label align" :options="alignments" />
      </template>
      <div
        class="align-demo"
        :style="{
          '--field-label-width': labelWidth ? `${labelWidth}rem` : undefined,
          '--field-label-align': labelAlign,
        }"
      >
        <BaseSelect
          v-for="field in alignFields"
          :key="field"
          v-model="alignValues[field]"
          :items="items"
          :label="field"
          :density="alignDensity"
          inline-label
        />
      </div>
    </ShowcaseCard>

    <ShowcaseCard subtitle="Autocomplete" title="狀態 / 樣式" :rows="autocompleteRows" :columns="variants" span="full">
      <template #column="{ column, label }">
        <span class="column-head">
          {{ label }}
          <InfoTooltip v-if="column === 'underlined'" text="underlined 固定使用 compact" />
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

    <ShowcaseCard subtitle="Combobox" title="狀態 / 樣式" :rows="comboboxRows" :columns="variants" span="full">
      <template #column="{ column, label }">
        <span class="column-head">
          {{ label }}
          <InfoTooltip v-if="column === 'underlined'" text="underlined 固定使用 compact" />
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
/* 2.5rem = 卡片左右內距；contain 讓 chips 不撐寬欄位 */
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
  contain: inline-size;
}

.width-input {
  inline-size: 10rem;
  max-inline-size: 100%;
}
</style>
