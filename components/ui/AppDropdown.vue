<template>
  <div ref="root" class="relative w-full" :class="mergedContainerClass">
    <label
      v-if="label"
      class="mb-2 block font-semibold text-[#1F2330]"
      :style="{ fontSize: `${labelSizePx}px` }"
    >
      {{ label }}
    </label>

    <button
      type="button"
      :disabled="disabled"
      :style="{ height: `${heightPx}px` }"
      class="focus:border-primary focus:ring-primary/10 flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#E6EAF2] bg-white px-4 text-left transition-all duration-200 outline-none hover:border-[#D7DCEE] focus:ring-4 active:scale-[0.998]"
      :class="[mergedButtonClass, disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer']"
      @click="toggle"
    >
      <div class="flex min-w-0 items-center gap-3">
        <img
          v-if="selectedOption?.icon"
          :src="selectedOption.icon"
          alt=""
          class="h-[40px] w-[40px] shrink-0"
          draggable="false"
        />

        <span class="truncate" :class="selectedOption ? valueTextClass : placeholderTextClass">
          {{ selectedOption?.label ?? placeholder }}
        </span>
      </div>

      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        class="shrink-0 text-[#1F2330]/40 transition-transform duration-200"
        :class="open ? 'rotate-180' : ''"
      >
        <path
          d="M6 9l6 6 6-6"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <!-- ✅ absolute popover (не двигает элементы) -->
    <Transition
      enter-active-class="transition duration-160 ease-out"
      enter-from-class="opacity-0 translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-120 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-1"
    >
      <div
        v-if="open"
        class="absolute top-full left-0 z-[80] mt-2 w-full overflow-hidden rounded-[14px] border border-[#E6EAF2] bg-white shadow-[0_12px_30px_rgba(17,24,39,0.10)]"
      >
        <div class="max-h-[260px] overflow-auto">
          <button
            v-for="opt in resolvedOptions"
            :key="opt.value"
            type="button"
            class="flex w-full items-center justify-between px-4 transition hover:bg-[#F6F7FB] active:bg-[#EEF0F8]"
            :class="itemClass"
            @click="select(opt.value)"
          >
            <div class="flex min-w-0 items-center gap-3">
              <img
                v-if="opt.icon"
                :src="opt.icon"
                alt=""
                class="h-[40px] w-[40px] shrink-0"
                draggable="false"
              />
              <span class="truncate" :class="itemTextClass">{{ opt.label }}</span>
            </div>

            <svg
              v-if="opt.value === modelValue"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              class="text-primary shrink-0"
            >
              <path
                d="M20 6L9 17l-5-5"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
  import { onClickOutside } from '@vueuse/core';
  import { computed, ref } from 'vue';

  type OptionsKey = 'languages' | 'goals' | 'levels';
  type Option = { value: string; label: string; icon?: string };

  const props = defineProps<{
    label?: string;
    modelValue: string;
    placeholder?: string;

    /** либо передаём options, либо optionsKey */
    options?: Option[];
    optionsKey?: OptionsKey;

    disabled?: boolean;

    preset?: 'default' | 'settings';
    labelSize?: number;
    height?: number;
    buttonClass?: string;
    containerClass?: string;
  }>();

  const emit = defineEmits<{
    (e: 'update:modelValue', v: string): void;
  }>();

  const PRESETS = {
    default: {
      labelSize: 14,
      height: 48,
      buttonClass: 'text-[15px]',
      containerClass: '',
      valueTextClass: 'text-[#1F2330] text-[15px]',
      placeholderTextClass: 'text-[#B7BDC9] text-[15px]',
      itemClass: 'h-[44px]',
      itemTextClass: 'text-[14px] text-[#1F2330]',
    },
    settings: {
      labelSize: 18,
      height: 63,
      buttonClass: 'rounded-[15px]',
      containerClass: '',
      valueTextClass: 'text-[18px] text-[#707070] font-medium tracking-[0.02em]',
      placeholderTextClass: 'text-[18px] text-[#B7BDC9] font-medium tracking-[0.02em]',
      itemClass: 'h-[68px] border-b border-black/5 last:border-b-0',
      itemTextClass: 'text-[18px] text-[#707070] font-medium tracking-[0.02em]',
    },
  } as const;

  const presetKey = computed(() => props.preset ?? 'default');
  const presetConfig = computed(() => PRESETS[presetKey.value]);

  const labelSizePx = computed(() => props.labelSize ?? presetConfig.value.labelSize);
  const heightPx = computed(() => props.height ?? presetConfig.value.height);

  const mergedButtonClass = computed(() =>
    [presetConfig.value.buttonClass, props.buttonClass].filter(Boolean).join(' '),
  );
  const mergedContainerClass = computed(() =>
    [presetConfig.value.containerClass, props.containerClass].filter(Boolean).join(' '),
  );

  const valueTextClass = computed(() => presetConfig.value.valueTextClass);
  const placeholderTextClass = computed(() => presetConfig.value.placeholderTextClass);
  const itemClass = computed(() => presetConfig.value.itemClass);
  const itemTextClass = computed(() => presetConfig.value.itemTextClass);

  const BUILTIN_OPTIONS: Record<OptionsKey, Option[]> = {
    languages: [
      { value: 'en', label: 'Английский язык', icon: '/icons/flags/gb.svg' },
      { value: 'es', label: 'Испанский язык', icon: '/icons/flags/es.svg' },
      { value: 'fr', label: 'Французский язык', icon: '/icons/flags/fr.svg' },
      { value: 'ru', label: 'Русский язык', icon: '/icons/flags/ru.svg' },
    ],
    goals: [
      { value: 'travel', label: 'Туризм и путешествия', icon: '/icons/emoji/airplane.svg' },
      { value: 'study', label: 'Обучение', icon: '/icons/emoji/books.svg' },
      { value: 'career', label: 'Бизнес и карьера', icon: '/icons/emoji/suitcase.svg' },
      { value: 'social', label: 'Общение', icon: '/icons/emoji/hands.svg' },
    ],
    levels: [
      { value: 'never', label: 'Никогда не учил', icon: '/icons/emoji/cry.svg' },
      {
        value: 'speak_bad_grammar',
        label: 'Хорошо говорю, но плохо знаю грамматику',
        icon: '/icons/emoji/sad.svg',
      },
      {
        value: 'grammar_bad_speak',
        label: 'Хорошо знаю грамматику, но плохо говорю',
        icon: '/icons/emoji/bewilderment.svg',
      },
      {
        value: 'fluent_practice',
        label: 'Отлично знаю язык, но хочу больше практики',
        icon: '/icons/emoji/coolness.svg',
      },
    ],
  };

  const resolvedOptions = computed<Option[]>(() => {
    if (props.options?.length) return props.options;
    if (props.optionsKey) return BUILTIN_OPTIONS[props.optionsKey];
    return [];
  });

  const selectedOption = computed(() =>
    resolvedOptions.value.find(o => o.value === props.modelValue),
  );

  const open = ref(false);
  const root = ref<HTMLElement | null>(null);

  onClickOutside(root, () => {
    if (!open.value) return;
    open.value = false;
  });

  function toggle(): void {
    if (props.disabled) return;
    open.value = !open.value;
  }

  function select(v: string): void {
    emit('update:modelValue', v);
    open.value = false;
  }
</script>
