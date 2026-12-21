<script setup lang="ts">
import BaseIconButton from '@/components/common/button/BaseIconButton.vue'

/**
 * 元件展示卡片。
 * - 只給 title：一般卡片，內容放 default slot
 * - 給 rows（可加 columns）：規格矩陣表，左欄為 rows、上方為 columns，
 *   每一格用 #cell="{ row, column, rowIndex, columnIndex }" 渲染，列名可用 #row="{ row, label, rowIndex }" 自訂，
 *   欄名可用 #column="{ column, label, columnIndex }" 自訂；label 為顯示用文字（連字號換成空白，表頭再統一大寫開頭）
 * - subtitle：卡片副標（選填），例如同一區塊有多個元件時標出 BaseButton、BaseIconButton
 * - #controls：卡片專屬的調整選項（每個大項目用 ShowcaseControlRow 一行），
 *   位於表頭／標題列下方，預設收合，按表頭右側的箭頭展開
 * RWD：多欄的規格矩陣表在卡片寬度不足時改為直式堆疊（每列一個區塊，欄名移到各格前面，放不下時內容往下掉）
 * span：auto 佔一格；wide 在空間足夠時佔兩格；full 佔滿整列
 */
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    rows?: readonly string[]
    columns?: readonly string[]
    span?: 'auto' | 'wide' | 'full'
  }>(),
  { subtitle: undefined, rows: undefined, columns: undefined, span: 'auto' }
)

const slots = defineSlots<{
  default?: () => unknown
  /** 卡片專屬的調整選項（每個大項目用 ShowcaseControlRow 一行） */
  controls?: () => unknown
  cell?: (props: { row: string; column: string; rowIndex: number; columnIndex: number }) => unknown
  /** 自訂列名（左欄）內容，預設顯示 row 文字 */
  row?: (props: { row: string; label: string; rowIndex: number }) => unknown
  /** 自訂欄名（表頭）內容，預設顯示 column 文字 */
  column?: (props: { column: string; label: string; columnIndex: number }) => unknown
}>()

const titleId = useId()
const subtitleId = useId()
const controlsId = useId()
const tableColumns = computed(() => (props.columns?.length ? props.columns : ['']))
const multiColumn = computed(() => tableColumns.value.length > 1)
// 只有一欄又沒有展開按鈕的表格，在手機也放得下，不需要堆疊
const stackable = computed(() => multiColumn.value || Boolean(slots.controls))
// 有副標時，副標是 h3、卡片標題降為 h4
const titleTag = computed(() => (props.subtitle ? 'h4' : 'h3'))
const labelledBy = computed(() => (props.subtitle ? `${subtitleId} ${titleId}` : titleId))
// 選項區預設收合
const controlsOpen = ref(false)
// 顯示用文字：連字號換成空白（例如 null-option → null option）
const displayLabel = (text: string) => text.replaceAll('-', ' ')
</script>

<template>
  <article class="showcase-card" :class="`showcase-card--${span}`" :aria-labelledby="labelledBy">
    <h3 v-if="subtitle" :id="subtitleId" class="card-subtitle subtitle2-bold">{{ subtitle }}</h3>

    <!-- 堆疊時 display 會改掉，瀏覽器可能不再視為表格，因此明確標上 role -->
    <div v-if="rows" class="table-wrap" :class="{ 'table-wrap--stackable': stackable }">
      <table class="spec-table" role="table">
        <thead role="rowgroup">
          <tr class="head-row" role="row">
            <td class="corner" role="cell">
              <component :is="titleTag" :id="titleId" class="label-bold">{{ title }}</component>
            </td>
            <th v-for="(column, columnIndex) in tableColumns" :key="column" scope="col" role="columnheader" class="label-medium">
              <slot name="column" :column="column" :label="displayLabel(column)" :column-index="columnIndex">{{
                displayLabel(column)
              }}</slot>
            </th>
            <!-- 有選項才多一個窄欄放展開按鈕，避免窄螢幕時與欄名重疊 -->
            <td v-if="$slots.controls" class="toggle-col" role="cell">
              <BaseIconButton
                icon="mdi:filter-variant"
                :aria-label="controlsOpen ? '收合調整選項' : '展開調整選項'"
                :aria-expanded="controlsOpen"
                :aria-controls="controlsId"
                variant="flat"
                class="controls-toggle"
                @click="controlsOpen = !controlsOpen"
              />
            </td>
          </tr>
          <tr v-if="$slots.controls" v-show="controlsOpen" :id="controlsId" class="controls-row" role="row">
            <td role="cell" :colspan="tableColumns.length + 2">
              <div class="controls-panel"><slot name="controls" /></div>
            </td>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr v-for="(row, rowIndex) in rows" :key="row" role="row">
            <th scope="row" role="rowheader" class="label-medium">
              <slot name="row" :row="row" :label="displayLabel(row)" :row-index="rowIndex">{{ displayLabel(row) }}</slot>
            </th>
            <td v-for="(column, columnIndex) in tableColumns" :key="column" role="cell">
              <!-- 堆疊時才顯示的欄名；只有一欄時不需要 -->
              <div v-if="multiColumn" class="cell-label label-medium">
                <slot name="column" :column="column" :label="displayLabel(column)" :column-index="columnIndex">{{
                  displayLabel(column)
                }}</slot>
              </div>
              <div class="cell-content">
                <slot name="cell" :row="row" :column="column" :row-index="rowIndex" :column-index="columnIndex" />
              </div>
            </td>
            <td v-if="$slots.controls" class="toggle-col" aria-hidden="true" />
          </tr>
        </tbody>
      </table>
    </div>

    <template v-else>
      <div class="card-title-bar">
        <component :is="titleTag" :id="titleId" class="card-title label-bold">{{ title }}</component>
        <BaseIconButton
          v-if="$slots.controls"
          icon="mdi:filter-variant"
          :aria-label="controlsOpen ? '收合調整選項' : '展開調整選項'"
          :aria-expanded="controlsOpen"
          :aria-controls="controlsId"
          variant="flat"
          class="controls-toggle"
          @click="controlsOpen = !controlsOpen"
        />
      </div>
      <div v-if="$slots.controls" v-show="controlsOpen" :id="controlsId" class="controls-panel controls-panel--plain">
        <slot name="controls" />
      </div>
      <div class="card-body">
        <slot />
      </div>
    </template>
  </article>
</template>

<style scoped lang="scss">
.showcase-card {
  /* 表頭列底色：卡片底色混一點框線色，淺色、深色模式都看得出區隔 */
  --showcase-head-bg: color-mix(in srgb, var(--color-surface), var(--color-stroke-light) 15%);
  /* 資料欄之間的直線：比框線色再淡一些 */
  --showcase-divider: color-mix(in srgb, var(--color-surface), var(--color-stroke-light) 40%);

  min-inline-size: 0;
  overflow: hidden;
  border-radius: 4px;
  background-color: var(--color-surface);
}

.showcase-card--wide,
.showcase-card--full {
  grid-column: 1 / -1;
}

@container (min-width: 42rem) {
  .showcase-card--wide {
    grid-column: span 2;
  }
}

/* 卡片副標：位於卡片最上方，底色與表頭相同，以分隔線與表頭區隔 */
.card-subtitle {
  margin: 0;
  padding: 1rem 1.25rem;
  border-block-end: var(--foundation-border-width-root) solid var(--showcase-divider);
  background-color: var(--showcase-head-bg);
  color: var(--color-text-primary);
}

/* 一般卡片：標題列與矩陣表的表頭同樣式，右側放展開按鈕 */
.card-title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0 0.75rem 0 1.25rem;
  background-color: var(--showcase-head-bg);
}

.card-title {
  margin: 0;
  padding-block: 1.125rem;
}

.controls-toggle {
  flex: none;
}

/* 選項區：白底，每個大項目一行 */
.controls-panel {
  display: grid;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
}

.controls-panel--plain {
  border-block-end: var(--foundation-border-width-root) solid var(--showcase-divider);
}

/* 展開按鈕專用的窄欄：寬度貼合按鈕，內容列這一格留空、不加分隔線 */
.spec-table .toggle-col {
  inline-size: 1%;
  padding-inline: 0 0.5rem;
  border-inline-start: 0;
}

.card-body {
  padding: 1.25rem;
}

/* 規格矩陣表：以卡片寬度（而非視窗寬度）決定是否堆疊。
   overflow 只是保險，例如在選項區輸入很長的按鈕文字時才會用到 */
.table-wrap {
  container-type: inline-size;
  overflow-x: auto;
}

.cell-label {
  display: none;
}

.spec-table {
  inline-size: 100%;
  border-collapse: collapse;
}

.spec-table th,
.spec-table td {
  padding: 1rem 0.75rem;
  text-align: center;
  vertical-align: middle;
}

/* 表頭：淺灰底、欄名置中灰字；左上角為卡片標題 */
.spec-table thead tr {
  background-color: var(--showcase-head-bg);
}

.spec-table thead th,
.spec-table thead td {
  padding-block: 1.125rem;
  white-space: nowrap;
}

/* 表頭下方的選項列：白底、不套表頭的儲存格間距與置中 */
.spec-table thead tr.controls-row {
  background-color: var(--color-surface);
}

.spec-table thead .controls-row > td {
  padding: 0;
  border-block-end: var(--foundation-border-width-root) solid var(--showcase-divider);
  text-align: start;
  white-space: normal;
}

/* 欄名、列名統一大寫開頭（只改顯示，程式裡的值維持原樣） */
.spec-table thead th,
.spec-table tbody th {
  color: var(--color-text-secondary);
  font-weight: var(--typography-font-weight-regular);
  text-transform: capitalize;
}

/* 左欄（列名）靠左，寬度貼合內容 */
.spec-table .corner,
.spec-table tbody th {
  inline-size: 1%;
  padding-inline: 1.25rem 0.75rem;
  text-align: start;
  white-space: nowrap;
}

/* 資料欄之間的直線分隔（列名欄與第一個資料欄之間不加） */
.spec-table td + td {
  border-inline-start: var(--foundation-border-width-root) solid var(--showcase-divider);
}

.spec-table tbody tr:first-child > * {
  padding-block-start: 1.5rem;
}

.spec-table tbody tr:last-child > * {
  padding-block-end: 1.5rem;
}

.corner > * {
  margin: 0;
  color: var(--color-text-primary);
}

/* 堆疊版面：每列一個區塊，列名在上、各欄依序往下排 */
@mixin stacked {
  .table-wrap--stackable {
    .spec-table,
    .spec-table thead,
    .spec-table tbody,
    .spec-table tbody tr,
    .spec-table .controls-row,
    .spec-table .controls-row > td {
      display: block;
    }

    .spec-table .head-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    /* 欄名改由各格的 .cell-label 顯示 */
    .spec-table .head-row > th,
    .spec-table tbody .toggle-col {
      display: none;
    }

    .spec-table .corner,
    .spec-table .toggle-col {
      inline-size: auto;
    }

    .spec-table tbody tr {
      padding: 1.25rem;
    }

    .spec-table tbody tr + tr {
      border-block-start: var(--foundation-border-width-root) solid var(--showcase-divider);
    }

    .spec-table tbody th {
      display: block;
      inline-size: auto;
      padding: 0 0 0.25rem;
      color: var(--color-text-primary);
      font-weight: var(--typography-font-weight-bold);
      white-space: normal;
    }

    /* 欄名 + 內容並排；內容放不下時自動換到欄名下方 */
    .spec-table tbody td:not(.toggle-col) {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.375rem 1rem;
      padding: 0.5rem 0;
      border-inline-start: 0;
      text-align: start;
    }

    .spec-table tbody td:last-child {
      padding-block-end: 0;
    }

    .cell-label {
      display: block;
      flex: 0 0 7.5rem; /* 容得下「Underlined + 說明圖示」，各欄內容才會對齊 */
      color: var(--color-text-secondary);
      text-transform: capitalize;
    }

    .cell-content {
      flex: 1 1 auto;
      min-inline-size: 0;
      max-inline-size: 100%;
    }
  }
}

@container (max-width: 40rem) {
  @include stacked;
}

/* 滿版卡片的內容較寬（輸入欄位、大字級），提早堆疊 */
@container (max-width: 52rem) {
  .showcase-card--full {
    @include stacked;
  }
}
</style>

<style>
/* 深色模式的框線色很接近卡片底色，提高混色比例表頭才看得出來 */
html[data-theme='dark_mode'] .showcase-card {
  --showcase-head-bg: color-mix(in srgb, var(--color-surface), var(--color-stroke-light) 70%);
  --showcase-divider: var(--color-stroke-light);
}
</style>
