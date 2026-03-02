<template>
  <modals-base-modal-base
    :show="show"
    container-class="overflow-hidden max-h-[800px] flex flex-col"
    :show-close="!props.loading"
    @cancel="onCancelGuarded"
  >
    <div class="w-full flex-1 bg-white">
      <div class="flex h-full flex-col">
        <!-- STEP 1 -->
        <div
          v-if="step === 1"
          class="flex min-h-0 w-full flex-1 justify-center overflow-hidden pt-20"
        >
          <div class="flex min-h-0 w-full max-w-[480px] flex-col px-10 pt-8 pb-4">
            <div class="text-center">
              <div class="text-[28px] leading-tight font-bold text-[#1A1A1A]">
                Назначить занятие
              </div>
              <div class="mt-3 text-[16px] text-[#929292]">
                Выберите ученика для назначения занятия
              </div>
            </div>

            <div class="mt-8">
              <ui-app-input
                v-model="searchQuery"
                placeholder="Поиск по имени"
                :height="56"
                input-class="rounded-[15px] px-5 text-[16px]"
              />
            </div>

            <div class="mt-4 min-h-0 flex-1 overflow-y-auto">
              <div v-if="isLoading" class="flex h-full items-center justify-center">
                <div
                  class="h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-black/60"
                />
              </div>

              <div v-else-if="filteredStudents.length === 0" class="py-8 text-center">
                <div class="text-[14px] text-[#8B93A7]">
                  {{ searchQuery ? 'Ничего не найдено' : 'Нет доступных учеников' }}
                </div>
              </div>

              <div v-else class="space-y-2">
                <button
                  v-for="student in filteredStudents"
                  :key="student.id"
                  type="button"
                  class="flex w-full items-center gap-4 rounded-xl border border-black/5 bg-white p-4 transition hover:border-black/10 hover:bg-black/[0.02]"
                  :class="
                    selectedStudentId === String(student.id) ? 'border-[#5552EB] bg-[#EAF1FF]' : ''
                  "
                  @click="selectStudent(student)"
                >
                  <ui-app-avatar
                    :src="student.avatar"
                    :name="student.fullName"
                    :size="48"
                    :color-index="student.id"
                  />

                  <div class="min-w-0 flex-1">
                    <div class="text-[16px] font-semibold text-[#1F2330]">
                      {{ student.fullName }}
                    </div>
                    <div class="mt-1 text-[14px] text-[#8B93A7]">
                      {{ student.remaining_sessions ?? 0 }} занятий осталось
                    </div>
                  </div>

                  <svg
                    v-if="selectedStudentId === String(student.id)"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    class="shrink-0 text-[#5552EB]"
                  >
                    <path
                      d="M20 6L9 17l-5-5"
                      stroke="currentColor"
                      stroke-width="2.2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 2 -->
        <div v-else class="w-full flex-1">
          <div class="flex h-full items-center">
            <div class="flex min-h-[520px] w-full pt-20">
              <div class="min-w-0 flex-1 basis-0">
                <lessons-lesson-summary-left
                  :student-avatar-src="selectedStudent?.avatar ?? null"
                  person-role="student"
                  :display-name="selectedStudent?.fullName ?? ''"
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
      </div>
    </div>

    <template #footer>
      <div class="flex justify-center px-10 pt-6 pb-10">
        <div class="w-full max-w-[320px]">
          <div class="min-h-[20px] text-center text-[13px] text-red-600">
            <span v-if="(props.error ?? '').trim()">{{ props.error }}</span>
          </div>

          <ui-app-button
            v-if="step === 1"
            preset="black"
            :height="72"
            :px="2"
            :radius="15"
            :font-size="22"
            :max-width="320"
            full-width
            class-name="font-light"
            :disabled="!canGoToStep2 || props.loading"
            @click="goToStep2"
          >
            Далее
          </ui-app-button>

          <ui-app-button
            v-else
            preset="black"
            :height="72"
            :px="2"
            :radius="15"
            :font-size="22"
            :max-width="320"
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
  import { computed, onMounted, ref, watch } from 'vue';

  import { useAxios, useLessonSlotsCalendar } from '#imports';
  import { toDateKey, todayStart } from '~/utils/dateTime';

  const { makeRequestAxios } = useAxios();

  type PageData = { month: number; year: number };

  type TimeSlot = { start: string; end: string; start_datetime: string; available: boolean };
  type SlotData = { slots: TimeSlot[]; error?: string };

  type Student = {
    id: number;
    fullName: string;
    avatar: string | null;
    remaining_sessions: number | null;
    student_abonement_id: number | null;
  };

  type StudentListItem = {
    id: number;
    full_name?: string;
    fullName?: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string | null;
    avatarUrl?: string | null;
    avatar?: string | null;
    remaining_sessions?: number | null;
    student_abonement_id?: number | null;
    abonement_id?: number | null;
  };

  const props = defineProps<{
    show: boolean;

    loading?: boolean;
    error?: string;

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

    (e: 'requestDaySlots', payload: { dateKey: string; student_abonement_id: number }): void;

    (e: 'confirm', payload: { studentId: number; dateKey: string; start: string; end: Date }): void;
  }>();

  const selectedDateModel = useVModel(props, 'selectedDate', emit);
  const selectedTimeModel = useVModel(props, 'selectedTime', emit);

  // =========================
  // Step 1 (students)
  // =========================
  const step = ref(1);
  const searchQuery = ref('');
  const selectedStudentId = ref('');
  const students = ref<Student[]>([]);
  const isLoading = ref(false);

  const selectedStudent = computed<Student | undefined>(() =>
    students.value.find(s => String(s.id) === selectedStudentId.value),
  );

  const filteredStudents = computed<Student[]>(() => {
    if (!searchQuery.value.trim()) return students.value;
    const q = searchQuery.value.toLowerCase();
    return students.value.filter(s => s.fullName.toLowerCase().includes(q));
  });

  const canGoToStep2 = computed(() => Boolean(selectedStudent.value?.student_abonement_id));

  async function fetchStudents(): Promise<void> {
    isLoading.value = true;

    const { data, error } = await makeRequestAxios<Student[]>(
      'GET',
      'students',
      { name: '' },
      { spinner: false },
    );

    if (error) {
      console.error('[fetchStudents] API error:', error);
      students.value = [];
    } else if (data) {
      students.value = (data as StudentListItem[]).map(s => ({
        id: s.id,
        fullName: s.full_name || s.fullName || `${s.first_name || ''} ${s.last_name || ''}`.trim(),
        avatar: s.avatar_url || s.avatarUrl || s.avatar || null,
        remaining_sessions: s.remaining_sessions ?? null,
        student_abonement_id: s.student_abonement_id ?? s.abonement_id ?? null,
      }));
    } else {
      students.value = [];
    }

    isLoading.value = false;
  }

  onMounted(async () => {
    if (props.show) await fetchStudents();
  });

  // =========================
  // Calendar (step 2)
  // =========================
  const durationMinutesRef = computed(() => props.durationMinutes);

  const calendar = useLessonSlotsCalendar({
    show: computed(() => props.show && step.value === 2),

    selectedDate: selectedDateModel,
    selectedTime: selectedTimeModel,
    durationMinutes: durationMinutesRef,

    slotsByDate: computed(() => props.slotsByDate),
    isSlotsLoading: computed(() => props.isSlotsLoading),

    minPage: computed(() => props.minPage),
    maxPage: computed(() => props.maxPage),

    requestMonthSlots: ({ year, month }) => {
      void year;
      void month;
    },

    requestDaySlots: ({ dateKey }) => {
      const abonementId = selectedStudent.value?.student_abonement_id;
      if (!abonementId) return;

      const existing = props.slotsByDate[dateKey];
      if (existing?.slots?.length > 0 || existing?.error) return;

      emit('requestDaySlots', { dateKey, student_abonement_id: abonementId });
    },

    minHoursBeforeSlot: 12,
  });

  // =========================
  // Watches for open/close
  // =========================
  watch(
    () => props.show,
    async open => {
      if (!open) {
        step.value = 1;
        searchQuery.value = '';
        selectedStudentId.value = '';
        return;
      }

      await fetchStudents();
    },
  );

  function onCancelGuarded(): void {
    if (props.loading) return;
    emit('cancel');
  }

  function selectStudent(student: Student): void {
    selectedStudentId.value = String(student.id);
  }

  function goToStep2(): void {
    if (props.loading) return;
    if (!canGoToStep2.value) return;

    step.value = 2;

    const d = selectedDateModel.value ?? todayStart();
    selectedDateModel.value = d;
    selectedTimeModel.value = '';
  }

  function onConfirm(): void {
    if (props.loading) return;
    if (!calendar.canConfirm.value) return;
    if (!selectedStudent.value) return;

    const dateKey = toDateKey(selectedDateModel.value);
    const slotData = props.slotsByDate[dateKey];
    const slots = slotData?.slots ?? [];
    const slot = slots.find(s => s.start === selectedTimeModel.value);

    if (!slot) return;

    emit('confirm', {
      studentId: selectedStudent.value.id,
      dateKey,
      start: slot.start_datetime,
      end: calendar.buildEndDateTime(),
    });
  }
</script>
