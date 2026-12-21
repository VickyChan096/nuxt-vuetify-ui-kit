import { MandarinTraditional } from 'flatpickr/dist/l10n/zh-tw.js'
import flatpickr from 'flatpickr'

MandarinTraditional.weekdays.shorthand = ['日', '一', '二', '三', '四', '五', '六']
MandarinTraditional.rangeSeparator = ' 至 '
MandarinTraditional.yearAriaLabel = '年份'
MandarinTraditional.monthAriaLabel = '月份'
MandarinTraditional.hourAriaLabel = '時'
MandarinTraditional.minuteAriaLabel = '分'
flatpickr.localize(MandarinTraditional)
