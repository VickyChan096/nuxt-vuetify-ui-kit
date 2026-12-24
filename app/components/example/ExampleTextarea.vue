<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseTextarea from '@/components/common/textarea/BaseTextarea.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]

const variants = ['outlined', 'underlined'] as const
const states = ['Default', 'Filled', 'Disabled', 'Readonly'] as const
const textareaOptions = ['required', 'clearable', 'counter', 'auto-grow', 'unit', 'tooltip'] as const
const rows = [...states, ...textareaOptions]
const rowNotes: Record<string, string | undefined> = {
  Filled: 'label info',
  required: 'hint',
  counter: 'maxlength 20',
  'auto-grow': 'max rows 5',
}
const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const

const prefilled = new Set<string>(['Filled', 'Disabled', 'Readonly', 'clearable', 'counter'])
const matrix = reactive<Record<string, string | null | undefined>>(
  Object.fromEntries(
    rows.flatMap((row) =>
      variants.map((variant) => [`${row}-${variant}`, prefilled.has(row) ? '第一行內容\n第二行內容' : ''])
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

const cellProps = (row: string, column: string) => ({
  disabled: row === 'Disabled',
  readonly: row === 'Readonly',
  errorMessages: errors.value[`${row}-${column}`],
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
      <ShowcaseCard subtitle="BaseTextarea" title="狀態 / 樣式" :rows="rows" :columns="variants" span="full">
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
/* 2.5rem = 卡片左右內距 */
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
}
</style>
