<template>
  <div class="flex items-center gap-3">
    <!-- Номер вопроса -->
    <span v-if="questionNumber" class="text-[18px] font-bold text-[#202020]">
      {{ questionNumber }}.
    </span>
    <!-- Вариант 1: Полный вопрос -->
    <template v-if="questionText">
      <!-- Input в начале для задания 1 -->
      <input
        type="text"
        :value="modelValue"
        placeholder=""
        class="w-[120px] rounded-lg border border-[#D9D9D9] bg-white p-3 text-[16px] transition-all focus:border-transparent focus:ring-2 focus:ring-[#211C37] focus:outline-none"
        :class="{
          'border-green-500':
            isChecked && modelValue?.trim().toLowerCase() === correctAnswer?.toLowerCase(),
          'border-red-500':
            isChecked && modelValue?.trim().toLowerCase() !== correctAnswer?.toLowerCase(),
        }"
        @input="onInput"
      />
      <div class="ml-2 text-[18px] text-[#202020]">{{ questionText }}</div>
    </template>

    <!-- Вариант 2: Разделенный вопрос -->
    <template v-else>
      <div v-if="questionTextBefore" class="text-[18px] text-[#202020]">
        {{ questionTextBefore }}
      </div>
      <input
        type="text"
        :value="modelValue"
        placeholder=""
        class="mx-2 w-[120px] rounded-lg border border-[#D9D9D9] bg-white p-3 text-[16px] transition-all focus:border-transparent focus:ring-2 focus:ring-[#211C37] focus:outline-none"
        :class="{
          'border-green-500':
            isChecked && modelValue?.trim().toLowerCase() === correctAnswer?.toLowerCase(),
          'border-red-500':
            isChecked && modelValue?.trim().toLowerCase() !== correctAnswer?.toLowerCase(),
        }"
        @input="onInput"
      />
      <div v-if="questionTextAfter" class="text-[18px] text-[#202020]">{{ questionTextAfter }}</div>
    </template>
  </div>
</template>

<script setup lang="ts">
  withDefaults(
    defineProps<{
      modelValue?: string;
      questionNumber?: number;
      questionText?: string;
      questionTextBefore?: string;
      questionTextAfter?: string;
      correctAnswer?: string;
      isChecked?: boolean;
    }>(),
    {
      modelValue: '',
      questionNumber: 0,
      questionText: '',
      questionTextBefore: '',
      questionTextAfter: '',
      correctAnswer: '',
      isChecked: false,
    },
  );

  const emit = defineEmits(['update:modelValue']);

  function onInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    emit('update:modelValue', target?.value ?? '');
  }
</script>
