import type { InjectionKey } from 'vue'

// BaseCheckboxGroup、BaseCheckbox 共用的型別
export type CheckboxValue = number | string

// BaseCheckboxGroup items 的一筆選項；需要客製 label 時改在 slot 放 BaseCheckbox
export type CheckboxItem = {
  text: string
  value: CheckboxValue
  disabled?: boolean
  readonly?: boolean
}

// BaseCheckbox 用來判斷自己是否放在 BaseCheckboxGroup 裡
export const checkboxGroupKey: InjectionKey<boolean> = Symbol('checkbox-group')
