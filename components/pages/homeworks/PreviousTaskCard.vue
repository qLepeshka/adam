<template>
  <div
    class="flex h-[55px] min-h-[55px] items-center justify-between rounded-[12px] bg-[#FFFFFF] p-4"
  >
    <div class="flex min-w-0 flex-1 items-center gap-3">
      <img src="/icons/general/pdf.svg" alt="PDF" class="h-[39px] w-[39px] flex-shrink-0" />
      <div class="min-w-0 flex-1">
        <h3 class="truncate text-[15px] font-normal">{{ taskName }}</h3>
        <p class="truncate text-[15px] font-normal text-[#C7C7C7]">{{ dueDate }}</p>
      </div>
    </div>
    <div class="ml-2 flex flex-shrink-0 items-center gap-2">
      <img v-if="completed" src="/icons/general/doubleMark.svg" alt="PDF" class="h-6 w-6" />
      <svg
        v-if="!completed"
        class="h-6 w-6 text-black"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </div>
  </div>
</template>

<script setup>
  defineProps({
    taskName: {
      type: String,
      default: '',
    },
    dueDate: {
      type: String,
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  });
</script>
