<script setup lang="ts">
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'

const options = ['依更新時間', '依名稱', '依建立時間']
const selected = ref(options[0])
const states = ['Default', 'Active', 'Disabled'] as const
</script>

<template>
  <ShowcaseSection title="選單 Menu" description="下拉選單與選項狀態。">
    <ShowcaseCard title="基本選單 Basic">
      <VMenu location="bottom start">
        <template #activator="{ props }">
          <VBtn v-bind="props" variant="outlined" color="primary" append-icon="$expand"> 排序：{{ selected }} </VBtn>
        </template>
        <VList density="compact" aria-label="排序方式">
          <VListItem
            v-for="option in options"
            :key="option"
            :title="option"
            :active="selected === option"
            class="menu-option"
            @click="selected = option"
          />
        </VList>
      </VMenu>
    </ShowcaseCard>

    <ShowcaseCard title="選項狀態 State" :rows="states" :columns="['List item']">
      <template #cell="{ row }">
        <VList density="compact" :aria-label="`${row} 選項`" class="state-list">
          <VListItem
            title="選項文字"
            :active="row === 'Active'"
            :disabled="row === 'Disabled'"
            class="menu-option"
            link
          />
        </VList>
      </template>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.state-list {
  padding: 0;
  background: transparent;
}

.menu-option {
  color: var(--component-VMenu-green-text-color);
}

.menu-option :deep(.v-list-item__overlay) {
  background-color: var(--component-VMenu-green-overlay-color);
}

.menu-option.v-list-item--active :deep(.v-list-item__overlay),
.menu-option:hover :deep(.v-list-item__overlay),
.menu-option:focus-visible :deep(.v-list-item__overlay) {
  opacity: 1;
}
</style>
