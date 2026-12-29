<script setup lang="ts">
import { useDisplay, useTheme } from 'vuetify'
import ToTopButton from '@/components/common/button/ToTopButton.vue'
import ExampleAlerts from '@/components/example/ExampleAlerts.vue'
import ExampleButtons from '@/components/example/ExampleButtons.vue'
import ExampleCheckbox from '@/components/example/ExampleCheckbox.vue'
import ExampleChips from '@/components/example/ExampleChips.vue'
import ExampleColors from '@/components/example/ExampleColors.vue'
import ExampleCombobox from '@/components/example/ExampleCombobox.vue'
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

const storyGroups = [
  {
    label: '基礎樣式',
    stories: [
      { id: 'font', label: '字體', icon: 'mdi:format-font', component: ExampleFonts },
      { id: 'color', label: '色彩', icon: 'mdi:palette-outline', component: ExampleColors },
    ],
  },
  {
    label: '元件',
    stories: [
      { id: 'button', label: '按鈕', icon: 'mdi:gesture-tap-button', component: ExampleButtons },
      { id: 'input', label: '輸入欄位', icon: 'mdi:form-textbox', component: ExampleInput },
      { id: 'textarea', label: '多行輸入', icon: 'mdi:form-textarea', component: ExampleTextarea },
      { id: 'select', label: '下拉選單', icon: 'mdi:form-dropdown', component: ExampleSelect },
      { id: 'combobox', label: '下拉輸入', icon: 'mdi:form-select', component: ExampleCombobox },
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
const enabledStoryIds = ['font', 'color', 'button', 'input', 'textarea', 'select', 'combobox', 'date']
const isEnabled = (id: string) => enabledStoryIds.includes(id)
const enabledStories = stories.filter((story) => isEnabled(story.id))

const route = useRoute()
const theme = useTheme()
const { lgAndUp } = useDisplay()
const storyPanel = useTemplateRef('storyPanel')
const navOpen = ref(false)

const isDark = computed(() => theme.name.value === 'dark_mode')
const activeStory = computed(() => enabledStories.find((story) => story.id === route.query.story) ?? enabledStories[0]!)

function openNav() {
  navOpen.value = true
  nextTick(() => document.getElementById('nav-close')?.focus())
}

function closeNav(returnFocus = false) {
  if (!navOpen.value) return
  navOpen.value = false
  if (returnFocus) nextTick(() => document.getElementById('nav-toggle')?.focus())
}

watch(lgAndUp, (isDesktop) => {
  if (isDesktop) closeNav()
})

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
  <main class="example showcase-text-body" @keydown.esc="closeNav(true)">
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
      <span class="compact-title showcase-text-subtitle">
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
        <h1 class="showcase-text-subtitle">UI Kit</h1>
      </NuxtLink>

      <nav aria-label="元件目錄" class="story-nav">
        <section v-for="group in storyGroups" :key="group.label" class="story-group">
          <h2 class="showcase-text-body-medium">{{ group.label }}</h2>
          <ul>
            <li v-for="story in group.stories" :key="story.id">
              <span
                v-if="!isEnabled(story.id)"
                class="story-link story-link--disabled showcase-text-lead"
                aria-disabled="true"
              >
                <Icon :name="story.icon" class="story-icon" aria-hidden="true" />
                {{ story.label }}
              </span>
              <NuxtLink
                v-else
                v-slot="{ href, navigate }"
                :to="{ path: '/example', query: { story: story.id } }"
                custom
              >
                <a
                  :href="href ?? undefined"
                  :aria-current="story.id === activeStory.id ? 'page' : undefined"
                  :class="{ active: story.id === activeStory.id }"
                  class="story-link showcase-text-lead"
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
    <ToTopButton :container="storyPanel" />
  </main>
</template>

<style scoped>
.example {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: 15rem minmax(0, 1fr);
  overflow: hidden;
  color: var(--color-text-primary);
  background-color: var(--color-background-secondary);
}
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
  border-inline-end: 1px solid var(--color-stroke-light);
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
  border-radius: 12px;
  color: var(--color-text-secondary);
  text-decoration: none;
  transition:
    background-color 0.15s,
    color 0.15s;
}

.story-link:hover {
  color: var(--color-text-primary);
  background-color: var(--component-Common-hovered);
}

.story-link--disabled {
  color: var(--color-text-placeholder);
  cursor: not-allowed;
}

.story-link--disabled:hover {
  color: var(--color-text-placeholder);
  background-color: transparent;
}

.story-link.active {
  color: var(--color-text-primary);
  font-weight: 500;
  background-color: var(--color-background-secondary);
}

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

.story-icon {
  flex: none;
  font-size: 1.25rem;
}

.sidebar-footer {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
  padding: 1rem;
  border-block-start: 1px solid var(--color-stroke-light);
}
.story-panel {
  min-block-size: 0;
  min-inline-size: 0;
  padding: clamp(1rem, 3vw, 2.5rem);
  overflow: auto;
  overscroll-behavior: contain;
}

.brand:focus-visible,
.story-link:focus-visible,
.story-panel:focus-visible {
  outline: var(--focus-visible);
  outline-offset: -2px;
}

.story-preview {
  max-width: 80rem;
  margin-inline: auto;
}
@media (max-width: 1279px) {
  .example {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
  }

  .compact-bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    position: relative;
    z-index: 1;
    padding: 0.5rem 1rem 0.5rem 0.5rem;
    border-block-end: 1px solid var(--color-stroke-light);
    background-color: var(--color-surface);
  }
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
html[data-theme='dark_mode'] .example {
  background-color: var(--color-background);
}
</style>
