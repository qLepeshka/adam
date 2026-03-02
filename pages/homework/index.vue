<template>
  <div class="w-full">
    <ui-app-page-hero
      title="Домашнее задание"
      emoji=" 📚"
      description="Пройди упражнения, чтобы закрепить материал. Все задания разбиты по темам, а мы позаботилисьо понятной структуре и навигации."
    />
    <div class="mt-6">
      <div>*не финальный вариант</div>
      <pages-homeworks-homework-list :tasks="tasks" @select-task="goToTask" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from '#imports';

  const router = useRouter();

  const tasks = [
    { id: 1, title: 'Глагол to be', date: '17.12.2025' },
    { id: 2, title: 'Future Tenses', date: '10.12.2025' },
    { id: 3, title: 'Past Tenses', date: '08.12.2025' },
  ];

  function goToTask(taskId: number) {
    router.push(`/homework/${taskId}`);
  }
</script>
