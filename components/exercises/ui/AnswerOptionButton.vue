<template>
  <button
    type="button"
    class="focus-visible:ring-primary/30 flex h-11 max-w-full items-center justify-center rounded-2xl px-4 text-[16px] font-semibold transition-colors duration-150 select-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.99] sm:h-12 sm:px-6 sm:text-[18px] lg:h-14 lg:px-10 lg:text-[24px]"
    :class="stateClass"
    :disabled="isDisabled"
    @click="$emit('click')"
  >
    <span class="min-w-0 truncate" :style="{ maxWidth: `${maxChars}ch` }" :title="titleText">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  type ButtonState = 'idle' | 'used';

  const props = withDefaults(
    defineProps<{
      state?: ButtonState;
      disabled?: boolean;
      maxChars?: number; /** сколько “символов” показываем (примерно), по умолчанию 20 */
      title?: string; /** опционально: если хочешь нормальный title, передавай строку */
    }>(),
    {
      state: 'idle',
      disabled: false,
      maxChars: 20,
      title: '',
    },
  );

  defineEmits<{ (e: 'click'): void }>();

  const isDisabled = computed(() => props.disabled || props.state === 'used');

  const stateClass = computed(() =>
    isDisabled.value
      ? 'cursor-not-allowed text-[#8B93A7] bg-[repeating-linear-gradient(45deg,#F3F4F7_0,#F3F4F7_8px,#EEF1F6_8px,#EEF1F6_16px)] border border-black/5 shadow-none opacity-75'
      : 'cursor-pointer text-[#111827] bg-white border border-black/10 shadow-[0_2px_6px_rgba(0,0,0,0.04)] hover:bg-[#F5F7FF] hover:border-primary/25 active:scale-[0.99]',
  );

  const titleText = computed(() => props.title || undefined);
</script>
