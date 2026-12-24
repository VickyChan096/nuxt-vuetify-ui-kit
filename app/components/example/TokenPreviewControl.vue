<script setup lang="ts">
import BaseButton from '@/components/common/button/BaseButton.vue'
import { useTokenPreview } from '@/composables/useTokenPreview'

const { tokensCss, themeFile, error, loadFiles, reset, restore, onStorage } = useTokenPreview()

const cssInput = useTemplateRef('cssInput')
const themeInput = useTemplateRef('themeInput')

const slots = computed(() => [
  {
    kind: 'css' as const,
    label: 'tokens.css',
    file: tokensCss.value?.name,
    pick: () => cssInput.value?.click(),
  },
  {
    kind: 'theme' as const,
    label: 'vuetify.theme.json',
    file: themeFile.value?.name,
    pick: () => themeInput.value?.click(),
  },
])
// 關閉動畫結束後才清空訊息，避免視窗在淡出時縮成空框
const isErrorOpen = ref(false)
watch(error, (message) => {
  if (message) isErrorOpen.value = true
})
const errorTitleId = useId()
const isDragging = ref(false)
let dragDepth = 0

function hasFiles(event: DragEvent) {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files')
}

function onDragEnter(event: DragEvent) {
  if (!hasFiles(event)) return
  event.preventDefault()
  dragDepth++
  isDragging.value = true
}

function onDragOver(event: DragEvent) {
  if (!hasFiles(event)) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
}

function onDragLeave(event: DragEvent) {
  if (!hasFiles(event)) return
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) isDragging.value = false
}

function onDrop(event: DragEvent) {
  if (!hasFiles(event)) return
  event.preventDefault()
  dragDepth = 0
  isDragging.value = false
  if (event.dataTransfer?.files.length) loadFiles(event.dataTransfer.files)
}

function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files?.length) loadFiles(input.files)
  input.value = ''
}

onMounted(() => {
  restore()
  window.addEventListener('storage', onStorage)
  window.addEventListener('dragenter', onDragEnter)
  window.addEventListener('dragover', onDragOver)
  window.addEventListener('dragleave', onDragLeave)
  window.addEventListener('drop', onDrop)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', onStorage)
  window.removeEventListener('dragenter', onDragEnter)
  window.removeEventListener('dragover', onDragOver)
  window.removeEventListener('dragleave', onDragLeave)
  window.removeEventListener('drop', onDrop)
})
</script>

<template>
  <div class="token-preview">
    <div v-for="slot in slots" :key="slot.kind" class="token-slot">
      <VBtn
        :variant="slot.file ? 'tonal' : 'outlined'"
        color="primary"
        :prepend-icon="slot.file ? 'mdi:check-circle' : 'mdi:upload'"
        :title="slot.file ? `預覽中：${slot.file}（點擊重新上傳）` : `上傳 ${slot.label}`"
        class="token-slot-btn"
        @click="slot.pick"
      >
        <span class="token-slot-label">{{ slot.label }}</span>
      </VBtn>
      <VBtn
        v-if="slot.file"
        icon="mdi:close"
        size="x-small"
        variant="text"
        class="token-slot-reset"
        :aria-label="`移除 ${slot.label} 預覽`"
        :title="`移除 ${slot.label} 預覽`"
        @click="reset(slot.kind)"
      />
    </div>

    <input
      ref="cssInput"
      type="file"
      accept=".css,text/css"
      aria-label="上傳 tokens.css"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="onPick"
    />
    <input
      ref="themeInput"
      type="file"
      accept=".json,application/json"
      aria-label="上傳 vuetify.theme.json"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="onPick"
    />

    <VDialog v-model="isErrorOpen" max-width="40rem" scrollable @after-leave="error = ''">
      <VCard role="alertdialog" :aria-labelledby="errorTitleId" aria-modal="true">
        <VCardTitle :id="errorTitleId" class="showcase-text-subtitle">無法套用預覽</VCardTitle>
        <VCardText class="token-error showcase-text-body">{{ error }}</VCardText>
        <VCardActions>
          <BaseButton text="關閉" @click="isErrorOpen = false" />
        </VCardActions>
      </VCard>
    </VDialog>

    <Teleport to="body">
      <div v-if="isDragging" class="drop-overlay" aria-hidden="true">
        <div class="drop-box showcase-text-subtitle">
          放開以預覽
          <span class="showcase-text-body-medium">tokens.css / vuetify.theme.json</span>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.token-preview {
  display: grid;
  gap: 0.5rem;
}

.token-slot {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.token-preview,
.token-slot {
  min-inline-size: 0;
}

/* 寬度由 flex 分配：有 ✕ 時讓出空間，不會撐破側欄 */
.token-slot-btn {
  flex: 1 1 0;
  min-inline-size: 0;
  justify-content: start;
  text-transform: none;
}

/* ✕ 比上傳按鈕矮，出現時不會撐高整列 */
.token-slot-reset {
  flex: none;
}

.token-slot-btn :deep(.v-btn__content) {
  min-inline-size: 0;
}

.token-slot-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.token-error {
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.drop-overlay {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: grid;
  place-items: center;
  padding: 1rem;
  background-color: color-mix(in srgb, var(--color-background, #fff) 75%, transparent);
  pointer-events: none;
}

.drop-box {
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  width: min(100%, 28rem);
  padding: 3rem 1.5rem;
  border: 2px dashed var(--color-primary-emphasis);
  border-radius: 16px;
  color: var(--color-primary-emphasis);
  background-color: var(--color-surface);
  text-align: center;
}
</style>
