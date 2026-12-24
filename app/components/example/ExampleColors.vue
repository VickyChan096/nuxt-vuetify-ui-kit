<script setup lang="ts">
import projectTokensCss from '@/assets/css/tokens.css?raw'
import ModeBadge from '@/components/example/ModeBadge.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { useTokenPreview } from '@/composables/useTokenPreview'

type ColorValues = Record<string, string>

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
      'surface-light',
      'surface-variant',
      'on-surface-variant',
    ],
  },
]

const { tokensCss } = useTokenPreview()

function readColors(css: string, block: RegExp): ColorValues {
  const body = css.match(block)?.[1] ?? ''
  return Object.fromEntries(
    [...body.matchAll(/--color-([\w-]+)\s*:\s*([^;]+);/g)].map(([, name = '', value = '']) => [name, value.trim()])
  )
}

function paletteLabel(value = '') {
  return value.match(/^var\(--palette-([\w-]+)\)$/)?.[1] ?? (value || '—')
}

const colors = computed(() => {
  const css = (tokensCss.value?.text ?? projectTokensCss).replace(/\/\*[\s\S]*?\*\//g, '')
  return {
    light: readColors(css, /:root\s*\{([^}]*)\}/),
    dark: readColors(css, /\[data-theme=['"]?dark_mode['"]?\]\s*\{([^}]*)\}/),
  }
})

const swatchGroups = computed(() =>
  groups.map((group) => ({
    title: group.title,
    swatches: group.names.map((name) => {
      const light = colors.value.light[name]
      const dark = colors.value.dark[name] ?? light
      return { name, light, dark, same: light === dark, lightLabel: paletteLabel(light), darkLabel: paletteLabel(dark) }
    }),
  }))
)
</script>

<template>
  <ShowcaseSection title="語意色 Theme">
    <template #head>
      <ul class="showcase-notes showcase-text-body">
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
            <span class="swatch-name showcase-text-lead" :title="`--color-${swatch.name}`">{{ swatch.name }}</span>
            <span v-if="swatch.same" class="showcase-text-body">{{ swatch.lightLabel }}</span>
            <template v-else>
              <span class="showcase-text-body"> <ModeBadge mode="L" />{{ swatch.lightLabel }} </span>
              <span class="showcase-text-body"> <ModeBadge mode="D" />{{ swatch.darkLabel }} </span>
            </template>
          </div>
        </li>
      </ul>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.swatches {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem 1rem;
  padding: 0;
  list-style: none;
}

@container (max-width: 40rem) {
  .swatches {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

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
  border: 1px solid var(--color-stroke-light);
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

.swatch-caption .showcase-text-body {
  color: var(--color-text-secondary);
}

.swatch-caption :deep(.mode-badge) {
  margin-inline: 0 0.375em;
}
</style>
