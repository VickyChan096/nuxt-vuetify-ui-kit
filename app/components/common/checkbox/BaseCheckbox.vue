<script lang="ts" setup>
import { checkboxGroupKey, type CheckboxValue } from '@/types/common/checkbox/CheckboxOption'

/**
 * 核取方塊，兩種用法：
 * - 單獨使用：v-model 為 boolean（例如同意條款）；有給 value 時 v-model 可為陣列
 *   <BaseCheckbox v-model="agreed" label="我已閱讀並同意" required :error-messages="error" />
 * - 放在 BaseCheckboxGroup 的 default slot 裡：給 value 即可，v-model 寫在群組上；
 *   密度、顏色、disabled、readonly 沒有指定時跟著群組（Vuetify 由群組提供預設值）
 * 需要客製 label（例如放連結）時寫在 default slot。驗證由頁面負責，錯誤用 error-messages 傳入。
 */
const props = withDefaults(
  defineProps<{
    id?: string
    value?: CheckboxValue
    label?: string
    density?: 'compact' | 'comfortable' | 'default'
    color?: string
    hint?: string
    indeterminate?: boolean
    required?: boolean
    disabled?: boolean
    readonly?: boolean
    errorMessages?: string | null
    hideDetails?: boolean
    invisibleLabel?: boolean
  }>(),
  {
    id: undefined,
    value: undefined,
    label: undefined,
    density: undefined,
    color: undefined,
    hint: undefined,
    // 預設 undefined：未指定時才會吃到群組的 disabled、readonly（指定 false 會蓋掉群組設定）
    disabled: undefined,
    readonly: undefined,
    errorMessages: undefined,
    hideDetails: true,
  }
)
// default: undefined：避免 Vue 把沒傳的 boolean 轉成 false，蓋掉群組提供的值
const model = defineModel<boolean | CheckboxValue[] | null>({ default: undefined })
const slots = useSlots()

const inGroup = inject(checkboxGroupKey, false)
const computedDensity = computed(() => props.density ?? (inGroup ? undefined : 'compact'))
const computedColor = computed(() => props.color ?? (inGroup ? undefined : 'primary'))

const generatedId = useId()
const innerId = computed(() => props.id || generatedId)
const hintId = computed(() => `${innerId.value}-hint`)
const computedHideDetails = computed(() => !props.errorMessages && props.hideDetails)
const describedBy = computed(() => {
  const ids = [props.errorMessages ? `${innerId.value}-messages` : undefined, props.hint ? hintId.value : undefined]
  return ids.filter(Boolean).join(' ') || undefined
})
</script>

<template>
  <div class="base-checkbox field-control">
    <VCheckbox
      :id="innerId"
      v-model="model"
      :value="value"
      :density="computedDensity"
      :color="computedColor"
      :indeterminate="indeterminate"
      :disabled="disabled"
      :readonly="readonly"
      :error-messages="errorMessages"
      :hide-details="computedHideDetails"
      :aria-describedby="describedBy"
      :aria-required="required ? true : undefined"
      :aria-invalid="errorMessages ? true : undefined"
    >
      <template v-if="label || slots.default" #label>
        <span :class="{ 'sr-only': invisibleLabel }">
          <slot>{{ label }}</slot
          ><span v-if="required" class="required-mark" aria-hidden="true">*</span>
        </span>
      </template>
    </VCheckbox>
    <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
/* 錯誤訊息、hint 的共用排版在 _field.scss（field-*） */

/* 內容一律靠左，不繼承外層（例如置中的表格儲存格）的 text-align */
.base-checkbox {
  text-align: start;
}

/* 列高跟著密度（28 / 36 / 40px），與 BaseRadio 一致；Vuetify 預設用輸入框高度 */
.base-checkbox :deep(.v-selection-control) {
  min-height: var(--v-selection-control-size);
  /* 圖示往左對齊欄位邊緣：圖示（24px）在列高內置中，左側會多出 (列高 - 24px) / 2 的留白 */
  margin-inline-start: calc((24px - var(--v-selection-control-size)) / 2);
}

.required-mark {
  margin-inline-start: 0.125rem;
  color: var(--color-error);
}
</style>
