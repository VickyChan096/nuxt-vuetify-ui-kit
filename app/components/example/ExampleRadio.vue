<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import BaseRadio from '@/components/common/radio/BaseRadio.vue'
import BaseRadioGroup from '@/components/common/radio/BaseRadioGroup.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'
import type { RadioValue } from '@/types/common/radio/RadioOption'

// 欄：選項排列方式（inline）
const layouts = ['horizontal', 'vertical'] as const
const states = ['Default', 'Selected', 'Disabled', 'Readonly'] as const
// 選項列：required 示範驗證、slot 示範在 default slot 放 BaseRadio 客製 label
const radioOptions = ['required', 'slot'] as const
const rows = [...states, ...radioOptions]
// 合併示範：列名下方補上一起示範的選項
const rowNotes: Record<string, string | undefined> = {
  Default: 'label info',
  required: 'hint',
  slot: '單項 disabled、隱藏標籤',
}

const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const
type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]

const items = [
  { text: '選項一', value: 1 },
  { text: '選項二', value: 2 },
  { text: '選項三', value: 3 },
]

// 矩陣中每一格各自的值；Selected、Disabled、Readonly 預先選取
const prefilled = new Set<string>(['Selected', 'Disabled', 'Readonly'])
const matrix = reactive<Record<string, RadioValue | undefined>>(
  Object.fromEntries(
    rows.flatMap((row) => layouts.map((layout) => [`${row}-${layout}`, prefilled.has(row) ? 1 : null]))
  )
)

// 卡片控制項：密度（BaseRadioGroup 預設 compact）、標籤配置
const density = ref<Density>('compact')
const labelType = ref<LabelType>('上方')

const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))

// 驗證由頁面負責：按 required 列 horizontal 格的「驗證」才檢查必填，用 error-messages 傳給群組
const [checkRequired] = isRequired()
const errors = ref<Record<string, string | undefined>>({})

const cellProps = (row: string, layout: string) => ({
  disabled: row === 'Disabled',
  readonly: row === 'Readonly',
  required: row === 'required',
  hint: row === 'required' ? '提示文字' : undefined,
  labelInfo: row === 'Default' ? '滑鼠移上去顯示的說明' : undefined,
  errorMessages: errors.value[`${row}-${layout}`],
})

function validate() {
  const keys = layouts.map((layout) => `required-${layout}`)
  errors.value = Object.fromEntries(
    keys.map((key) => {
      const result = checkRequired?.(matrix[key])
      return [key, typeof result === 'string' ? result : undefined]
    })
  )
}

// 行內標籤多欄位對齊：radio（水平、垂直）與 BaseInput 混排，外層設同一個 --field-label-width
const alignColumns = ['標籤靠左', '標籤靠右'] as const
const alignments = ['start', 'end'] as const
const genders = [
  { text: '男', value: 'male' },
  { text: '女', value: 'female' },
  { text: '不透露', value: 'none' },
]
const pickups = [
  { text: '郵寄', value: 'mail' },
  { text: '自取', value: 'self' },
  { text: '宅配', value: 'delivery' },
]
const alignValues = reactive<Record<string, RadioValue | undefined>>({})
const alignNames = reactive<Record<string, string | number | null | undefined>>({})
</script>

<template>
  <ShowcaseSection title="單選 Radio">
    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validate">
      <ShowcaseCard subtitle="BaseRadioGroup" title="樣式 / 狀態" :rows="rows" :columns="layouts" span="full">
        <template #controls>
          <ShowcaseRadioGroup v-model="density" label="密度 Density" :options="densities" />
          <ShowcaseRadioGroup v-model="labelType" label="標籤 Label" :options="labelTypes" />
        </template>
        <template #row="{ row, label }">
          {{ label }}
          <template v-if="rowNotes[row]"><br />{{ rowNotes[row] }}</template>
        </template>
        <template #cell="{ row, column, columnIndex }">
          <div class="matrix-cell" :class="{ 'matrix-cell--validate': row === 'required' && columnIndex === 0 }">
            <BaseRadioGroup
              v-if="row === 'slot'"
              v-model="matrix[`${row}-${column}`]"
              label="標籤"
              :inline="columnIndex === 0"
              :density="density"
              v-bind="labelProps"
            >
              <BaseRadio label="選項一" :value="1" />
              <BaseRadio :value="2">客製 label，<NuxtLink to="/" class="radio-link">返回首頁</NuxtLink></BaseRadio>
              <BaseRadio label="停用" :value="3" disabled />
              <BaseRadio label="只有圖示" :value="4" invisible-label />
            </BaseRadioGroup>
            <BaseRadioGroup
              v-else
              v-model="matrix[`${row}-${column}`]"
              label="標籤"
              :items="items"
              :inline="columnIndex === 0"
              :density="density"
              v-bind="{ ...labelProps, ...cellProps(row, column) }"
            />
            <BaseButton v-if="row === 'required' && columnIndex === 0" type="submit" text="驗證" :density="density" />
          </div>
        </template>
      </ShowcaseCard>
    </form>

    <ShowcaseCard title="行內標籤多欄位對齊" :rows="['欄寬 6rem']" :columns="alignColumns" span="full">
      <template #cell="{ columnIndex }">
        <div
          class="align-demo"
          :style="{ '--field-label-width': '6rem', '--field-label-align': alignments[columnIndex] }"
        >
          <BaseRadioGroup v-model="alignValues[`${columnIndex}-gender`]" label="性別" :items="genders" inline-label />
          <BaseInput v-model="alignNames[columnIndex]" label="姓名" inline-label />
          <BaseRadioGroup
            v-model="alignValues[`${columnIndex}-pickup`]"
            label="取貨方式"
            :items="pickups"
            :inline="false"
            inline-label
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

/* 每格最小寬度：表格時不擠壓欄位；手機放不下時以卡片內寬（扣左右內距 2.5rem）為上限 */
.matrix-cell {
  min-inline-size: min(18rem, 100cqi - 2.5rem);
}

/* required 列的 horizontal 格：群組右側放「驗證」按鈕 */
.matrix-cell--validate {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.radio-link {
  color: var(--color-primary-emphasis);
  text-decoration: underline;
}

.align-demo {
  display: grid;
  gap: 1rem;
  min-inline-size: min(20rem, 100cqi - 2.5rem);
}
</style>
