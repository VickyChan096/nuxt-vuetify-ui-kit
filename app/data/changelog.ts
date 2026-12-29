export type ChangelogEntry = {
  date: string
  items: string[]
}

export const changelog: ChangelogEntry[] = [
  {
    date: '2026-12-29',
    items: [
      'BaseDatepicker 新增 native-on-mobile：手機可改用原生日期選擇器，預設關閉',
      'BaseDatepicker 新增 disable：指定不能選的日期',
      'BaseDatepicker 新增 prepend-inner-icon；多選、區間拉成個別範例',
      '月曆樣式調整：年份與時間的上下箭頭加大並統一，月份改為膠囊形；修正打字輸入月份區間時的標示',
      '修正 BaseDatepicker：月份多選可在月曆上累加與取消；只選月份時，enable、disable 以整個月判斷；切換成唯讀後不能再打字',
      'BaseDatepicker 在手機點欄位時不跳鍵盤，避免擋住月曆；月份箭頭改為白色',
    ],
  },
  {
    date: '2026-12-28',
    items: [
      '開放日期 Datepicker 展示頁，可調整模式、精度、民國年與可選範圍',
      '新增下拉輸入 Combobox 展示頁；BaseCombobox 新增 prepend-inner-icon',
      'BaseSelect 多選：全選項目固定在選單頂端，可用鍵盤移動到全選項目；(+n) 改為半形',
      'BaseSelect 新增 prepend-inner-icon',
      'Input、Textarea、Select、Combobox 的 name、autofocus、事件等屬性改為傳給輸入框',
      'Textarea 預設 5 行，展示頁新增行內標籤多欄位對齊',
      '各展示頁移除 Readonly 狀態，欄位共用說明註明保留 readonly 模式',
      '套用 MetaUI 新設定：調整 on-background-secondary 色彩',
    ],
  },
  {
    date: '2026-12-24',
    items: [
      '套用 MetaUI tokens v0.2.0，調整表單欄位與展示頁',
      '調整 Input 欄位、token 預覽與展示頁',
      '調整 Textarea 欄位與展示頁',
    ],
  },
  {
    date: '2026-12-21',
    items: [
      '新增 BaseRadio、BaseRadioGroup、BaseCheckbox、BaseCheckboxGroup',
      '新增 BaseTextarea、BaseDatepicker（flatpickr + dayjs）、BaseCombobox',
      'BaseAlert 對齊 Figma 設計',
      '展示表格在窄螢幕改為上下堆疊；修正 compact 底線在小數像素比時粗細不一',
    ],
  },
  {
    date: '2026-12-02',
    items: ['建立 Nuxt + Vuetify UI Kit，部署到 GitHub Pages'],
  },
]
