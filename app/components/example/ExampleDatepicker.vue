<script setup lang="ts">
import dayjs from 'dayjs'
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
type Precision = (typeof precisions)[number]
type ModePrecision = (typeof modePrecisions)[number]

const variants = ['outlined', 'underlined'] as const
const densities = ['compact', 'comfortable', 'default'] as const
const labelPositions = ['上方', '行內', '隱藏'] as const
const labelAligns = ['start', 'end'] as const
const precisions = ['日期', '日期時間', '月份'] as const
const modePrecisions = ['日期', '月份'] as const

const enabledText = (enabled: boolean, text: string | null) => (enabled ? text?.trim() || undefined : undefined)
const asText = (value: DateValue) => (typeof value === 'string' ? value : null)
const asDates = (value: DateValue) => (Array.isArray(value) ? value : undefined)
const modelText = (value: DateValue | undefined) =>
  Array.isArray(value) ? `[${value.map((item) => JSON.stringify(item)).join(', ')}]` : JSON.stringify(value ?? null)

const states = ['Default', 'Disabled'] as const
const sampleDate = '2026-12-28T14:30:00'
const sampleDates = [sampleDate, '2027-01-08T09:00:00']
const stateValues = reactive<Record<string, DateValue>>(
  Object.fromEntries(
    states.flatMap((state) =>
      variants.flatMap((variant) =>
        precisions.map((precision) => [`${precision}-${state}-${variant}`, state === 'Disabled' ? sampleDate : null])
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
const usePrependIcon = ref(false)
const prependIconName = ref<string | null>('mdi:clock-outline')
const useUnit = ref(false)
const unitText = ref<string | null>('止')
const useClearable = ref(false)
const useRequired = ref(false)
const requiredMessage = ref<string | null>(String(isRequired('')))

const precision = ref<Precision>('日期')
const useRocYear = ref(false)
const useMinDate = ref(false)
const minDate = ref<DateValue>(null)
const useMaxDate = ref(false)
const maxDate = ref<DateValue>(null)
const useEnable = ref(false)
const enableDates = ref<DateValue>([])
const useDisable = ref(false)
const disableDates = ref<DateValue>([])
const useNativeOnMobile = ref(false)
const isNativeBlocked = computed(() => useRocYear.value || useEnable.value || useDisable.value)

const dayFromToday = (days: number) => dayjs().add(days, 'day').format('YYYY-MM-DD')
onMounted(() => {
  minDate.value = dayFromToday(-3)
  maxDate.value = dayFromToday(3)
  enableDates.value = [-1, 1, 3].map(dayFromToday)
  disableDates.value = [2, 3].map(dayFromToday)
})

const valueKey = (state: string, variant: string) => `${precision.value}-${state}-${variant}`

const labelPositionProps = computed(() => ({
  inlineLabel: labelPosition.value === '行內',
  invisibleLabel: labelPosition.value === '隱藏',
}))

const optionProps = computed(() => ({
  labelInfo: enabledText(useLabelInfo.value, labelInfoText.value),
  tooltip: enabledText(useTooltip.value, tooltipText.value),
  hint: enabledText(useHint.value, hintText.value),
  prependInnerIcon: enabledText(usePrependIcon.value, prependIconName.value),
  unit: enabledText(useUnit.value, unitText.value),
  clearable: useClearable.value,
  required: useRequired.value,
  enableTime: precision.value === '日期時間',
  monthPlugin: precision.value === '月份',
  useRocYear: useRocYear.value,
  minDate: useMinDate.value ? asText(minDate.value) : undefined,
  maxDate: useMaxDate.value ? asText(maxDate.value) : undefined,
  enable: useEnable.value ? asDates(enableDates.value) : undefined,
  disable: useDisable.value ? asDates(disableDates.value) : undefined,
  nativeOnMobile: useNativeOnMobile.value,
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

const modeExamples = reactive<
  {
    mode: 'multiple' | 'range'
    title: string
    label: string
    notes: string[]
    precision: ModePrecision
    useRocYear: boolean
    value: DateValue
  }[]
>([
  {
    mode: 'multiple',
    title: '多選 multiple',
    label: '調查日期',
    notes: [
      '可以選多個日期，再點一次取消；值為陣列，依日期先後排序，沒有選時是空陣列',
      '打字時用逗號分隔：2026/12/28, 2027/1/8',
      '不適合加上時間：月曆只有一組時間，只會套用到最後點的日期；需要時請用多個日期時間欄位',
    ],
    precision: '日期',
    useRocYear: false,
    value: sampleDates,
  },
  {
    mode: 'range',
    title: '區間 range',
    label: '調查期間',
    notes: [
      '在同一個欄位選起訖兩天；值為 [起, 迄]，選完兩天才更新，只選一天就關閉會還原',
      '打字時用「至」或「~」分隔：2026/12/28 至 2027/1/8',
      '不適合加上時間：起訖共用一組時間；需要時請用起訖兩個欄位',
    ],
    precision: '日期',
    useRocYear: false,
    value: sampleDates,
  },
])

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
        <li>可直接打字：2026/1/10、2026-01-10、20260110；民國模式為 115/1/10、1150110</li>
        <li>手機、平板點欄位時不跳鍵盤，直接在月曆上點選日期；月曆裡的年份和時間可以點進去打數字</li>
        <li>離開欄位或按 Enter 時套用，格式不對或超出範圍會還原成原本的值</li>
        <li>月曆上方可直接輸入年份，或用上下箭頭調整；在欄位按 ↓ 可用鍵盤操作月曆</li>
        <li><code>enable</code> 列出可以選的日期，其他日期不能選；是陣列，可放日期字串或函式（例如只開放平日）</li>
        <li><code>disable</code> 相反，列出不能選的日期，寫法相同；兩個都有時，<code>enable</code> 裡再扣掉這些日期</li>
        <li><code>enable-time</code> 加上時間；<code>month-plugin</code> 只選月份，值為該月 1 日</li>
        <li>
          <code>native-on-mobile</code>
          在觸控裝置改用手機原生選擇器（預設關閉）；民國年、<code>range</code>、<code>multiple</code>、有
          <code>enable</code> 或 <code>disable</code> 時只能使用 flatpickr 的月曆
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
        <ShowcaseRadioGroup v-model="precision" label="日期精度" :options="precisions" />
        <ShowcaseControlRow label="民國年">
          <BaseCheckbox v-model="useRocYear" label="use-roc-year" />
        </ShowcaseControlRow>
        <ShowcaseControlRow label="最早日期">
          <BaseCheckbox v-model="useMinDate" class="option-toggle">
            <span class="option-text">
              min-date
              <span class="option-input" @click.capture.prevent>
                <BaseDatepicker v-model="minDate" label="最早日期" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="最晚日期">
          <BaseCheckbox v-model="useMaxDate" class="option-toggle">
            <span class="option-text">
              max-date
              <span class="option-input" @click.capture.prevent>
                <BaseDatepicker v-model="maxDate" label="最晚日期" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="可選日期">
          <BaseCheckbox v-model="useEnable" class="option-toggle">
            <span class="option-text">
              enable
              <span class="option-input option-input--dates" @click.capture.prevent>
                <BaseDatepicker v-model="enableDates" label="可選日期" mode="multiple" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="不可選日期">
          <BaseCheckbox v-model="useDisable" class="option-toggle">
            <span class="option-text">
              disable
              <span class="option-input option-input--dates" @click.capture.prevent>
                <BaseDatepicker v-model="disableDates" label="不可選日期" mode="multiple" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="手機原生選擇器">
          <span class="column-head">
            <BaseCheckbox v-model="useNativeOnMobile" label="native-on-mobile" :disabled="isNativeBlocked" />
            <InfoTooltip text="用手機開啟才看得到差別；民國年、range、multiple、有 enable 或 disable 時不能使用" />
          </span>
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
            v-model <code>{{ modelText(stateValues[valueKey(row, column)]) }}</code>
          </p>
        </div>
      </template>
    </ShowcaseCard>

    <ShowcaseCard v-for="example in modeExamples" :key="example.mode" :title="example.title" span="full">
      <template #controls>
        <ShowcaseRadioGroup v-model="example.precision" label="日期精度" :options="modePrecisions" />
        <ShowcaseControlRow label="民國年">
          <BaseCheckbox v-model="example.useRocYear" label="use-roc-year" />
        </ShowcaseControlRow>
      </template>
      <ul class="showcase-notes showcase-text-body card-notes">
        <li v-for="note in example.notes" :key="note">{{ note }}</li>
      </ul>
      <BaseDatepicker
        v-model="example.value"
        :label="example.label"
        :mode="example.mode"
        :month-plugin="example.precision === '月份'"
        :use-roc-year="example.useRocYear"
        clearable
      />
      <p class="model-value showcase-text-caption">
        v-model <code>{{ modelText(example.value) }}</code>
      </p>
    </ShowcaseCard>

    <ShowcaseCard title="起訖兩個欄位" span="full">
      <ul class="showcase-notes showcase-text-body card-notes">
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
            v-model <code>{{ modelText(period.start) }}</code>
          </p>
        </div>
        <span class="period-dash" aria-hidden="true">-</span>
        <div class="period-field">
          <BaseDatepicker v-model="period.end" label="迄日" use-roc-year clearable :min-date="asText(period.start)" />
          <p class="model-value showcase-text-caption">
            v-model <code>{{ modelText(period.end) }}</code>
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
.label-input {
  inline-size: 20rem;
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

.option-input--dates {
  inline-size: 32rem;
}

@container (max-width: 22rem) {
  .option-text {
    flex-wrap: wrap;
  }

  .option-input {
    max-inline-size: 100%;
  }
}

.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
}

.model-value {
  inline-size: 0;
  min-inline-size: 100%;
  margin-block-start: 0.5rem;
  padding: 0.25rem 0.5rem;
  background-color: var(--color-background-secondary);
  color: var(--color-text-secondary);
  text-align: start;
  overflow-wrap: anywhere;
}

.model-value code {
  margin-inline-start: 0.25rem;
  color: var(--color-text-primary);
}

.card-notes {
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

.width-input {
  inline-size: 10rem;
  max-inline-size: 100%;
}
</style>
