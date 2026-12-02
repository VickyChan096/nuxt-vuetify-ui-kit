<script setup lang="ts">
import BaseProgress from '@/components/common/progress/BaseProgress.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'
import { progressColors } from '@/types/common/progress/ProgressColor'

// 列：圓形、線性，依列索引對應 BaseProgress 的 type
const typeRows = ['圓形', '線性'] as const
const types = ['circular', 'linear'] as const
const value = ref(60)
const loading = ref(false)
</script>

<template>
  <ShowcaseSection title="載入與進度 Progress" description="圓形、線性進度與 Spinner；可調整進度或切換為不定進度。">
    <ShowcaseCard title="控制 Controls">
      <div class="progress-controls">
        <label class="label-medium">
          進度 {{ value }}%
          <input v-model.number="value" type="range" min="0" max="100" />
        </label>
        <VBtn color="primary" variant="outlined" :aria-pressed="loading" @click="loading = !loading">不定進度</VBtn>
      </div>
    </ShowcaseCard>

    <ShowcaseCard title="類型 / 色彩" :rows="typeRows" :columns="progressColors" span="wide">
      <template #cell="{ row, rowIndex, column, columnIndex }">
        <div class="progress-cell" :class="{ 'progress-cell--dark': column === 'white' }">
          <BaseProgress
            :type="types[rowIndex]"
            :color="progressColors[columnIndex]"
            :value="value"
            :indeterminate="loading"
            :aria-label="`${row}進度（${column}）`"
          />
        </div>
      </template>
    </ShowcaseCard>

    <ShowcaseCard title="Spinner">
      <BaseProgress type="spinner" :value="value" :indeterminate="loading" aria-label="Spinner" />
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.progress-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 1rem;
}

.progress-controls label {
  display: grid;
  gap: 0.25rem;
}

.progress-controls input {
  accent-color: var(--color-primary);
}

.progress-cell {
  display: flex;
  align-items: center;
  min-inline-size: 10rem;
  min-block-size: 3rem;
  padding: 0.5rem 0.75rem;
  border-radius: var(--foundation-rounded-md);
}

.progress-cell--dark {
  background-color: var(--palette-themed-gray-900);
}
</style>
