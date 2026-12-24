export type AlertProps = Omit<Alert, 'id' | 'modelValue' | 'onCloseEvent'>

export type Alert = {
  id: string
  modelValue?: boolean
  title?: string
  text?: string
  closable?: boolean
  icon?: string | false
  type?: 'success' | 'info' | 'warning' | 'error'
  timer?: boolean
  timeout?: number
  onCloseEvent?: () => void
}
