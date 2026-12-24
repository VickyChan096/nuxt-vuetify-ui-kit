<script setup lang="ts">
import BaseInput from '@/components/common/input/BaseInput.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseControlRow from '@/components/example/showcase/ShowcaseControlRow.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { useTokenPreview } from '@/composables/useTokenPreview'

type TextStyle = { fontSize: string; lineHeight: string; letterSpacing: string }

const sample = '字體 Aa 0123'
const preview = ref(sample)
// heading、body 的字重與字級分開，每個字級都列出三種字重
const weights = ['regular', 'medium', 'bold'] as const
const weightValues = ref<Record<string, string>>({})

// 從樣式表讀出 --text-style-*，tokens 新增字級時自動多一列
const fontFamily = ref('')
const styles = ref<Record<string, TextStyle>>({})
// 只列 heading、body；component 系列不列出
const groupOrder = ['heading', 'body']
const groupIndex = (name: string) => groupOrder.indexOf(name.split('-')[0] ?? '')
// 每組內依字級由大到小排列，不受 tokens 裡的順序影響
const toPx = (value = '') => parseFloat(value) * (value.endsWith('rem') ? 16 : 1) || 0
const names = computed(() =>
  Object.keys(styles.value)
    .filter((name) => groupIndex(name) !== -1)
    .sort((a, b) => groupIndex(a) - groupIndex(b) || toPx(styles.value[b]?.fontSize) - toPx(styles.value[a]?.fontSize))
)

function readTokens() {
  const values: Record<string, string> = {}
  function visit(rules: CSSRuleList) {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        if (rule.selectorText !== ':root') continue
        for (const prop of Array.from(rule.style)) {
          if (prop.startsWith('--text-style-')) values[prop] = rule.style.getPropertyValue(prop).trim()
        }
      } else if ('cssRules' in rule) {
        visit((rule as CSSGroupingRule).cssRules)
      }
    }
  }
  // 後載入的（Token 預覽）會覆蓋前面的
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules)
    } catch {
      // 跨網域樣式表無法讀取
    }
  }

  const next: Record<string, TextStyle> = {}
  for (const prop of Object.keys(values)) {
    const name = prop.match(/^--text-style-(.+)-font-size$/)?.[1]
    if (!name) continue
    const read = (key: string) => values[`--text-style-${name}-${key}`] ?? ''
    next[name] = {
      fontSize: read('font-size'),
      lineHeight: read('line-height'),
      letterSpacing: read('letter-spacing'),
    }
  }
  const root = getComputedStyle(document.documentElement)
  // 字體清單裡有 var()，改讀計算後的值
  fontFamily.value = root.getPropertyValue('--foundation-font-family-sans').trim()
  weightValues.value = Object.fromEntries(
    weights.map((weight) => [weight, root.getPropertyValue(`--foundation-font-weight-${weight}`).trim()])
  )
  styles.value = next
}

function specimenStyle(name: string, weight: string) {
  const style: Record<string, string> = {
    fontSize: `var(--text-style-${name}-font-size)`,
    fontWeight: `var(--foundation-font-weight-${weight})`,
    lineHeight: `var(--text-style-${name}-line-height)`,
  }
  if (styles.value[name]?.letterSpacing) style.letterSpacing = `var(--text-style-${name}-letter-spacing)`
  return style
}

function withPx(value: string) {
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
        <li>字級 class 名稱與 token 相同，例如 <code>.body-default</code>；預設字重為 regular</li>
        <li>
          字重另外加
          class：<code>.text-weight-regular</code>、<code>.text-weight-medium</code>、<code>.text-weight-bold</code>，例如
          <code>class="heading-large text-weight-medium"</code>
        </li>
        <li>SCSS 用 <code>@include text-style('heading-large', 'medium')</code>，第二個參數是字重，預設 regular</li>
      </ul>
    </template>

    <ShowcaseCard title="字級 Text style" :rows="names" :columns="weights" span="full">
      <template #controls>
        <ShowcaseControlRow label="Preview">
          <div class="preview-input">
            <BaseInput v-model="preview" label="預覽文字" :placeholder="sample" invisible-label clearable />
          </div>
        </ShowcaseControlRow>
      </template>
      <template #row="{ row }">
        <span class="row-name">{{ row }}</span>
        <span class="row-meta showcase-text-caption">font-size: {{ withPx(styles[row]?.fontSize ?? '') }}</span>
        <span class="row-meta showcase-text-caption">line-height: {{ styles[row]?.lineHeight }}</span>
        <span v-if="styles[row]?.letterSpacing" class="row-meta showcase-text-caption">
          letter-spacing: {{ styles[row]?.letterSpacing }}
        </span>
      </template>
      <template #column="{ column }">
        <span class="row-name">{{ column }}</span>
        <span class="row-meta showcase-text-caption">font-weight: {{ weightValues[column] }}</span>
      </template>
      <template #cell="{ row, column }">
        <p :style="specimenStyle(row, column)" :title="`.${row} .text-weight-${column}`" class="specimen">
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
}

/* 名稱和 token 一致，不套大寫開頭 */
.row-name,
.row-meta {
  text-transform: none;
}

.row-meta {
  margin-block-start: 0.125rem;
  color: var(--color-text-placeholder, var(--color-text-secondary));
}

.specimen {
  font-family: var(--foundation-font-family-sans);
  overflow-wrap: anywhere;
}
</style>
