<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseCheckboxGroup from '@/components/common/checkbox/BaseCheckboxGroup.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'
import type { CheckboxValue } from '@/types/common/checkbox/CheckboxOption'

const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const
type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]

// 驗證由頁面負責：按「驗證」才檢查必填，用 error-messages 傳給元件
const [checkRequired] = isRequired()
const errorOf = (value: boolean | CheckboxValue[] | null | undefined) => {
  const result = checkRequired?.(value)
  return typeof result === 'string' ? result : undefined
}

// ── BaseCheckbox：單獨使用，v-model 為 boolean ──
const singleRows = ['Default', 'Selected', 'Indeterminate', 'Disabled', 'Readonly', 'required', 'slot', 'invisible-label']
const singleNotes: Record<string, string | undefined> = { required: 'hint' }
const singleChecked = new Set<string>(['Selected', 'Disabled', 'Readonly'])
const singles = reactive<Record<string, boolean>>(
  Object.fromEntries(singleRows.map((row) => [row, singleChecked.has(row)]))
)
const singleDensity = ref<Density>('compact')
const singleError = ref<string>()
const indeterminate = ref(true)

const singleProps = (row: string) => ({
  disabled: row === 'Disabled',
  readonly: row === 'Readonly',
  required: row === 'required',
  hint: row === 'required' ? '提示文字' : undefined,
  errorMessages: row === 'required' ? singleError.value : undefined,
  indeterminate: row === 'Indeterminate' && indeterminate.value,
  invisibleLabel: row === 'invisible-label',
})

// 半選狀態由頁面控制，點擊後就取消半選
function onSingleChange(row: string) {
  if (row === 'Indeterminate') indeterminate.value = false
}

function validateSingle() {
  singleError.value = errorOf(singles.required)
}

// ── BaseCheckboxGroup：v-model 為已勾選的 value 陣列 ──
const layouts = ['horizontal', 'vertical'] as const
const groupRows = ['Default', 'Selected', 'Disabled', 'Readonly', 'required', 'select-all', 'slot']
const groupNotes: Record<string, string | undefined> = {
  Default: 'label info',
  required: 'hint',
  'select-all': '單項 disabled',
  slot: '單項 disabled、隱藏標籤',
}
const items = [
  { text: '選項一', value: 1 },
  { text: '選項二', value: 2 },
  { text: '選項三', value: 3 },
]
const selectAllItems = [...items, { text: '停用', value: 4, disabled: true }]

const groupChecked = new Set<string>(['Selected', 'Disabled', 'Readonly', 'select-all'])
const matrix = reactive<Record<string, CheckboxValue[] | null | undefined>>(
  Object.fromEntries(
    groupRows.flatMap((row) => layouts.map((layout) => [`${row}-${layout}`, groupChecked.has(row) ? [1, 2] : []]))
  )
)
const density = ref<Density>('compact')
const labelType = ref<LabelType>('上方')
const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))
const errors = ref<Record<string, string | undefined>>({})

const cellProps = (row: string, layout: string) => ({
  items: row === 'select-all' ? selectAllItems : items,
  selectAll: row === 'select-all',
  disabled: row === 'Disabled',
  readonly: row === 'Readonly',
  required: row === 'required',
  hint: row === 'required' ? '提示文字' : undefined,
  labelInfo: row === 'Default' ? '滑鼠移上去顯示的說明' : undefined,
  errorMessages: errors.value[`${row}-${layout}`],
})

function validateGroup() {
  const keys = layouts.map((layout) => `required-${layout}`)
  errors.value = Object.fromEntries(keys.map((key) => [key, errorOf(matrix[key])]))
}
</script>

<template>
  <ShowcaseSection title="複選 Checkbox">
    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validateSingle">
      <ShowcaseCard subtitle="BaseCheckbox" title="狀態" :rows="singleRows" :columns="['Checkbox']" span="full">
        <template #controls>
          <ShowcaseRadioGroup v-model="singleDensity" label="密度 Density" :options="densities" />
        </template>
        <template #row="{ row, label }">
          {{ label }}
          <template v-if="singleNotes[row]"><br />{{ singleNotes[row] }}</template>
        </template>
        <template #cell="{ row }">
          <div class="single-cell">
            <BaseCheckbox
              v-model="singles[row]"
              label="我已閱讀並同意"
              :density="singleDensity"
              v-bind="singleProps(row)"
              @update:model-value="onSingleChange(row)"
            >
              <template v-if="row === 'slot'" #default>
                客製 label，<NuxtLink to="/" class="checkbox-link">返回首頁</NuxtLink>
              </template>
            </BaseCheckbox>
            <BaseButton v-if="row === 'required'" type="submit" text="驗證" :density="singleDensity" />
          </div>
        </template>
      </ShowcaseCard>
    </form>

    <form class="contents-form" novalidate @submit.prevent="validateGroup">
      <ShowcaseCard subtitle="BaseCheckboxGroup" title="樣式 / 狀態" :rows="groupRows" :columns="layouts" span="full">
        <template #controls>
          <ShowcaseRadioGroup v-model="density" label="密度 Density" :options="densities" />
          <ShowcaseRadioGroup v-model="labelType" label="標籤 Label" :options="labelTypes" />
        </template>
        <template #row="{ row, label }">
          {{ label }}
          <template v-if="groupNotes[row]"><br />{{ groupNotes[row] }}</template>
        </template>
        <template #cell="{ row, column, columnIndex }">
          <div class="matrix-cell" :class="{ 'matrix-cell--validate': row === 'required' && columnIndex === 0 }">
            <BaseCheckboxGroup
              v-if="row === 'slot'"
              v-model="matrix[`${row}-${column}`]"
              label="標籤"
              :inline="columnIndex === 0"
              :density="density"
              v-bind="labelProps"
            >
              <BaseCheckbox label="選項一" :value="1" />
              <BaseCheckbox :value="2">
                客製 label，<NuxtLink to="/" class="checkbox-link">返回首頁</NuxtLink>
              </BaseCheckbox>
              <BaseCheckbox label="停用" :value="3" disabled />
              <BaseCheckbox label="只有圖示" :value="4" invisible-label />
            </BaseCheckboxGroup>
            <BaseCheckboxGroup
              v-else
              v-model="matrix[`${row}-${column}`]"
              label="標籤"
              :inline="columnIndex === 0"
              :density="density"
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

.single-cell,
.matrix-cell--validate {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

/* 放不下時「驗證」按鈕往下掉 */
.single-cell {
  flex-wrap: wrap;
}

.single-cell > .base-checkbox {
  inline-size: auto;
}

/* 每格最小寬度：表格時不擠壓欄位；手機放不下時以卡片內寬（扣左右內距 2.5rem）為上限 */
.matrix-cell {
  min-inline-size: min(18rem, 100cqi - 2.5rem);
}

.checkbox-link {
  color: var(--color-primary-emphasis);
  text-decoration: underline;
}
</style>
