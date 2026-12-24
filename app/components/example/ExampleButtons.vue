<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseIconButton from '@/components/common/button/BaseIconButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseColorControl from '@/components/example/showcase/ShowcaseColorControl.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseCheckboxGroup from '@/components/example/showcase/ShowcaseCheckboxGroup.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'

type Size = (typeof sizes)[number]
type Density = (typeof densities)[number]
type ButtonOption = (typeof buttonOptions)[number]

const variants = ['flat', 'tonal', 'outlined', 'text'] as const
const densities = ['compact', 'comfortable', 'default'] as const
const sizes = ['x-small', 'small', 'default', 'large', 'x-large'] as const
const states = ['Default', 'Hover', 'Active', 'Loading', 'Disabled'] as const
const buttonOptions = ['block', 'stacked', 'to'] as const

const stateDensity = ref<Density>('compact')
const stateColor = ref('primary')
const stateOptions = ref<ButtonOption[]>([])
const iconStateSize = ref<Size>('small')
const iconStateColor = ref('primary')

const buttonText = ref('按鈕')
const usePrependIcon = ref(false)
const useAppendIcon = ref(false)
const prependIconName = ref('mdi:star')
const appendIconName = ref('mdi:chevron-right')
const iconName = ref('mdi:star')
const filled = (value: string | null) => value?.trim() || undefined

const optionProps = computed(() => ({
  text: filled(buttonText.value) ?? '按鈕',
  prependIcon: usePrependIcon.value ? filled(prependIconName.value) : undefined,
  appendIcon: useAppendIcon.value ? filled(appendIconName.value) : undefined,
  block: stateOptions.value.includes('block'),
  stacked: stateOptions.value.includes('stacked'),
  to: stateOptions.value.includes('to') ? '/' : undefined,
}))

const stateProps = (state: string) => ({
  class: state === 'Hover' ? 'is-hover' : undefined,
  active: state === 'Active' || undefined,
  loading: state === 'Loading',
  disabled: state === 'Disabled',
})
</script>

<template>
  <ShowcaseSection title="按鈕 Button">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li>樣式由 <code>variant</code> 控制：flat、tonal、outlined、text</li>
        <li>
          圖示名稱格式為 <code>mdi:圖示名</code>，可到
          <a href="https://icones.js.org/" target="_blank" rel="noopener noreferrer" class="notes-link">Icônes</a>
          查詢
        </li>
        <li>
          Disabled 狀態的顏色改用 tokens 設定：背景色 <code>--component-VBtn-disabled-bg-color</code>、文字色
          <code>--component-VBtn-disabled-on-bg-color</code>
        </li>
        <li><code>BaseButton</code> 固定 <code>size="default"</code>，可調 <code>density</code></li>
        <li>
          <code>BaseButton</code> 高度已客製，與表單輸入元件相同，並排時可以對齊：依 density 使用
          <code>--component-Common-control-height-{density}</code>
        </li>
        <li><code>BaseButton</code> 最小寬度已客製為 100px；stacked 維持 Vuetify 預設</li>
        <li>
          <code>BaseButton</code> 文字字級套用 tokens：一般為 <code>component-default-medium</code>，stacked 為
          <code>component-small-medium</code>
        </li>
        <li><code>BaseIconButton</code> 固定 <code>density="default"</code>，可調 <code>size</code></li>
      </ul>
    </template>
    <ShowcaseCard subtitle="BaseButton" title="狀態 / 樣式" :rows="states" :columns="variants" span="full">
      <template #controls>
        <ShowcaseControlRow label="Text">
          <div class="text-input">
            <BaseInput v-model="buttonText" label="按鈕文字" placeholder="按鈕" invisible-label clearable />
          </div>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="Icon">
          <BaseCheckbox v-model="usePrependIcon" class="icon-toggle">
            <span class="icon-option">
              prepend-icon
              <span class="icon-input" @click.capture.prevent>
                <BaseInput
                  v-model="prependIconName"
                  label="prepend-icon 圖示名稱"
                  placeholder="mdi:star"
                  invisible-label
                  clearable
                />
              </span>
            </span>
          </BaseCheckbox>
          <BaseCheckbox v-model="useAppendIcon" class="icon-toggle">
            <span class="icon-option">
              append-icon
              <span class="icon-input" @click.capture.prevent>
                <BaseInput
                  v-model="appendIconName"
                  label="append-icon 圖示名稱"
                  placeholder="mdi:chevron-right"
                  invisible-label
                  clearable
                />
              </span>
            </span>
          </BaseCheckbox>
        </ShowcaseControlRow>
        <ShowcaseColorControl v-model="stateColor" />
        <ShowcaseRadioGroup v-model="stateDensity" label="Density" :options="densities" />
        <ShowcaseCheckboxGroup v-model="stateOptions" label="Options" :options="buttonOptions" />
      </template>
      <template #cell="{ row, columnIndex }">
        <BaseButton
          :color="stateColor"
          :density="stateDensity"
          :variant="variants[columnIndex]"
          v-bind="{ ...optionProps, ...stateProps(row) }"
        />
      </template>
    </ShowcaseCard>

    <ShowcaseCard subtitle="BaseIconButton" title="狀態 / 樣式" :rows="states" :columns="variants" span="full">
      <template #controls>
        <ShowcaseControlRow label="Icon">
          <div class="text-input">
            <BaseInput v-model="iconName" label="圖示名稱" placeholder="mdi:star" invisible-label clearable />
          </div>
        </ShowcaseControlRow>
        <ShowcaseColorControl v-model="iconStateColor" />
        <ShowcaseRadioGroup v-model="iconStateSize" label="Size" :options="sizes" />
      </template>
      <template #cell="{ row, column, columnIndex }">
        <BaseIconButton
          :color="iconStateColor"
          :size="iconStateSize"
          :icon="filled(iconName)"
          :aria-label="`圖示按鈕（${column}，${row}）`"
          :variant="variants[columnIndex]"
          v-bind="stateProps(row)"
        />
      </template>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.notes-link {
  color: var(--color-primary);
  text-decoration: underline;
}

.notes-link:focus-visible {
  outline: var(--focus-visible);
  outline-offset: 2px;
}

.text-input {
  inline-size: 20rem;
  max-inline-size: 100%;
}

.icon-toggle {
  flex: 0 1 auto;
  inline-size: auto;
  min-inline-size: 0;
  max-inline-size: 100%;
}

.icon-toggle :deep(.v-input__control),
.icon-toggle :deep(.v-selection-control),
.icon-toggle :deep(.v-label),
.icon-toggle :deep(.v-label > span) {
  min-inline-size: 0;
}

.icon-toggle :deep(.v-label),
.icon-toggle :deep(.v-label > span) {
  display: flex;
  flex: 1 1 auto;
}

.icon-option {
  display: flex;
  flex: 1 1 auto;
  min-inline-size: 0;
  white-space: nowrap;
  align-items: center;
  gap: 0.5rem;
}

.icon-input {
  flex: 0 1 auto;
  inline-size: 20rem;
  min-inline-size: 6rem;
}

.is-hover :deep(.v-btn__overlay) {
  opacity: calc(var(--v-hover-opacity) * var(--v-theme-overlay-multiplier));
}
</style>
