<template>
  <div
    class="max-w-full overflow-hidden rounded-2xl border-2 px-4 transition-all duration-200"
    :class="[layoutClass, sizeClass, cursorClass, borderClass, focusClass]"
    role="button"
    tabindex="0"
    @click="emit('select')"
    @keydown.enter.prevent="emit('select')"
    @keydown.space.prevent="emit('select')"
  >
    <button
      v-if="value"
      type="button"
      class="flex h-full w-full min-w-0 items-center justify-center overflow-hidden rounded-2xl text-[16px] font-semibold text-[#111827] transition active:scale-[0.99] sm:text-[18px] lg:text-[22px]"
      :title="value.text"
      @click.stop="emit('remove')"
    >
      <span class="min-w-0 truncate whitespace-nowrap" :style="{ maxWidth: `${maxChars}ch` }">
        {{ value.text }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  export type WordOption = { id: string; text: string };
  export type SlotStatus = 'idle' | 'correct' | 'wrong';

  const props = withDefaults(
    defineProps<{
      value: WordOption | null;
      status?: SlotStatus;
      inline?: boolean;
      active?: boolean;
      maxChars?: number; /** сколько “символов” показываем (примерно), по умолчанию 20 */
    }>(),
    { status: 'idle', inline: false, active: false, maxChars: 20 },
  );

  const emit = defineEmits<{ (e: 'remove' | 'select'): void }>();

  const layoutClass = computed(() =>
    props.inline
      ? 'inline-flex align-baseline items-center justify-center'
      : 'flex w-full items-center justify-center',
  );
  const sizeClass = computed(() => 'h-[46px]');
  const cursorClass = computed(() => (props.value ? 'cursor-default' : 'cursor-pointer'));

  const borderClass = computed(() => {
    if (props.status === 'correct') return 'border-green-500';
    if (props.status === 'wrong') return 'border-red-500';
    if (props.value) return 'border-[#D9DDE7]';
    return 'border-[#D9DDE7] hover:border-[#C9CEDA]';
  });

  const focusClass = computed(() => {
    if (!props.active || props.value) return '';
    // подсветка только пустого активного слота
    return 'ring-2 ring-primary/25 ring-offset-2 ring-offset-white';
  });
</script>
