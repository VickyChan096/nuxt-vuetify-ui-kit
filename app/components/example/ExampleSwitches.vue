<script setup lang="ts">
import BaseSwitch from '@/components/common/switch/BaseSwitch.vue'
import ShowcaseCard from '@/components/example/showcase/ShowcaseCard.vue'
import ShowcaseSection from '@/components/example/showcase/ShowcaseSection.vue'

const states = ['Off', 'On', 'Disabled Off', 'Disabled On'] as const
const values = reactive<Record<string, boolean>>(
  Object.fromEntries(states.map((state) => [state, state.endsWith('On')]))
)
const notify = ref(true)
</script>

<template>
  <ShowcaseSection title="開關 Switch" description="開啟、關閉與停用狀態。">
    <ShowcaseCard title="狀態 State" :rows="states" :columns="['Switch']">
      <template #cell="{ row }">
        <BaseSwitch v-model="values[row]" :label="row" :disabled="row.startsWith('Disabled')" />
      </template>
    </ShowcaseCard>

    <ShowcaseCard title="互動 Interactive">
      <div class="switch-demo">
        <BaseSwitch v-model="notify" label="接收通知" />
        <p role="status" class="label-regular">{{ notify ? '已開啟' : '已關閉' }}</p>
      </div>
    </ShowcaseCard>
  </ShowcaseSection>
</template>

<style scoped>
.switch-demo {
  display: grid;
  gap: 0.5rem;
}

.switch-demo p {
  margin: 0;
  color: var(--color-text-secondary);
}
</style>
