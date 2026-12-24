<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import PasswordInput from '@/components/common/input/PasswordInput.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseFieldNotes from '@/components/example/showcase/ShowcaseFieldNotes.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type FieldValue = string | number | null
type Density = (typeof densities)[number]
type LabelPosition = (typeof labelPositions)[number]
type LabelAlign = (typeof labelAligns)[number]

const variants = ['outlined', 'underlined'] as const
const densities = ['compact', 'comfortable', 'default'] as const
const labelPositions = ['上方', '行內', '隱藏'] as const
const labelAligns = ['start', 'end'] as const

const states = ['Default', 'Disabled', 'Readonly'] as const
const prefilledStates = new Set<string>(['Disabled', 'Readonly'])
const stateValues = reactive<Record<string, FieldValue>>(
  Object.fromEntries(
    states.flatMap((state) =>
      variants.map((variant) => [`${state}-${variant}`, prefilledStates.has(state) ? '內容' : ''])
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
const useUnit = ref(false)
const unitText = ref<string | null>('單位')
const useClearable = ref(false)
const useRequired = ref(false)

const requiredMessage = ref<string | null>(String(isRequired('')))

const enabledText = (enabled: boolean, text: string | null) => (enabled ? text?.trim() || undefined : undefined)

const labelPositionProps = computed(() => ({
  inlineLabel: labelPosition.value === '行內',
  invisibleLabel: labelPosition.value === '隱藏',
}))

const optionProps = computed(() => ({
  labelInfo: enabledText(useLabelInfo.value, labelInfoText.value),
  tooltip: enabledText(useTooltip.value, tooltipText.value),
  prependInnerIcon: enabledText(usePrependIcon.value, prependIconName.value),
  appendInnerIcon: enabledText(useAppendIcon.value, appendIconName.value),
  appendInnerIconLabel: enabledText(useAppendIcon.value, appendIconLabel.value),
  required: useRequired.value,
  clearable: useClearable.value,
  unit: enabledText(useUnit.value, unitText.value),
  hint: enabledText(useHint.value, hintText.value),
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

const alignFields = ['姓名', '電子信箱', '緊急聯絡電話分機號碼'] as const
const alignValues = reactive<Record<string, FieldValue>>({})
const labelWidth = ref<FieldValue>(8)
const labelAlign = ref<LabelAlign>('start')
const alignDensity = ref<Density>('compact')

const passwordValues = reactive<Record<string, string>>({ outlined: '', underlined: '' })
const passwordRules = [
  { text: '長度至少 8 個字元', test: (value: string) => value.length >= 8 },
  { text: '包含英文大小寫', test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
  { text: '包含數字', test: (value: string) => /\d/.test(value) },
  { text: '包含特殊符號 @$!%*?&', test: (value: string) => /[@$!%*?&]/.test(value) },
]
</script>

<template>
  <ShowcaseSection title="輸入欄位 Input">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li>輸入值會自動去掉前後空白</li>
        <li>未設定 <code>placeholder</code> 時，自動顯示「輸入」加上標籤文字</li>
        <li><code>type="number"</code> 時，超出 <code>min</code>、<code>max</code> 的值會自動改成上下限，可以清空</li>
        <li>
          <code>append-inner-icon</code> 圖示按鈕客製：可用鍵盤操作並有聚焦外框，按鈕名稱由
          <code>append-inner-icon-label</code> 設定
        </li>
      </ul>
      <ShowcaseFieldNotes />
    </template>
    <ShowcaseCard subtitle="BaseInput" title="狀態 / 樣式" :rows="states" :columns="variants" span="full">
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
          <BaseInput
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
          <div class="width-input">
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
          v-for="field in alignFields"
          :key="field"
          v-model="alignValues[field]"
          :label="field"
          :density="alignDensity"
          inline-label
        />
      </div>
    </ShowcaseCard>

    <ShowcaseCard subtitle="PasswordInput" title="狀態 / 樣式" :rows="['Default']" :columns="variants" span="full">
      <template #cell="{ column, columnIndex }">
        <div class="matrix-cell">
          <PasswordInput v-model="passwordValues[column]" :variant="variants[columnIndex]" hint="請勿與原密碼相同">
            <ul class="rule-list">
              <li v-for="rule in passwordRules" :key="rule.text">
                <VIcon
                  :icon="rule.test(passwordValues[column] ?? '') ? 'mdi:check' : 'mdi:close'"
                  size="1rem"
                  aria-hidden="true"
                />
                {{ rule.text }}
              </li>
            </ul>
          </PasswordInput>
        </div>
      </template>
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

.width-input {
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

@container (max-width: 22rem) {
  .option-text,
  .option-pair {
    flex-wrap: wrap;
  }

  .option-input {
    max-inline-size: 100%;
  }
}

.rule-list {
  padding: 0;
  list-style: none;
}

.rule-list li {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
</style>
