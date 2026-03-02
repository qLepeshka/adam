<template>
  <modals-base-modal-base
    :show="show"
    show-close
    container-class="px-6 pt-6 pb-6 sm:px-7"
    body-class="!p-0"
    @cancel="emit('cancel')"
  >
    <template #header>
      <div class="p-6 pb-3">
        <h2 class="text-[26px] leading-[1.15] font-bold tracking-[-0.02em] text-[#202020]">
          {{ title }}
        </h2>
        <p class="mt-2 text-[15px] leading-[1.45] text-[#8B93A7]">
          {{ subtitle }}
        </p>
      </div>
    </template>

    <div class="p-4 pt-3">
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          v-for="opt in items"
          :key="opt.key"
          type="button"
          class="card-interactive group relative flex min-h-[150px] w-full flex-col overflow-hidden rounded-[30px] p-5 text-left ring-1 ring-black/5 transition active:scale-[0.99]"
          :class="preset(opt.key).bg"
          :title="`Выбрать упражнение «${opt.title}»`"
          :aria-label="`Выбрать тип упражнения ${opt.title}`"
          @click="emit('select', opt.key)"
        >
          <!-- fx layers -->
          <div class="card-border pointer-events-none absolute inset-0 rounded-[30px]" />

          <div
            class="card-glow pointer-events-none absolute inset-0 rounded-[30px]"
            :class="preset(opt.key).glow"
          />
          <div
            class="card-glow pointer-events-none absolute inset-0 rounded-[30px] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            :class="preset(opt.key).glowHover"
          />
          <!-- softer sheen (less aggressive) -->
          <div
            class="pointer-events-none absolute inset-0 rounded-[30px] bg-[radial-gradient(280px_200px_at_18%_10%,rgba(255,255,255,0.18),transparent_72%)]"
          />
          <div
            class="pointer-events-none absolute inset-0 rounded-[30px] bg-[radial-gradient(240px_180px_at_22%_12%,rgba(255,255,255,0.24),transparent_72%)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          />

          <!-- content -->
          <div class="relative flex h-full flex-col">
            <!-- top -->
            <div class="flex items-center gap-2">
              <div
                class="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/60 ring-1 ring-black/5 transition group-hover:bg-white/75"
              >
                <component :is="opt.icon" class="h-[22px] w-[22px] text-[#202020]/70" />
              </div>

              <div class="min-w-0">
                <div class="truncate text-[18px] leading-none font-medium text-[#202020]">
                  {{ opt.title }}
                </div>
              </div>
            </div>

            <!-- middle -->
            <div class="mt-2 text-[15px] leading-[1.35] text-[#8B93A7]">
              {{ opt.hint }}
            </div>

            <!-- bottom -->
            <div class="mt-auto pt-3">
              <div class="flex items-center gap-3">
                <div class="h-px flex-1 bg-black/5" />
                <span class="text-[12px] font-semibold text-[#8B93A7]">Нажмите, чтобы выбрать</span>
              </div>
            </div>
          </div>
        </button>
      </div>

      <div class="mt-3 px-1 text-[12px] leading-4 text-[#8B93A7]">
        Нажмите на карточку, чтобы выбрать тип упражнения.
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import type { ExerciseTypeItem } from '~/components/exercises/factory/exerciseFactory';
  import type { ExerciseTaskType } from '~/types/textbooks/builder';

  const props = withDefaults(
    defineProps<{
      show: boolean;
      items: ExerciseTypeItem[];
      title?: string;
      subtitle?: string;
    }>(),
    {
      title: 'Выберите тип упражнения',
      subtitle: 'После выбора откроется нужный компонент в режиме редактирования.',
    },
  );

  const emit = defineEmits<{
    (e: 'cancel'): void;
    (e: 'select', key: ExerciseTaskType): void;
  }>();

  type CardPreset = {
    bg: string;
    glow: string;
    glowHover: string;
  };

  function preset(key: ExerciseTaskType): CardPreset {
    switch (key) {
      case 'audio_listening_choice':
        return {
          bg: 'bg-[linear-gradient(144.48deg,#F4F5F7_20.83%,#D6E7F0_103.84%)]',
          glow: 'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(179,214,255,0.35),transparent_65%)]',
          glowHover:
            'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(179,214,255,0.48),transparent_65%)]',
        };

      case 'fill_gaps_from_word_bank':
        return {
          bg: 'bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E4EAF6_114.45%)]',
          glow: 'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.32),transparent_65%)]',
          glowHover:
            'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.46),transparent_65%)]',
        };

      case 'match_words_to_definitions':
        return {
          bg: 'bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E6F0F3_114.45%)]',
          glow: 'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(132,214,196,0.30),transparent_65%)]',
          glowHover:
            'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(132,214,196,0.44),transparent_65%)]',
        };

      case 'match_words_to_gaps':
        return {
          bg: 'bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#EDE6F6_114.45%)]',
          glow: 'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(196,160,255,0.28),transparent_65%)]',
          glowHover:
            'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(196,160,255,0.42),transparent_65%)]',
        };

      case 'match_words_to_images':
        return {
          bg: 'bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E9F2E6_114.45%)]',
          glow: 'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(144,211,132,0.28),transparent_65%)]',
          glowHover:
            'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(144,211,132,0.42),transparent_65%)]',
        };

      case 'picture_speaking_prompt':
        return {
          bg: 'bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#F1E6E6_114.45%)]',
          glow: 'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(255,170,170,0.26),transparent_65%)]',
          glowHover:
            'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(255,170,170,0.40),transparent_65%)]',
        };

      default:
        return {
          bg: 'bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E1E8ED_114.45%)]',
          glow: 'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.30),transparent_65%)]',
          glowHover:
            'bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.42),transparent_65%)]',
        };
    }
  }

  void props;
</script>
