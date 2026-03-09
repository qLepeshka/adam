<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="show"
        class="fixed inset-0 z-[9999] overflow-y-auto"
        @click.self="handleOutsideClick"
      >
        <!-- Затемнение фона -->
        <div class="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"></div>

        <!-- Модальное окно на весь экран -->
        <div class="fixed inset-0 flex items-center justify-center p-0">
          <div
            class="relative h-full w-full transform overflow-hidden bg-gradient-to-tr from-[#4c75ff] to-[#7ca9f4] shadow-2xl transition-all"
          >
            <!-- Кнопка закрытия -->
            <button
              aria-label="Закрыть"
              class="absolute top-6 right-6 z-10 rounded-full bg-white/20 p-3 text-white backdrop-blur-sm transition-all hover:bg-white/30 focus:ring-2 focus:ring-white focus:outline-none"
              @click="closeModal"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path stroke-linecap="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div class="h-full overflow-y-auto">
              <TestContent
                v-if="showContent"
                :initial-language="initialLanguage"
                :is-retake="true"
                @complete="handleTestComplete"
                @close="closeModal"
              />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';

  import type { TestResult } from './TestContent.vue';
  import TestContent from './TestContent.vue';

  const props = defineProps<{
    show: boolean;
    initialLanguage?: string;
  }>();

  const emit = defineEmits<{
    (e: 'close'): void;
    (e: 'complete', result: TestResult): void;
  }>();

  const showContent = ref(props.show);

  watch(
    () => props.show,
    newVal => {
      if (newVal) {
        showContent.value = true;
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    },
    { immediate: true },
  );

  const handleOutsideClick = () => {
    if (confirm('Вы уверены, что хотите прервать тест? Прогресс не сохранится.')) {
      closeModal();
    }
  };

  const closeModal = () => {
    showContent.value = false;
    document.body.style.overflow = '';
    setTimeout(() => {
      emit('close');
    }, 200);
  };

  const handleTestComplete = (result: TestResult) => {
    showContent.value = false;
    document.body.style.overflow = '';
    setTimeout(() => {
      emit('complete', result);
      emit('close');
    }, 200);
  };
</script>

<style scoped>
  .modal-fade-enter-active,
  .modal-fade-leave-active {
    transition: opacity 0.3s ease;
  }

  .modal-fade-enter-from,
  .modal-fade-leave-to {
    opacity: 0;
  }
</style>