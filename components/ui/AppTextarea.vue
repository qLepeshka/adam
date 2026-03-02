<template>
  <div class="w-full">
    <label
      v-if="label"
      class="mb-2 block font-semibold text-[#1F2330]"
      :style="{ fontSize: `${labelSizePx}px` }"
    >
      {{ label }}
    </label>

    <div class="relative" :class="[disabled ? 'opacity-60' : '', containerClass]">
      <textarea
        :name="name"
        :autocomplete="autocomplete"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :rows="rows"
        class="focus:ring-primary/10 w-full resize-none appearance-none leading-normal transition-all duration-200 outline-none hover:border-[#D7DCEE] focus:ring-4 active:scale-[0.998]"
        :style="{ minHeight: `${minHeightPx}px` }"
        :class="[
          // дефолтный бордер
          'focus:border-primary border border-[#E6EAF2]',
          // дефолтные стили textarea
          'rounded-[18px] px-4 py-3 text-[14px] tracking-[0.01em] text-[#1F2330] placeholder:text-black/35',
          // пользовательские классы
          textareaClass,
          // ошибка — всегда поверх всего
          mergedError ? 'border-[#FF4D4F] focus:border-[#FF4D4F] focus:ring-[#FF4D4F]/10' : '',
        ]"
        @input="onInput"
        @blur="onBlur"
      />
    </div>

    <div v-if="mergedError" class="mt-2 text-[12px] text-[#FF4D4F]">{{ mergedError }}</div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';

  type Props = {
    label?: string;
    modelValue: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;

    validateOnBlur?: boolean;
    error?: string;

    // ui
    labelSize?: number;
    minHeight?: number;
    rows?: number;

    textareaClass?: string;
    containerClass?: string;

    name?: string;
    autocomplete?: string;
  };

  const props = defineProps<Props>();

  const emit = defineEmits<{
    (e: 'update:modelValue', v: string): void;
    (e: 'validity', v: boolean): void;
  }>();

  const localError = ref<string>('');
  const mergedError = computed<string>(() => props.error ?? localError.value);

  const labelSizePx = computed<number>(() => props.labelSize ?? 14);
  const minHeightPx = computed<number>(() => props.minHeight ?? 120);
  const rows = computed<number>(() => props.rows ?? 4);

  const textareaClass = computed<string>(() => props.textareaClass ?? '');
  const containerClass = computed<string>(() => props.containerClass ?? '');

  // базовая валидация (если нужна): required => не пусто
  function validate(v: string): boolean {
    if (!props.required) {
      localError.value = '';
      emit('validity', true);
      return true;
    }

    const ok = v.trim().length > 0;
    localError.value = ok ? '' : 'Поле обязательно';
    emit('validity', ok);
    return ok;
  }

  function onInput(e: Event): void {
    const v = (e.target as HTMLTextAreaElement).value;
    emit('update:modelValue', v);
    if (!props.validateOnBlur) validate(v);
  }

  function onBlur(): void {
    if (props.validateOnBlur) validate(props.modelValue);
  }

  // если прилетела внешняя ошибка — локальную сбрасываем, чтобы не конфликтовали
  watch(
    () => props.error,
    () => {
      localError.value = '';
    },
  );
</script>
