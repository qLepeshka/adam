<template>
  <div class="flex items-center justify-start">
    <button
      type="button"
      class="inline-flex h-11 items-center justify-center rounded-2xl bg-black/[0.04] px-5 text-[14px] font-semibold text-[#202020] ring-1 ring-black/10 transition hover:bg-black/[0.06] active:scale-[0.98] disabled:opacity-40"
      :disabled="disabled"
      :title="title"
      :aria-label="ariaLabel"
      @click="$emit('click')"
    >
      <slot>Проверить</slot>
    </button>
  </div>
</template>

<script setup lang="ts">
  withDefaults(
    defineProps<{
      disabled?: boolean;
      title?: string;
      ariaLabel?: string;
    }>(),
    {
      disabled: false,
      title: 'Проверить ответ',
      ariaLabel: 'Проверить',
    },
  );

  defineEmits<{
    (e: 'click'): void;
  }>();
</script>
