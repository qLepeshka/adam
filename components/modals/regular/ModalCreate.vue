<template>
  <modals-base-modal-base
    :show="show"
    container-class="overflow-hidden max-h-[800px] flex flex-col"
    :show-close="!props.loading"
    @cancel="onCancelGuarded"
  >
    <!-- MAIN -->
    <div class="w-full flex-1 bg-white">
      <div class="flex h-full items-center">
        <div class="flex min-h-[520px] w-full pt-20">
          <div class="min-w-0 flex-1 basis-0">
            <lessons-lesson-summary-left
              :student-avatar-src="userAvatarSrc"
              person-role="student"
              :display-name="userDisplayName"
              person-caption="Ученик"
              title="Регулярное занятие"
              :duration-minutes="durationMinutes"
              :has-chosen-date-time="calendar.hasChosenDateTime.value"
              :summary="calendar.leftSummary.value"
              :notice-text="calendar.ruleNoticeText.value"
              :show-notice="calendar.allFilteredByRule.value"
            />
          </div>

          <div class="w-px self-stretch bg-black/5" />

          <div class="min-w-0 flex-1 basis-0">
            <lessons-lesson-mini-calendar
              :cal-ref="calendar.calRef"
              :page="calendar.page.value"
              :min-page="minPage"
              :max-page="maxPage"
              :calendar-month-title="calendar.calendarMonthTitle.value"
              :is-past="calendar.isPast"
              :day-circle-class="calendar.dayCircleClass"
              :on-pages-update="calendar.onPagesUpdate"
              :go-prev="calendar.goPrev"
              :go-next="calendar.goNext"
              :select-day="calendar.selectDay"
            />
          </div>

          <div class="w-px self-stretch bg-black/5" />

          <div class="min-w-0 flex-1 basis-0">
            <lessons-lesson-slots-panel
              :right-title="calendar.rightTitle.value"
              :is-slots-loading="isSlotsLoading"
              :show-empty-state="calendar.showEmptyState.value"
              :empty-title="calendar.emptyTitle.value"
              :empty-hint="calendar.emptyHint.value"
              :paged-slots="calendar.pagedSlots.value"
              :selected-time="selectedTime"
              :page-index="calendar.pageIndex.value"
              :page-count="calendar.pageCount.value"
              :can-prev="calendar.canPrev.value"
              :can-next="calendar.canNext.value"
              :can-paginate="calendar.pagedSlots.value.length > 0"
              :prev-page="calendar.prevPage"
              :next-page="calendar.nextPage"
              @select="calendar.selectTime"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- FOOTER -->
    <template #footer>
      <div class="flex justify-center px-10 pt-6 pb-10">
        <div class="w-full max-w-[320px]">
          <div class="min-h-[20px] text-center text-[13px] text-red-600">
            <span v-if="(props.error ?? '').trim()">{{ props.error }}</span>
          </div>

          <ui-app-button
            preset="black"
            :height="72"
            :px="2"
            :radius="15"
            :font-size="22"
            full-width
            class-name="font-light"
            :disabled="!calendar.canConfirm || props.loading"
            @click="onConfirm"
          >
            {{ props.loading ? 'Планируем…' : 'Запланировать занятие' }}
          </ui-app-button>
        </div>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { useVModel } from '@vueuse/core';
  import { computed } from 'vue';

  import { useLessonSlotsCalendar } from '#imports';
  import { toDateKey } from '~/utils/dateTime';

  type PageData = { month: number; year: number };

  type TimeSlot = { start: string; end: string; start_datetime: string; available: boolean };
  type SlotData = { slots: TimeSlot[]; error?: string };

  const props = defineProps<{
    show: boolean;

    loading?: boolean;
    error?: string;

    userDisplayName: string;
    userAvatarSrc: string | null;

    selectedDate: Date;
    selectedTime: string;
    durationMinutes: number;

    slotsByDate: Record<string, SlotData>;
    isSlotsLoading: boolean;

    minPage: PageData;
    maxPage: PageData;
  }>();

  const emit = defineEmits<{
    (e: 'cancel'): void;

    (e: 'update:selectedDate', v: Date): void;
    (e: 'update:selectedTime', v: string): void;

    (e: 'requestDaySlots', payload: { dateKey: string }): void;

    (e: 'confirm', payload: { dateKey: string; start: string; end: Date }): void;
  }>();

  const selectedDateModel = useVModel(props, 'selectedDate', emit);
  const selectedTimeModel = useVModel(props, 'selectedTime', emit);

  const durationMinutesRef = computed(() => props.durationMinutes);
  const calendar = useLessonSlotsCalendar({
    show: computed(() => props.show),

    selectedDate: selectedDateModel,
    selectedTime: selectedTimeModel,
    durationMinutes: durationMinutesRef,

    slotsByDate: computed(() => props.slotsByDate),
    isSlotsLoading: computed(() => props.isSlotsLoading),

    minPage: computed(() => props.minPage),
    maxPage: computed(() => props.maxPage),

    requestMonthSlots: ({ year, month }) => {
      // В этой модалке нет месячного эндпоинта — оставляем no-op
      void year;
      void month;
    },

    requestDaySlots: ({ dateKey }) => {
      const existing = props.slotsByDate[dateKey];
      if (existing?.slots?.length > 0 || existing?.error) return;
      emit('requestDaySlots', { dateKey });
    },

    minHoursBeforeSlot: 12,
  });

  function onCancelGuarded(): void {
    if (props.loading) return;
    emit('cancel');
  }

  function onConfirm(): void {
    if (props.loading) return;
    if (!calendar.canConfirm.value) return;

    const dateKey = toDateKey(selectedDateModel.value);

    const slotData = props.slotsByDate[dateKey];
    const slots = slotData?.slots ?? [];
    const slot = slots.find(s => s.start === selectedTimeModel.value);

    if (!slot) return;

    // start для бэка берём как start_datetime из слота,
    // end — как вычисленный Date по selectedDate+selectedTime+durationMinutes
    emit('confirm', {
      dateKey,
      start: slot.start_datetime,
      end: calendar.buildEndDateTime(),
    });
  }
</script>
