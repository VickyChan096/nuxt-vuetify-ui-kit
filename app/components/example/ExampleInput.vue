<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import PasswordInput from '@/components/common/input/PasswordInput.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

const variants = ['outlined', 'underlined'] as const
const states = ['Default', 'Filled', 'Disabled'] as const
// 選項列：每一列套用一個 BaseInput 選項，接在狀態列下方
const inputOptions = [
  'required',
  'clearable',
  'unit',
  'tooltip',
] as const
// 合併示範：列名下方補上一起示範的選項（required 帶 hint、Filled 帶 label info、clearable 帶 prepend inner icon）
const rowNotes: Record<string, string | undefined> = {
  required: 'hint',
  Filled: 'label info',
  clearable: 'prepend inner icon',
}

const rows = [...states, ...inputOptions]
const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const
type Density = (typeof densities)[number]
type LabelType = (typeof labelTypes)[number]

// 多欄位對齊：外層設 --field-label-width（固定欄寬）與 --field-label-align，行內標籤即可對齊
// 兩欄示範：標籤靠左（start）、標籤靠右（end），欄名放在卡片表頭
const alignColumns = ['標籤靠左', '標籤靠右'] as const
const alignments = ['start', 'end'] as const
const alignVariants = ['outlined', 'underlined'] as const
const alignFields = ['姓名', '電子信箱', '聯絡電話分機'] as const
const alignValues = reactive<Record<string, string | number | null>>({})

// 矩陣中每一格各自的值，讓每個欄位都能輸入；Filled、Disabled、clearable 預先填值
const prefilled = new Set<string>(['Filled', 'Disabled', 'clearable'])
const matrix = reactive<Record<string, string | number | null>>(
  Object.fromEntries(
    rows.flatMap((row) => variants.map((variant) => [`${row}-${variant}`, prefilled.has(row) ? '輸入內容' : '']))
  )
)

// 卡片控制項：密度（BaseInput 預設 compact）、標籤配置
const density = ref<Density>('compact')
const labelType = ref<LabelType>('上方')

const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))

// 驗證由頁面負責（與正式專案相同）：按 required 列 outlined 格的「驗證」才檢查必填欄位，用 error-messages 傳給欄位
const [checkRequired] = isRequired()
const errors = ref<Record<string, string | undefined>>({})

// 各列的 hint：required 示範一般提示；clearable 說明圖示的內距
const hints: Record<string, string | undefined> = {
  required: '提示文字',
  clearable: '圖示與框線間距同文字內距（details padding inline）',
}

// 每一格對應的 props
const cellProps = (row: string, column: string) => ({
  disabled: row === 'Disabled',
  errorMessages: errors.value[`${row}-${column}`],
  // required 列同時帶 hint，示範提示與錯誤訊息並存
  required: row === 'required',
  clearable: row === 'clearable',
  prependInnerIcon: row === 'clearable' ? 'mdi:magnify' : undefined,
  unit: row === 'unit' ? '單位' : undefined,
  hint: hints[row],
  tooltip: row === 'tooltip' ? '聚焦時顯示的說明' : undefined,
  labelInfo: row === 'Filled' ? '滑鼠移上去顯示的說明' : undefined,
})

// PasswordInput（固定必填）：聚焦時以 tooltip 顯示密碼規則、輸入時即時打勾；帶 hint，按「驗證」檢查必填
const passwords = reactive<Record<string, string>>({ outlined: '', underlined: '' })
const passwordErrors = ref<Record<string, string | undefined>>({})
const passwordRules = [
  { text: '長度至少 8 個字元', test: (value: string) => value.length >= 8 },
  { text: '包含英文大小寫', test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
  { text: '包含數字', test: (value: string) => /\d/.test(value) },
  { text: '包含特殊符號 @$!%*?&', test: (value: string) => /[@$!%*?&]/.test(value) },
]

function validate() {
  const keys = variants.map((variant) => `required-${variant}`)
  errors.value = Object.fromEntries(
    keys.map((key) => {
      const result = checkRequired?.(matrix[key])
      return [key, typeof result === 'string' ? result : undefined]
    })
  )
}

function validatePassword() {
  passwordErrors.value = Object.fromEntries(
    variants.map((variant) => {
      const result = checkRequired?.(passwords[variant])
      return [variant, typeof result === 'string' ? result : undefined]
    })
  )
}
</script>

<template>
  <ShowcaseSection title="輸入欄位 Input">
    <!-- form 用 display: contents，讓卡片仍是網格的直接子項 -->
    <form class="contents-form" novalidate @submit.prevent="validate">
      <ShowcaseCard subtitle="BaseInput" title="樣式 / 狀態" :rows="rows" :columns="variants" span="full">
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
            <BaseInput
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

    <ShowcaseCard title="行內標籤多欄位對齊" :rows="['欄寬 8rem']" :columns="alignColumns" span="full">
      <template #cell="{ columnIndex }">
        <div
          class="align-demo"
          :style="{ '--field-label-width': '8rem', '--field-label-align': alignments[columnIndex] }"
        >
          <BaseInput
            v-for="field in alignFields"
            :key="field"
            v-model="alignValues[`${alignments[columnIndex]}-${field}`]"
            :label="field"
            :variant="alignVariants[columnIndex]"
            inline-label
          />
        </div>
      </template>
    </ShowcaseCard>

    <form class="contents-form" novalidate @submit.prevent="validatePassword">
      <ShowcaseCard subtitle="PasswordInput" title="樣式 / 狀態" :rows="['tooltip']" :columns="variants" span="full">
        <template #row="{ row }">{{ row }}<br />required<br />hint</template>
        <template #cell="{ column, columnIndex }">
          <div class="matrix-cell matrix-cell--label-top" :class="{ 'matrix-cell--validate': columnIndex === 0 }">
            <PasswordInput
              v-model="passwords[column]"
              :variant="variants[columnIndex]"
              hint="提示文字"
              :error-messages="passwordErrors[column]"
              hide-details
            >
              <ul class="rule-list">
                <li v-for="rule in passwordRules" :key="rule.text">
                  <VIcon
                    :icon="rule.test(passwords[column] ?? '') ? 'mdi:check' : 'mdi:close'"
                    size="1rem"
                    aria-hidden="true"
                  />
                  {{ rule.text }}
                </li>
              </ul>
            </PasswordInput>
            <BaseButton v-if="columnIndex === 0" type="submit" text="驗證" />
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

.rule-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.rule-list li {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.column-head {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.align-demo {
  display: grid;
  gap: 1rem;
  min-inline-size: min(20rem, 100cqi - 2.5rem);
}
</style>
