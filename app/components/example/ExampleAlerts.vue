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

const variants = ['outlined', 'flat', 'tonal'] as const
const toast = ref(false)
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

    <ShowcaseCard title="自動關閉 Toast">
      <VBtn color="primary" variant="flat" @click="toast = true">顯示提示</VBtn>
      <BaseAlert v-model="toast" type="info" title="自動關閉" text="這則訊息將在 1.5 秒後關閉。" closable />
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.alerts {
  display: grid;
  gap: 0.75rem;
}
</style>
