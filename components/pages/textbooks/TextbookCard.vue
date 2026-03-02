<template>
  <button
    type="button"
    class="card-interactive group relative flex h-[250px] w-full flex-col overflow-hidden rounded-[30px] p-6 text-left ring-1 ring-black/5"
    :class="[preset.bgA, preset.bgB]"
    :aria-label="cardTooltip"
    :title="cardTooltip"
    @click="$emit('click')"
  >
    <!-- fx layers -->
    <div class="card-border pointer-events-none absolute inset-0 rounded-[30px]" />

    <!-- base glow (shows on hover via .card-interactive:hover .card-glow in global css) -->
    <div
      class="card-glow pointer-events-none absolute inset-0 rounded-[30px]"
      :class="preset.glow"
    />

    <!-- extra hover corner glow (stronger colored corner) -->
    <div
      class="pointer-events-none absolute inset-0 rounded-[30px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      :class="preset.hoverGlow"
    />

    <!-- white highlight glow -->
    <div
      class="card-glow pointer-events-none absolute inset-0 rounded-[30px] bg-[radial-gradient(220px_160px_at_20%_10%,rgba(255,255,255,0.55),transparent_70%)]"
    />

    <!-- sheen -->
    <div class="card-sheen pointer-events-none absolute rounded-[30px]" :class="preset.sheen" />

    <div class="relative flex h-full min-h-0 flex-col">
      <!-- header row: icon left / menu right -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div
            class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
            :class="preset.iconBg"
          >
            <BookText class="h-6 w-6 text-white" aria-hidden="true" />
          </div>
        </div>

        <div v-if="showActions" class="shrink-0" @click.stop>
          <ui-app-menu :items="menuItems" @select="onMenuSelect" />
        </div>
      </div>

      <!-- title -->
      <h3 class="mt-4 text-[20px] leading-[1.15] font-semibold text-[#202020]">
        {{ title }}
      </h3>

      <!-- description -->
      <p v-if="description" class="my-2 line-clamp-2 text-[14px] leading-[1.35] text-[#202020]/70">
        {{ description }}
      </p>

      <div class="mt-auto" />

      <!-- bottom meta -->
      <div class="flex items-center gap-2 text-[12px] text-[#202020]/55">
        <span class="inline-flex items-center gap-1">
          <Layers class="h-3.5 w-3.5 text-[#202020]/45" aria-hidden="true" />
          <span class="tabular-nums">{{ chaptersCount }}</span>
          <span>{{ chaptersLabel }}</span>
        </span>
        <span class="h-3 w-px bg-black/10" aria-hidden="true" />
        <span class="inline-flex items-center gap-1">
          <Clock class="h-3.5 w-3.5 text-[#202020]/45" aria-hidden="true" />
          <span class="tabular-nums">{{ displayUpdatedAt }}</span>
        </span>
      </div>
    </div>
  </button>
</template>

<script setup lang="ts">
  import { BookText, Clock, Layers, Pencil, Trash2 } from 'lucide-vue-next';
  import type { Component } from 'vue';
  import { computed } from 'vue';

  import { formatRuDateTime } from '~/utils/dateTime';

  const props = withDefaults(
    defineProps<{
      id: string;
      title?: string;
      description?: string;
      chaptersCount?: number;
      showActions?: boolean;
      showEditAction?: boolean;
      // eslint-disable-next-line vue/prop-name-casing
      updated_at?: string;
    }>(),
    {
      title: '',
      description: '',
      chaptersCount: 0,
      showActions: false,
      showEditAction: true,
      updated_at: '',
    },
  );

  const emit = defineEmits<{
    (e: 'click' | 'edit' | 'remove'): void;
  }>();

  const chaptersLabel = computed(() => {
    const n = props.chaptersCount;
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'глава';
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return 'главы';
    return 'глав';
  });

  function onMenuSelect(key: string): void {
    if (key === 'edit') {
      emit('edit');
      return;
    }

    if (key === 'remove') emit('remove');
  }

  const menuItems = computed(() => {
    const items = [] as Array<{ key: 'edit' | 'remove'; label: string; icon: Component }>;
    if (props.showEditAction) {
      items.push({ key: 'edit', label: 'Редактировать', icon: Pencil });
    }
    items.push({ key: 'remove', label: 'Удалить', icon: Trash2 });
    return items;
  });

  const displayUpdatedAt = computed(() =>
    formatRuDateTime(props.updated_at?.replace(' ', 'T'), { format: 'dd.mm.yyyy' }),
  );

  const cardTooltip = computed(() => {
    const safeTitle = props.title?.trim() || 'учебник';
    return `Открыть «${safeTitle}» в интерактивном режиме`;
  });
  /**
   * PRESETS for TextbookCard ONLY.
   * IMPORTANT: CreateTextbookCard must have its own unique preset
   * and must NOT reuse any of these.
   */
  const PRESETS = [
    {
      bgA: 'bg-[linear-gradient(145deg,#F6F7FA_0%,#EEF2FF_55%,#F1F5FF_110%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(160,185,255,0.35),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#5B6CFF_0%,#7F92FF_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(91,108,255,0.22),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(91,108,255,0.32),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.65),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F6F7FA_0%,#EAF6FF_55%,#F1FAFF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(120,200,255,0.28),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#1F7AFF_0%,#63A2FF_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(31,122,255,0.20),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(31,122,255,0.30),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.65),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F6F7FA_0%,#EAF3FF_55%,#F5F9FF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(140,170,255,0.26),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#3E78FF_0%,#7FA7FF_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(62,120,255,0.18),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(62,120,255,0.24),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#F0EEFF_55%,#F7F5FF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(190,170,255,0.24),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#6A3BFF_0%,#9A7BFF_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(106,59,255,0.18),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(106,59,255,0.28),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.65),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#EAF8F2_55%,#F4FFF9_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(120,230,180,0.20),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#12B981_0%,#4ED7B0_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(18,185,129,0.16),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(18,185,129,0.24),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#FFF1F1_55%,#FFF7F7_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(255,150,150,0.18),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#FF3B57_0%,#FF7A8B_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(255,59,87,0.14),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(255,59,87,0.22),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#FFF6E8_55%,#FFFAF2_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(255,190,110,0.20),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#FF8A00_0%,#FFC266_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(255,138,0,0.16),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(255,138,0,0.24),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F6F7FA_0%,#EDF3F6_55%,#F7FBFF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(120,160,190,0.18),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#2C9AB7_0%,#6FD0E8_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(44,154,183,0.14),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(44,154,183,0.22),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.58),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F6F7FA_0%,#EAF7FF_55%,#F2FAFF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(90,190,255,0.16),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#0EA5E9_0%,#60D6FF_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(14,165,233,0.14),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(14,165,233,0.22),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#F1ECFF_55%,#FAF7FF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(170,120,255,0.18),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#8B5CF6_0%,#C4B5FD_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(139,92,246,0.14),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(139,92,246,0.22),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.62),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#ECFFF6_55%,#F7FFFB_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(120,255,200,0.14),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#10B981_0%,#A7F3D0_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(16,185,129,0.12),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(16,185,129,0.20),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.58),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#FFF0F7_55%,#FFF7FB_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(255,120,200,0.14),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#EC4899_0%,#F9A8D4_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(236,72,153,0.12),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(236,72,153,0.20),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.58),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#E9FBFF_55%,#F4FDFF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(100,225,255,0.17),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#06B6D4_0%,#67E8F9_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(6,182,212,0.13),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(6,182,212,0.22),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#FFF6EC_55%,#FFFCF6_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(255,205,130,0.18),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#F59E0B_0%,#FCD34D_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(245,158,11,0.13),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(245,158,11,0.22),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#ECFFF3_55%,#F7FFF9_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(120,255,180,0.16),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#22C55E_0%,#86EFAC_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(34,197,94,0.12),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(34,197,94,0.20),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.58),transparent)] blur-[1px]',
    },
    {
      bgA: 'bg-[linear-gradient(145deg,#F7F7FA_0%,#F2EDFF_55%,#FBF8FF_115%)]',
      bgB: 'bg-[radial-gradient(220px_160px_at_18%_18%,rgba(186,140,255,0.17),transparent_70%)]',
      iconBg: 'bg-[linear-gradient(145deg,#A855F7_0%,#D8B4FE_100%)]',
      glow: 'bg-[radial-gradient(160px_120px_at_22%_12%,rgba(168,85,247,0.13),transparent_70%)]',
      hoverGlow:
        'bg-[radial-gradient(260px_190px_at_18%_12%,rgba(168,85,247,0.21),transparent_70%)]',
      sheen:
        'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)] blur-[1px]',
    },
  ] as const;

  const preset = computed(() => {
    // стабильный выбор пресета по id, чтобы карточки с одинаковыми title не совпадали
    let hash = 0;
    for (let i = 0; i < props.id.length; i++) {
      hash = (hash * 31 + props.id.charCodeAt(i)) >>> 0;
    }
    return PRESETS[hash % PRESETS.length];
  });
</script>
