<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import PasswordInput from '@/components/common/input/PasswordInput.vue'
import InfoTooltip from '@/components/common/tooltip/InfoTooltip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseCheckboxGroup from '@/components/example/showcase/ShowcaseCheckboxGroup.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { isRequired } from '@/utils/common/form/isRequired'

type Density = (typeof densities)[number]
type Alignment = (typeof alignments)[number]
type InputOption = (typeof inputOptions)[number]
type LabelType = (typeof labelTypes)[number]

const variants = ['outlined', 'underlined'] as const
const rows = ['Default', 'Disabled', 'Readonly'] as const
const inputOptions = ['tooltip', 'prepend icon', 'append icon', 'clearable', 'unit'] as const
const densities = ['compact', 'comfortable', 'default'] as const
const labelTypes = ['上方', '行內', '隱藏'] as const

// 多欄位對齊：外層設 --field-label-width、--field-label-align
const alignments = ['start', 'end'] as const
const alignFields = ['姓名', '電子信箱', '聯絡電話分機'] as const
const alignValues = reactive<Record<string, string | number | null>>({})
const labelWidth = ref<string | number | null>(8)
const labelAlign = ref<Alignment>('start')
const alignDensity = ref<Density>('compact')

const prefilled = new Set<string>(['Disabled', 'Readonly'])
const matrix = reactive<Record<string, string | number | null>>(
  Object.fromEntries(
    rows.flatMap((row) => variants.map((variant) => [`${row}-${variant}`, prefilled.has(row) ? '輸入內容' : '']))
  )
)

// 輸入框按清除時值會變成 null
const labelText = ref<string | null>('標籤')
const useLabelInfo = ref(false)
const labelInfoText = ref<string | null>('滑鼠移上去顯示的說明')
const labelType = ref<LabelType>('上方')
const density = ref<Density>('compact')
const options = ref<InputOption[]>([])
const isRequiredOn = ref(false)
const useHint = ref(false)
const hintText = ref<string | null>('提示文字')

const labelProps = computed(() => ({
  inlineLabel: labelType.value === '行內',
  invisibleLabel: labelType.value === '隱藏',
}))

// 驗證由頁面負責，錯誤用 error-messages 傳入
const [checkRequired] = isRequired()
// 預設填入必填檢查的訊息
const errorText = ref<string | null>(String(checkRequired?.('')))
const errors = ref<Record<string, string | undefined>>({})

const optionProps = computed(() => {
  const has = (option: InputOption) => options.value.includes(option)
  return {
    labelInfo: useLabelInfo.value ? labelInfoText.value?.trim() || undefined : undefined,
    tooltip: has('tooltip') ? '聚焦時顯示的說明' : undefined,
    prependInnerIcon: has('prepend icon') ? 'mdi:magnify' : undefined,
    appendInnerIcon: has('append icon') ? 'mdi:magnify' : undefined,
    appendInnerIconLabel: has('append icon') ? '搜尋' : undefined,
    required: isRequiredOn.value,
    clearable: has('clearable'),
    unit: has('unit') ? '單位' : undefined,
    hint: useHint.value ? hintText.value?.trim() || undefined : undefined,
  }
})

const rowProps = (row: string, column: string) => ({
  disabled: row === 'Disabled',
  readonly: row === 'Readonly',
  errorMessages: errors.value[`${row}-${column}`],
})

// 勾選 required 才檢查，停用的欄位不檢查；未通過時顯示輸入的錯誤訊息
function validate() {
  if (!isRequiredOn.value) {
    errors.value = {}
    return
  }
  const message = errorText.value?.trim()
  errors.value = Object.fromEntries(
    Object.entries(matrix)
      .filter(([key]) => !key.startsWith('Disabled'))
      .map(([key, value]) => [key, checkRequired?.(value) === true ? undefined : message || undefined])
  )
}

function clearErrors() {
  errors.value = {}
}

const passwords = reactive<Record<string, string>>({ outlined: '', underlined: '' })
const passwordErrors = ref<Record<string, string | undefined>>({})
const passwordRules = [
  { text: '長度至少 8 個字元', test: (value: string) => value.length >= 8 },
  { text: '包含英文大小寫', test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
  { text: '包含數字', test: (value: string) => /\d/.test(value) },
  { text: '包含特殊符號 @$!%*?&', test: (value: string) => /[@$!%*?&]/.test(value) },
]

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
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li>元件不做驗證：由頁面檢查後，把錯誤文字傳給 <code>error-messages</code></li>
        <li>樣式由 <code>variant</code> 控制：outlined、underlined；underlined 固定使用 compact</li>
        <li>
          *框線透明度已客製：一般狀態改用 <code>--component-VControl-outline-opacity</code>（Vuetify 預設
          0.38）；滑過、聚焦、錯誤時維持 Vuetify 預設
        </li>
        <li>
          *outlined 的左右內距已客製為 <code>--component-Common-details-padding-inline</code>：文字左側（Vuetify 預設
          16px），以及有前、後圖示時圖示外側的距離（Vuetify 預設 12px）
        </li>
        <li>
          *錯誤訊息列的上下間距已客製：上方 <code>--component-Common-details-padding-top</code>（Vuetify 預設
          6px）、下方 <code>--component-Common-details-padding-bottom</code>（Vuetify 預設 0）；後面接 hint
          時下方不留間距
        </li>
        <li>
          *outlined 的錯誤訊息左右縮排已客製為 <code>--component-Common-details-padding-inline</code>（Vuetify 預設
          16px），與輸入文字對齊；hint 也套用相同縮排
        </li>
        <li>
          *<code>hint</code> 為客製功能（Vuetify 原生的 hint
          有錯誤時會被錯誤訊息取代，所以未使用）：固定顯示在欄位下方，有錯誤時仍保留、排在錯誤訊息下方；寬度與輸入框相同，字級與錯誤訊息相同（component-small-regular）
        </li>
        <li>*<code>unit</code> 為客製功能：單位顯示在輸入框右側，與輸入文字對齊，文字樣式與標籤相同</li>
        <li>
          *欄位內右側的圖示按鈕為客製：<code>append-inner-icon</code> 不直接交給
          Vuetify，改放進自己的按鈕，可用鍵盤操作並有聚焦外框；<code>append-inner-icon-label</code>
          設按鈕名稱，點擊時觸發 <code>toggle-append-inner</code>，欄位停用時按鈕一起停用
        </li>
        <li>
          標籤有三種位置：上方（預設）、行內（<code>inline-label</code>）、隱藏（<code>invisible-label</code>，畫面上不顯示，報讀軟體仍會念出）
        </li>
        <li>
          多個行內標籤要對齊時，在外層設 <code>--field-label-width</code> 統一欄寬、<code>--field-label-align</code>
          控制靠左或靠右；標籤換行時會在欄位高度內垂直置中
        </li>
        <li>
          說明文字有三種：<code>hint</code> 固定顯示在欄位下方、<code>tooltip</code> 聚焦時顯示、<code>label-info</code>
          在標籤旁加說明圖示
        </li>
        <li>沒有設定 <code>placeholder</code> 時，自動顯示「輸入」加上標籤文字</li>
        <li>沒有錯誤時不保留訊息列的空間（<code>hide-details</code> 預設開啟），有錯誤時才顯示</li>
        <li>輸入值會自動去掉前後空白</li>
        <li><code>type="number"</code> 時，超出 <code>min</code>、<code>max</code> 的值會自動改成上下限；可以清空</li>
        <li><code>PasswordInput</code> 右側按鈕可切換顯示密碼；預設 slot 的內容會在聚焦時以提示顯示，可放密碼規則</li>
      </ul>
    </template>
    <ShowcaseCard subtitle="BaseInput" title="狀態 / 樣式" :rows="rows" :columns="variants" span="full">
      <template #controls>
        <ShowcaseControlRow label="Label">
          <div class="text-input">
            <BaseInput v-model="labelText" label="標籤文字" invisible-label />
          </div>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Label info">
          <BaseCheckbox v-model="useLabelInfo" class="option-toggle">
            <span class="option-text">
              label-info
              <!-- 輸入框在勾選項的 label 裡：在捕獲階段取消點擊的預設動作，點清除按鈕（會停止事件冒泡）才不會切換勾選 -->
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="labelInfoText" label="label-info 說明文字" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseRadioGroup v-model="labelType" label="Label position" :options="labelTypes" />
        <ShowcaseRadioGroup v-model="density" label="Density" :options="densities" />
        <ShowcaseCheckboxGroup v-model="options" label="Options" :options="inputOptions" />
        <ShowcaseControlRow label="Required">
          <BaseCheckbox v-model="isRequiredOn" class="option-toggle">
            <span class="option-text">
              required
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="errorText" label="required 錯誤訊息" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Hint">
          <BaseCheckbox v-model="useHint" class="option-toggle">
            <span class="option-text">
              hint
              <span class="option-input" @click.capture.prevent>
                <BaseInput v-model="hintText" label="hint 提示文字" invisible-label clearable />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Validate">
          <BaseButton text="驗證" @click="validate" />
          <BaseButton text="清除" variant="outlined" @click="clearErrors" />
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
            v-model="matrix[`${row}-${column}`]"
            :label="labelText ?? undefined"
            :variant="variants[columnIndex]"
            :density="density"
            placeholder="Placeholder"
            v-bind="{ ...labelProps, ...optionProps, ...rowProps(row, column) }"
          />
        </div>
      </template>
    </ShowcaseCard>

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
        <BaseInput
          v-for="field in alignFields"
          :key="field"
          v-model="alignValues[field]"
          :label="field"
          :density="alignDensity"
          unit="單位"
          error-messages="提示文字提示文字提示文字提示文字提示文字提示文字提示文字提示文字"
          hint="提示文字提示文字提示文字提示文字提示文字提示文字提示文字提示文字"
          inline-label
        />
        <BaseInput
          label="field"
          :density="alignDensity"
          unit="單位"
          error-messages="提示文字提示文字提示文字提示文字提示文字提示文字提示文字提示文字"
          inline-label
        />
      </div>
    </ShowcaseCard>

    <form class="contents-form" novalidate @submit.prevent="validatePassword">
      <ShowcaseCard subtitle="PasswordInput" title="狀態 / 樣式" :rows="['tooltip']" :columns="variants" span="full">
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
/* 2.5rem = 卡片左右內距 */
.matrix-cell {
  min-inline-size: min(16rem, 100cqi - 2.5rem);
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

.width-input {
  inline-size: 10rem;
  max-inline-size: 100%;
}

.text-input {
  inline-size: 20rem;
  max-inline-size: 100%;
}

/* 勾選框後面接輸入框，與按鈕頁的 icon 選項相同 */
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
</style>
