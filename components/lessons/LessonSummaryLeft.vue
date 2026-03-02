<template>
  <div class="w-full min-w-0" :class="compact ? 'px-0 pt-0 pb-0' : 'px-10 pt-8 pb-4'">
    <div class="flex items-center gap-3">
      <ui-app-avatar :src="resolvedAvatarSrc" :name="displayName" :size="48" />

      <div class="min-w-0">
        <div class="truncate text-[18px] leading-none font-medium text-[#6E7587]">
          {{ displayName }}
        </div>
        <div
          v-if="personCaption"
          class="mt-2 inline-flex rounded-full bg-black/5 px-2 py-1 text-[11px] leading-none text-black/45"
        >
          {{ personCaption }}
        </div>
      </div>
    </div>

    <div
      class="mt-3 leading-tight font-bold text-[#1A1A1A]"
      :class="compact ? 'text-[24px]' : 'text-[30px]'"
    >
      {{ title }}
    </div>

    <div
      class="mt-4 space-y-2 text-[15px] text-[#70788D] [&_.icon]:grid [&_.icon]:h-5 [&_.icon]:w-5 [&_.icon]:place-items-center [&_.row]:flex [&_.row]:items-start [&_.row]:gap-3"
    >
      <div class="row py-1.5">
        <span class="icon"><Clock3 class="h-[18px] w-[18px] text-black/55" /></span>
        <span class="pt-[1px]">{{ durationMinutes }} минут</span>
      </div>

      <div class="row py-1.5">
        <span class="icon"><Video class="h-[18px] w-[18px] text-black/55" /></span>
        <span class="pt-[1px]">Веб-конференция</span>

        <span class="relative mt-[1px] inline-flex items-center">
          <button
            type="button"
            class="group inline-flex h-5 w-5 items-center justify-center rounded-full text-black/30 transition hover:text-black/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/15"
            aria-label="Информация о ссылке на веб-конференцию"
          >
            <Info class="h-4 w-4" />
            <span
              class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-max max-w-[220px] -translate-x-1/2 rounded-xl bg-white px-3 py-2 text-left text-[12px] leading-[1.35] text-black/70 opacity-0 shadow-lg ring-1 ring-black/10 transition duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              role="tooltip"
            >
              * ссылка на веб-конференцию будет сформирована после подтверждения записи
            </span>
          </button>
        </span>
      </div>

      <div class="row min-h-[40px] py-1.5">
        <span class="icon"><CalendarDays class="h-[18px] w-[18px] text-black/55" /></span>
        <span v-if="hasChosenDateTime" class="pt-[1px] leading-[1.35]">{{ summary }}</span>
        <span v-else class="pt-[1px] text-black/35">Выберите дату и время</span>
      </div>

      <div v-if="showNotice && noticeText" class="mt-2 text-[13px] leading-[1.35] text-black/50">
        {{ noticeText }}
      </div>

      <slot name="after" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { CalendarDays, Clock3, Info, Video } from 'lucide-vue-next';
  import { computed } from 'vue';

  const props = defineProps<{
    avatarSrc?: string | null;
    studentAvatarSrc?: string | null;
    teacherAvatarSrc?: string | null;
    personRole?: 'student' | 'teacher';
    displayName: string;
    personCaption?: string;
    title: string;
    durationMinutes: number;
    hasChosenDateTime: boolean;
    summary: string;
    compact?: boolean;

    noticeText?: string;
    showNotice?: boolean;
  }>();

  const resolvedAvatarSrc = computed(() => {
    if (props.avatarSrc) return props.avatarSrc;
    if (props.personRole === 'student') return props.studentAvatarSrc ?? null;
    if (props.personRole === 'teacher') return props.teacherAvatarSrc ?? null;
    return props.studentAvatarSrc ?? props.teacherAvatarSrc ?? null;
  });
</script>
