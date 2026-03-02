<template>
  <button
    type="button"
    class="card-interactive relative flex h-[250px] w-full flex-col overflow-hidden rounded-[30px] p-6 text-left ring-1 ring-black/5 transition duration-220 ease-out"
    :class="[preset.bgA, preset.bgB, transitioning ? 'scale-[0.985] opacity-85 blur-[0.6px]' : '']"
    :disabled="loading"
    :aria-busy="loading"
    :aria-label="cardTooltip"
    :title="cardTooltip"
    @click="$emit('click')"
  >
    <!-- fx layers (как у TextbookCard) -->
    <div class="card-border pointer-events-none absolute inset-0 rounded-[30px]" />
    <div
      class="card-glow pointer-events-none absolute inset-0 rounded-[30px]"
      :class="preset.glow"
    />
    <div
      class="card-sheen pointer-events-none absolute inset-0 rounded-[30px]"
      :class="preset.sheen"
    />

    <div class="relative flex h-full min-h-0 flex-col">
      <!-- header: badge left / empty right (чтобы по высоте совпадало с карточками с меню) -->
      <div class="flex items-center justify-between">
        <div
          class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
          :class="preset.iconBg"
        >
          <Plus class="h-6 w-6 text-white" aria-hidden="true" />
        </div>

        <!-- маленькая “точка” для баланса композиции, но без UI-шумов -->
        <div class="h-10 w-10" aria-hidden="true" />
      </div>

      <h3 class="mt-4 text-[20px] leading-[1.15] font-semibold text-[#202020]">
        {{ showEmptyHint ? 'Первый учебник' : 'Новый учебник' }}
      </h3>

      <p
        class="mt-2 text-[14px] leading-[1.35] text-[#202020]/70"
        :class="showEmptyHint ? 'line-clamp-2' : 'line-clamp-3'"
      >
        {{
          showEmptyHint
            ? 'Список пока пуст. Нажмите и сразу перейдёте в конструктор со стартовой главой.'
            : 'Добавьте главы, тексты и упражнения — соберите материал под свой курс.'
        }}
      </p>

      <!-- bottom meta: компактно, не притягивает внимание -->
      <div class="mt-auto pt-4">
        <div class="flex items-center gap-2 text-[12px] text-[#202020]/55">
          <Sparkles class="h-3.5 w-3.5 text-[#202020]/45" aria-hidden="true" />
          <span class="font-medium">Открыть конструктор</span>
          <LoaderCircle v-if="loading" class="h-3.5 w-3.5 animate-spin text-[#5A58F6]/80" />
          <ArrowRight
            class="ml-auto h-4 w-4 text-[#202020]/35 transition-transform duration-200 group-hover:translate-x-[2px]"
            :class="loading ? 'opacity-45' : ''"
          />
        </div>
      </div>
    </div>
  </button>
</template>

<script setup lang="ts">
  import { ArrowRight, LoaderCircle, Plus, Sparkles } from 'lucide-vue-next';
  import { computed } from 'vue';

  const props = withDefaults(
    defineProps<{
      loading?: boolean;
      showEmptyHint?: boolean;
      transitioning?: boolean;
    }>(),
    {
      loading: false,
      showEmptyHint: false,
      transitioning: false,
    },
  );

  defineEmits<{ (e: 'click'): void }>();

  const PRESETS = [
    {
      bgA: 'bg-[linear-gradient(145deg,#FFFFFF_0%,#F6F7FF_60%,#F7FAFF_120%)]',
      bgB: 'bg-[radial-gradient(240px_160px_at_18%_18%,rgba(90,88,246,0.18),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#5A58F6_0%,#7C83FF_100%)]',
      glow: 'bg-[radial-gradient(180px_130px_at_18%_12%,rgba(90,88,246,0.16),transparent_70%)]',
      sheen: 'bg-white/35 blur-[1px]',
    },
  ] as const;

  const preset = computed(() => PRESETS[0]);
  const cardTooltip = computed(() =>
    props.showEmptyHint
      ? 'Создать первый учебник и сразу перейти в конструктор'
      : 'Создать новый учебник и открыть его в конструкторе',
  );
</script>
