<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import BaseCombobox from '@/components/common/select/BaseCombobox.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseFieldNotes from '@/components/example/showcase/ShowcaseFieldNotes.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type Density = (typeof densities)[number]
type LabelPosition = (typeof labelPositions)[number]
type LabelAlign = (typeof labelAligns)[number]

const variants = ['outlined', 'underlined'] as const
const densities = ['compact', 'comfortable', 'default'] as const
const labelPositions = ['上方', '行內', '隱藏'] as const
const labelAligns = ['start', 'end'] as const

const items = [
  '選項一',
  '選項二',
  '選項三',
  '選項四',
  '這是一個很長的選項一共有十六個字',
  '選項六',
  '選項七',
  '選項八',
  '選項九',
  '選項十',
]

const states = ['Default', 'Disabled'] as const
const stateValues = reactive<Record<string, string | null>>(
  Object.fromEntries(
    states.flatMap((state) =>
      variants.map((variant) => [`${state}-${variant}`, state === 'Disabled' ? '選項一' : null])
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
const prependIconName = ref<string | null>('mdi:map-marker')
const useMaxlength = ref(false)
const maxlength = ref<string | number | null>(10)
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
  hint: enabledText(useHint.value, hintText.value),
  prependInnerIcon: enabledText(usePrependIcon.value, prependIconName.value),
  maxlength: useMaxlength.value && maxlength.value ? Number(maxlength.value) : undefined,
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
    variants.map((variant) => {
      const key = `Default-${variant}`
      return [key, isRequired(stateValues[key]) === true ? undefined : message]
    })
  )
}

const alignName = ref<string | null>('')
const alignFields = ['受託單位', '計畫共同主持人姓名與職稱'] as const
const alignValues = reactive<Record<string, string | null>>({})
const labelWidth = ref<string | number | null>(8)
const labelAlign = ref<LabelAlign>('start')
const alignDensity = ref<Density>('compact')
</script>

<template>
  <ShowcaseSection title="下拉輸入 Combobox">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li>可以從選項挑選，也可以直接輸入選項以外的內容；值就是欄位裡的文字</li>
        <li><code>items</code> 是文字陣列；打字時依輸入內容篩選，沒有符合的選項時不顯示選單</li>
        <li>只支援單選；選項的顯示文字和值不同，或需要多選時，改用 <code>BaseSelect</code></li>
      </ul>
      <ShowcaseFieldNotes />
    </template>
    <ShowcaseCard subtitle="BaseCombobox" title="狀態 / 樣式" :rows="states" :columns="variants" span="full">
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
        <ShowcaseControlRow label="Maxlength">
          <BaseCheckbox v-model="useMaxlength" class="option-toggle">
            <span class="option-text">
              maxlength
              <span class="option-input number-input" @click.capture.prevent>
                <BaseInput v-model="maxlength" label="字數上限" type="number" :min="1" invisible-label clearable />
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
          <BaseCombobox
            v-model="stateValues[`${row}-${column}`]"
            :label="labelText ?? undefined"
            :items="items"
            :variant="variants[columnIndex]"
            :density="density"
            v-bind="{ ...labelPositionProps, ...optionProps, ...stateProps(row, column) }"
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
          v-model="alignName"
          label="姓名"
          :density="alignDensity"
          inline-label
          hint="提示文字"
          error-messages="錯誤訊息"
          unit="單位"
        />
        <BaseCombobox
          v-for="field in alignFields"
          :key="field"
          v-model="alignValues[field]"
          :label="field"
          :items="items"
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

.number-input {
  inline-size: 10rem;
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
