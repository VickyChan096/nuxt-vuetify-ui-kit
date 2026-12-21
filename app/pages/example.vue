<script setup lang="ts">
import { useTheme } from 'vuetify'
import ExampleAlerts from '@/components/example/ExampleAlerts.vue'
import ExampleButtons from '@/components/example/ExampleButtons.vue'
import ExampleCheckbox from '@/components/example/ExampleCheckbox.vue'
import ExampleChips from '@/components/example/ExampleChips.vue'
import ExampleColors from '@/components/example/ExampleColors.vue'
import ExampleDatepicker from '@/components/example/ExampleDatepicker.vue'
import ExampleFonts from '@/components/example/ExampleFonts.vue'
import ExampleInput from '@/components/example/ExampleInput.vue'
import ExampleMenu from '@/components/example/ExampleMenu.vue'
import ExampleProgress from '@/components/example/ExampleProgress.vue'
import ExampleRadio from '@/components/example/ExampleRadio.vue'
import ExampleSelect from '@/components/example/ExampleSelect.vue'
import ExampleSwitches from '@/components/example/ExampleSwitches.vue'
import ExampleTextarea from '@/components/example/ExampleTextarea.vue'
import TokenPreviewControl from '@/components/example/TokenPreviewControl.vue'

const theme = useTheme()
const isDark = computed(() => theme.name.value === 'dark_mode')
const route = useRoute()
const storyPanel = useTemplateRef('storyPanel')
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const defaultStory = { id: 'font', label: '字體', icon: 'mdi:format-font', component: ExampleFonts }
const storyGroups = [
  {
    label: '基礎樣式',
    stories: [defaultStory, { id: 'color', label: '色彩', icon: 'mdi:palette-outline', component: ExampleColors }],
  },
  {
    label: '元件',
    stories: [
      { id: 'button', label: '按鈕', icon: 'mdi:gesture-tap-button', component: ExampleButtons },
      { id: 'input', label: '輸入欄位', icon: 'mdi:form-textbox', component: ExampleInput },
      { id: 'textarea', label: '多行輸入', icon: 'mdi:form-textarea', component: ExampleTextarea },
      { id: 'select', label: '下拉選單', icon: 'mdi:form-dropdown', component: ExampleSelect },
      { id: 'date', label: '日期', icon: 'mdi:calendar-month', component: ExampleDatepicker },
      { id: 'radio', label: '單選', icon: 'mdi:radiobox-marked', component: ExampleRadio },
      { id: 'checkbox', label: '複選', icon: 'mdi:checkbox-marked-outline', component: ExampleCheckbox },
      { id: 'switch', label: '開關', icon: 'mdi:toggle-switch-outline', component: ExampleSwitches },
      { id: 'menu', label: '選單', icon: 'mdi:menu-open', component: ExampleMenu },
      { id: 'chip', label: '標籤', icon: 'mdi:tag-outline', component: ExampleChips },
      { id: 'alert', label: '提示訊息', icon: 'mdi:alert-circle-outline', component: ExampleAlerts },
      { id: 'progress', label: '載入與進度', icon: 'mdi:progress-clock', component: ExampleProgress },
    ],
  },
]

const stories = storyGroups.flatMap((group) => group.stories)
const activeStory = computed(() => {
  const storyId = isMounted.value && route.hash ? route.hash.slice(1) : route.query.story
  return stories.find((story) => story.id === storyId) ?? defaultStory
})

// 平板以下（< 1280px，對應 preprocess.scss 的 laptop 斷點）：側欄改為覆蓋在內容上的抽屜
const navOpen = ref(false)

function openNav() {
  navOpen.value = true
  nextTick(() => document.getElementById('nav-close')?.focus())
}

function closeNav(returnFocus = false) {
  if (!navOpen.value) return
  navOpen.value = false
  if (returnFocus) nextTick(() => document.getElementById('nav-toggle')?.focus())
}

// 視窗放大回桌機版時收起抽屜，避免縮回來時又自己打開
let desktopQuery: MediaQueryList | undefined
const onBreakpointChange = (event: MediaQueryListEvent) => {
  if (event.matches) closeNav()
}
onMounted(() => {
  desktopQuery = window.matchMedia('(min-width: 1280px)')
  desktopQuery.addEventListener('change', onBreakpointChange)
})
onBeforeUnmount(() => desktopQuery?.removeEventListener('change', onBreakpointChange))

watch(
  () => activeStory.value.id,
  () => {
    closeNav()
    storyPanel.value?.scrollTo({ top: 0 })
  },
  { flush: 'post' }
)

useSeoMeta({ title: () => `${activeStory.value.label} | UI Kit` })
</script>

<template>
  <main class="example" @keydown.esc="closeNav(true)">
    <!-- 平板以下才顯示：開啟側欄的按鈕 + 目前頁面名稱 -->
    <div class="compact-bar">
      <VBtn
        id="nav-toggle"
        icon="mdi:menu"
        variant="text"
        size="small"
        aria-label="開啟元件目錄"
        aria-controls="example-sidebar"
        :aria-expanded="navOpen"
        @click="openNav"
      />
      <span class="compact-title subtitle2-bold">
        <Icon :name="activeStory.icon" class="story-icon" aria-hidden="true" />
        {{ activeStory.label }}
      </span>
    </div>

    <div v-if="navOpen" class="nav-scrim" aria-hidden="true" @click="closeNav()"></div>

    <aside id="example-sidebar" class="sidebar" :class="{ 'is-open': navOpen }">
      <VBtn
        id="nav-close"
        icon="mdi:close"
        variant="text"
        size="small"
        aria-label="收合元件目錄"
        class="nav-close"
        @click="closeNav(true)"
      />
      <NuxtLink to="/" class="brand" title="回到 UI Kit 首頁">
        <span class="brand-mark" aria-hidden="true"><span></span><span></span></span>
        <h1 class="subtitle2-bold">UI Kit</h1>
      </NuxtLink>

      <nav aria-label="元件目錄" class="story-nav">
        <section v-for="group in storyGroups" :key="group.label" class="story-group">
          <h2 class="label-bold">{{ group.label }}</h2>
          <ul>
            <li v-for="story in group.stories" :key="story.id">
              <NuxtLink v-slot="{ href, navigate }" :to="{ path: '/example', query: { story: story.id } }" custom>
                <a
                  :href="href ?? undefined"
                  :aria-current="story.id === activeStory.id ? 'page' : undefined"
                  :class="{ active: story.id === activeStory.id }"
                  class="story-link body2-medium"
                  @click="navigate"
                >
                  <Icon :name="story.icon" class="story-icon" aria-hidden="true" />
                  {{ story.label }}
                </a>
              </NuxtLink>
            </li>
          </ul>
        </section>
      </nav>

      <div class="sidebar-footer">
        <TokenPreviewControl />
        <VBtn
          block
          variant="flat"
          color="primary"
          :prepend-icon="isDark ? 'mdi:white-balance-sunny' : 'mdi:weather-night'"
          :aria-pressed="isDark"
          @click="theme.change(isDark ? 'light' : 'dark_mode')"
        >
          {{ isDark ? '切換為淺色模式' : '切換為深色模式' }}
        </VBtn>
      </div>
    </aside>

    <div ref="storyPanel" class="story-panel" role="region" aria-label="元件預覽" tabindex="0">
      <component :is="activeStory.component" :id="activeStory.id" :key="activeStory.id" class="story-preview" />
    </div>
  </main>
</template>

<style scoped>
/*
 * 版面：左側欄 + 右側內容，各自捲動
 * .example 用 position: fixed 鎖在視窗內，整頁（html/body）不會捲動。
 */
.example {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: 15rem minmax(0, 1fr);
  overflow: hidden;
  color: var(--color-text-primary);
  background-color: var(--color-background-secondary);
}

/* ── 左側欄：品牌 / 目錄（可捲動）/ 底部操作 ── */
/* 平板以下才用到的元素，桌機隱藏 */
.compact-bar,
.nav-scrim,
.nav-close {
  display: none;
}

.sidebar {
  position: relative;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  min-block-size: 0;
  border-inline-end: var(--foundation-border-width-root) solid var(--color-stroke-light);
  background-color: var(--color-surface);
}

.brand {
  display: grid;
  justify-items: center;
  gap: 0.125rem;
  padding: 1.75rem 1rem 1.25rem;
  color: var(--color-text-primary);
  text-decoration: none;
}

.brand h1 {
  margin: 0;
}

.brand-mark {
  display: flex;
  margin-block-end: 0.375rem;
}

.brand-mark span {
  inline-size: 1.125rem;
  block-size: 1.125rem;
  border-radius: 50%;
  background-color: var(--color-primary-soft);
}

.brand-mark span + span {
  margin-inline-start: -0.375rem;
  background-color: var(--color-primary-emphasis);
}

.story-nav {
  display: grid;
  align-content: start;
  gap: 1.25rem;
  min-block-size: 0;
  padding: 0.5rem 1rem 1.5rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}

.story-group h2 {
  margin: 0 0.75rem 0.375rem;
  color: var(--color-text-secondary);
}

.story-group ul {
  display: grid;
  gap: 0.25rem;
  padding: 0;
  list-style: none;
}

.story-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-radius: var(--foundation-rounded-lg, 0.75rem);
  color: var(--color-text-secondary);
  text-decoration: none;
  transition:
    background-color 0.15s,
    color 0.15s;
}

.story-icon {
  flex: none;
  font-size: 1.25rem;
}

.story-link:hover {
  color: var(--color-text-primary);
  background-color: var(--component-Common-hovered);
}

.story-link.active {
  color: var(--color-text-primary);
  font-weight: var(--typography-font-weight-bold);
  background-color: var(--color-background-secondary);
}

/* 目前頁：側欄左緣的強調線 */
.story-link.active::before {
  content: '';
  position: absolute;
  inset-block: 0.375rem;
  inset-inline-start: -1rem;
  inline-size: 0.1875rem;
  border-start-end-radius: 0.1875rem;
  border-end-end-radius: 0.1875rem;
  background-color: var(--color-primary-emphasis);
}

.sidebar-footer {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
  padding: 1rem;
  border-block-start: var(--foundation-border-width-root) solid var(--color-stroke-light);
}

/* ── 右側內容 ── */
.story-panel {
  min-block-size: 0;
  min-inline-size: 0;
  padding: clamp(1rem, 3vw, 2.5rem);
  overflow: auto;
  overscroll-behavior: contain;
}

.story-panel:focus-visible {
  outline: var(--focus-visible);
  outline-offset: -2px;
}

.brand:focus-visible,
.story-link:focus-visible {
  outline: var(--focus-visible);
  outline-offset: -2px;
}

/* 各範例自己用 ShowcaseSection / ShowcaseCard 呈現卡片，這裡只控制寬度 */
.story-preview {
  max-width: 80rem;
  margin-inline: auto;
}

/* ── 平板以下（< 1280px）：側欄改為覆蓋在內容上、可展開收合的抽屜 ── */
@media (max-width: 1279px) {
  .example {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
  }

  .compact-bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    /* 疊在內容上方，搭配下方 .story-panel 的負 margin */
    position: relative;
    z-index: 1;
    padding: 0.5rem 1rem 0.5rem 0.5rem;
    border-block-end: var(--foundation-border-width-root) solid var(--color-stroke-light);
    background-color: var(--color-surface);
  }

  /* 往上延伸 2px 墊在頂部列底下：畫面比例不是整數（例如 DevTools 模擬裝置）時，
     兩者交界落在半個像素，沒有重疊的話底線會兩側粗、中間細 */
  .story-panel {
    margin-block-start: -2px;
  }

  .compact-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .sidebar {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: 1010;
    inline-size: min(18rem, 85vw);
    box-shadow: 0 0 2rem rgb(0 0 0 / 20%);
    /* 收合時移出畫面，visibility: hidden 讓裡面的連結無法被 Tab 選到 */
    transform: translateX(-100%);
    visibility: hidden;
    transition:
      transform 0.25s ease,
      visibility 0s linear 0.25s;
  }

  .sidebar.is-open {
    transform: none;
    visibility: visible;
    transition: transform 0.25s ease;
  }

  .nav-scrim {
    position: fixed;
    inset: 0;
    z-index: 1009;
    display: block;
    background-color: rgb(0 0 0 / 40%);
  }

  .nav-close {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-end: 0.5rem;
    display: inline-grid;
  }
}

@media (max-width: 1279px) and (prefers-reduced-motion: reduce) {
  .sidebar,
  .sidebar.is-open {
    transition: none;
  }
}
</style>

<style>
/* 深色模式的 surface 與 background-secondary 同色，頁面底色改用更深的 background，卡片才分得出來 */
html[data-theme='dark_mode'] .example {
  background-color: var(--color-background);
}
</style>
