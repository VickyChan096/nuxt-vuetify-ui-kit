<script setup lang="ts">
import BaseInput from '@/components/common/input/BaseInput.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { useTokenPreview } from '@/composables/useTokenPreview'

type TextStyle = { fontSize: string; lineHeight: string }

const sample = '字體 Aa 0123'
const textStyles = [
  'heading-xlarge',
  'heading-large',
  'heading-default',
  'heading-small',
  'heading-xsmall',
  'body-xlarge',
  'body-large',
  'body-default',
  'body-small',
  'body-xsmall',
] as const
const weights = ['regular', 'medium', 'bold'] as const

const preview = ref(sample)
const fontFamily = ref('')
const styles = ref<Record<string, TextStyle>>({})
const weightValues = ref<Record<string, string>>({})

function readTokens() {
  const root = getComputedStyle(document.documentElement)
  const read = (name: string) => root.getPropertyValue(name).trim()
  fontFamily.value = read('--foundation-font-family-sans')
  styles.value = Object.fromEntries(
    textStyles.map((name) => [
      name,
      { fontSize: read(`--text-style-${name}-font-size`), lineHeight: read(`--text-style-${name}-line-height`) },
    ])
  )
  weightValues.value = Object.fromEntries(weights.map((weight) => [weight, read(`--foundation-font-weight-${weight}`)]))
}

function withPx(value = '') {
  const rem = value.match(/^([\d.]+)rem$/)?.[1]
  return rem ? `${value}（${Number(rem) * 16}px）` : value
}

const { tokensCss } = useTokenPreview()
onMounted(readTokens)
watch(tokensCss, () => nextTick(readTokens))
</script>

<template>
  <ShowcaseSection title="字級 Typography">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
        <li>font-family：{{ fontFamily || '—' }}</li>
        <li>class 名稱為字級加字重，例如 <code>.body-default-regular</code>、<code>.heading-large-medium</code></li>
      </ul>
    </template>

    <ShowcaseCard title="字級 Text style" :rows="textStyles" :columns="weights" span="full">
      <template #controls>
        <ShowcaseControlRow label="Preview">
          <div class="preview-input">
            <BaseInput v-model="preview" label="預覽文字" :placeholder="sample" invisible-label clearable />
          </div>
        </ShowcaseControlRow>
      </template>
      <template #row="{ row }">
        <span class="row-name">{{ row }}</span>
        <span class="row-meta showcase-text-caption">font-size: {{ withPx(styles[row]?.fontSize) }}</span>
        <span class="row-meta showcase-text-caption">line-height: {{ styles[row]?.lineHeight }}</span>
      </template>
      <template #column="{ column }">
        <span class="row-name">{{ column }}</span>
        <span class="row-meta showcase-text-caption">font-weight: {{ weightValues[column] }}</span>
      </template>
      <template #cell="{ row, column }">
        <p :class="[`${row}-${column}`, 'specimen']" :title="`.${row}-${column}`">
          {{ preview || sample }}
        </p>
      </template>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.preview-input {
  flex: 1 1 100%;
}

.row-name,
.row-meta {
  display: block;
  text-transform: none;
}

.row-meta {
  margin-block-start: 0.125rem;
  color: var(--color-text-placeholder);
}

.specimen {
  overflow-wrap: anywhere;
}
</style>
