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
      :style="{ height: `${heightPx}px` }"
      class="focus:border-primary focus:ring-primary/10 flex h-[48px] w-full items-center justify-between gap-3 rounded-[12px] border border-[#E6EAF2] bg-white px-4 text-left transition-all duration-200 outline-none hover:border-[#D7DCEE] focus:ring-4 active:scale-[0.998]"
      @click="open = !open"
    >
      <span class="truncate" :class="displayValue ? 'text-[#1F2330]' : 'text-[#B7BDC9]'">
        {{ displayValue || placeholder }}
      </span>

      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="text-[#1F2330]/40">
        <path
          d="M7 4v2M17 4v2M4 9h16M6 6h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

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
        class="absolute top-full left-0 z-[90] mt-2 overflow-hidden rounded-[14px] border border-[#E6EAF2] bg-white shadow-[0_12px_30px_rgba(17,24,39,0.10)]"
      >
        <VDatePicker
          v-model="inner"
          :masks="masks"
          :first-day-of-week="2"
          :is-required="true"
          :max-date="maxDate"
          @update:model-value="onPick"
        />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
  import { onClickOutside } from '@vueuse/core';
  import { DatePicker as VDatePicker } from 'v-calendar';
  import { computed, ref, watch } from 'vue';

  import { formatRuDateTime, parseIsoDate } from '~/utils/dateTime';

  const props = defineProps<{
    label?: string;
    modelValue: string; // YYYY-MM-DD
    placeholder?: string;
    maxDate?: Date;

    preset?: 'default' | 'settings';
    labelSize?: number;
    height?: number;
    buttonClass?: string;
    containerClass?: string;
  }>();

  const PRESETS = {
    default: {
      labelSize: 14,
      height: 48,
      buttonClass: 'text-[15px]',
      containerClass: '',
    },
    settings: {
      labelSize: 18,
      height: 63,
      buttonClass: 'text-[18px] text-[#707070] font-medium rounded-[15px] tracking-[0.02em]',
      containerClass: '',
    },
  } as const;

  const presetKey = computed(() => props.preset ?? 'default');
  const presetConfig = computed(() => PRESETS[presetKey.value]);

  const labelSizePx = computed(() => props.labelSize ?? presetConfig.value.labelSize);
  const heightPx = computed(() => props.height ?? presetConfig.value.height);

  const mergedContainerClass = computed(() =>
    [presetConfig.value.containerClass, props.containerClass].filter(Boolean).join(' '),
  );

  const emit = defineEmits<{
    (e: 'update:modelValue', v: string): void;
  }>();

  const root = ref<HTMLElement | null>(null);

  onClickOutside(root, () => {
    if (!open.value) return;
    open.value = false;
  });

  const open = ref(false);

  const masks = { modelValue: 'YYYY-MM-DD' } as const;

  const inner = ref<Date | null>(null);

  watch(
    () => props.modelValue,
    v => {
      const d = parseIsoDate(v ? `${v}T00:00:00` : '');
      inner.value = d;
    },
    { immediate: true },
  );

  const displayValue = computed(() => {
    if (!props.modelValue) return '';
    // красиво показываем "25.12.1982"
    return formatRuDateTime(`${props.modelValue}T00:00:00`, { format: 'dd.mm.yyyy' });
  });

  function onPick(v: Date | null): void {
    if (!v) return;
    // v-calendar отдаст Date, конвертим в YYYY-MM-DD локально
    const y = v.getFullYear();
    const m = String(v.getMonth() + 1).padStart(2, '0');
    const d = String(v.getDate()).padStart(2, '0');
    emit('update:modelValue', `${y}-${m}-${d}`);
    open.value = false;
  }
</script>

<style scoped>
  /* чуть поджать календарь под макет */
  :deep(.vc-container) {
    border: 0;
  }
  :deep(.vc-pane) {
    box-shadow: none;
  }
</style>
