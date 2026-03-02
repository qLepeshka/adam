<template>
  <div
    class="m-3 flex items-center justify-between gap-4 rounded-[16px] bg-white px-5 py-4 shadow-[0_0_5px_0_#0000001F]"
  >
    <div class="min-w-0">
      <div class="truncate text-[20px] leading-[1.15] font-extrabold text-[#181818]">
        {{ word }}
      </div>
      <div class="mt-1 truncate text-[18px] leading-[1.25] text-[#9F9F9F]">
        {{ meaning }}
      </div>
    </div>
    <button
      type="button"
      class="flex shrink-0 items-center justify-center transition hover:brightness-95 active:brightness-90"
      aria-label="Прослушать"
      title="Прослушать"
      @click="$emit('play')"
    >
      <span class="flex h-[38px] w-[48px] items-center justify-center rounded-[12px] bg-[#F0F1FF]">
        <img src="/icons/general/speaker.svg" alt="speaker" />
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
  defineProps<{
    word: string;
    meaning: string;
  }>();

  defineEmits<{
    (e: 'play'): void;
  }>();
</script>
