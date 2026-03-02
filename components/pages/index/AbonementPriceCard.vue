<template>
  <div class="relative">
    <div v-if="showBadge" class="pointer-events-none absolute -top-3 right-3 z-50">
      <div
        class="inline-flex max-w-[220px] rotate-2 items-center rounded-[14px] bg-[#F3F949] px-4 py-2 text-[14px] leading-[1.1] font-extrabold text-[#202020] shadow-[0_14px_30px_rgba(0,0,0,0.10)] ring-1 ring-black/10"
        style="word-break: break-word"
      >
        {{ badgeText }}
      </div>
    </div>

    <div
      class="group card-interactive relative z-20 flex h-full flex-col overflow-hidden rounded-[26px] bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E1E8ED_114.45%)] p-5 ring-1 ring-black/5 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_16px_44px_rgba(31,35,48,0.1)]"
      style="filter: drop-shadow(0 0 0 rgba(0, 0, 0, 0))"
    >
      <div class="card-border" />
      <div class="card-glow" :style="{ background: glowBackground }" />
      <div class="card-sheen bg-white/35 blur-[1px]" />

      <div class="relative flex h-full flex-col">
        <div class="text-center text-[30px] leading-none font-medium text-[#202020]">
          {{ title }}
        </div>

        <div class="mt-5 space-y-3 text-[15px] leading-[1.35] text-[#202020]">
          <div class="flex items-center gap-3">
            <span class="grid h-5 w-5 place-items-center">✅</span>
            1 занятие -
            <span class="font-bold">{{ minutes }} минут</span>
          </div>
          <div v-if="!isIndividual" class="flex items-center gap-3">
            <span class="grid h-5 w-5 place-items-center">🔥</span>
            <span class="font-bold">+{{ bonusCount }} {{ bonusText }}</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="grid h-5 w-5 place-items-center">✅</span>
            <span class="font-bold">Цена за занятие {{ formatPrice(pricePerLesson) }}</span>
          </div>
        </div>

        <div
          class="mt-5 text-center text-[40px] leading-none font-bold tracking-tight text-[#202020]"
        >
          {{ formatPrice(totalPrice) }}
        </div>
        <div class="mt-2 text-center text-[18px] leading-[1.25] font-medium text-[#202020]/55">
          Выгода {{ formatPrice(saving) }}
        </div>

        <div class="abonement-divider -mx-6 my-5 h-px w-[calc(100%+3rem)]" />

        <div class="mt-auto">
          <ui-app-button
            preset="black"
            :radius="15"
            :font-size="20"
            full-width
            class-name="!h-[47px] active:scale-[0.98] transition-transform focus-visible:ring-2 focus-visible:ring-black/20"
            @click="emitBuy"
          >
            Купить абонемент
          </ui-app-button>
        </div>

        <div
          class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { usePreferredReducedMotion, useVibrate } from '@vueuse/core';
  import { computed } from 'vue';

  import { pluralRu } from '~/utils/ru';

  const props = withDefaults(
    defineProps<{
      id: string;
      lessonsCount: number;
      bonusCount: number;
      minutes: number;
      pricePerLesson: number;
      totalPrice: number;
      saving: number;
      showBadge?: boolean;
      badgeText?: string;
      isIndividual?: boolean;
    }>(),
    { showBadge: false, badgeText: 'Можно в рассрочку!', isIndividual: false },
  );

  const emit = defineEmits<{ (e: 'buy', payload: { id: string }): void }>();

  const reducedMotion = usePreferredReducedMotion();
  const { vibrate } = useVibrate({ pattern: [18], interval: 0 });

  const bonusText = computed(() =>
    pluralRu(props.bonusCount, ['бонусное занятие', 'бонусных занятия', 'бонусных занятий']),
  );

  const GLOW_PRESETS = [
    'radial-gradient(140px 140px at 20% 10%, rgba(84, 127, 255, 0.36), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(56, 189, 248, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(20, 184, 166, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(34, 197, 94, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(132, 204, 22, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(245, 158, 11, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(251, 113, 133, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(239, 68, 68, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(236, 72, 153, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(168, 85, 247, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(99, 102, 241, 0.34), transparent 65%)',
    'radial-gradient(140px 140px at 20% 10%, rgba(59, 130, 246, 0.3), transparent 65%)',
  ] as const;

  function hashToPaletteIndex(src: string, size: number): number {
    let hash = 0;
    for (let i = 0; i < src.length; i += 1) {
      hash = (hash * 31 + src.charCodeAt(i)) >>> 0;
    }
    return size > 0 ? hash % size : 0;
  }

  const glowBackground = computed(() => {
    const idx = hashToPaletteIndex(String(props.id), GLOW_PRESETS.length);
    return GLOW_PRESETS[idx];
  });

  const title = computed(() => {
    if (props.isIndividual)
      return `${props.lessonsCount} ${pluralRu(props.lessonsCount, ['занятие', 'занятия', 'занятий'])}`;

    return props.bonusCount > 0
      ? `${props.lessonsCount}+${props.bonusCount} занятие`
      : `${props.lessonsCount} занятие`;
  });

  function emitBuy(): void {
    emit('buy', { id: props.id });
    if (!reducedMotion.value && typeof navigator !== 'undefined' && 'vibrate' in navigator)
      vibrate();
  }

  function formatPrice(v: number): string {
    const s = Math.round(v).toString();
    return `${s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
  }
</script>

<style scoped>
  .abonement-divider {
    height: 1px;
    background-image: repeating-linear-gradient(
      to right,
      rgba(31, 35, 48, 0.18) 0px,
      rgba(31, 35, 48, 0.18) 14px,
      transparent 14px,
      transparent 26px
    );
    background-position: center;
    background-size: auto 1px;
    background-repeat: repeat-x;
  }
</style>
