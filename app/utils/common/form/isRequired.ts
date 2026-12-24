type FieldValue = number | boolean | string | null | undefined | readonly unknown[]

export function isRequired(value: FieldValue): true | string {
  if (typeof value === 'string') return Boolean(value.trim()) || '必填'
  if (Array.isArray(value)) return value.length > 0 || '必填'
  return value === 0 || Boolean(value) || '必填'
}
