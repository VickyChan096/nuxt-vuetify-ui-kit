<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import BaseIconButton from '@/components/common/button/BaseIconButton.vue'
import BaseCheckbox from '@/components/common/checkbox/BaseCheckbox.vue'
import BaseInput from '@/components/common/input/BaseInput.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseCheckboxGroup from '@/components/example/showcase/ShowcaseCheckboxGroup.vue'
import ShowcaseColorControl from '@/components/example/showcase/ShowcaseColorControl.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseRadioGroup from '@/components/example/showcase/ShowcaseRadioGroup.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'

const sizes = ['x-small', 'small', 'default', 'large', 'x-large'] as const
const variants = ['flat', 'tonal', 'outlined', 'text'] as const
const states = ['Default', 'Hover', 'Active', 'Loading', 'Disabled'] as const
const densities = ['compact', 'comfortable', 'default'] as const
type Size = (typeof sizes)[number]
type Density = (typeof densities)[number]
const buttonOptions = ['to', 'block', 'stacked'] as const
type ButtonOption = (typeof buttonOptions)[number]

const stateDensity = ref<Density>('compact')
const stateColor = ref('primary')
const stateOptions = ref<ButtonOption[]>([])
const iconStateSize = ref<Size>('small')
const iconStateColor = ref('primary')

const buttonText = ref('Button')
const usePrependIcon = ref(false)
const useAppendIcon = ref(false)
const prependIconName = ref('mdi:star')
const appendIconName = ref('mdi:chevron-right')
const iconName = ref('mdi:star')
const orUndefined = (value: string | null) => value?.trim() || undefined

const optionProps = computed(() => {
  const has = (option: ButtonOption) => stateOptions.value.includes(option)
  return {
    text: orUndefined(buttonText.value) ?? 'Button',
    prependIcon: usePrependIcon.value ? orUndefined(prependIconName.value) : undefined,
    appendIcon: useAppendIcon.value ? orUndefined(appendIconName.value) : undefined,
    to: has('to') ? '/' : undefined,
    block: has('block'),
    stacked: has('stacked'),
  }
})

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
      <ul class="button-notes label-regular">
        <li>文字按鈕用 <code>BaseButton</code>，圖示按鈕用 <code>BaseIconButton</code></li>
        <li>樣式由 <code>variant</code> 控制：flat、tonal、outlined、text</li>
        <li>
          <code>BaseButton</code> 固定 <code>size="default"</code>，可調 <code>density</code>；<code
            >BaseIconButton</code
          >
          固定 <code>density="default"</code>，可調 <code>size</code>
        </li>
        <li><code>BaseButton</code> 最小寬度 100px</li>
        <li>
          圖示名稱格式為 <code>mdi:圖示名</code>，可到
          <a href="https://icones.js.org/" target="_blank" rel="noopener noreferrer" class="notes-link">
            Icônes（Material Design Icons）
          </a>
          查詢
        </li>
      </ul>
    </template>

    <ShowcaseCard subtitle="BaseButton" title="樣式 / 狀態" :rows="states" :columns="variants" span="full">
      <template #controls>
        <ShowcaseColorControl v-model="stateColor" />
        <ShowcaseRadioGroup v-model="stateDensity" label="密度 Density" :options="densities" />
        <ShowcaseCheckboxGroup v-model="stateOptions" label="選項 Options" :options="buttonOptions" />
        <ShowcaseControlRow label="文字 Text">
          <div class="text-input">
            <BaseInput v-model="buttonText" label="按鈕文字" invisible-label placeholder="Button" />
          </div>
        </ShowcaseControlRow>
        <ShowcaseControlRow label="圖示 Icon">
          <div class="icon-option">
            <BaseCheckbox v-model="usePrependIcon" label="prepend-icon" class="icon-toggle" />
            <BaseInput v-model="prependIconName" label="prepend-icon 圖示名稱" invisible-label placeholder="mdi:star" />
          </div>
          <div class="icon-option">
            <BaseCheckbox v-model="useAppendIcon" label="append-icon" class="icon-toggle" />
            <BaseInput v-model="appendIconName" label="append-icon 圖示名稱" invisible-label placeholder="mdi:chevron-right" />
          </div>
        </ShowcaseControlRow>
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

    <ShowcaseCard subtitle="BaseIconButton" title="樣式 / 狀態" :rows="states" :columns="variants" span="full">
      <template #controls>
        <ShowcaseColorControl v-model="iconStateColor" />
        <ShowcaseRadioGroup v-model="iconStateSize" label="尺寸 Size" :options="sizes" />
        <ShowcaseControlRow label="圖示 Icon">
          <div class="text-input">
            <BaseInput v-model="iconName" label="圖示名稱" invisible-label placeholder="mdi:star" />
          </div>
        </ShowcaseControlRow>
      </template>
      <template #cell="{ row, column, columnIndex }">
        <BaseIconButton
          :color="iconStateColor"
          :size="iconStateSize"
          :icon="orUndefined(iconName)"
          :aria-label="`圖示按鈕（${column}，${row}）`"
          :variant="variants[columnIndex]"
          v-bind="stateProps(row)"
        />
      </template>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.button-notes {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding-inline-start: 1.25rem;
  list-style: disc;
  color: var(--color-text-secondary);
}

.notes-link {
  color: var(--color-primary);
  text-decoration: underline;
}

.notes-link:focus-visible {
  outline: var(--focus-visible);
  outline-offset: 2px;
}

.text-input {
  inline-size: 18rem;
  max-inline-size: 100%;
}

.icon-option {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.75rem;
  max-inline-size: 100%;
}

.icon-option > .icon-toggle {
  flex: none;
  inline-size: auto;
}

.icon-option > :last-child {
  inline-size: 12rem;
  max-inline-size: 100%;
}

.is-hover :deep(.v-btn__overlay) {
  opacity: calc(var(--v-hover-opacity) * var(--v-theme-overlay-multiplier));
}
</style>
