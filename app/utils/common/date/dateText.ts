import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

// 日期欄位的顯示文字、v-model 字串、原生欄位字串與 Date 之間的轉換。
// useRocYear 為 true 時，顯示與輸入的年份用民國；v-model 與原生欄位一律是西元

/** 欄位精度：日期、只到月份、日期加時間 */
export type DateKind = 'date' | 'month' | 'datetime'

/** 西元年 - 1911 = 民國年 */
export const ROC_OFFSET = 1911

// 顯示格式不含年份，年份另外依西元或民國組合
const displayFormats: Record<DateKind, string> = { date: '/MM/DD', month: '/MM', datetime: '/MM/DD HH:mm' }
const nativeFormats: Record<DateKind, string> = { date: 'YYYY-MM-DD', month: 'YYYY-MM', datetime: 'YYYY-MM-DDTHH:mm' }

// 依序為有分隔符號、省略分隔符號
const datePatterns = [/^(\d{1,4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/, /^(\d{2,4})(\d{2})(\d{2})$/]
const monthPatterns = [/^(\d{1,4})[/\-.](\d{1,2})$/, /^(\d{2,4})(\d{2})$/]

/**
 * v-model 字串 → Date，空值或無法辨識時回傳 undefined。
 * 只有日期的字串（2026-01-10）視為當地日期，不受時區影響。
 * 精度為日期時取當天 00:00，月份時取該月 1 日 00:00
 */
export function fromModelText(value: string | null | undefined, kind: DateKind) {
  if (!value) return undefined
  const date = dayjs(value)
  if (!date.isValid()) return undefined
  if (kind === 'datetime') return date.toDate()
  return date.startOf(kind === 'month' ? 'month' : 'day').toDate()
}

/** Date → v-model 字串，含當地時區的 ISO 格式，例如 2026-01-10T00:00:00+08:00 */
export function toModelText(date: Date) {
  return dayjs(date).format()
}

/** Date → 瀏覽器原生日期欄位的 value、min、max：2026-01-10、2026-01、2026-01-10T14:30 */
export function toNativeText(date: Date | undefined, kind: DateKind) {
  return date ? dayjs(date).format(nativeFormats[kind]) : undefined
}

/** Date → 欄位顯示文字：2026/01/10、2026/01、2026/01/10 14:30；民國為 115/01/10 */
export function formatDateText(date: Date, kind: DateKind, useRocYear: boolean) {
  const year = date.getFullYear() - (useRocYear ? ROC_OFFSET : 0)
  return `${year}${dayjs(date).format(displayFormats[kind])}`
}

/** Date → 月曆上日期的朗讀文字，不含時間：2026 年 1 月 10 日、民國 115 年 1 月 10 日；精度為月份時只到月 */
export function formatDateLabel(date: Date, kind: DateKind, useRocYear: boolean) {
  const year = useRocYear ? `民國 ${date.getFullYear() - ROC_OFFSET}` : date.getFullYear()
  const month = `${year} 年 ${date.getMonth() + 1} 月`
  return kind === 'month' ? month : `${month} ${date.getDate()} 日`
}

/**
 * 使用者輸入的文字 → Date，無法辨識或日期不存在（2/30）時回傳 undefined。
 * - 分隔符號可用 / - .，也可省略（20260110、1150110），省略時月、日要補滿兩位
 * - 民國模式下，年份 1000 以上視為西元；西元模式下，年份小於 1000 視為無法辨識
 * - 精度為日期加時間時，時間可省略，視為 00:00；其他精度只接受 00:00，有別的時間視為無法辨識
 */
export function parseDateText(text: string, kind: DateKind, useRocYear: boolean) {
  const [dateText = '', time = '00:00', ...rest] = text.trim().split(/\s+/)
  if (rest.length || (kind !== 'datetime' && time !== '00:00')) return undefined

  const patterns = kind === 'month' ? monthPatterns : datePatterns
  const parts = patterns.map((pattern) => pattern.exec(dateText)).find((match) => match !== null)
  if (!parts) return undefined

  const [, yearText, monthText = '', dayText = '1'] = parts
  const inputYear = Number(yearText)
  if (inputYear < 1 || (!useRocYear && inputYear < 1000)) return undefined
  const year = inputYear < 1000 ? inputYear + ROC_OFFSET : inputYear

  const dateString = `${year}-${monthText.padStart(2, '0')}-${dayText.padStart(2, '0')} ${time.padStart(5, '0')}`
  const date = dayjs(dateString, 'YYYY-MM-DD HH:mm', true)
  return date.isValid() ? date.toDate() : undefined
}
