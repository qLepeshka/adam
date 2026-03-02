<template>
  <div>
    <div class="w-full">
      <!-- Title -->
      <div class="space-y-2">
        <h1 class="text-[35px] leading-[1.1] font-bold text-[#211C37]">
          Расписание
          <span class="ml-1 align-middle">📅</span>
        </h1>
        <p
          class="max-w-[720px] text-[13px] leading-[1.4] font-normal text-[#8B93A7] sm:text-[18px]"
        >
          Управляйте своим обучением в один клик: добавляйте новые уроки, переносите встречи на
          удобное время или отменяйте их при необходимости.
        </p>
      </div>

      <!-- Month header + Add button -->
      <div class="mt-6 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="grid h-10 w-10 place-items-center text-[#1F2330]/70 transition hover:text-[#1F2330] active:scale-[0.98]"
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

          <!-- фиксируем ширину, чтобы НИЧЕГО не прыгало -->
          <div class="month-title text-[26px] leading-none font-semibold text-[#1F2330]">
            {{ monthTitle }}
          </div>

          <button
            type="button"
            class="grid h-10 w-10 place-items-center text-[#1F2330]/70 transition hover:text-[#1F2330] active:scale-[0.98]"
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
        <ui-app-button
          preset="black"
          :font-size="18"
          :radius="15"
          class-name="!pr-4 !pl-0"
          @click="showScheduleModal = true"
        >
          <template #left>
            <span class="grid h-8 w-8 place-items-center rounded-[10px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="text-white">
                <path
                  d="M12 5v14"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                />
                <path
                  d="M5 12h14"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                />
              </svg>
            </span>
          </template>

          Добавить занятие
        </ui-app-button>
      </div>

      <!-- Calendar -->
      <div class="mt-5 overflow-hidden">
        <div v-if="isLoading" class="flex items-center justify-center py-20">
          <div class="flex flex-col items-center">
            <div
              class="h-12 w-12 animate-spin rounded-full border-2 border-black/10 border-t-black/60"
            />
            <div class="mt-3 text-[14px] font-semibold text-black/45">Загружаем расписание…</div>
          </div>
        </div>
        <div v-else class="schedule-cal">
          <VCalendar
            ref="calRef"
            :initial-page="page"
            view="monthly"
            :expanded="true"
            :borderless="true"
            :transparent="true"
            :first-day-of-week="2"
            :attributes="calendarAttrs"
            :min-page="minPage"
            :max-page="maxPage"
            locale="ru-RU"
            :masks="masks"
            @did-move="onDidMove"
          >
            <!-- Day cell -->
            <template #day-content="{ day }">
              <div
                class="relative flex h-[78px] flex-col items-stretch justify-start rounded-[0px] border border-[#E8EBF1]"
                :class="{
                  'opacity-50': !day.inMonth,
                  'bg-[#F6F7FA]': day.inMonth && isPast(day.date),
                  'bg-white': !(day.inMonth && isPast(day.date)),
                }"
              >
                <!-- day number -->
                <div class="flex items-start justify-end px-2 pt-2">
                  <div
                    class="text-[14px] font-semibold"
                    :class="
                      isToday(day.date)
                        ? 'grid h-6 w-6 place-items-center rounded-full bg-[#1F2330] text-[12px] text-white'
                        : isPast(day.date)
                          ? 'text-[#1F2330]/35'
                          : 'text-[#1F2330]'
                    "
                  >
                    <span>{{ day.day }}</span>
                  </div>
                </div>

                <!-- events (stacked like in mock) -->
                <div
                  class="scrollbar-hide -mt-1 flex flex-1 items-start overflow-y-auto px-1.5 pb-1.5"
                >
                  <div class="w-full space-y-1">
                    <button
                      v-for="ev in eventsByDay(day.date)"
                      :key="ev.id"
                      type="button"
                      class="relative w-full overflow-hidden rounded-[8px] bg-[#F6F7FA] px-1.5 py-1 text-left transition hover:bg-black/[0.04]"
                      @click.stop="openLessonActions(ev)"
                    >
                      <div
                        class="absolute inset-y-0 left-0 w-[4px] rounded-r-full"
                        :class="ev.colorClass"
                      />
                      <div
                        class="pl-[10px] text-[11px] leading-[1.1] font-semibold whitespace-pre-line"
                        :class="ev.textClass"
                      >
                        {{ ev.timeRange }}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </template>
          </VCalendar>
        </div>
      </div>
    </div>

    <!-- Legend -->
    <div v-if="!isLoading" class="mt-6 flex items-center justify-center gap-14">
      <div class="flex items-center gap-3">
        <span class="h-3 w-3 rounded-full bg-[#4468FF]" />
        <span class="text-[14px] font-semibold text-[#4468FF]">утро</span>
      </div>
      <div class="flex items-center gap-3">
        <span class="h-3 w-3 rounded-full bg-[#19AFC6]" />
        <span class="text-[14px] font-semibold text-[#19AFC6]">день</span>
      </div>
      <div class="flex items-center gap-3">
        <span class="h-3 w-3 rounded-full bg-[#F39A4A]" />
        <span class="text-[14px] font-semibold text-[#F39A4A]">вечер</span>
      </div>
    </div>
    <modals-regular-modal-action
      :show="showLessonActionsModal"
      :title="lessonTitle"
      :duration-minutes="lessonDuration"
      :summary="lessonSummary"
      :participant-name="lessonParticipantName"
      :participant-caption="lessonParticipantCaption"
      :participant-role="lessonParticipantRole"
      :participant-avatar-src="lessonParticipantAvatarSrc"
      :is-past-lesson="isPastLesson"
      @cancel="showLessonActionsModal = false"
      @cancel-lesson="onCancelLessonClick"
      @reschedule="onRescheduleClick"
    />
    <modals-regular-modal-create
      v-if="showScheduleModal && isStudent"
      :show="showScheduleModal"
      :user-display-name="userDisplayNameComputed"
      :user-avatar-src="userAvatarSrcComputed"
      :duration-minutes="60"
      :selected-date="selectedDate"
      :selected-time="selectedTime"
      :slots-by-date="slotsByDate"
      :is-slots-loading="isSlotsLoading"
      :min-page="minPage"
      :max-page="maxPage"
      @request-day-slots="onRequestDaySlots"
      @update:selected-date="selectedDate = $event"
      @update:selected-time="selectedTime = $event"
      @confirm="onScheduleConfirm"
      @cancel="closeAllModals"
    />
    <modals-regular-modal-create-teacher
      v-if="showScheduleModal && isTeacher"
      :show="showScheduleModal"
      :duration-minutes="60"
      :selected-date="selectedDate"
      :selected-time="selectedTime"
      :slots-by-date="slotsByDate"
      :is-slots-loading="isSlotsLoading"
      :min-page="minPage"
      :max-page="maxPage"
      @request-day-slots="onRequestDaySlotsTeacher"
      @request-month-slots="onRequestMonthSlotsTeacher"
      @update:selected-date="selectedDate = $event"
      @update:selected-time="selectedTime = $event"
      @confirm="onScheduleConfirmTeacher"
      @cancel="closeAllModals"
    />
    <modals-base-modal-result
      :show="showResultModal"
      :preset="resultPreset"
      @close="closeAllModals"
    />
    <modals-regular-modal-reason
      :show="showCancelConfirm"
      mode="cancel"
      :cancel-context="cancelIntent"
      :actor-role="cancelActorRole"
      :loading="isCancelLoading"
      :error="cancelRemoteError"
      @cancel="closeCancelConfirm"
      @submit="onCancelModalSubmit"
    />
  </div>
</template>

<script setup lang="ts">
  import { Calendar as VCalendar } from 'v-calendar';
  import { computed, onMounted, ref } from 'vue';

  import { useAccess, useAxios, useRegularSessionsShared } from '#imports';
  import {
    formatRuMonthYear,
    formatTimeHHmm,
    isPastDay,
    isSameDay,
    parseApiDateTime,
    toApiDateTimeLocal,
    toDateKey,
    todayStart,
  } from '~/utils/dateTime';

  interface PageData {
    month: number;
    year: number;
  }

  interface RegularSession {
    id: number;
    student_id: number;
    teacher_id: number;
    class_type_id: number;
    start_time: string;
    end_time?: string;
    status: string;
    notes: string | null;
    session_link: string | null;
    created_at: string;
    student_name: string;
    teacher_name: string;
    student_avatar?: string | null;
    teacher_avatar?: string | null;
    class_type_name: string;
    duration_minutes: number;
    product_used_id: number;
    is_upcoming: boolean;
    days_until: number;
    hours_until: number;
  }

  type StudentProfileDto = {
    id: number;
    fullName?: string;
    full_name?: string;
    avatar?: string | null;
  };

  type UserWithAvatarAliases = {
    avatar?: string | null;
    avatar_url?: string | null;
    avatarUrl?: string | null;
  };

  type CancelRegularLessonResponse = { id: number; status: 'cancelled'; message?: string };

  interface Lesson {
    id: number;
    date: string; // YYYY-MM-DD
    timeRange: string;
    bucket: 'morning' | 'day' | 'evening';
    title?: string;
    participantName?: string;
    participantCaption?: string;
    participantRole?: 'student' | 'teacher';
    participantAvatarSrc?: string | null;
    durationMinutes?: number;
  }

  interface CalendarEvent extends Lesson {
    colorClass: string;
    textClass: string;
  }

  const { isStudent, isTeacher } = useAccess();
  const { makeRequestAxios } = useAxios();
  const {
    formatLessonSummaryByDateAndRange,
    mapRegularSessionToView,
    useRegularSessionActionsLayer,
  } = useRegularSessionsShared();
  const authStore = useAuthStore();

  const now = new Date();

  const showScheduleModal = ref(false);
  const showResultModal = ref(false);
  const {
    selectedLesson,
    showLessonActionsModal,
    showCancelConfirm,
    scheduleFlow,
    rescheduleLessonId,
    rescheduleCreatedPending,
    cancelIntent,
    cancelTarget: cancelTargetLesson,
    cancelRemoteError,
    openCancelConfirm,
    closeCancelConfirm,
    reset: resetScheduleFlow,
  } = useRegularSessionActionsLayer<Lesson>();

  const isCancelLoading = ref(false);
  const resultPreset = ref<
    'lessonCreated' | 'lessonCanceled' | 'lessonRescheduled' | 'genericSuccess' | 'genericError'
  >('lessonCreated');
  const page = ref<PageData>({ month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const masks: Record<string, string> = { weekdays: 'WW' };
  const lessons = ref<Lesson[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const minPage = { month: 1, year: 2020 };
  const maxPage = { month: 12, year: 2030 };
  const userDisplayName = ref('');
  const userAvatarSrc = ref('');
  const selectedDate = ref<Date>(now);
  const selectedTime = ref('');
  const isSlotsLoading = ref(false);
  const studentAbonementId = ref<number | null>(null);
  const slotsByDate = ref<
    Record<
      string,
      {
        slots: Array<{
          start: string;
          end: string;
          start_datetime: string;
          available: boolean;
        }>;
      }
    >
  >({});

  const calRef = ref<{
    movePrev?: () => Promise<void>;
    moveNext?: () => Promise<void>;
    pages?: Array<{ month: number; year: number }>;
  } | null>(null);

  const lessonTitle = computed(() => selectedLesson.value?.title || 'English Class');

  const lessonDuration = computed(() => selectedLesson.value?.durationMinutes || 20);

  const lessonParticipantRole = computed<'student' | 'teacher'>(
    () => selectedLesson.value?.participantRole || (isStudent.value ? 'teacher' : 'student'),
  );
  const lessonParticipantName = computed(() => {
    const name = selectedLesson.value?.participantName?.trim();
    if (name) return name;
    return lessonParticipantRole.value === 'teacher' ? 'Преподаватель' : 'Ученик';
  });
  const lessonParticipantAvatarSrc = computed(
    () => selectedLesson.value?.participantAvatarSrc ?? null,
  );

  const lessonParticipantCaption = computed(() => selectedLesson.value?.participantCaption || '');

  const lessonSummary = computed(() => {
    if (!selectedLesson.value) return '';
    const date = new Date(selectedLesson.value.date + 'T00:00:00');
    return formatLessonSummaryByDateAndRange(date, selectedLesson.value.timeRange);
  });

  const isPastLesson = computed(() => {
    if (!selectedLesson.value) return false;
    return isPastDay(new Date(selectedLesson.value.date + 'T00:00:00'));
  });

  const cancelActorRole = computed<'student' | 'teacher'>(() =>
    isTeacher.value ? 'teacher' : 'student',
  );

  const userDisplayNameComputed = computed(() => {
    const user = authStore.user;
    if (!user) return 'Ученик';
    if (user.full_name) return user.full_name;
    const parts = [user.lastName, user.firstName, user.middleName].filter(Boolean);
    if (parts.length) return parts.join(' ');
    return user.email || 'Ученик';
  });

  const userAvatarSrcComputed = computed(() => {
    const user = authStore.user as UserWithAvatarAliases | null;
    return user?.avatar ?? user?.avatar_url ?? user?.avatarUrl ?? '';
  });

  const monthTitle = computed(() =>
    formatRuMonthYear(new Date(page.value.year, page.value.month - 1, 1), 'title'),
  );

  const calendarAttrs = computed<Array<{ key: string; dates: Date[] }>>(() =>
    lessons.value.map(lesson => ({
      key: `lesson-${lesson.id}`,
      dates: [new Date(lesson.date + 'T00:00:00')],
    })),
  );

  onMounted(() => {
    const user = authStore.user as (UserWithAvatarAliases & { full_name?: string }) | null;
    if (user) {
      userDisplayName.value = user.full_name || '';
      userAvatarSrc.value = user.avatar || user.avatar_url || user.avatarUrl || '';
    }

    void hydrateStudentProfileAvatar();
    void fetchStudentAbonementId();
    void loadSessionsForMonth(page.value.month, page.value.year);
  });

  async function hydrateStudentProfileAvatar(): Promise<void> {
    if (!isStudent.value) return;

    const currentUser = authStore.user;
    if (!currentUser) return;
    if (currentUser.avatar && currentUser.full_name) return;

    const { data, error } = await makeRequestAxios<StudentProfileDto[]>(
      'GET',
      'students/studentProfile',
      {},
      { spinner: false },
    );

    if (error || !data?.[0]) return;

    const profile = data[0];
    const nextName = profile.full_name || profile.fullName || currentUser.full_name || '';
    const nextAvatar = profile.avatar || currentUser.avatar || '';

    userDisplayName.value = nextName;
    userAvatarSrc.value = nextAvatar;

    authStore.setUser({
      ...currentUser,
      full_name: nextName || currentUser.full_name,
      avatar: nextAvatar || currentUser.avatar || null,
    });
  }

  async function fetchStudentAbonementId(): Promise<void> {
    try {
      const result = await makeRequestAxios<
        Array<{
          id: number;
          student_id: number;
          abonement_id: number;
          status: string;
          remaining_sessions: number;
          session_count: number;
          product_used_id: number;
        }>
      >('GET', 'catalog/student', {});

      if (!result.error && result.data?.[0]) {
        studentAbonementId.value = result.data[0].id;
        return;
      }

      const sessionsResult = await makeRequestAxios<{ sessions: RegularSession[] }>(
        'GET',
        'regular-sessions',
        {},
      );

      if (!sessionsResult.error && sessionsResult.data?.sessions?.[0]) {
        studentAbonementId.value = sessionsResult.data.sessions[0].product_used_id;
      }
    } catch (err) {
      console.error('Error fetching student abonement id:', err);
    }
  }

  async function loadSessionsForMonth(month: number, year: number): Promise<void> {
    isLoading.value = true;
    error.value = null;

    try {
      const dateTo = new Date(year, month, 0);
      const monthStr = String(month).padStart(2, '0');
      const dayToStr = String(dateTo.getDate()).padStart(2, '0');

      const result = await makeRequestAxios<{ sessions: RegularSession[] }>(
        'GET',
        'regular-sessions',
        {
          date_from: `${year}-${monthStr}-01 00:00:00`,
          date_to: `${year}-${monthStr}-${dayToStr} 23:59:59`,
          limit: 100,
          status: 'scheduled',
        } as Record<string, unknown>,
      );

      if (result.error) {
        throw new Error(result.error);
      }

      const sessions = result.data?.sessions || [];
      lessons.value = sessions.map(session => transformSessionToLesson(session));
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Не удалось загрузить занятия';
      console.error('Error loading sessions:', err);
    } finally {
      isLoading.value = false;
    }
  }

  function transformSessionToLesson(session: RegularSession): Lesson {
    const mapped = mapRegularSessionToView(
      {
        id: session.id,
        start_time: session.start_time,
        status: session.status as 'scheduled' | 'completed' | 'cancelled',
        teacher_name: session.teacher_name,
        teacher_avatar: session.teacher_avatar,
        student_name: session.student_name,
        student_avatar: session.student_avatar,
        class_type_name: session.class_type_name,
        duration_minutes: session.duration_minutes,
      },
      {
        viewerRole: isStudent.value ? 'student' : 'teacher',
        parseDate: parseApiDateTime,
        defaultDurationMinutes: 60,
      },
    );

    if (!mapped) {
      throw new Error(`Invalid start_time: ${session.start_time}`);
    }

    const startTime = mapped.startAt;
    const endTime = new Date(startTime.getTime() + mapped.durationMinutes * 60 * 1000);

    const dateKey = toDateKey(startTime);
    const startTimeStr = formatTimeHHmm(startTime);
    const endTimeStr = formatTimeHHmm(endTime);
    const timeRange = `${startTimeStr} -\n${endTimeStr}`;

    const hour = startTime.getHours();
    let bucket: 'morning' | 'day' | 'evening';
    if (hour < 12) bucket = 'morning';
    else if (hour < 18) bucket = 'day';
    else bucket = 'evening';

    return {
      id: session.id,
      date: dateKey,
      timeRange,
      bucket,
      title: mapped.title,
      participantName: mapped.participantName,
      participantCaption: mapped.participantCaption,
      participantRole: mapped.participantRole,
      participantAvatarSrc: mapped.participantAvatarSrc,
      durationMinutes: mapped.durationMinutes,
    };
  }

  function openLessonActions(ev: CalendarEvent) {
    if (!ev) return;
    const fullLesson = lessons.value.find(l => l.id === ev.id);
    if (!fullLesson) return;

    selectedLesson.value = {
      ...fullLesson,
      title: fullLesson.title || 'English Class',
      durationMinutes: fullLesson.durationMinutes || 20,
    };
    showLessonActionsModal.value = true;
  }

  function onCancelLessonClick(): void {
    if (!selectedLesson.value) return;

    showLessonActionsModal.value = false;
    openCancelConfirm(selectedLesson.value, 'cancel');
  }

  async function cancelLessonWithReason(lessonId: number, reason: string): Promise<void> {
    const { data, error: cancelError } = await makeRequestAxios<CancelRegularLessonResponse>(
      'POST',
      `regular-sessions/${lessonId}/cancel`,
      { reason },
      { spinner: false },
    );

    if (cancelError || !data || data.status !== 'cancelled') {
      throw new Error(String(cancelError || data?.message || 'Не удалось отменить занятие'));
    }
  }

  async function onCancelModalSubmit(payload: {
    mode: 'complete' | 'cancel';
    reason?: string;
    notes?: string | null;
  }): Promise<void> {
    void payload.notes;
    if (payload.mode !== 'cancel') return;

    const target = cancelTargetLesson.value;
    if (!target) return;

    const reason = payload.reason?.trim() || '';
    if (!reason) {
      cancelRemoteError.value = 'Укажите причину отмены';
      return;
    }

    isCancelLoading.value = true;
    cancelRemoteError.value = '';

    try {
      const completedIntent = cancelIntent.value;
      await cancelLessonWithReason(target.id, reason);

      lessons.value = lessons.value.filter(l => l.id !== target.id);
      await loadSessionsForMonth(page.value.month, page.value.year);

      rescheduleCreatedPending.value = false;
      closeCancelConfirm();
      resultPreset.value =
        completedIntent === 'reschedule' ? 'lessonRescheduled' : 'lessonCanceled';
      showResultModal.value = true;

      selectedLesson.value = null;
      scheduleFlow.value = 'create';
      rescheduleLessonId.value = null;
      rescheduleCreatedPending.value = false;
      cancelTargetLesson.value = null;
      cancelIntent.value = 'cancel';
    } catch (err) {
      cancelRemoteError.value = err instanceof Error ? err.message : 'Не удалось отменить занятие';
      showCancelConfirm.value = false;
      resultPreset.value = 'genericError';
      showResultModal.value = true;

      if (cancelIntent.value === 'reschedule') {
        void loadSessionsForMonth(page.value.month, page.value.year);
        selectedLesson.value = null;
        cancelTargetLesson.value = null;
        cancelIntent.value = 'cancel';
        rescheduleCreatedPending.value = false;
        scheduleFlow.value = 'create';
        rescheduleLessonId.value = null;
        return;
      }

      if (cancelIntent.value === 'cancel') {
        showLessonActionsModal.value = true;
      }
    } finally {
      isCancelLoading.value = false;
    }
  }

  function onRescheduleClick() {
    if (!selectedLesson.value) return;

    scheduleFlow.value = 'reschedule';
    rescheduleLessonId.value = selectedLesson.value.id;

    showLessonActionsModal.value = false;
    showScheduleModal.value = true;
  }

  async function onRequestDaySlots(payload: { dateKey: string }): Promise<void> {
    if (isSlotsLoading.value) return;

    isSlotsLoading.value = true;

    try {
      const params: Record<string, unknown> = { date: payload.dateKey };
      if (studentAbonementId.value) {
        params.student_abonement_id = studentAbonementId.value;
      }

      const result = await makeRequestAxios<{
        teachers: Array<{
          slots: Array<{
            start: string;
            end: string;
            start_datetime: string;
            available: boolean;
          }>;
        }>;
      }>('GET', 'regular-sessions/available-slots', params);

      if (!result.error && result.data) {
        const allSlots = result.data.teachers?.flatMap(t => t.slots ?? []) ?? [];
        slotsByDate.value = {
          ...slotsByDate.value,
          [payload.dateKey]: { slots: allSlots },
        };
      } else {
        slotsByDate.value = {
          ...slotsByDate.value,
          [payload.dateKey]: { slots: [] },
        };
      }
    } catch (err) {
      slotsByDate.value = {
        ...slotsByDate.value,
        [payload.dateKey]: { slots: [] },
      };
      console.error('Error loading day slots:', err);
    } finally {
      isSlotsLoading.value = false;
    }
  }

  function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  async function onRequestDaySlotsTeacher(payload: {
    dateKey: string;
    student_abonement_id: number;
  }): Promise<void> {
    if (isSlotsLoading.value) return;

    isSlotsLoading.value = true;
    slotsByDate.value = { ...slotsByDate.value };

    try {
      const result = await makeRequestAxios<{
        available_slots?: Array<{
          start: string;
          end: string;
          start_datetime: string;
          available: boolean;
        }>;
        teachers?: Array<{
          slots: Array<{
            start: string;
            end: string;
            start_datetime: string;
            available: boolean;
          }>;
        }>;
        dates?: Array<{
          date: string;
          available_slots: Array<{
            start: string;
            end: string;
            start_datetime: string;
            available: boolean;
          }>;
        }>;
      }>('GET', 'regular-sessions/available-slots', {
        date: payload.dateKey,
        student_abonement_id: payload.student_abonement_id,
      });

      if (!result.error && result.data) {
        const slots =
          result.data.available_slots ?? result.data.teachers?.flatMap(t => t.slots ?? []) ?? [];
        const transformed = slots.map(s => ({
          start: s.start,
          end: s.end,
          start_datetime: s.start_datetime,
          available: s.available,
        }));
        slotsByDate.value[payload.dateKey] = { slots: transformed };
      } else {
        slotsByDate.value[payload.dateKey] = { slots: [] };
      }
    } catch (err) {
      slotsByDate.value[payload.dateKey] = { slots: [] };
      console.error('Error loading day slots (teacher):', err);
    } finally {
      isSlotsLoading.value = false;
    }
  }

  async function onRequestMonthSlotsTeacher(payload: {
    year: number;
    month: number;
    student_abonement_id: number;
  }): Promise<void> {
    if (isSlotsLoading.value) return;

    isSlotsLoading.value = true;

    try {
      const dateFrom = new Date(payload.year, payload.month - 1, 1);
      const dateTo = new Date(payload.year, payload.month, 0);
      const dateToStr = formatDate(dateFrom);
      const dateToStr2 = formatDate(dateTo);

      const result = await makeRequestAxios<{
        dates: Array<{
          date: string;
          available_slots: Array<{
            start: string;
            end: string;
            start_datetime: string;
            available: boolean;
          }>;
        }>;
      }>('GET', 'regular-sessions/available-slots-all', {
        date_from: dateToStr,
        date_to: dateToStr2,
        student_abonement_id: payload.student_abonement_id,
      });

      if (!result.error && result.data?.dates) {
        const newSlots: Record<
          string,
          {
            slots: Array<{
              start: string;
              end: string;
              start_datetime: string;
              available: boolean;
            }>;
          }
        > = { ...slotsByDate.value };
        for (const dayData of result.data.dates) {
          const transformed = dayData.available_slots.map(s => ({
            start: s.start,
            end: s.end,
            start_datetime: s.start_datetime,
            available: s.available,
          }));
          newSlots[dayData.date] = { slots: transformed };
        }
        slotsByDate.value = newSlots;
      }
    } catch (err) {
      console.error('Error loading month slots (teacher):', err);
    } finally {
      isSlotsLoading.value = false;
    }
  }

  async function onScheduleConfirm(payload: {
    dateKey: string;
    start: string;
    end: Date;
  }): Promise<void> {
    isLoading.value = true;

    try {
      const startTime = parseApiDateTime(payload.start);
      if (!startTime) {
        throw new Error('Invalid start time');
      }

      const start_time = toApiDateTimeLocal(startTime);

      const result = await makeRequestAxios('POST', 'regular-sessions/student', {
        start_time,
      } as Record<string, unknown>);

      if (result.error || !result.data) {
        throw new Error(result.error || 'Не удалось создать занятие');
      }

      if (scheduleFlow.value === 'reschedule' && rescheduleLessonId.value) {
        const target = selectedLesson.value;
        if (!target) {
          throw new Error('Не удалось определить занятие для переноса');
        }

        rescheduleCreatedPending.value = true;
        showScheduleModal.value = false;
        openCancelConfirm(target, 'reschedule');
        return;
      }

      await loadSessionsForMonth(page.value.month, page.value.year);

      showScheduleModal.value = false;
      resultPreset.value = 'lessonCreated';
      showResultModal.value = true;

      scheduleFlow.value = 'create';
      rescheduleLessonId.value = null;
      selectedLesson.value = null;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Не удалось создать занятие';
      console.error('Error creating session:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function onScheduleConfirmTeacher(payload: {
    studentId: number;
    dateKey: string;
    start: string;
    end: Date;
  }): Promise<void> {
    isLoading.value = true;

    try {
      const startTime = parseApiDateTime(payload.start);
      if (!startTime) {
        throw new Error('Invalid start time');
      }

      const start_time = toApiDateTimeLocal(startTime);

      const result = await makeRequestAxios<{ data: RegularSession; error?: string }>(
        'POST',
        'regular-sessions/teacher',
        {
          student_id: payload.studentId,
          start_time,
        } as Record<string, unknown>,
      );

      if (result.error || !result.data) {
        throw new Error(result.error || 'Не удалось создать занятие');
      }

      if (scheduleFlow.value === 'reschedule' && rescheduleLessonId.value) {
        const target = selectedLesson.value;
        if (!target) {
          throw new Error('Не удалось определить занятие для переноса');
        }

        rescheduleCreatedPending.value = true;
        showScheduleModal.value = false;
        openCancelConfirm(target, 'reschedule');
        return;
      }

      await loadSessionsForMonth(page.value.month, page.value.year);

      showScheduleModal.value = false;
      resultPreset.value = 'lessonCreated';
      showResultModal.value = true;

      scheduleFlow.value = 'create';
      rescheduleLessonId.value = null;
      selectedLesson.value = null;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Не удалось создать занятие';
      console.error('Error creating session (teacher):', err);
    } finally {
      isLoading.value = false;
    }
  }

  function closeAllModals() {
    showScheduleModal.value = false;
    showResultModal.value = false;
    isCancelLoading.value = false;
    resetScheduleFlow();
  }

  function isToday(date: Date): boolean {
    return isSameDay(date, todayStart());
  }

  function isPast(date: Date): boolean {
    return isPastDay(date);
  }

  async function onDidMove(pages: Array<{ month: number; year: number }>): Promise<void> {
    if (!pages?.length) return;
    page.value = { month: pages[0].month, year: pages[0].year };
    await loadSessionsForMonth(page.value.month, page.value.year);
  }

  async function goPrev(): Promise<void> {
    const cal = calRef.value;
    await cal?.movePrev?.();
    const p = cal?.pages?.[0];
    if (p?.month && p?.year) page.value = { month: p.month, year: p.year };
  }

  async function goNext(): Promise<void> {
    const cal = calRef.value;
    await cal?.moveNext?.();
    const p = cal?.pages?.[0];
    if (p?.month && p?.year) page.value = { month: p.month, year: p.year };
  }

  function eventsByDay(dateObj: Date): CalendarEvent[] {
    const dateKey = toDateKey(dateObj);
    const past = isPast(dateObj);

    return lessons.value
      .filter(lesson => lesson.date === dateKey)
      .map(lesson => ({
        ...lesson,
        colorClass: past ? 'bg-[#AEB4C2]' : getColorClass(lesson.bucket),
        textClass: past ? 'text-[#AEB4C2]' : getTextClass(lesson.bucket),
      }));
  }

  function getColorClass(bucket: 'morning' | 'day' | 'evening'): string {
    const colorMap = {
      morning: 'bg-[#4468FF]',
      day: 'bg-[#19AFC6]',
      evening: 'bg-[#F39A4A]',
    };
    return colorMap[bucket];
  }

  function getTextClass(bucket: 'morning' | 'day' | 'evening'): string {
    const textMap = {
      morning: 'text-[#4468FF]',
      day: 'text-[#19AFC6]',
      evening: 'text-[#F39A4A]',
    };
    return textMap[bucket];
  }
</script>

<style scoped>
  .schedule-cal :deep(.vc-container) {
    width: 100%;
    min-width: 0;
  }

  .schedule-cal :deep(.vc-pane) {
    border: 0;
    min-width: 0;
  }

  /* ✅ v-calendar 3.x: реальный контейнер шапки/навигации */
  .schedule-cal :deep(.vc-pane-header-wrapper),
  .schedule-cal :deep(.vc-pane-header),
  .schedule-cal :deep(.vc-header),
  .schedule-cal :deep(.vc-nav-header),
  .schedule-cal :deep(.vc-title-wrapper),
  .schedule-cal :deep(.vc-title),
  .schedule-cal :deep(.vc-arrows-container),
  .schedule-cal :deep(.vc-arrow),
  .schedule-cal :deep(.vc-nav-popover-container) {
    display: none !important;
  }

  /* ✅ Убираем резерв по высоте под скрытый header */
  .schedule-cal :deep(.vc-pane-layout) {
    padding-top: 0 !important;
  }

  /* ✅ Строка дней недели */
  .schedule-cal :deep(.vc-weekdays) {
    display: grid !important;
    grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
    column-gap: 6px !important; /* чтобы совпадало с сеткой дней */
    margin-bottom: 10px !important;
  }

  .schedule-cal :deep(.vc-weekday) {
    text-align: center !important;
    font-family:
      ui-sans-serif,
      system-ui,
      -apple-system,
      'Inter',
      sans-serif !important;
    font-size: 15px !important;
    font-weight: 700 !important;
    color: #333333 !important;
    letter-spacing: 0.08em !important;
    text-transform: uppercase !important; /* Пн -> ПН */
  }

  /* Контейнер недель делаем колонкой с gap (вертикальный зазор) */
  .schedule-cal :deep(.vc-weeks) {
    display: flex !important;
    flex-direction: column !important;
    gap: 6px !important; /* ← вертикальный зазор между неделями */
  }

  /* Каждая неделя — grid на 7 колонок с gap (горизонтальный зазор) */
  .schedule-cal :deep(.vc-week) {
    display: grid !important;
    grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
    column-gap: 6px !important; /* ← горизонтальный зазор между днями */
  }

  .schedule-cal :deep(.vc-day) {
    padding: 0;
    min-width: 0;
  }

  .schedule-cal :deep(.vc-day-content) {
    width: 100%;
    height: 100%;
    min-width: 0;
  }
</style>
