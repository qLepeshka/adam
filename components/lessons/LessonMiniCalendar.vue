<template>
  <div class="w-full min-w-0 px-8 pt-8 pb-4">
    <div class="text-center text-[18px] font-semibold text-[#1F2330]">Выберите дату и время</div>

    <div class="mt-6 flex items-center justify-center gap-3">
      <button
        type="button"
        class="grid h-9 w-9 place-items-center text-[#1F2330]/50 transition hover:text-[#1F2330]"
        aria-label="Предыдущий месяц"
        @click="goPrev"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M15 18l-6-6 6-6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <div class="min-w-[150px] text-center text-[14px] font-semibold text-[#1F2330]">
        {{ calendarMonthTitle }}
      </div>

      <button
        type="button"
        class="grid h-9 w-9 place-items-center text-[#1F2330]/50 transition hover:text-[#1F2330]"
        aria-label="Следующий месяц"
        @click="goNext"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M9 6l6 6-6 6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <div class="schedule-mini-cal mx-auto mt-4 w-full max-w-[290px]">
      <VCalendar
        :ref="calRef"
        :page="page"
        view="monthly"
        :expanded="true"
        :borderless="true"
        :transparent="true"
        :first-day-of-week="2"
        :min-page="minPage"
        :max-page="maxPage"
        @update:pages="onPagesUpdate"
      >
        <template #weekdays>
          <div class="mt-2 mb-3 grid grid-cols-7 text-center">
            <div
              v-for="(w, i) in WEEKDAY_LABELS"
              :key="i"
              class="text-[10px] font-semibold tracking-[0.12em] text-black/40 uppercase"
            >
              {{ w }}
            </div>
          </div>
        </template>

        <template #day-content="{ day }">
          <button
            type="button"
            class="grid h-[34px] w-full place-items-center"
            :class="!day.inMonth || isPast(day.date) ? 'cursor-not-allowed' : 'cursor-pointer'"
            :disabled="!day.inMonth || isPast(day.date)"
            @click.stop="selectDay(day)"
          >
            <div class="relative h-8 w-8">
              <div
                class="grid h-8 w-8 place-items-center rounded-full text-[12px] font-semibold select-none"
                :class="dayCircleClass(day)"
              >
                {{ day.day }}
              </div>
            </div>
          </button>
        </template>
      </VCalendar>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Calendar as VCalendar } from 'v-calendar';
  import type { Ref } from 'vue';

  const WEEKDAY_LABELS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'] as const;

  type PageData = { month: number; year: number };

  // Day у v-calendar приходит объектом (с полями date/day/inMonth и т.д.)
  // Здесь оставляем any, чтобы не тащить типы либы в проект.
  type CalendarDay = any;

  const props = withDefaults(
    defineProps<{
      calRef: Ref<any>;
      page: PageData;
      minPage: PageData;
      maxPage: PageData;

      calendarMonthTitle: string;

      isPast?: (date: Date) => boolean;
      dayCircleClass?: (day: CalendarDay) => string;

      onPagesUpdate: (pages: any[]) => void;
      goPrev: () => Promise<void>;
      goNext: () => Promise<void>;
      selectDay: (day: CalendarDay) => Promise<void>;
    }>(),
    {
      isPast: () => false,
      dayCircleClass: () => '',
    },
  );
  void props;
</script>

<style scoped>
  .schedule-mini-cal :deep(.vc-header),
  .schedule-mini-cal :deep(.vc-pane-header-wrapper),
  .schedule-mini-cal :deep(.vc-pane-header) {
    display: none !important;
  }

  .schedule-mini-cal :deep(.vc-container),
  .schedule-mini-cal :deep(.vc-pane) {
    border: 0 !important;
    box-shadow: none !important;
  }

  .schedule-mini-cal :deep(.vc-weeks) {
    row-gap: 3px !important;
  }

  .schedule-mini-cal :deep(.vc-week) {
    column-gap: 3px !important;
  }

  .schedule-mini-cal :deep(.vc-day) {
    padding: 0 !important;
  }
</style>
