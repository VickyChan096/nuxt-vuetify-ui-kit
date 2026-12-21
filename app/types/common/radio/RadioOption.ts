// BaseRadioGroup、BaseRadio 共用的型別
export type RadioValue = number | string | boolean | null

// BaseRadioGroup items 的一筆選項；需要客製 label 時改在 slot 放 BaseRadio
export type RadioItem = {
  text: string
  value: RadioValue
  disabled?: boolean
  readonly?: boolean
}
