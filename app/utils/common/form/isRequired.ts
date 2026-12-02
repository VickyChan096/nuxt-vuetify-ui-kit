export const telephonePattern = /^\(?\d{2,4}\)?[-\s]?\d{3,4}[-\s]?\d{3,4}$/
export const cellphonePattern = /^09\d{2}[-\s]?\d{3}[-\s]?\d{3}$/
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FieldValue = number | boolean | string | null | undefined | readonly unknown[]

export function isRequired(enabled = true): ((value: FieldValue) => true | string)[] {
  if (!enabled) return []

  return [
    (value) => {
      if (typeof value === 'string') return Boolean(value.trim()) || '必填'
      if (Array.isArray(value)) return value.length > 0 || '必填'
      return value === 0 || Boolean(value) || '必填'
    },
  ]
}
