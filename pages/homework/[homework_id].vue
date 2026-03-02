<template>
  <div>
    <h1 class="text-[35px] leading-[1.1] font-bold text-[#211C37]">Домашнее задание 📚</h1>
    <div class="flex w-full gap-8">
      <div class="w-2/3 min-w-[530px]">
        <div class="mb-8">
          <p class="my-6 text-[17px] leading-[1.4] font-normal text-[#C7C7C7]">
            17.12.2025 — Глагол to be
          </p>
          <p class="text-[18px] leading-[1.4] font-normal text-[#7D7D7D] italic">
            Пройдите упражнения на глагол to be, чтобы лучше запомнить, как он употребляется во всех
            лицах и числах в настоящем, прошедшем и будущем времени.
          </p>
        </div>

        <!-- Задание 1 -->
        <div class="mt-10">
          <h3 class="text-[30px] font-bold text-[#202020]">Задание 1</h3>
          <p class="mt-3 text-[18px] text-[#202020] italic">
            Используйте глагол to be в нужной форме.
          </p>

          <div class="mt-8 space-y-5">
            <pages-homeworks-task-input
              v-for="(task, index) in tasks1"
              :key="task.id"
              v-model="userAnswers1[index]"
              :question-number="index + 1"
              :question-text="task.question"
              :correct-answer="task.answer"
              :is-checked="isChecked1"
            />
          </div>
          <div class="mt-6 h-[64px]">
            <ui-app-button
              :class="[
                'transform transition-all duration-300 ease-out',
                'h-[64px] font-light',
                isCheckButtonVisible1
                  ? 'pointer-events-auto visible translate-y-0 scale-100 opacity-100'
                  : 'pointer-events-none invisible -translate-y-1 scale-95 opacity-0',
              ]"
              preset="black"
              :radius="14"
              :font-size="18"
              :max-width="320"
              full-width
              @click="checkAnswers1"
            >
              Проверить
            </ui-app-button>
          </div>
        </div>

        <!-- Задание 2 -->
        <div>
          <h3 class="text-[30px] font-bold text-[#202020]">Задание 2</h3>
          <p class="mt-3 text-[18px] text-[#202020] italic">
            Используйте глагол to be в нужной форме.
          </p>

          <div class="mt-8 space-y-5">
            <pages-homeworks-task-input
              v-for="(task, index) in tasks2"
              :key="task.id"
              v-model="userAnswers2[index]"
              :question-number="index + 1"
              :question-text-before="task.questionBefore"
              :question-text-after="task.questionAfter"
              :correct-answer="task.answer"
              :is-checked="isChecked2"
            />
          </div>

          <div class="mt-6 h-[64px]">
            <ui-app-button
              :class="[
                'transform transition-all duration-300 ease-out',
                'h-[64px] font-light',
                isCheckButtonVisible2
                  ? 'pointer-events-auto visible translate-y-0 scale-100 opacity-100'
                  : 'pointer-events-none invisible -translate-y-1 scale-95 opacity-0',
              ]"
              preset="black"
              :radius="14"
              :font-size="18"
              :max-width="320"
              full-width
              @click="checkAnswers2"
            >
              Проверить
            </ui-app-button>
          </div>
        </div>
        <!-- Задание 3 -->
        <div class="">
          <h3 class="text-[30px] font-bold text-[#202020]">Задание 3</h3>
          <p class="mt-3 text-[18px] text-[#202020] italic">
            Прочитайте The Little Prince с 1 по 4 стр.
          </p>
          <div class="mt-3">
            <a
              href="/pdf/the-little-prince.pdf"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex items-center gap-4 rounded-[20px] border border-transparent bg-[#FAFAFA] p-4 transition-colors duration-150 hover:border-[#E5E5E5] hover:bg-[#F0F0F0]"
            >
              <img
                src="/icons/general/pdf.svg"
                alt="PDF"
                class="h-[39px] w-[39px] transition-opacity duration-150 group-hover:opacity-90"
              />
              <p
                class="text-[20px] font-light text-[#171717] transition-colors duration-150 group-hover:text-[#202020]"
              >
                The Little Prince — Antoine de Saint Exupéry
              </p>
            </a>
            <p class="mt-3 text-[14px] text-[#C7C7C7] italic">
              Нажмите на карточку, чтобы открыть файл
            </p>
          </div>
        </div>
      </div>

      <!-- Боковая панель с предыдущими заданиями -->
      <div class="w-1/3">
        <div class="flex max-w-[300px] flex-col gap-4 rounded-[30px] bg-[#F2F4F9] p-6">
          <h2 class="text-center text-[20px] font-bold text-[#202020]">Предыдущие задания</h2>

          <div class="relative w-full max-w-xs">
            <div class="absolute top-1/2 left-3 -translate-y-1/2 transform">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M12.5 12.5L9.5 9.5M11 6C11 8.76142 8.76142 11 6 11C3.23858 11 1 8.76142 1 6C1 3.23858 3.23858 1 6 1C8.76142 1 11 3.23858 11 6Z"
                  stroke="#8B93A7"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Поиск"
              class="w-full rounded-[40px] bg-white py-2 pr-3 pl-9 text-[20px] text-[#202020] placeholder:text-[#C8C8C8] focus:border-black focus:outline-none"
            />
          </div>

          <!-- Карточки предыдущих заданий -->
          <pages-homeworks-previous-task-card
            v-for="task in filteredTasks"
            :key="task.id"
            :task-name="task.name"
            :due-date="task.dueDate"
            :completed="task.completed"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';

  // Моковые данные для предыдущих заданий
  const tasks = [
    { id: 1, name: 'Глагол to be', dueDate: '17.12.2025', completed: true },
    { id: 2, name: 'Глагол to do', dueDate: '10.12.2025', completed: false },
    { id: 3, name: 'Can или Could?', dueDate: '08.12.2025', completed: false },
    { id: 4, name: 'Модальный глагол S...', dueDate: '25.11.2025', completed: true },
    { id: 5, name: 'Условные предложения...', dueDate: '10.11.2025', completed: false },
    { id: 6, name: 'Past Continuous', dueDate: '01.10.2025', completed: true },
    { id: 7, name: 'Future Perfect', dueDate: '15.09.2025', completed: true },
    { id: 8, name: 'May или Might?', dueDate: '01.08.2025', completed: false },
    { id: 9, name: 'Артикли', dueDate: '25.07.2025', completed: true },
    { id: 10, name: 'Other — Another', dueDate: '20.07.2025', completed: true },
  ];

  // Моковые данные для задания 1
  const tasks1 = [
    { id: 1, question: 'Nick our new employee?', answer: 'Is' },
    { id: 2, question: 'those two cats hungry?', answer: 'Are' },
    { id: 3, question: 'I right?', answer: 'Am' },
    { id: 4, question: 'we together or not?', answer: 'Are' },
    { id: 5, question: 'it a rose or lily?', answer: 'Is' },
    { id: 6, question: 'I at the Times Square?', answer: 'Am' },
    { id: 7, question: 'we ready to go?', answer: 'Are' },
  ];

  // Моковые данные для задания 2
  const tasks2 = [
    { id: 1, questionBefore: 'He', questionAfter: 'a good person', answer: 'is' },
    { id: 2, questionBefore: 'We', questionAfter: 'not ready', answer: 'are' },
    { id: 3, questionBefore: 'I', questionAfter: 'a doctor', answer: 'am' },
    { id: 4, questionBefore: 'Mary', questionAfter: 'sad', answer: 'is' },
    { id: 5, questionBefore: 'You', questionAfter: 'so beautiful', answer: 'are' },
  ];

  // Инициализация реактивных переменных для ответов пользователя
  const userAnswers1 = ref<string[]>(Array(tasks1.length).fill(''));
  const userAnswers2 = ref<string[]>(Array(tasks2.length).fill(''));

  // Состояние поиска
  const searchQuery = ref('');

  // Статус проверки
  const isChecked1 = ref(false);
  const isChecked2 = ref(false);

  // Фильтрация заданий
  const filteredTasks = computed(() => {
    if (!searchQuery.value) return tasks;
    const query = searchQuery.value.toLowerCase();
    return tasks.filter(task => task.name.toLowerCase().includes(query));
  });

  // Проверка видимости кнопок
  const isCheckButtonVisible1 = computed(() => {
    return userAnswers1.value.every(
      answer => answer !== undefined && answer !== null && answer.trim() !== '',
    );
  });

  const isCheckButtonVisible2 = computed(() => {
    return userAnswers2.value.every(
      answer => answer !== undefined && answer !== null && answer.trim() !== '',
    );
  });

  // Проверка правильности ответов для задания 1
  const checkAnswers1 = () => {
    isChecked1.value = true;
  };

  // Проверка правильности ответов для задания 2
  const checkAnswers2 = () => {
    isChecked2.value = true;
  };
</script>
