<script lang="ts" setup>
import BaseInput from '@/components/common/input/BaseInput.vue'

defineOptions({ inheritAttrs: false })

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()
const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    label?: string
    errorMessages?: string | null
    hideDetails?: boolean
  }>(),
  {
    modelValue: '',
    label: '密碼',
    errorMessages: undefined,
    hideDetails: false,
  }
)

const isHidden = ref(true)

const inputProps = computed(() => ({
  modelValue: props.modelValue,
  label: props.label,
  errorMessages: props.errorMessages,
  hideDetails: props.hideDetails,
  appendInnerIcon: isHidden.value ? 'mdi:eye-off' : 'mdi:eye',
  appendInnerIconLabel: isHidden.value ? '顯示密碼' : '隱藏密碼',
  type: isHidden.value ? ('password' as const) : ('text' as const),
  maxlength: 16,
  required: true,
}))
</script>

<template>
  <BaseInput
    v-bind="{ ...inputProps, ...$attrs }"
    @toggle-append-inner="isHidden = !isHidden"
    @update:model-value="emit('update:modelValue', String($event ?? ''))"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>
  </BaseInput>
</template>
