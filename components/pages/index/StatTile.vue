<template>
  <component
    :is="asTag"
    v-bind="asAttrs"
    class="card-interactive rounded-[25px] p-4 text-center ring-1 ring-black/5"
    :class="preset.bg"
  >
    <!-- subtle border -->
    <div class="card-border" />

    <!-- glow -->
    <div class="card-glow" :class="preset.glow" />

    <!-- sheen -->
    <div class="card-sheen bg-white/35 blur-[1px]" />

    <div class="relative">
      <div class="flex items-center justify-center gap-2 text-[#211C37]">
        <img
          :src="iconSrcFinal"
          alt=""
          class="h-[15px] w-[15px] translate-y-[1px] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
          draggable="false"
        />
        <span class="text-[18px] font-medium text-[#202020]">{{ titleFinal }}</span>
      </div>

      <div class="mt-4 text-[47px] leading-none font-medium text-[#202020]">
        {{ value }}
      </div>

      <div class="text-[20px] font-normal text-[#202020]/85">
        {{ suffixFinal }}
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  type Variant = 'lessons' | 'homeworks' | 'words';

  const props = withDefaults(
    defineProps<{
      variant: Variant;
      value: number | string;

      /** опционально — если хочешь переопределить */
      title?: string;
      suffix?: string;
      iconSrc?: string;

      /** опционально — превращает плитку в NuxtLink */
      to?: string;
    }>(),
    {
      title: undefined,
      suffix: undefined,
      iconSrc: undefined,
      to: undefined,
    },
  );

  const emit = defineEmits<{
    (e: 'click'): void;
  }>();

  const PRESETS: Record<
    Variant,
    {
      title: string;
      suffix: string;
      iconSrc: string;
      bg: string;
      glow: string;
    }
  > = {
    lessons: {
      title: 'Уроки',
      suffix: 'уроков',
      iconSrc: '/icons/general/blackLesson.svg',
      bg: 'bg-[linear-gradient(145deg,#F4F5F7_10%,#E3E9F6_55%,#EAEFF7_110%)]',
      glow: 'bg-[radial-gradient(120px_120px_at_20%_10%,rgba(159,183,255,0.45),transparent_65%)]',
    },
    homeworks: {
      title: 'Домашка',
      suffix: 'заданий',
      iconSrc: '/icons/general/blackHw.svg',
      bg: 'bg-[linear-gradient(145deg,#F4F5F7_10%,#E6ECF2_52%,#DCEBFF_120%)]',
      glow: 'bg-[radial-gradient(120px_120px_at_20%_10%,rgba(179,214,255,0.45),transparent_65%)]',
    },
    words: {
      title: 'Слова',
      suffix: 'слов',
      iconSrc: '/icons/general/blackWord.svg',
      bg: 'bg-[linear-gradient(145deg,#F4F5F7_10%,#E8E6F6_55%,#E1F0FF_120%)]',
      glow: 'bg-[radial-gradient(120px_120px_at_20%_10%,rgba(201,185,255,0.40),transparent_65%)]',
    },
  };

  const preset = computed(() => PRESETS[props.variant]);

  const titleFinal = computed(() => props.title ?? preset.value.title);
  const suffixFinal = computed(() => props.suffix ?? preset.value.suffix);
  const iconSrcFinal = computed(() => props.iconSrc ?? preset.value.iconSrc);

  const asTag = computed(() => (props.to ? 'NuxtLink' : 'button'));

  const asAttrs = computed(() => {
    if (props.to) {
      return { to: props.to };
    }
    return {
      type: 'button',
      onClick: () => {
        emit('click');
      },
    };
  });
</script>
