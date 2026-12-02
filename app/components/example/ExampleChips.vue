<script setup lang="ts">
import BaseChip from '@/components/common/chip/BaseChip.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { chipColors } from '@/types/common/chip/ChipColor'

// 列直接用 chipColors，新增顏色時範例頁自動多一列
// 欄：三種樣式 + 停用（停用以 flat 呈現）；columnVariants 依欄位索引對應 variant
const columns = ['flat', 'outlined', 'tonal', 'disabled'] as const
const columnVariants = ['flat', 'outlined', 'tonal', 'flat'] as const
const sizes = ['x-small', 'small', 'default', 'large'] as const
</script>

<template>
  <ShowcaseSection title="標籤 Chip" description="各色彩在不同樣式與停用狀態下的呈現。">
    <ShowcaseCard title="色彩 / 樣式" :rows="chipColors" :columns="columns" span="wide">
      <template #cell="{ rowIndex, column, columnIndex }">
        <BaseChip
          :color="chipColors[rowIndex]"
          :variant="columnVariants[columnIndex]"
          :disabled="column === 'disabled'"
          :text="column === 'disabled' ? '停用' : 'Chip'"
        />
      </template>
    </ShowcaseCard>

    <ShowcaseCard title="尺寸 Size" :rows="sizes" :columns="['Chip']">
      <template #cell="{ rowIndex }">
        <BaseChip color="blue" variant="flat" :size="sizes[rowIndex]" text="Chip" />
      </template>
    </ShowcaseCard>
  </ShowcaseSection>
</template>
