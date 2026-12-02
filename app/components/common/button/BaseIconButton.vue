<script lang="ts" setup>
const emit = defineEmits<{ (e: 'click', event: MouseEvent): void }>()
const props = withDefaults(
  defineProps<{
    icon?: string
    ariaLabel?: string
    variant?: 'flat' | 'tonal' | 'outlined' | 'text'
    color?: 'primary' | 'secondary' | 'error' | (string & Record<never, never>)
    size?: 'x-small' | 'small' | 'default' | 'large' | 'x-large'
    to?: string
    target?: '_blank'
    type?: 'button' | 'submit' | 'reset'
    active?: boolean
    loading?: boolean
    disabled?: boolean
  }>(),
  {
    icon: 'mdi:close',
    ariaLabel: '關閉',
    variant: 'text',
    color: 'primary',
    size: 'small',
    to: undefined,
    target: undefined,
    type: 'button',
  }
)

const isExternalLink = computed(() => props.to?.startsWith('http') ?? false)
</script>

<template>
  <VBtn
    :icon="icon"
    :aria-label="ariaLabel"
    :title="ariaLabel"
    :variant="variant"
    :color="color"
    :size="size"
    density="default"
    elevation="0"
    :to="isExternalLink ? undefined : to"
    :href="isExternalLink ? to : undefined"
    :target="target"
    :rel="target === '_blank' ? 'noopener noreferrer' : undefined"
    :type="to ? undefined : type"
    :active="active"
    :loading="loading"
    :disabled="disabled"
    class="base-icon-button"
    @click="emit('click', $event)"
  />
</template>
