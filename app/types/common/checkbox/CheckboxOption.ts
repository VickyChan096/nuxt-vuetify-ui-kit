import type { InjectionKey } from 'vue'

export type CheckboxValue = number | string

export type CheckboxItem = {
  text: string
  value: CheckboxValue
  disabled?: boolean
  readonly?: boolean
}

export const checkboxGroupKey: InjectionKey<boolean> = Symbol('checkbox-group')
