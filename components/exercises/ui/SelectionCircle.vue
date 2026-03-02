<template>
  <span
    class="relative inline-flex items-center justify-center rounded-full bg-white transition"
    :class="[sizeClass, ringClass]"
    aria-hidden="true"
  >
    <span v-if="checked" class="bg-primary rounded-full" :class="dotClass" />
  </span>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  type CircleSize = 'sm' | 'md' | 'lg';

  const props = withDefaults(
    defineProps<{
      checked?: boolean;
      disabled?: boolean;
      size?: CircleSize;
    }>(),
    { checked: false, disabled: false, size: 'lg' },
  );

  const checked = computed(() => props.checked);
  const disabled = computed(() => props.disabled);
  const size = computed(() => props.size);

  const sizeClass = computed(() => {
    if (size.value === 'lg') return 'h-12 w-12';
    if (size.value === 'md') return 'h-10 w-10';
    return 'h-7 w-7'; // sm
  });
  const dotClass = computed(() => {
    if (size.value === 'lg') return 'h-6 w-6';
    if (size.value === 'md') return 'h-5 w-5';
    return 'h-3.5 w-3.5'; // sm
  });

  const ringClass = computed(() => {
    if (disabled.value) return 'border-2 border-black/10 opacity-60';
    if (checked.value) return 'border-[3px] border-primary';
    return 'border-2 border-black/25';
  });
</script>
