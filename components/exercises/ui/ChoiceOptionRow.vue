<template>
  <div
    class="group focus-within:border-primary focus-within:ring-primary/10 flex min-h-[44px] w-full items-center gap-3 rounded-[15px] border border-[#E6EAF2] bg-white px-4 py-2 text-[#1F2330] transition-all duration-200 focus-within:ring-4 hover:border-[#D7DCEE] active:scale-[0.998]"
  >
    <button
      type="button"
      class="inline-flex shrink-0 items-center select-none"
      title="Сделать правильным"
      aria-label="Сделать правильным"
      @click="$emit('set-correct')"
    >
      <exercises-ui-selection-circle size="sm" :checked="isCorrect" />
    </button>

    <input
      :value="label"
      type="text"
      class="h-9 w-full appearance-none border-0 bg-transparent px-2 text-[13px] text-[#202020] shadow-none ring-0 outline-none placeholder:text-[#B7BDC9] focus:shadow-none focus:ring-0 focus:outline-none"
      :placeholder="placeholder"
      @input="$emit('update:label', ($event.target as HTMLInputElement).value)"
    />

    <button
      type="button"
      class="grid h-8 w-8 shrink-0 place-items-center rounded-2xl text-[#8B93A7] opacity-0 transition-all duration-200 group-hover:opacity-100 hover:bg-black/[0.03] focus:opacity-100 focus:ring-2 focus:ring-black/10 focus:outline-none active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-transparent"
      title="Удалить вариант"
      aria-label="Удалить вариант"
      :disabled="disableRemove"
      @click="$emit('remove')"
    >
      <X class="h-4 w-4 transition-colors duration-150 hover:text-[#B42318]/70" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { X } from 'lucide-vue-next';

  defineProps<{
    label: string;
    placeholder: string;
    isCorrect: boolean;
    disableRemove: boolean;
  }>();

  defineEmits<{
    (e: 'update:label', value: string): void;
    (e: 'set-correct' | 'remove'): void;
  }>();
</script>
