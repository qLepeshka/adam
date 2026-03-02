<template>
  <modals-base-modal-base
    :show="show"
    container-class="overflow-hidden max-h-[800px] flex flex-col"
    :show-close="true"
    @cancel="emitCancel"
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
              title="Пробное занятие"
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
        <ui-app-button
          preset="black"
          :height="72"
          :px="2"
          :radius="15"
          :font-size="22"
          :max-width="320"
          full-width
          class-name="font-light"
          :disabled="!calendar.canConfirm"
          @click="onConfirm"
        >
          Запланировать занятие
        </ui-app-button>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { useVModel } from '@vueuse/core';
  import { computed } from 'vue';

  import { useLessonSlotsCalendar } from '#imports';
  import { toDateKey } from '~/utils/dateTime';

  // =========================
  // Types
  // =========================
  type PageData = { month: number; year: number };

  // =========================
  // Props / Emits
  // =========================
  const props = defineProps<{
    show: boolean;

    userDisplayName: string;
    userAvatarSrc: string | null;

    selectedDate: Date;
    selectedTime: string;
    durationMinutes: number;

    slotsByDate: Record<string, string[]>;
    isSlotsLoading: boolean;

    minPage: PageData;
    maxPage: PageData;
  }>();

  const emit = defineEmits<{
    (e: 'cancel'): void;
    (e: 'update:selectedDate', v: Date): void;
    (e: 'update:selectedTime', v: string): void;

    (e: 'requestDaySlots', payload: { dateKey: string; durationMinutes: number }): void;
    (
      e: 'requestMonthSlots',
      payload: { year: number; month: number; durationMinutes: number },
    ): void;

    (
      e: 'confirm',
      payload: { dateKey: string; time: string; start: Date; end: Date; durationMinutes: number },
    ): void;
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
      emit('requestMonthSlots', { year, month, durationMinutes: props.durationMinutes });
    },

    requestDaySlots: ({ dateKey }) => {
      emit('requestDaySlots', { dateKey, durationMinutes: props.durationMinutes });
    },

    minHoursBeforeSlot: 12,
  });

  function emitCancel(): void {
    emit('cancel');
  }

  function onConfirm(): void {
    if (!calendar.canConfirm.value) return;

    const dateKey = toDateKey(selectedDateModel.value);
    const start = calendar.buildStartDateTime();
    const end = calendar.buildEndDateTime();

    emit('confirm', {
      dateKey,
      time: selectedTimeModel.value,
      start,
      end,
      durationMinutes: props.durationMinutes,
    });
  }
</script>
