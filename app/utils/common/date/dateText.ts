// 日期欄位的文字、v-model 字串與 Date 之間的轉換。年份可用西元或民國（useRocYear）
const ROC_OFFSET = 1911
export const rangeSeparator = ' 至 '

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

/** 建立當地時間的日期；2 月 30 日這類不存在的日期回傳 undefined */
function createDate(year: number, month: number, day: number) {
  const date = new Date(year, month - 1, day)
  // 0–99 年會被 Date 當成 19xx，一併在這裡擋掉
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : undefined
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** v-model 字串 → Date。只有日期的字串（2026-01-10）視為當地日期，不受時區影響 */
export function fromModelText(value: string | null | undefined) {
  if (!value) return undefined
  const dateOnly = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(value)
  if (dateOnly) return createDate(Number(dateOnly[1]), Number(dateOnly[2]), Number(dateOnly[3]))
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : startOfDay(date)
}

/** Date → v-model 字串，含時區的 ISO 格式，例如 2026-01-10T00:00:00+08:00 */
export function toModelText(date: Date) {
  const offset = -date.getTimezoneOffset()
  const sign = offset < 0 ? '-' : '+'
  const zone = `${sign}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00${zone}`
}

export function formatYear(year: number, useRocYear: boolean) {
  return useRocYear ? `民國 ${year - ROC_OFFSET} 年` : `${year} 年`
}

/** 年份清單的選項：空間較窄，不加「民國」 */
export function formatYearOption(year: number, useRocYear: boolean) {
  return `${useRocYear ? year - ROC_OFFSET : year} 年`
}

/** Date → 欄位顯示文字：2026/01/10 或 115/01/10 */
export function formatDateText(date: Date, useRocYear: boolean) {
  const year = useRocYear ? date.getFullYear() - ROC_OFFSET : date.getFullYear()
  return `${year}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`
}

/**
 * 使用者輸入的文字 → Date，無法辨識時回傳 undefined。
 * 分隔符號可用 / - .，也可省略（1150110、20260110）；民國模式下輸入四位數年份視為西元
 */
export function parseDateText(text: string, useRocYear: boolean) {
  const value = text.trim()
  const parts = /^(\d{1,4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/.exec(value) ?? /^(\d{2,4})(\d{2})(\d{2})$/.exec(value)
  if (!parts) return undefined
  const year = Number(parts[1])
  if (year < 1 || (!useRocYear && year < 1000)) return undefined
  return createDate(useRocYear && year < 1000 ? year + ROC_OFFSET : year, Number(parts[2]), Number(parts[3]))
}
