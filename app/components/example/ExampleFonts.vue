<script setup lang="ts">
import BaseInput from '@/components/common/input/BaseInput.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { useTokenPreview } from '@/composables/useTokenPreview'

const sizes = ['display1', 'display2', 'head1', 'head2', 'subtitle1', 'subtitle2', 'body1', 'body2', 'label']
const weights = ['regular', 'medium', 'bold']
const sample = '字體 Aa 0123'
const preview = ref(sample)

// 與 preprocess.scss 的 typography mixin 一致：display 系列用 display 行高，其餘用 default
const lineHeightToken = (size: string) => (size.startsWith('display') ? 'display' : 'default')
// letter-spacing 目前寫死在 preprocess.scss 的 typography mixin，修改時兩邊要一起改
const letterSpacing = '0.02em'

// 即時讀取 CSS 變數，載入新的 tokens.css 預覽時也會跟著更新
const { tokensCss } = useTokenPreview()
const tokenValues = ref({ fontFamily: '', display: '', default: '' })
const fontSizes = ref<Record<string, string>>({})

function readTokens() {
  const style = getComputedStyle(document.documentElement)
  const read = (name: string) => style.getPropertyValue(name).trim()
  tokenValues.value = {
    fontFamily: read('--typography-font-family-sans'),
    display: read('--typography-line-height-display'),
    default: read('--typography-line-height-default'),
  }
  fontSizes.value = Object.fromEntries(sizes.map((size) => [size, read(`--typography-font-size-${size}`)]))
}

onMounted(readTokens)
watch(tokensCss, () => nextTick(readTokens))
</script>

<template>
  <ShowcaseSection title="字級 Typography">
    <template #head>
      <ul class="font-notes label-regular">
        <li>font-family：{{ tokenValues.fontFamily || '—' }}</li>
        <li>letter-spacing：{{ letterSpacing }}</li>
      </ul>
    </template>

    <ShowcaseCard title="字級 / 字重" :rows="sizes" :columns="weights" span="full">
      <template #controls>
        <ShowcaseControlRow label="預覽文字">
          <div class="preview-input">
            <BaseInput v-model="preview" label="預覽文字" invisible-label :placeholder="sample" clearable />
          </div>
        </ShowcaseControlRow>
      </template>
      <template #row="{ row }">
        <span class="row-name">{{ row }}</span>
        <span class="row-meta label-regular">line-height: {{ tokenValues[lineHeightToken(row)] || '—' }}</span>
        <span class="row-meta label-regular">font-size: {{ fontSizes[row] || '—' }}</span>
      </template>
      <template #cell="{ row, column }">
        <p :class="`${row}-${column}`" :title="`.${row}-${column}`" class="specimen">{{ preview || sample }}</p>
      </template>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.font-notes {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding-inline-start: 1.25rem;
  list-style: disc;
  color: var(--color-text-secondary);
}

/* 控制區是 flex 排列，讓輸入框撐滿整列 */
.preview-input {
  flex: 1 1 100%;
}

.row-name,
.row-meta {
  display: block;
}

.row-meta {
  margin-block-start: 0.125rem;
  color: var(--color-text-placeholder, var(--color-text-secondary));
}

.specimen {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
