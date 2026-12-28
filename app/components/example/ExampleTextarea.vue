<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import BaseTextarea from '@/components/common/textarea/BaseTextarea.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseFieldNotes from '@/components/example/showcase/ShowcaseFieldNotes.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type NumberValue = string | number | null
type Density = (typeof densities)[number]
type LabelPosition = (typeof labelPositions)[number]
type LabelAlign = (typeof labelAligns)[number]

const variants = ['outlined', 'underlined'] as const
const densities = ['compact', 'comfortable', 'default'] as const
const labelPositions = ['上方', '行內', '隱藏'] as const
const labelAligns = ['start', 'end'] as const

const states = ['Default', 'Disabled', 'Readonly'] as const
const prefilledStates = new Set<string>(['Disabled', 'Readonly'])
const stateValues = reactive<Record<string, string | null | undefined>>(
  Object.fromEntries(
    states.flatMap((state) =>
      variants.map((variant) => [`${state}-${variant}`, prefilledStates.has(state) ? '第一行內容\n第二行內容' : ''])
    )
  )
)
const stateErrors = ref<Record<string, string | undefined>>({})

const labelText = ref<string | null>('標籤')
const labelPosition = ref<LabelPosition>('上方')
const useLabelInfo = ref(false)
const labelInfoText = ref<string | null>('滑鼠移上去顯示的說明')
const useTooltip = ref(false)
const tooltipText = ref<string | null>('聚焦時顯示的說明')
const useHint = ref(false)
const hintText = ref<string | null>('提示文字')
const density = ref<Density>('compact')
const usePrependIcon = ref(false)
const prependIconName = ref<string | null>('mdi:account')
const useAppendIcon = ref(false)
const appendIconName = ref<string | null>('mdi:magnify')
const appendIconLabel = ref<string | null>('搜尋')
const rows = ref<NumberValue>(5)
const useAutoGrow = ref(false)
const maxRows = ref<NumberValue>(8)
const useUnit = ref(false)
const unitText = ref<string | null>('單位')
const useCounter = ref(false)
const maxlength = ref<NumberValue>(20)
const useClearable = ref(false)
const useRequired = ref(false)

const alignName = ref<string | null>('')
const alignFields = ['自我介紹', '緊急聯絡人詳細地址說明'] as const
const alignValues = reactive<Record<string, string | null>>({})
const labelWidth = ref<NumberValue>(8)
const labelAlign = ref<LabelAlign>('start')
const alignDensity = ref<Density>('compact')

const requiredMessage = ref<string | null>(String(isRequired('')))

const enabledText = (enabled: boolean, text: string | null) => (enabled ? text?.trim() || undefined : undefined)
const enabledNumber = (enabled: boolean, value: NumberValue) => (enabled && value ? Number(value) : undefined)
const maxRowsMin = computed(() => Number(rows.value) || 5)

const labelPositionProps = computed(() => ({
  inlineLabel: labelPosition.value === '行內',
  invisibleLabel: labelPosition.value === '隱藏',
}))

const optionProps = computed(() => ({
  labelInfo: enabledText(useLabelInfo.value, labelInfoText.value),
  tooltip: enabledText(useTooltip.value, tooltipText.value),
  hint: enabledText(useHint.value, hintText.value),
  prependInnerIcon: enabledText(usePrependIcon.value, prependIconName.value),
  appendInnerIcon: enabledText(useAppendIcon.value, appendIconName.value),
  appendInnerIconLabel: enabledText(useAppendIcon.value, appendIconLabel.value),
  rows: Number(rows.value) || undefined,
  autoGrow: useAutoGrow.value,
  maxRows: enabledNumber(useAutoGrow.value, maxRows.value),
  unit: enabledText(useUnit.value, unitText.value),
  counter: useCounter.value,
  maxlength: enabledNumber(useCounter.value, maxlength.value),
  clearable: useClearable.value,
  required: useRequired.value,
}))

const stateProps = (state: string, variant: string) => ({
  disabled: state === 'Disabled',
  readonly: state === 'Readonly',
  errorMessages: stateErrors.value[`${state}-${variant}`],
})

function alertAppendIconLabel() {
  window.alert(optionProps.value.appendInnerIconLabel ?? '')
}

function validateStates() {
  if (!useRequired.value) {
    stateErrors.value = {}
    return
  }
  const message = requiredMessage.value?.trim() || undefined
  stateErrors.value = Object.fromEntries(
    Object.entries(stateValues)
      .filter(([key]) => !key.startsWith('Disabled'))
      .map(([key, value]) => [key, isRequired(value) === true ? undefined : message])
  )
}
</script>

<template>
  <ShowcaseSection title="多行輸入 Textarea">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li><code>rows</code> 設定預設行數，未設定時為 5 行</li>
        <li><code>auto-grow</code> 時欄位隨內容長高，<code>max-rows</code> 為長高的上限，超過後在欄位內捲動</li>
        <li>
          <code>counter</code> 為客製功能（Vuetify 原生的字數與錯誤訊息同一列，有 hint 時會與 hint
          分開，所以未使用）：顯示字數，有 <code>maxlength</code> 時顯示「字數 / 上限」；靠右顯示，有 hint 時跟 hint
          同一列，沒有 hint 時跟錯誤訊息同一列；文字樣式與 hint 相同
        </li>
      </ul>
      <ShowcaseFieldNotes />
    </template>
    <ShowcaseCard subtitle="BaseTextarea" title="狀態 / 樣式" :rows="states" :columns="variants" span="full">
      <template #controls>
        <ShowcaseControlRow label="Label">
          <div class="label-input">
            <BaseInput v-model="labelText" label="標籤" invisible-label clearable />
          </div>
        </ShowcaseControlRow>
        <ShowcaseRadioGroup v-model="labelPosition" label="Label position" :options="labelPositions" />
        <ShowcaseControlRow label="Label info">
          <BaseCheckbox v-model="useLabelInfo" class="option-toggle">
            <span class="option-text">
              label-info
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="labelInfoText" label="說明文字" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Tooltip">
          <BaseCheckbox v-model="useTooltip" class="option-toggle">
            <span class="option-text">
              tooltip
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="tooltipText" label="說明文字" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Hint">
          <BaseCheckbox v-model="useHint" class="option-toggle">
            <span class="option-text">
              hint
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="hintText" label="提示文字" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseRadioGroup v-model="density" label="Density" :options="densities" />
        <ShowcaseControlRow label="Prepend inner">
          <BaseCheckbox v-model="usePrependIcon" class="option-toggle">
            <span class="option-text">
              prepend-inner-icon
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="prependIconName" label="圖示名稱" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Append inner">
          <BaseCheckbox v-model="useAppendIcon" class="option-toggle">
            <span class="option-text option-text--wrap">
              <span class="option-pair">
                append-inner-icon
                <span class="option-input" @click.capture.prevent>
                  <BaseInput v-model="appendIconName" label="圖示名稱" invisible-label clearable />
                </span>
              </span>
              <span class="option-pair">
                append-inner-icon-label
                <span class="option-input" @click.capture.prevent>
                  <BaseInput v-model="appendIconLabel" label="按鈕的無障礙名稱" invisible-label clearable />
                </span>
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Rows">
          <div class="number-input">
            <BaseInput v-model="rows" label="預設行數" type="number" :min="1" unit="行" invisible-label clearable />
          </div>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Auto grow">
          <BaseCheckbox v-model="useAutoGrow" class="option-toggle">
            <span class="option-text">
              max-rows
              <span class="option-input option-input--number" @click.capture.prevent>
                <BaseInput
                  v-model="maxRows"
                  label="長高上限"
                  type="number"
                  :min="maxRowsMin"
                  unit="行"
                  invisible-label
                  clearable
                />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Unit">
          <BaseCheckbox v-model="useUnit" class="option-toggle">
            <span class="option-text">
              unit
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="unitText" label="單位文字" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Counter">
          <BaseCheckbox v-model="useCounter" class="option-toggle">
            <span class="option-text">
              maxlength
              <span class="option-input option-input--number" @click.capture.prevent>
                <BaseInput
                  v-model="maxlength"
                  label="字數上限"
                  type="number"
                  :min="1"
                  unit="字"
                  invisible-label
                  clearable
                />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Clearable">
          <BaseCheckbox v-model="useClearable" label="clearable" />
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Required">
          <BaseCheckbox v-model="useRequired" class="option-toggle">
            <span class="option-text">
              required
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="requiredMessage" label="錯誤訊息" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
          <BaseButton text="驗證" @click="validateStates" />
        </ShowcaseControlRow>
      </template>
      <template #column="{ column, label }">
        <span class="column-head">
          {{ label }}
          <InfoTooltip v-if="column === 'underlined'" text="underlined 固定使用 compact" />
        </span>
      </template>
      <template #cell="{ row, column, columnIndex }">
        <div class="matrix-cell">
          <BaseTextarea
            :key="`${row}-${column}-${useAutoGrow}`"
            v-model="stateValues[`${row}-${column}`]"
            :label="labelText ?? undefined"
            :variant="variants[columnIndex]"
            :density="density"
            v-bind="{ ...labelPositionProps, ...optionProps, ...stateProps(row, column) }"
            @click:append-inner="alertAppendIconLabel"
          />
        </div>
      </template>
    </ShowcaseCard>

    <ShowcaseCard title="行內標籤多欄位對齊" span="full">
      <template #controls>
        <ShowcaseControlRow label="Label width">
          <div class="number-input">
            <BaseInput v-model="labelWidth" label="欄寬" type="number" :min="0" unit="rem" invisible-label clearable />
          </div>
        </ShowcaseControlRow>
        <ShowcaseRadioGroup v-model="labelAlign" label="Label align" :options="labelAligns" />
        <ShowcaseRadioGroup v-model="alignDensity" label="Density" :options="densities" />
      </template>
      <div
        class="align-demo"
        :style="{
          '--field-label-width': labelWidth ? `${labelWidth}rem` : undefined,
          '--field-label-align': labelAlign,
        }"
      >
        <BaseInput
          v-model="alignName"
          label="姓名"
          :density="alignDensity"
          inline-label
          hint="提示文字"
          error-messages="錯誤訊息"
          unit="單位"
        />
        <BaseTextarea
          v-for="field in alignFields"
          :key="field"
          v-model="alignValues[field]"
          :label="field"
          :density="alignDensity"
          inline-label
          hint="提示文字"
          error-messages="錯誤訊息"
          unit="單位"
          counter
          :maxlength="100"
        />
      </div>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
}

.label-input {
  inline-size: 20rem;
  max-inline-size: 100%;
}

.number-input {
  inline-size: 10rem;
  max-inline-size: 100%;
}

.option-toggle {
  flex: 0 1 auto;
  inline-size: auto;
  min-inline-size: 0;
  max-inline-size: 100%;
}

.option-toggle :deep(.v-input__control),
.option-toggle :deep(.v-selection-control),
.option-toggle :deep(.v-label),
.option-toggle :deep(.v-label > span) {
  min-inline-size: 0;
}

.option-toggle :deep(.v-label),
.option-toggle :deep(.v-label > span) {
  display: flex;
  flex: 1 1 auto;
}

.option-text {
  display: flex;
  flex: 1 1 auto;
  min-inline-size: 0;
  white-space: nowrap;
  align-items: center;
  gap: 0.5rem;
}

.option-text--wrap {
  flex-wrap: wrap;
}

.option-pair {
  display: flex;
  flex: 0 1 auto;
  min-inline-size: 0;
  align-items: center;
  gap: 0.5rem;
}

.option-input {
  flex: 0 1 auto;
  inline-size: 20rem;
  min-inline-size: 6rem;
}

.option-input--number {
  inline-size: 10rem;
}

@container (max-width: 22rem) {
  .option-text,
  .option-pair {
    flex-wrap: wrap;
  }

  .option-input {
    max-inline-size: 100%;
  }
}
</style>
