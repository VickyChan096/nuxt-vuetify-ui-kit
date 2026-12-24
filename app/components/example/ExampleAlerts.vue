<script setup lang="ts">
import BaseAlert from '@/components/common/alert/BaseAlert.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'

const examples = [
  { type: 'success', title: '成功', text: '資料已儲存。' },
  { type: 'info', title: '資訊', text: '有新的通知。' },
  { type: 'warning', title: '警告', text: '請確認即將到期的資料。' },
  { type: 'error', title: '錯誤', text: '請檢查欄位後再試一次。' },
] as const

const variants = ['tonal', 'flat'] as const
const toast = ref(false)
const errorToast = ref(false)
</script>

<template>
  <ShowcaseSection title="提示訊息 Alert" description="四種類型在各樣式下的呈現，以及自動關閉的浮動提示。">
    <ShowcaseCard v-for="variant in variants" :key="variant" :title="`樣式 ${variant}`">
      <div class="alerts">
        <BaseAlert
          v-for="example in examples"
          :key="example.type"
          v-bind="example"
          :variant="variant"
          :timer="false"
          inline
        />
      </div>
    </ShowcaseCard>

    <ShowcaseCard title="圖示 Icon">
      <div class="alerts">
        <BaseAlert type="success" title="預設圖示" text="依類型顯示" :timer="false" inline />
        <BaseAlert type="success" title="自訂圖示" text="icon" icon="mdi:emoticon-outline" :timer="false" inline />
        <BaseAlert type="success" title="隱藏圖示" text=':icon="false"' :icon="false" :timer="false" inline />
        <BaseAlert type="success" title="可關閉" text="closable" :timer="false" inline closable />
      </div>
    </ShowcaseCard>

    <ShowcaseCard title="浮動提示 Toast">
      <div class="toast-actions">
        <VBtn color="primary" variant="flat" @click="toast = true">顯示提示</VBtn>
        <VBtn color="error" variant="flat" @click="errorToast = true">顯示錯誤</VBtn>
      </div>
      <BaseAlert v-model="toast" type="info" title="自動關閉" text="5 秒後關閉，滑鼠移上來會暫停。" closable />
      <BaseAlert v-model="errorToast" type="error" title="不自動關閉" text="錯誤訊息需要手動關閉。" />
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.alerts {
  display: grid;
  gap: 0.75rem;
}

.toast-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
</style>
