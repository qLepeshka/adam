<template>
  <modals-base-modal-base
    :show="show"
    show-close
    container-class="px-6 pt-6 pb-6 sm:px-7"
    footer-class="!p-0"
    body-class="!p-0"
    @cancel="$emit('cancel')"
  >
    <template #header>
      <div class="p-6 pb-3">
        <h2 class="text-[26px] leading-[1.15] font-bold tracking-[-0.02em] text-[#202020]">
          Выберите тип блока
        </h2>
        <p class="mt-2 text-[15px] leading-[1.45] text-[#8B93A7]">
          Добавьте новый блок для наполнения главы содержимым
        </p>
      </div>
    </template>

    <div class="px-6 pb-6">
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          v-for="opt in options"
          :key="opt.type"
          type="button"
          class="card-interactive group relative w-full overflow-hidden rounded-[26px] bg-white p-5 text-left ring-1 ring-black/5 transition active:scale-[0.99]"
          :title="`Добавить блок «${opt.label}» в текущую главу`"
          :aria-label="`Добавить блок ${opt.label}`"
          @click="selectOption(opt.type)"
        >
          <!-- fx layers -->
          <div class="card-border pointer-events-none absolute inset-0 rounded-[26px]" />

          <!-- base colored glow -->
          <div
            class="card-glow pointer-events-none absolute inset-0 rounded-[26px]"
            :class="opt.glow"
          />

          <!-- hover усиление (чуть насыщеннее) -->
          <div
            class="card-glow pointer-events-none absolute inset-0 rounded-[26px] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            :class="opt.glowHover"
          />

          <!-- white glow (softer + hover) -->
          <div
            class="pointer-events-none absolute inset-0 rounded-[26px] bg-[radial-gradient(360px_280px_at_18%_8%,rgba(255,255,255,0.18),transparent_86%)] opacity-80 transition-opacity duration-200 group-hover:opacity-100"
          />
          <div
            class="pointer-events-none absolute inset-0 rounded-[26px] bg-[radial-gradient(180px_140px_at_30%_18%,rgba(255,255,255,0.10),transparent_78%)] opacity-60 transition-opacity duration-200 group-hover:opacity-90"
          />

          <!-- sheen -->
          <div
            class="card-sheen pointer-events-none absolute inset-0 rounded-[26px]"
            :class="opt.sheen"
          />
          <div
            class="card-sheen pointer-events-none absolute inset-0 rounded-[26px] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            :class="opt.sheenHover"
          />

          <!-- content -->
          <div class="relative flex items-start gap-3">
            <div
              class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl ring-1 ring-black/5 transition group-hover:brightness-[1.03]"
              :class="opt.iconTile"
            >
              <component :is="opt.icon" class="h-6 w-6" :class="opt.iconColor" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <h3 class="truncate text-[16px] font-bold tracking-[-0.01em] text-[#202020]">
                    {{ opt.label }}
                  </h3>
                  <p class="mt-1 text-[13px] leading-[1.45] text-[#8B93A7]">
                    {{ opt.description }}
                  </p>
                </div>

                <div
                  class="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-black/[0.03] ring-1 ring-black/5 transition group-hover:bg-black/[0.06]"
                  aria-hidden="true"
                >
                  <span class="text-[#202020]/55">→</span>
                </div>
              </div>

              <div class="mt-4 flex items-center gap-3">
                <div class="h-px flex-1 bg-black/5" />
                <span class="text-[11px] font-semibold text-[#8B93A7]">
                  Нажмите, чтобы добавить
                </span>
              </div>
            </div>
          </div>
        </button>
      </div>

      <div class="mt-3 px-1 text-[12px] leading-4 text-[#8B93A7]">
        Блок добавится в текущую главу — в конец или сразу после выбранного блока.
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { FileType2, Languages, Puzzle } from 'lucide-vue-next';
  import type { Component } from 'vue';

  type BlockType = 'text' | 'exercise' | 'vocabulary';

  defineProps<{ show: boolean }>();

  const emit = defineEmits<{
    (e: 'cancel'): void;
    (e: 'select', type: BlockType): void;
  }>();

  type Option = {
    type: BlockType;
    label: string;
    description: string;
    icon: Component;
    iconTile: string;
    iconColor: string;

    glow: string;
    glowHover: string;
    sheen: string;
    sheenHover: string;
  };

  const options: Option[] = [
    {
      type: 'text',
      label: 'Текст',
      description: 'Правила, объяснения, примеры и любые заметки для ученика.',
      icon: FileType2,
      iconTile: 'bg-[#EEF2FF]',
      iconColor: 'text-[#2E37B8]',
      glow: 'bg-[radial-gradient(260px_200px_at_18%_12%,rgba(46,55,184,0.14),transparent_72%)]',
      glowHover:
        'bg-[radial-gradient(260px_200px_at_18%_12%,rgba(46,55,184,0.20),transparent_72%)]',
      sheen: 'bg-[linear-gradient(90deg,transparent,rgba(46,55,184,0.16),transparent)]',
      sheenHover: 'bg-[linear-gradient(90deg,transparent,rgba(46,55,184,0.22),transparent)]',
    },
    {
      type: 'exercise',
      label: 'Упражнение',
      description: 'Задание: выбор, заполнение, матчинг или говорение по картинке.',
      icon: Puzzle,
      iconTile: 'bg-[#FFF6E8]',
      iconColor: 'text-[#9A5B00]',
      glow: 'bg-[radial-gradient(260px_200px_at_18%_12%,rgba(245,158,11,0.16),transparent_72%)]',
      glowHover:
        'bg-[radial-gradient(260px_200px_at_18%_12%,rgba(245,158,11,0.24),transparent_72%)]',
      sheen: 'bg-[linear-gradient(90deg,transparent,rgba(245,158,11,0.16),transparent)]',
      sheenHover: 'bg-[linear-gradient(90deg,transparent,rgba(245,158,11,0.24),transparent)]',
    },
    {
      type: 'vocabulary',
      label: 'Словарь',
      description: 'Новые слова, перевод и пример употребления в контексте.',
      icon: Languages,
      iconTile: 'bg-[#ECFFF6]',
      iconColor: 'text-[#0B6B49]',
      glow: 'bg-[radial-gradient(260px_200px_at_18%_12%,rgba(11,107,73,0.14),transparent_72%)]',
      glowHover:
        'bg-[radial-gradient(260px_200px_at_18%_12%,rgba(11,107,73,0.20),transparent_72%)]',
      sheen: 'bg-[linear-gradient(90deg,transparent,rgba(11,107,73,0.16),transparent)]',
      sheenHover: 'bg-[linear-gradient(90deg,transparent,rgba(11,107,73,0.22),transparent)]',
    },
  ];

  function selectOption(type: BlockType): void {
    emit('select', type);
  }
</script>
