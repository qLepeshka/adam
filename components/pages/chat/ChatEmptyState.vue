<template>
  <div
    class="flex h-full flex-col items-center justify-center px-4 py-8 text-center sm:px-6 sm:py-10"
  >
    <div
      class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F6F7FA] sm:mb-5 sm:h-20 sm:w-20"
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        class="text-[#8B93A7] sm:h-11 sm:w-11"
      >
        <path
          d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>
    <h3
      class="mb-2 max-w-[360px] text-[18px] font-semibold break-words text-[#211C37] sm:text-[20px]"
    >
      {{ title }}
    </h3>
    <p class="max-w-[360px] text-[13px] leading-[1.45] break-words text-[#8B93A7] sm:text-[14px]">
      {{ description }}
    </p>
  </div>
</template>

<script setup lang="ts">
  interface Props {
    title?: string;
    description?: string;
  }

  withDefaults(defineProps<Props>(), {
    title: 'Чатов пока нет',
    description: 'Как только появятся диалоги, они отобразятся здесь',
  });
</script>
