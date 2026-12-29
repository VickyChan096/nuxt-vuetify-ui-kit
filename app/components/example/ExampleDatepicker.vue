<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseDatepicker from '@/components/common/date/BaseDatepicker.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseFieldNotes from '@/components/example/showcase/ShowcaseFieldNotes.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type DateValue = string | string[] | null
type Density = (typeof densities)[number]
type LabelPosition = (typeof labelPositions)[number]
type LabelAlign = (typeof labelAligns)[number]
type Mode = (typeof modes)[number]
type Precision = (typeof precisions)[number]

const variants = ['outlined', 'underlined'] as const
const densities = ['compact', 'comfortable', 'default'] as const
const labelPositions = ['上方', '行內', '隱藏'] as const
const labelAligns = ['start', 'end'] as const
const modes = ['single', 'multiple', 'range'] as const
const precisions = ['日期', '日期時間', '月份'] as const

const states = ['Default', 'Disabled'] as const
const sampleDate = '2026-12-28T14:30:00'
const sampleDates = [sampleDate, '2027-01-08T09:00:00']
const stateValues = reactive<Record<string, DateValue>>(
  Object.fromEntries(
    states.flatMap((state) =>
      variants.flatMap((variant) =>
        precisions.flatMap((precision) => {
          const filled = state === 'Disabled'
          return [
            [`single-${precision}-${state}-${variant}`, filled ? sampleDate : null],
            [`multiple-${precision}-${state}-${variant}`, filled ? sampleDates : []],
            [`range-${precision}-${state}-${variant}`, filled ? sampleDates : null],
          ]
        })
      )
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
const mode = ref<Mode>('single')
const precision = ref<Precision>('日期')
const useRocYear = ref(false)
const useMinDate = ref(false)
const minDate = ref<DateValue>('2026-12-21')
const useMaxDate = ref(false)
const maxDate = ref<DateValue>('2027-01-29')
const useEnable = ref(false)
const useNativeOnMobile = ref(false)
const useUnit = ref(false)
const unitText = ref<string | null>('止')
const useClearable = ref(false)
const useRequired = ref(false)
const requiredMessage = ref<string | null>(String(isRequired('')))

const weekdays = [(date: Date) => date.getDay() !== 0 && date.getDay() !== 6]

const enabledText = (enabled: boolean, text: string | null) => (enabled ? text?.trim() || undefined : undefined)
const asText = (value: DateValue) => (typeof value === 'string' ? value : null)
const modelText = (value: DateValue | undefined) =>
  Array.isArray(value) ? `[${value.map((item) => JSON.stringify(item)).join(',\n ')}]` : JSON.stringify(value ?? null)
const valueKey = (state: string, variant: string) => `${mode.value}-${precision.value}-${state}-${variant}`

const labelPositionProps = computed(() => ({
  inlineLabel: labelPosition.value === '行內',
  invisibleLabel: labelPosition.value === '隱藏',
}))

const optionProps = computed(() => ({
  labelInfo: enabledText(useLabelInfo.value, labelInfoText.value),
  tooltip: enabledText(useTooltip.value, tooltipText.value),
  hint: enabledText(useHint.value, hintText.value),
  mode: mode.value,
  enableTime: precision.value === '日期時間',
  monthPlugin: precision.value === '月份',
  useRocYear: useRocYear.value,
  minDate: useMinDate.value ? asText(minDate.value) : undefined,
  maxDate: useMaxDate.value ? asText(maxDate.value) : undefined,
  enable: useEnable.value && precision.value !== '月份' ? weekdays : undefined,
  nativeOnMobile: useNativeOnMobile.value,
  unit: enabledText(useUnit.value, unitText.value),
  clearable: useClearable.value,
  required: useRequired.value,
}))

const stateProps = (state: string, variant: string) => ({
  disabled: state === 'Disabled',
  errorMessages: stateErrors.value[`${state}-${variant}`],
})

function validateStates() {
  if (!useRequired.value) {
    stateErrors.value = {}
    return
  }
  const message = requiredMessage.value?.trim() || undefined
  stateErrors.value = Object.fromEntries(
    variants.map((variant) => [
      `Default-${variant}`,
      isRequired(stateValues[valueKey('Default', variant)]) === true ? undefined : message,
    ])
  )
}

const period = reactive<{ start: DateValue; end: DateValue }>({ start: '2026-12-28', end: null })

const alignName = ref<string | null>('')
const alignFields = ['調查日期', '計畫核定公告預定完成日期'] as const
const alignValues = reactive<Record<string, DateValue>>({})
const labelWidth = ref<string | number | null>(8)
const labelAlign = ref<LabelAlign>('start')
const alignDensity = ref<Density>('compact')
</script>

<template>
  <ShowcaseSection title="日期 Datepicker">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li><code>v-model</code> 一律為西元，例如 <code>2026-01-10T00:00:00+08:00</code></li>
        <li><code>multiple</code>、<code>range</code> 時值為陣列；<code>range</code> 選完起訖兩天才更新</li>
        <li>可直接打字：2026/1/10、2026-01-10、20260110；民國模式為 115/1/10、1150110</li>
        <li>觸控裝置點欄位時不跳鍵盤，從月曆選日期；年份、時間仍可在月曆上輸入</li>
        <li>離開欄位或按 Enter 時套用，格式不對或超出範圍會還原成原本的值</li>
        <li>月曆上方可直接輸入年份，或用上下箭頭調整；在欄位按 ↓ 可用鍵盤操作月曆</li>
        <li><code>enable-time</code> 加上時間；<code>month-plugin</code> 只選月份，值為該月 1 日</li>
        <li>
          <code>native-on-mobile</code>
          在觸控裝置改用手機原生選擇器（預設關閉）；民國年、<code>range</code>、<code>multiple</code>、有
          <code>enable</code> 時仍用原本的月曆
        </li>
        <li>日期欄位的 <code>placeholder</code> 預設為日期格式，會跟著年份、精度與區間改變</li>
      </ul>
      <ShowcaseFieldNotes />
    </template>
    <ShowcaseCard subtitle="BaseDatepicker" title="狀態 / 樣式" :rows="states" :columns="variants" span="full">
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
        <ShowcaseRadioGroup v-model="mode" label="Mode" :options="modes" />
        <ShowcaseRadioGroup v-model="precision" label="Precision" :options="precisions" />
        <ShowcaseControlRow label="ROC year">
          <BaseCheckbox v-model="useRocYear" label="use-roc-year" />
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Min date">
          <BaseCheckbox v-model="useMinDate" class="option-toggle">
            <span class="option-text">
              min-date
              <span class="option-input" @click.capture.prevent>
                <BaseDatepicker v-model="minDate" label="最早日期" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Max date">
          <BaseCheckbox v-model="useMaxDate" class="option-toggle">
            <span class="option-text">
              max-date
              <span class="option-input" @click.capture.prevent>
                <BaseDatepicker v-model="maxDate" label="最晚日期" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Enable">
          <BaseCheckbox v-model="useEnable" label="enable（只開放平日，月份不適用）" />
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Mobile">
          <BaseCheckbox v-model="useNativeOnMobile" label="native-on-mobile（用手機開啟才看得到差別）" />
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
          <BaseDatepicker
            v-model="stateValues[valueKey(row, column)]"
            :label="labelText ?? undefined"
            :variant="variants[columnIndex]"
            :density="density"
            v-bind="{ ...labelPositionProps, ...optionProps, ...stateProps(row, column) }"
          />
          <p class="model-value showcase-text-caption">
            v-model：<code>{{ modelText(stateValues[valueKey(row, column)]) }}</code>
          </p>
        </div>
      </template>
    </ShowcaseCard>

    <ShowcaseCard title="起訖兩個欄位" span="full">
      <ul class="showcase-notes showcase-text-body period-notes">
        <li>迄日不能早於起日，起日不能晚於迄日，可以是同一天；另一欄沒有值時不限制</li>
        <li>
          起日的 <code>max-date</code> 綁迄日、迄日的
          <code>min-date</code> 綁起日；月曆上不能選範圍外的日期，打字超出範圍會還原
        </li>
      </ul>
      <div class="period">
        <div class="period-field">
          <BaseDatepicker v-model="period.start" label="起日" use-roc-year clearable :max-date="asText(period.end)" />
          <p class="model-value showcase-text-caption">
            v-model：<code>{{ modelText(period.start) }}</code>
          </p>
        </div>
        <span class="period-dash" aria-hidden="true">-</span>
        <div class="period-field">
          <BaseDatepicker v-model="period.end" label="迄日" use-roc-year clearable :min-date="asText(period.start)" />
          <p class="model-value showcase-text-caption">
            v-model：<code>{{ modelText(period.end) }}</code>
          </p>
        </div>
      </div>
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
          v-model="alignName"
          label="姓名"
          :density="alignDensity"
          inline-label
          hint="提示文字"
          error-messages="錯誤訊息"
          unit="單位"
        />
        <BaseDatepicker
          v-for="field in alignFields"
          :key="field"
          v-model="alignValues[field]"
          :label="field"
          :density="alignDensity"
          inline-label
          hint="提示文字"
          error-messages="錯誤訊息"
          unit="單位"
        />
      </div>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
}

.model-value {
  inline-size: 0;
  min-inline-size: 100%;
  margin-block-start: 0.5rem;
  color: var(--color-text-secondary);
  text-align: start;
  overflow-wrap: anywhere;
}

.model-value code {
  display: inline-block;
  vertical-align: top;
  white-space: pre-wrap;
}

.period-notes {
  margin-block-end: 1rem;
}

.period {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

.period-field {
  flex: 1 1 0;
  min-inline-size: 0;
}

/* 下移一個標籤列高，與輸入框垂直置中對齊（跟著 tokens） */
.period-dash {
  margin-block-start: calc(
    var(--text-style-component-default-regular-font-size) * var(--text-style-component-default-regular-line-height) +
      var(--component-Common-details-padding-top)
  );
  line-height: 2.5rem;
}

@container (max-width: 30rem) {
  .period {
    flex-direction: column;
  }

  .period-field {
    flex: none;
    inline-size: 100%;
  }

  .period-dash {
    display: none;
  }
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

.option-input {
  flex: 0 1 auto;
  inline-size: 20rem;
  min-inline-size: 6rem;
}

@container (max-width: 22rem) {
  .option-text {
    flex-wrap: wrap;
  }

  .option-input {
    max-inline-size: 100%;
  }
}
</style>
