export type RadioValue = number | string | boolean | null

export type RadioItem = {
  text: string
  value: RadioValue
  disabled?: boolean
  readonly?: boolean
}
