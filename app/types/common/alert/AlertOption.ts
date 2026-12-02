export type AlertProps = Omit<Alert, 'id' | 'modelValue' | 'onCloseEvent'>

export type Alert = {
  id: string
  modelValue?: boolean
  title?: string
  text?: string
  closable?: boolean
  icon?: string
  type?: 'success' | 'info' | 'warning' | 'error'
  timer?: boolean
  onCloseEvent?: () => void
}
