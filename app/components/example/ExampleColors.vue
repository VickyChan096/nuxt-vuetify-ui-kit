<script setup lang="ts">
import ModeBadge from '@/components/example/ModeBadge.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { useTokenPreview } from '@/composables/useTokenPreview'

/**
 * 語意色：直接從頁面上載入的 CSS 讀出 --color-* 在淺色（:root）與深色（[data-theme=dark_mode]）的定義，
 * 因此載入新的 tokens.css 預覽時，色塊與對應的色盤名稱都會即時更新。
 */
type Mapping = Record<string, string>

const groups = [
  {
    title: '品牌 Brand',
    names: [
      'primary',
      'on-primary',
      'secondary',
      'on-secondary',
      'primary-emphasis',
      'primary-soft',
      'primary-container',
    ],
  },
  {
    title: '狀態 Status',
    names: ['success', 'info', 'warning', 'error'].flatMap((status) => [
      status,
      `on-${status}`,
      `${status}-container`,
      `on-${status}-container`,
    ]),
  },
  { title: '線條與停用 Stroke & Disabled', names: ['stroke-light', 'stroke-default', 'disabled'] },
  {
    title: '文字 Text',
    names: ['text-primary', 'text-primary-inverted', 'text-secondary', 'text-secondary-inverted', 'text-placeholder'],
  },
  {
    title: '背景與表面 Background & Surface',
    names: [
      'background',
      'on-background',
      'background-secondary',
      'on-background-secondary',
      'background-tertiary',
      'on-background-tertiary',
      'surface',
      'on-surface',
      'surface-variant',
      'on-surface-variant',
    ],
  },
]

const light = ref<Mapping>({})
const dark = ref<Mapping>({})

function readColorTokens() {
  const nextLight: Mapping = {}
  const nextDark: Mapping = {}
  const visit = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        const target = rule.selectorText === ':root' ? nextLight : /dark_mode/.test(rule.selectorText) ? nextDark : null
        if (!target) continue
        for (const prop of Array.from(rule.style)) {
          if (prop.startsWith('--color-'))
            target[prop.slice('--color-'.length)] = rule.style.getPropertyValue(prop).trim()
        }
      } else if ('cssRules' in rule) {
        visit((rule as CSSGroupingRule).cssRules)
      }
    }
  }
  // 依載入順序讀取，後面的（例如「載入 Token」注入的預覽樣式）會覆蓋前面的
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules)
    } catch {
      // 跨網域的樣式表無法讀取，略過
    }
  }
  light.value = nextLight
  dark.value = nextDark
}

const { tokensCss } = useTokenPreview()
onMounted(readColorTokens)
watch(tokensCss, () => nextTick(readColorTokens))

/** 沿著 var(--color-xxx) 別名找到最終值，避免色塊被目前的主題影響 */
function resolve(name: string, mode: 'light' | 'dark', depth = 0): string | undefined {
  const value = mode === 'dark' ? (dark.value[name] ?? light.value[name]) : light.value[name]
  const alias = value?.match(/^var\(--color-([\w-]+)\)$/)
  return alias && depth < 5 ? resolve(alias[1]!, mode, depth + 1) : value
}

/** var(--palette-brand-600) → brand-600；var(--palette-white) → white */
function paletteLabel(value?: string) {
  if (!value) return '—'
  return value.match(/^var\(--palette-([\w-]+)\)$/)?.[1] ?? value
}

/** 別名：值只是指向另一個 --color-*（tokens.css 的「舊名稱相容」區），不另外展示 */
const isAlias = (name: string) => /^var\(--color-[\w-]+\)$/.test(light.value[name] ?? '')

const swatchGroups = computed(() => {
  const known = new Set(groups.flatMap((group) => group.names))
  // 沒有分到任何一組、也不是別名的新顏色，才放進「其他」
  const others = Object.keys(light.value).filter((name) => !known.has(name) && !isAlias(name))
  return [...groups, { title: '其他 Others', names: others }]
    .map((group) => ({
      title: group.title,
      swatches: group.names
        .filter((name) => name in light.value)
        .map((name) => {
          const lightValue = resolve(name, 'light')
          const darkValue = resolve(name, 'dark')
          return {
            name,
            light: lightValue,
            dark: darkValue,
            same: lightValue === darkValue,
            lightLabel: paletteLabel(lightValue),
            darkLabel: paletteLabel(darkValue),
          }
        }),
    }))
    .filter((group) => group.swatches.length)
})
</script>

<template>
  <ShowcaseSection title="語意色 Theme">
    <template #head>
      <ul class="color-notes label-regular">
        <li>色塊左半為淺色模式<ModeBadge mode="L" />、右半為深色模式<ModeBadge mode="D" />；兩者相同時只顯示一色</li>
      </ul>
    </template>

    <ShowcaseCard v-for="group in swatchGroups" :key="group.title" :title="group.title" span="full">
      <ul class="swatches">
        <li v-for="swatch in group.swatches" :key="swatch.name" class="swatch">
          <div class="swatch-color" aria-hidden="true">
            <span :style="{ backgroundColor: swatch.light }"></span>
            <span v-if="!swatch.same" :style="{ backgroundColor: swatch.dark }"></span>
          </div>
          <div class="swatch-caption">
            <span class="swatch-name body2-medium" :title="`--color-${swatch.name}`">{{ swatch.name }}</span>
            <span v-if="swatch.same" class="label-regular">{{ swatch.lightLabel }}</span>
            <template v-else>
              <span class="label-regular"> <ModeBadge mode="L" />{{ swatch.lightLabel }} </span>
              <span class="label-regular"> <ModeBadge mode="D" />{{ swatch.darkLabel }} </span>
            </template>
          </div>
        </li>
      </ul>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.color-notes {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding-inline-start: 1.25rem;
  list-style: disc;
  color: var(--color-text-secondary);
}

/* 固定一列 4 個，讓 x / on-x / x-container / on-x-container 排在同一列；窄的時候一列 2 個 */
.swatches {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@container (max-width: 40rem) {
  .swatches {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* 小手機（對應 preprocess.scss 的 xs-mobile 斷點）：一列 1 個 */
@media (max-width: 375px) {
  .swatches {
    grid-template-columns: minmax(0, 1fr);
  }
}

.swatch {
  display: grid;
  align-content: start;
  gap: 0.25rem;
  min-inline-size: 0;
}

.swatch-color {
  display: flex;
  block-size: 3rem;
  overflow: hidden;
  border: var(--foundation-border-width-root) solid var(--color-stroke-light);
  border-radius: 4px;
}

.swatch-color span {
  flex: 1;
}

.swatch-caption {
  display: grid;
  gap: 0.125rem;
  overflow-wrap: anywhere;
}

.swatch-caption .label-regular {
  color: var(--color-text-secondary);
}

.swatch-caption :deep(.mode-badge) {
  margin-inline: 0 0.375em;
}
</style>
