<script setup lang="ts">
import BaseIconButton from '@/components/common/button/BaseIconButton.vue'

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
  controls?: () => unknown
  cell?: (props: { row: string; column: string; rowIndex: number; columnIndex: number }) => unknown
  row?: (props: { row: string; label: string; rowIndex: number }) => unknown
  column?: (props: { column: string; label: string; columnIndex: number }) => unknown
}>()

const titleId = useId()
const subtitleId = useId()
const controlsId = useId()
const tableColumns = computed(() => (props.columns?.length ? props.columns : ['']))
const multiColumn = computed(() => tableColumns.value.length > 1)
const canStack = computed(() => multiColumn.value || Boolean(slots.controls))
const titleTag = computed(() => (props.subtitle ? 'h4' : 'h3'))
const labelledBy = computed(() => (props.subtitle ? `${subtitleId} ${titleId}` : titleId))
const controlsOpen = ref(false)
const displayLabel = (text: string) => text.replaceAll('-', ' ')
</script>

<template>
  <article class="showcase-card" :class="`showcase-card--${span}`" :aria-labelledby="labelledBy">
    <h3 v-if="subtitle" :id="subtitleId" class="card-subtitle showcase-text-subtitle">{{ subtitle }}</h3>
    <div v-if="rows" class="table-wrap" :class="{ 'table-wrap--can-stack': canStack }">
      <table class="spec-table" role="table">
        <thead role="rowgroup">
          <tr class="head-row" role="row">
            <td class="corner" role="cell">
              <component :is="titleTag" :id="titleId" class="showcase-text-body-medium">{{ title }}</component>
            </td>
            <th
              v-for="(column, columnIndex) in tableColumns"
              :key="column"
              scope="col"
              role="columnheader"
              class="showcase-text-body-medium"
            >
              <slot name="column" :column="column" :label="displayLabel(column)" :column-index="columnIndex">{{
                displayLabel(column)
              }}</slot>
            </th>
            <td v-if="$slots.controls" class="toggle-col" role="cell">
              <BaseIconButton
                icon="mdi:filter-variant"
                :aria-label="controlsOpen ? '收合調整選項' : '展開調整選項'"
                :aria-expanded="controlsOpen"
                :aria-controls="controlsId"
                :variant="controlsOpen ? 'flat' : 'tonal'"
                :color="controlsOpen ? 'primary' : 'primary-emphasis'"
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
            <th scope="row" role="rowheader" class="showcase-text-body-medium">
              <slot name="row" :row="row" :label="displayLabel(row)" :row-index="rowIndex">{{
                displayLabel(row)
              }}</slot>
            </th>
            <td v-for="(column, columnIndex) in tableColumns" :key="column" role="cell">
              <div v-if="multiColumn" class="cell-label showcase-text-body-medium">
                <slot name="column" :column="column" :label="displayLabel(column)" :column-index="columnIndex">{{
                  displayLabel(column)
                }}</slot>
              </div>
              <div class="cell-content showcase-demo">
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
        <component :is="titleTag" :id="titleId" class="card-title showcase-text-body-medium">{{ title }}</component>
        <BaseIconButton
          v-if="$slots.controls"
          icon="mdi:filter-variant"
          :aria-label="controlsOpen ? '收合調整選項' : '展開調整選項'"
          :aria-expanded="controlsOpen"
          :aria-controls="controlsId"
          :variant="controlsOpen ? 'flat' : 'tonal'"
          :color="controlsOpen ? 'primary' : 'primary-emphasis'"
          class="controls-toggle"
          @click="controlsOpen = !controlsOpen"
        />
      </div>
      <div v-if="$slots.controls" v-show="controlsOpen" :id="controlsId" class="controls-panel controls-panel--plain">
        <slot name="controls" />
      </div>
      <div class="card-body showcase-demo">
        <slot />
      </div>
    </template>
  </article>
</template>

<style scoped lang="scss">
.showcase-card {
  --showcase-head-bg: var(--color-surface-light);
  --showcase-divider: var(--color-stroke-light);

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

.card-subtitle {
  padding: 1rem 1.25rem;
  border-block-end: 1px solid var(--showcase-divider);
  background-color: var(--showcase-head-bg);
  color: var(--color-text-primary);
}

.card-title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0 0.75rem 0 1.25rem;
  background-color: var(--showcase-head-bg);
}

.card-title {
  padding-block: 1.125rem;
}

.controls-toggle {
  flex: none;
}

.controls-panel {
  display: grid;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
}

.controls-panel--plain {
  border-block-end: 1px solid var(--showcase-divider);
}

.spec-table .toggle-col {
  inline-size: 1%;
  padding-inline: 0 0.5rem;
  border-inline-start: 0;
}

.card-body {
  padding: 1.25rem;
}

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

.spec-table thead tr {
  background-color: var(--showcase-head-bg);
}

.spec-table thead th,
.spec-table thead td {
  padding-block: 1.125rem;
  white-space: nowrap;
}

.spec-table thead tr.controls-row {
  background-color: var(--color-surface);
}

.spec-table thead .controls-row > td {
  padding: 0;
  border-block-end: 1px solid var(--showcase-divider);
  text-align: start;
  white-space: normal;
}

.spec-table thead th,
.spec-table tbody th {
  color: var(--color-text-secondary);
  font-weight: 400;
  text-transform: capitalize;
}

.spec-table .corner,
.spec-table tbody th {
  inline-size: 1%;
  padding-inline: 1.25rem 0.75rem;
  text-align: start;
  white-space: nowrap;
}

.spec-table td + td {
  border-inline-start: 1px solid var(--showcase-divider);
}

.spec-table tbody tr:first-child > * {
  padding-block-start: 1.5rem;
}

.spec-table tbody tr:last-child > * {
  padding-block-end: 1.5rem;
}

.corner > * {
  color: var(--color-text-primary);
}

@mixin stacked {
  .table-wrap--can-stack {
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
      border-block-start: 1px solid var(--showcase-divider);
    }

    .spec-table tbody th {
      display: block;
      inline-size: auto;
      padding: 0 0 0.25rem;
      color: var(--color-text-primary);
      font-weight: 500;
      white-space: normal;
    }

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
      flex: 0 0 7.5rem;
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

@container (max-width: 52rem) {
  .showcase-card--full {
    @include stacked;
  }
}
</style>

<style>
html[data-theme='dark_mode'] .showcase-card {
  --showcase-head-bg: var(--color-background-secondary);
}
</style>
