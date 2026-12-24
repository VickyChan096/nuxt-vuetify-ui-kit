<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import BaseRadio from '@/components/common/radio/BaseRadio.vue'
import BaseRadioGroup from '@/components/common/radio/BaseRadioGroup.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'
import type { RadioValue } from '@/types/common/radio/RadioOption'

type Density = (typeof densities)[number]
type Alignment = (typeof alignments)[number]
type LabelType = (typeof labelTypes)[number]

const layouts = ['horizontal', 'vertical'] as const
const states = ['Default', 'Selected', 'Disabled', 'Readonly'] as const
const radioOptions = ['required', 'slot'] as const
const rows = [...states, ...radioOptions]
const rowNotes: Record<string, string | undefined> = {
  Default: 'label info',
  required: 'hint',
  slot: '單項 disabled、隱藏標籤',
}

const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const

const items = [
  { text: '選項一', value: 1 },
  { text: '選項二', value: 2 },
  { text: '選項三', value: 3 },
]

const prefilled = new Set<string>(['Selected', 'Disabled', 'Readonly'])
const matrix = reactive<Record<string, RadioValue | undefined>>(
  Object.fromEntries(
    rows.flatMap((row) => layouts.map((layout) => [`${row}-${layout}`, prefilled.has(row) ? 1 : null]))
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

// 多欄位對齊：外層設同一個 --field-label-width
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
const alignName = ref<string | number | null>()
const labelWidth = ref<string | number | null>(6)
const labelAlign = ref<Alignment>('start')
const alignDensity = ref<Density>('compact')
</script>

<template>
  <ShowcaseSection title="單選 Radio">
    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validate">
      <ShowcaseCard subtitle="BaseRadioGroup" title="狀態 / 樣式" :rows="rows" :columns="layouts" span="full">
        <template #controls>
          <ShowcaseRadioGroup v-model="density" label="Density" :options="densities" />
          <ShowcaseRadioGroup v-model="labelType" label="Label" :options="labelTypes" />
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
        <BaseRadioGroup
          v-model="alignValues.gender"
          label="性別"
          :items="genders"
          :density="alignDensity"
          inline-label
        />
        <BaseInput v-model="alignName" label="姓名" :density="alignDensity" inline-label />
        <BaseRadioGroup
          v-model="alignValues.pickup"
          label="取貨方式"
          :items="pickups"
          :density="alignDensity"
          :inline="false"
          inline-label
        />
      </div>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
/* 2.5rem = 卡片左右內距 */
.matrix-cell {
  min-inline-size: min(18rem, 100cqi - 2.5rem);
}

.radio-link {
  color: var(--color-primary-emphasis);
  text-decoration: underline;
}

.width-input {
  inline-size: 10rem;
  max-inline-size: 100%;
}
</style>
