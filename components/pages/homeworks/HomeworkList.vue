<template>
  <div class="space-y-4">
    <div
      v-for="task in tasks"
      :key="task.id"
      class="flex transform cursor-pointer items-center justify-between rounded-xl bg-gradient-to-r from-[#F9F9FF] via-[#E6E6F3] to-[#D9D9F7] p-5 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
      @click="handleTaskClick(task.id)"
    >
      <div class="flex flex-col">
        <div class="text-[18px] font-semibold text-[#211C37]">{{ task.title }}</div>
        <div class="mt-1 text-[14px] text-[#8B93A7]">{{ task.date }}</div>
      </div>
      <div
        class="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2F4F9] text-[20px] font-semibold text-[#211C37]"
      >
        &#8594;
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  defineProps<{
    tasks: { id: number; title: string; date: string }[];
  }>();

  const emit = defineEmits<{
    (e: 'selectTask', taskId: number): void;
  }>();

  function handleTaskClick(taskId: number) {
    emit('selectTask', taskId);
  }
</script>
