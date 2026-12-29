import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

// 日期欄位的文字、v-model 字串與 Date 之間的轉換。年份可用西元或民國（useRocYear）
export const ROC_OFFSET = 1911

/** 欄位精度：日期、只到月份、日期加時間 */
export type DateKind = 'date' | 'month' | 'datetime'

const displayFormats: Record<DateKind, string> = { date: '/MM/DD', month: '/MM', datetime: '/MM/DD HH:mm' }

/** v-model 字串 → Date。只有日期的字串（2026-01-10）視為當地日期，不受時區影響 */
export function fromModelText(value: string | null | undefined, kind: DateKind) {
  if (!value) return undefined
  const date = dayjs(value)
  if (!date.isValid()) return undefined
  return (kind === 'datetime' ? date : date.startOf(kind === 'month' ? 'month' : 'day')).toDate()
}

/** Date → v-model 字串，含時區的 ISO 格式，例如 2026-01-10T00:00:00+08:00 */
export function toModelText(date: Date) {
  return dayjs(date).format()
}

const nativeFormats: Record<DateKind, string> = { date: 'YYYY-MM-DD', month: 'YYYY-MM', datetime: 'YYYY-MM-DDTHH:mm' }

/** Date → 瀏覽器原生日期欄位的 value、min、max */
export function toNativeText(date: Date | undefined, kind: DateKind) {
  return date ? dayjs(date).format(nativeFormats[kind]) : undefined
}

/** Date → 欄位顯示文字：2026/01/10、115/01/10、115/01、115/01/10 14:30 */
export function formatDateText(date: Date, kind: DateKind, useRocYear: boolean) {
  const year = date.getFullYear() - (useRocYear ? ROC_OFFSET : 0)
  return `${year}${dayjs(date).format(displayFormats[kind])}`
}

/** 月曆上日期的朗讀文字：民國 115 年 1 月 10 日 */
export function formatDateLabel(date: Date, kind: DateKind, useRocYear: boolean) {
  const year = useRocYear ? `民國 ${date.getFullYear() - ROC_OFFSET}` : date.getFullYear()
  const month = `${year} 年 ${date.getMonth() + 1} 月`
  return kind === 'month' ? month : `${month} ${date.getDate()} 日`
}

const monthPatterns = [/^(\d{1,4})[/\-.](\d{1,2})$/, /^(\d{2,4})(\d{2})$/]
const datePatterns = [/^(\d{1,4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/, /^(\d{2,4})(\d{2})(\d{2})$/]

/**
 * 使用者輸入的文字 → Date，無法辨識或日期不存在（2/30）時回傳 undefined。
 * 分隔符號可用 / - .，也可省略（1150110、20260110）；民國模式下輸入四位數年份視為西元。
 * 日期加時間的欄位可省略時間，視為 00:00
 */
export function parseDateText(text: string, kind: DateKind, useRocYear: boolean) {
  const [dateText = '', time = '00:00', ...rest] = text.trim().split(/\s+/)
  if (rest.length || (kind !== 'datetime' && time !== '00:00')) return undefined
  const parts = (kind === 'month' ? monthPatterns : datePatterns)
    .map((pattern) => pattern.exec(dateText))
    .find((match) => match !== null)
  if (!parts) return undefined

  const inputYear = Number(parts[1])
  if (inputYear < 1 || (!useRocYear && inputYear < 1000)) return undefined
  const year = useRocYear && inputYear < 1000 ? inputYear + ROC_OFFSET : inputYear
  const pad = (value: string) => value.padStart(2, '0')
  const date = dayjs(
    `${year}-${pad(parts[2] ?? '')}-${pad(parts[3] ?? '1')} ${time.padStart(5, '0')}`,
    'YYYY-MM-DD HH:mm',
    true
  )
  return date.isValid() ? date.toDate() : undefined
}
