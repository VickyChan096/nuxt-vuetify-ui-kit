<script lang="ts" setup>
import BaseInput from '@/components/common/input/BaseInput.vue'

withDefaults(
  defineProps<{
    label?: string
    autocomplete?: 'current-password' | 'new-password'
    errorMessages?: string | null
  }>(),
  {
    label: '密碼',
    autocomplete: 'current-password',
    errorMessages: undefined,
  }
)

const model = defineModel<string>({ default: '' })

const isHidden = ref(true)
</script>

<template>
  <BaseInput
    :model-value="model"
    :label="label"
    :autocomplete="autocomplete"
    :type="isHidden ? 'password' : 'text'"
    :append-inner-icon="isHidden ? 'mdi:eye-off' : 'mdi:eye'"
    :append-inner-icon-label="isHidden ? '顯示密碼' : '隱藏密碼'"
    :maxlength="16"
    required
    :error-messages="errorMessages"
    @click:append-inner="isHidden = !isHidden"
    @update:model-value="model = String($event ?? '')"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>
  </BaseInput>
</template>
