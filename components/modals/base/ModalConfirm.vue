<template>
  <modals-base-modal-base
    :show="show"
    :show-close="false"
    :max-width-class="maxWidthClass"
    :rounded-class="roundedClass"
    :container-class="containerClass"
    body-class="!p-0"
    footer-class="!p-0"
    @cancel="$emit('cancel')"
  >
    <div class="p-6">
      <div class="text-[22px] leading-[1.15] font-bold text-[#202020]">
        {{ title }}
      </div>

      <div v-if="description" class="mt-2 text-[15px] leading-[1.35] text-[#7E879C]">
        {{ description }}
      </div>

      <div v-if="$slots.default" class="mt-5">
        <slot />
      </div>
    </div>

    <div class="px-5 pb-5">
      <div class="space-y-4">
        <ui-app-button
          :preset="confirmPreset"
          :disabled="confirmDisabled || isLoading"
          :height="confirmHeight"
          full-width
          :font-size="confirmFontSize"
          @click="$emit('confirm')"
        >
          {{ isLoading ? loadingTextResolved : confirmTextResolved }}
        </ui-app-button>

        <ui-app-button
          :preset="cancelPreset"
          :disabled="cancelDisabled || isLoading"
          :height="cancelHeight"
          full-width
          :font-size="cancelFontSize"
          @click="$emit('cancel')"
        >
          {{ cancelTextResolved }}
        </ui-app-button>
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  type ButtonPreset = 'black' | 'blackGradient' | 'primary' | 'white';

  const props = defineProps<{
    show: boolean;

    title: string;
    description?: string;

    isLoading?: boolean;

    // тексты
    confirmText?: string;
    cancelText?: string;
    loadingText?: string;

    // disable отдельно от isLoading
    confirmDisabled?: boolean;
    cancelDisabled?: boolean;

    // пресеты кнопок
    confirmPreset?: ButtonPreset; // default: "black"
    cancelPreset?: ButtonPreset; // default: "white"

    // размеры
    confirmHeight?: number;
    cancelHeight?: number;
    confirmFontSize?: number;
    cancelFontSize?: number;

    // внешний вид контейнера
    maxWidthClass?: string;
    roundedClass?: string;
    containerClass?: string;
  }>();

  defineEmits<{
    (e: 'cancel' | 'confirm'): void;
  }>();

  const confirmTextResolved = computed(() => props.confirmText ?? 'Подтвердить');
  const cancelTextResolved = computed(() => props.cancelText ?? 'Отмена');
  const loadingTextResolved = computed(() => props.loadingText ?? 'Подождите…');

  const confirmPreset = computed(() => props.confirmPreset ?? 'black');
  const cancelPreset = computed(() => props.cancelPreset ?? 'white');

  const confirmHeight = computed(() => props.confirmHeight ?? 52);
  const cancelHeight = computed(() => props.cancelHeight ?? 52);

  const confirmFontSize = computed(() => props.confirmFontSize ?? 18);
  const cancelFontSize = computed(() => props.cancelFontSize ?? 18);

  const confirmDisabled = computed(() => Boolean(props.confirmDisabled));
  const cancelDisabled = computed(() => Boolean(props.cancelDisabled));

  const maxWidthClass = computed(() => props.maxWidthClass ?? '!max-w-[420px]');
  const roundedClass = computed(() => props.roundedClass ?? '!rounded-[30px]');
  const containerClass = computed(() => props.containerClass ?? 'overflow-hidden');
</script>
