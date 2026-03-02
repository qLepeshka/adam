<template>
  <div class="w-full">
    <ui-app-page-hero
      :title="`Привет, ${userDisplayName}`"
      emoji="👋"
      description="Мы приготовили для тебя много крутого контента и практики. Забудь про скучные учебники — здесь мы реально учим язык для жизни"
    />

    <div class="flex gap-3">
      <!-- LEFT COLUMN -->
      <div class="w-[450px] min-w-0 space-y-6">
        <!-- BALANCE -->
        <section>
          <h2 class="mb-4 text-[26px] leading-[1.2] font-bold text-[#202020]">Баланс</h2>

          <div class="grid grid-cols-2 gap-3">
            <NuxtLink
              to="/balance"
              class="card-interactive relative flex min-h-[140px] w-full flex-col overflow-hidden rounded-[26px] bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E1E8ED_114.45%)] p-5 text-left ring-1 ring-black/5"
            >
              <div class="card-border" />
              <div
                class="card-glow bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.35),transparent_65%)]"
              />
              <div class="card-sheen bg-white/35 blur-[1px]" />

              <div class="relative flex h-full flex-col">
                <div class="flex items-center gap-3">
                  <img
                    src="/icons/general/check.svg"
                    alt="Абонемент"
                    class="h-[25px] w-[25px]"
                    draggable="false"
                  />
                  <div class="text-[18px] leading-none font-bold text-[#202020]">Абонемент</div>
                </div>

                <div class="mt-auto pt-6">
                  <div class="text-[18px] leading-[1.15] text-[#202020]">Осталось занятий:</div>

                  <div class="mt-1 text-[22px] leading-none font-bold text-[#202020]">
                    <span v-if="abonementUi.canShowNumbers">
                      {{ abonementUi.left }} из {{ abonementUi.total }}
                    </span>
                    <span v-else>— из —</span>
                  </div>

                  <div class="mt-2 text-[13px] leading-[1.2] text-[#8B93A7]">
                    {{ abonementCaption }}
                  </div>
                </div>
              </div>
            </NuxtLink>

            <ui-bonus-balance-card
              :balance-label="bonusPointsLabel"
              :is-loading="isBonusLoading"
              to="/bonuses"
            />
          </div>
        </section>

        <!-- PROGRESS -->
        <section>
          <h2 class="mb-4 text-[26px] leading-[1.2] font-bold text-[#202020]">
            Статистика прогресса
          </h2>

          <div
            class="card-interactive relative overflow-hidden rounded-[35px] bg-[linear-gradient(97.47deg,#F6F5F8_5.79%,#CED2E0_123.57%)] py-5 pr-5 pl-0 ring-1 ring-black/5"
          >
            <div class="card-border" />
            <div
              class="card-glow bg-[radial-gradient(220px_140px_at_25%_15%,rgba(255,255,255,0.55),transparent_70%)]"
            />
            <div class="card-sheen bg-white/35 blur-[1px]" />

            <div class="relative flex items-center">
              <img
                src="/icons/general/star3d.svg"
                alt=""
                class="h-[120px] w-[120px] shrink-0"
                draggable="false"
              />
              <div class="min-w-0 flex-1">
                <div class="text-[17px] leading-none text-[#2C2C2C]">ваш уровень языка</div>
                <div class="mt-1 text-[22px] leading-[1.1] font-bold text-[#202020]">
                  {{ progress.level }}
                </div>

                <div class="mt-4 flex items-center gap-4">
                  <div class="h-[26px] w-full max-w-[216px] overflow-hidden rounded-full bg-white">
                    <div
                      class="h-full rounded-full bg-[#202020] transition-[width] duration-700 ease-out"
                      :style="{ width: `${animatedPercent}%` }"
                    />
                  </div>
                  <div class="text-[20px] font-semibold text-[#202020]">{{ animatedPercent }}%</div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <pages-index-stat-tile variant="lessons" :value="stats.lessons" />
            <pages-index-stat-tile variant="homeworks" :value="stats.homeworks" />
            <pages-index-stat-tile variant="words" :value="stats.words" />
          </div>
        </section>
      </div>

      <!-- RIGHT COLUMN -->
      <aside class="w-[420px] shrink-0">
        <div
          class="relative overflow-hidden rounded-[35px] bg-[linear-gradient(144.48deg,#F4F5F7_20.83%,#D6E7F0_103.84%)] p-5 ring-1 ring-black/5"
        >
          <div class="card-border" />
          <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_160px_at_18%_12%,rgba(255,255,255,0.55),transparent_70%)]"
          />

          <div class="relative overflow-hidden rounded-[30px] bg-white ring-1 ring-black/5">
            <div class="card-border" />
            <div
              class="card-glow bg-[radial-gradient(220px_160px_at_18%_15%,rgba(93,95,239,0.12),transparent_70%)]"
            />
            <div class="card-sheen bg-white/35 blur-[1px]" />

            <ClientOnly>
              <pages-index-home-mini-calendar
                :model-value="selectedDate"
                :events="calendarEventDays"
                :disable-past="true"
                @update:model-value="onCalendarSelected"
              />
              <template #fallback><div class="h-[320px] rounded-[30px] bg-[#F4F6FB]" /></template>
            </ClientOnly>
          </div>

          <div class="mt-5">
            <button
              v-if="isTeacherRole || (isStudentRole && canAddLesson)"
              type="button"
              class="group card-interactive relative flex w-full items-center gap-4 overflow-hidden rounded-[30px] bg-white p-4 text-left ring-1 ring-black/5"
              @click="onAddLesson"
            >
              <div class="card-border" />
              <div
                class="card-glow bg-[radial-gradient(220px_160px_at_18%_15%,rgba(93,95,239,0.12),transparent_70%)]"
              />
              <div class="card-sheen bg-white/35 blur-[1px]" />

              <div
                class="relative grid aspect-square size-12 shrink-0 place-items-center rounded-full bg-[#202020] text-[28px] leading-none text-white"
              >
                +
              </div>

              <div class="relative min-w-0">
                <div class="text-[18px] font-semibold text-[#202020]">
                  {{ isTeacherRole ? 'Назначить занятие' : 'Добавить занятие' }}
                </div>
                <div class="text-[14px] text-[#8B93A7]">Выберите дату и время</div>
              </div>

              <span
                aria-hidden="true"
                class="relative ml-auto text-[#1F2330]/25 transition group-hover:text-[#1F2330]/40"
              >
                ↗
              </span>
            </button>

            <div
              v-else
              class="rounded-[30px] bg-white p-4 text-center text-[14px] text-[#8B93A7]"
              :title="addLessonHint"
            >
              {{ addLessonText }}
            </div>
          </div>

          <!-- Sessions -->
          <div class="mt-5 rounded-[30px] bg-white p-5">
            <div class="text-center text-[15px] leading-none text-[#C7C9D1]">
              {{ sessionsTitle }}
            </div>

            <div class="mt-4">
              <div v-if="sessionsToShow.length === 0" class="py-2 text-center">
                <div class="text-[15px] text-[#8B93A7]">На выбранную дату занятий нет</div>
              </div>

              <div v-else class="space-y-4">
                <div
                  v-for="item in sessionsToShow"
                  :key="item.id"
                  class="flex items-start justify-start gap-3"
                >
                  <img
                    src="/icons/general/schedule.svg"
                    alt=""
                    class="h-[33px] w-[33px] shrink-0"
                  />
                  <div class="min-w-0 flex-1">
                    <div class="text-[20px] leading-[1.15] font-semibold text-[#333333]">
                      {{ item.title }}
                    </div>
                    <div
                      class="mt-1 flex items-center gap-2 text-[15px] leading-none text-[#8B93A7]"
                    >
                      <span>{{ item.dateLabel }} • {{ item.time }}</span>
                      <span
                        class="rounded-full px-2 py-1 text-[11px] leading-none font-medium"
                        :class="item.statusBadgeClass"
                      >
                        {{ item.statusLabel }}
                      </span>
                    </div>
                  </div>

                  <button
                    v-if="item.status === 'scheduled' && canManageSessionActions"
                    type="button"
                    class="mt-1 shrink-0"
                    aria-label="Открыть действия занятия"
                    title="Действия с занятием"
                    @click="openLessonActions(item)"
                  >
                    <img
                      src="/icons/general/board.svg"
                      alt=""
                      class="h-[20px] w-[20px] opacity-20"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Homework -->
          <div class="mt-5 rounded-[30px] bg-white p-5">
            <div class="text-[25px] leading-[1.15] font-semibold text-[#333333]">
              Домашнее задание
            </div>
            <div class="my-3 text-[16px] leading-[1.3] text-[#333333]">{{ homework.text }}</div>

            <ui-app-button
              preset="blackGradient"
              :height="57"
              :px="2"
              :radius="15"
              :font-size="16"
              full-width
              class-name="font-light"
            >
              Выполнить
            </ui-app-button>
          </div>
        </div>
      </aside>
    </div>

    <modals-regular-modal-create
      v-if="isStudentRole"
      v-model:selected-date="selectedDate"
      v-model:selected-time="selectedTime"
      :show="showCreateLessonModal"
      :user-display-name="userDisplayName"
      :user-avatar-src="userAvatarSrc"
      :duration-minutes="REGULAR_DURATION"
      :slots-by-date="slotsByDate"
      :is-slots-loading="isSlotsLoading"
      :loading="isCreateLoading"
      :error="createRemoteError"
      :min-page="minPage"
      :max-page="maxPage"
      @cancel="onCreateLessonCancel"
      @confirm="onCreateLessonConfirm"
      @request-day-slots="onRequestDaySlots"
    />

    <modals-regular-modal-create-teacher
      v-else-if="isTeacherRole"
      v-model:selected-date="selectedDate"
      v-model:selected-time="selectedTime"
      :show="showCreateLessonModal"
      :duration-minutes="REGULAR_DURATION"
      :slots-by-date="slotsByDate"
      :is-slots-loading="isSlotsLoading"
      :loading="isCreateLoading"
      :error="createRemoteError"
      :min-page="minPage"
      :max-page="maxPage"
      @cancel="onCreateLessonCancel"
      @confirm="onCreateLessonConfirmTeacher"
      @request-day-slots="onRequestDaySlotsTeacher"
    />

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
    <modals-base-modal-result
      :show="showResultModal"
      :preset="resultPreset"
      @close="showResultModal = false"
      @action="showResultModal = false"
    />
  </div>
</template>

<script setup lang="ts">
  import { useTransition } from '@vueuse/core';
  import { computed, onMounted, ref } from 'vue';

  import { useAxios, useRegularSessionsShared } from '#imports';
  import type { ResultPresetKey } from '~/components/modals/base/ModalResult.vue';
  import {
    formatRuNumericDate,
    parseApiDateTime,
    startOfDay,
    toDateKey,
    todayStart,
  } from '~/utils/dateTime';

  const { makeRequestAxios } = useAxios();
  const authStore = useAuthStore();
  const { getMyBonusInfo } = useReferralApi();

  const { isTeacher, isStudent } = useAccess();
  const menuStore = useMenuStore();

  const isTeacherRole = computed(() => isTeacher.value);
  const isStudentRole = computed(() => isStudent.value);
  const canManageSessionActions = computed(() => isTeacherRole.value || isStudentRole.value);

  // =========================
  // Types (минимально — только то, что реально используем)
  // =========================
  type User = {
    id?: number;
    email?: string;
    full_name?: string;
    firstName?: string;
    lastName?: string;
    middleName?: string;
    avatar?: string;
    avatar_url?: string;
    avatarUrl?: string;
  };

  type SessionStatus = RegularSessionDto['status'];

  type Session = {
    id: string;
    dateKey: string;
    title: string;
    participantName: string;
    participantCaption: string;
    participantRole: 'student' | 'teacher';
    participantAvatarSrc: string | null;
    dateLabel: string;
    time: string;
    durationMinutes: number;
    status: SessionStatus;
    statusLabel: string;
    statusBadgeClass: string;
    startAt: Date;
  };
  type Progress = { level: string; percent: number };
  type Stats = { lessons: number; homeworks: number; words: number };
  type Homework = { text: string };

  // /regular-sessions
  type RegularSessionDto = {
    id: number;
    start_time: string;
    status: 'scheduled' | 'completed' | 'cancelled';
    teacher_name: string;
    teacher_avatar?: string | null;
    student_name?: string;
    student_avatar?: string | null;
    class_type_name: string;
    duration_minutes: number;
    product_used_id?: number;
  };

  type StudentProfileDto = {
    id: number;
    fullName?: string;
    full_name?: string;
    firstName?: string;
    lastName?: string;
    middleName?: string;
    avatar?: string | null;
  };

  // /regular-sessions/available-slots
  type TimeSlot = { start: string; end: string; start_datetime: string; available: boolean };
  type SlotsByDateItem = { slots: TimeSlot[]; error?: string };

  type AvailableSlotsResponse = {
    date: string;
    duration: number;
    teachers: Array<{
      teacher: { id: number; name: string; email: string; phone: string };
      slots: TimeSlot[];
      total_slots: number;
    }>;
    total_teachers: number;
    summary: { total_available_slots: number; teachers_with_slots: number };
  };

  type RegularSessionListResponse = {
    sessions: RegularSessionDto[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    };
  };

  type RegularSessionResponse = {
    id: number;
    student_id: number;
    teacher_id: number;
    class_type_id: number;
    start_time: string;
    end_time: string;
    status: 'scheduled';
    product_used_id: number;
    teacher_name?: string;
    student_name?: string;
    class_type_name: string;
    class_duration: number;
  };

  type CancelRegularLessonResponse = { id: number; status: 'cancelled'; message?: string };

  const {
    formatLessonSummaryByStart,
    mapRegularSessionsToView,
    toApiRangeFrom,
    toApiRangeTo,
    useRegularSessionActionsLayer,
  } = useRegularSessionsShared();

  // =========================
  // Result modal (вместо window.alert)
  // =========================
  const showResultModal = ref(false);
  const resultPreset = ref<ResultPresetKey>('genericSuccess');

  function showResult(preset: ResultPresetKey): void {
    resultPreset.value = preset;
    showResultModal.value = true;
  }

  // =========================
  // Create/cancel modal states
  // =========================
  const showCreateLessonModal = ref(false);
  const createRemoteError = ref('');
  const isCreateLoading = ref(false);

  function onCreateLessonCancel(): void {
    showCreateLessonModal.value = false;
    createRemoteError.value = '';
    resetScheduleFlow();
  }

  // =========================
  // Lesson actions / reschedule flow
  // =========================
  const {
    selectedLesson,
    showLessonActionsModal,
    showCancelConfirm,
    scheduleFlow,
    rescheduleLessonId,
    rescheduleCreatedPending,
    cancelIntent,
    cancelTarget,
    cancelRemoteError,
    openLessonActions,
    openCancelConfirm,
    closeCancelConfirm,
    reset: resetScheduleFlow,
  } = useRegularSessionActionsLayer<Session>();

  const isCancelLoading = ref(false);

  const lessonTitle = computed(() => selectedLesson.value?.title || 'English Class');
  const lessonParticipantRole = computed<'student' | 'teacher'>(
    () => selectedLesson.value?.participantRole || 'teacher',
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
  const lessonDuration = computed(() => selectedLesson.value?.durationMinutes || REGULAR_DURATION);

  const lessonSummary = computed(() => {
    if (!selectedLesson.value) return '';
    return formatLessonSummaryByStart(
      selectedLesson.value.startAt,
      selectedLesson.value.durationMinutes,
    );
  });
  const isPastLesson = computed(() => {
    if (!selectedLesson.value) return false;
    return selectedLesson.value.startAt.getTime() < Date.now();
  });
  const cancelActorRole = computed<'student' | 'teacher'>(() =>
    isTeacherRole.value ? 'teacher' : 'student',
  );

  // =========================
  // User UI
  // =========================
  const userDisplayName = computed<string>(() => {
    const u = authStore.user as User | null;
    if (!u) return 'Ученик';
    if (u.full_name) return String(u.full_name);
    const parts = [u.lastName, u.firstName, u.middleName].filter(Boolean);
    return parts.length ? parts.join(' ') : u.email || 'Ученик';
  });

  const userAvatarSrc = computed<string | null>(() => {
    const u = authStore.user as User | null;
    return (u?.avatar ?? u?.avatarUrl ?? u?.avatar_url ?? null) || null;
  });

  // =========================
  // Active abonement (new architecture)
  // =========================
  const {
    ui: abonementUi,
    ctaKey,
    canAddLesson,
    activeDto: activeAbonementDto,
    fetchActiveAbonement,
  } = useActiveAbonement();

  type CaptionKey = typeof abonementUi.value.captionKey;
  type CtaKey = typeof ctaKey.value;

  const ABONEMENT_CAPTIONS: Record<CaptionKey, string> = {
    'caption.loading': 'Загрузка…',
    'caption.none': 'Нет абонемента',
    'caption.active': 'Активен',
    'caption.empty': 'Занятия закончились',
    'caption.expired': 'Срок истёк',
    'caption.paused': 'На паузе',
  };

  const ADD_LESSON_CTA: Record<CtaKey, { text: string; hint: string }> = {
    'cta.loading': { text: 'Загрузка…', hint: '' },
    'cta.none': {
      text: 'Чтобы записаться на занятия, нужен абонемент.',
      hint: 'Откройте «Баланс» и выберите абонемент.',
    },
    'cta.expired': {
      text: 'Срок абонемента истёк — оформите новый.',
      hint: 'Откройте «Баланс» → «Купить абонемент».',
    },
    'cta.empty': {
      text: 'Занятия закончились — можно продлить или купить новый абонемент.',
      hint: 'Откройте «Баланс» → «Купить абонемент».',
    },
    'cta.active': { text: '', hint: '' },
  };

  const abonementCaption = computed(() => ABONEMENT_CAPTIONS[abonementUi.value.captionKey] ?? '—');
  const addLessonCta = computed(() => ADD_LESSON_CTA[ctaKey.value]);

  const addLessonText = computed(() => {
    if (isTeacherRole.value) return 'Нет доступных учеников для назначения занятия';
    if (!isStudentRole.value) return 'Запись недоступна для вашей роли';
    return addLessonCta.value.text || 'Запись недоступна';
  });
  const addLessonHint = computed(() => {
    if (isTeacherRole.value || !isStudentRole.value) return '';
    return addLessonCta.value.hint;
  });

  // =========================
  // UI data (частично моки)
  // =========================
  const bonusPoints = ref<number>(0);
  const isBonusLoading = ref(true);
  const progress = ref<Progress>({ level: 'B2 - Upper-Intermediate', percent: 40 });
  const stats = ref<Stats>({ lessons: 12, homeworks: 7, words: 8 });
  const homework = ref<Homework>({ text: 'Прочитать «The Little Prince», 1-4 страница' });

  const bonusPointsLabel = computed(() => (isBonusLoading.value ? '—' : String(bonusPoints.value)));

  const REGULAR_DURATION = 60;

  // =========================
  // Regular sessions
  // =========================
  const regularSessions = ref<RegularSessionDto[]>([]);
  const sessions = ref<Session[]>([]);

  async function fetchRegularSessions(): Promise<void> {
    const from = todayStart();
    const to = new Date(from.getTime() + 30 * 24 * 60 * 60 * 1000);

    const { data, error } = await makeRequestAxios<RegularSessionListResponse>(
      'GET',
      'regular-sessions',
      {
        date_from: toApiRangeFrom(from),
        date_to: toApiRangeTo(to),
        page: 1,
        limit: 50,
      },
      { spinner: false },
    );

    if (error || !data) {
      console.warn('[regular-sessions] failed:', error);
      regularSessions.value = [];
      return;
    }

    regularSessions.value = Array.isArray(data.sessions) ? data.sessions : [];
  }

  async function fetchSessions(): Promise<void> {
    await fetchRegularSessions();

    const mapped = mapRegularSessionsToView(regularSessions.value, {
      viewerRole: isStudentRole.value ? 'student' : 'teacher',
      parseDate: parseApiDateTime,
      defaultDurationMinutes: REGULAR_DURATION,
    });

    sessions.value = mapped.map(s => ({
      ...s,
      dateLabel: formatRuNumericDate(s.startAt),
    }));
  }

  // =========================
  // Progress animation (vueuse)
  // =========================
  const progressTarget = ref(0);
  const progressSmooth = useTransition(progressTarget, { duration: 900 });
  const animatedPercent = computed<number>(() =>
    Math.max(0, Math.min(100, Math.round(progressSmooth.value))),
  );

  // =========================
  // Calendar + sessions selection
  // =========================
  const selectedDate = ref<Date>(todayStart());
  const selectedTime = ref<string>('');
  const isInitialDate = ref(true);

  function onCalendarSelected(v: Date): void {
    isInitialDate.value = false;
    selectedDate.value = startOfDay(v) ?? v;
  }

  const sessionsByDate = computed(() => {
    const map = new Map<string, Session[]>();
    for (const s of sessions.value) {
      if (!s.dateKey) continue;
      const arr = map.get(s.dateKey) ?? [];
      arr.push(s);
      map.set(s.dateKey, arr);
    }
    for (const [k, arr] of map.entries())
      map.set(
        k,
        arr.sort((a, b) => a.startAt.getTime() - b.startAt.getTime()),
      );
    return map;
  });

  const calendarEventDays = computed<readonly string[]>(() => {
    const days = regularSessions.value
      .filter(s => s.status === 'scheduled')
      .map(s => {
        const dt = parseApiDateTime(s.start_time);
        return dt ? toDateKey(dt) : '';
      })
      .filter(Boolean);

    return Array.from(new Set(days));
  });

  const todayKey = computed(() => toDateKey(todayStart()));
  const nowTs = (): number => Date.now();

  const todayUpcoming = computed(() =>
    sessions.value
      .filter(
        s =>
          s.status === 'scheduled' &&
          s.dateKey === todayKey.value &&
          s.startAt.getTime() >= nowTs(),
      )
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime()),
  );
  const nearestFuture = computed(() =>
    sessions.value
      .filter(s => s.status === 'scheduled' && s.startAt.getTime() >= nowTs())
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime()),
  );

  const selectedKey = computed(() => toDateKey(selectedDate.value));
  const selectedSessions = computed(() => sessionsByDate.value.get(selectedKey.value) ?? []);

  const defaultSessions = computed(() => {
    const base = todayUpcoming.value;
    if (base.length > 0) return base.slice(0, 2);
    return nearestFuture.value.slice(0, 1);
  });

  const sessionsToShow = computed(() =>
    isInitialDate.value ? defaultSessions.value : selectedSessions.value,
  );
  const sessionsTitle = computed(() =>
    isInitialDate.value
      ? todayUpcoming.value.length > 0
        ? 'занятия сегодня:'
        : 'ближайшее занятие:'
      : 'занятия в выбранную дату:',
  );

  // =========================
  // Slots loading / caching (важно: "loaded" только при успехе)
  // =========================
  const minPage = { month: 1, year: 2020 };
  const maxPage = { month: 12, year: 2030 };

  const slotsByDate = ref<Record<string, SlotsByDateItem>>({});
  const slotsLoadingCount = ref(0);
  const isSlotsLoading = computed(() => slotsLoadingCount.value > 0);

  const SLOT_DEDUP_TTL_MS = 60_000;
  const loadedDays = ref(new Map<string, number>());

  function resetSlotsCache(): void {
    slotsByDate.value = {};
    loadedDays.value.clear();
  }

  function isDayLoaded(key: string): boolean {
    const ts = loadedDays.value.get(key);
    return Boolean(ts) && Date.now() - Number(ts) < SLOT_DEDUP_TTL_MS;
  }

  function markDayLoaded(key: string): void {
    loadedDays.value.set(key, Date.now());
  }

  // =========================
  // API: available-slots (student)
  // =========================
  async function onRequestDaySlots(payload: { dateKey: string }): Promise<void> {
    const dateKey = payload.dateKey;
    if (!dateKey) return;

    const abonementId =
      isStudentRole.value && canAddLesson.value
        ? Number(activeAbonementDto.value?.id ?? 0) || null
        : null;
    if (!abonementId) return;
    if (isDayLoaded(dateKey)) return;

    slotsLoadingCount.value++;

    try {
      const { data, error } = await makeRequestAxios<AvailableSlotsResponse>(
        'GET',
        'regular-sessions/available-slots',
        { date: dateKey, student_abonement_id: abonementId },
        { spinner: false },
      );

      if (error || !data) {
        slotsByDate.value = {
          ...slotsByDate.value,
          [dateKey]: { slots: [], error: String(error || 'Ошибка') },
        };
        return;
      }

      const allSlots: TimeSlot[] = [];
      for (const t of data.teachers ?? []) allSlots.push(...(t.slots ?? []));
      slotsByDate.value = { ...slotsByDate.value, [dateKey]: { slots: allSlots } };

      markDayLoaded(dateKey);
    } finally {
      slotsLoadingCount.value = Math.max(0, slotsLoadingCount.value - 1);
    }
  }

  // =========================
  // Teacher flow: available-slots (teacher)
  // =========================
  async function onRequestDaySlotsTeacher(payload: {
    dateKey: string;
    student_abonement_id: number;
  }): Promise<void> {
    const { dateKey, student_abonement_id } = payload;
    if (!dateKey) return;
    if (isDayLoaded(dateKey)) return;

    slotsLoadingCount.value++;

    try {
      const { data, error } = await makeRequestAxios<AvailableSlotsResponse>(
        'GET',
        'regular-sessions/available-slots',
        { date: dateKey, student_abonement_id },
        { spinner: false },
      );

      if (error || !data) {
        slotsByDate.value = {
          ...slotsByDate.value,
          [dateKey]: { slots: [], error: String(error || 'Ошибка') },
        };
        return;
      }

      const allSlots: TimeSlot[] = [];
      for (const t of data.teachers ?? []) allSlots.push(...(t.slots ?? []));
      slotsByDate.value = { ...slotsByDate.value, [dateKey]: { slots: allSlots } };

      markDayLoaded(dateKey);
    } finally {
      slotsLoadingCount.value = Math.max(0, slotsLoadingCount.value - 1);
    }
  }

  // =========================
  // Create sessions (student/teacher)
  // =========================
  function onAddLesson(): void {
    if (!isTeacherRole.value && !(isStudentRole.value && canAddLesson.value)) return;

    createRemoteError.value = '';
    resetSlotsCache();
    selectedTime.value = '';
    scheduleFlow.value = 'create';
    rescheduleLessonId.value = null;
    selectedLesson.value = null;
    showCreateLessonModal.value = true;
  }

  function onRescheduleClick(): void {
    if (!selectedLesson.value) return;

    createRemoteError.value = '';
    resetSlotsCache();

    scheduleFlow.value = 'reschedule';
    rescheduleLessonId.value = selectedLesson.value.id;

    selectedDate.value = startOfDay(selectedLesson.value.startAt) ?? selectedLesson.value.startAt;
    selectedTime.value = '';

    showLessonActionsModal.value = false;
    showCreateLessonModal.value = true;
  }

  function onCancelLessonClick(): void {
    if (!selectedLesson.value) return;
    showLessonActionsModal.value = false;
    openCancelConfirm(selectedLesson.value, 'cancel');
  }

  async function cancelLessonWithReason(lessonId: string, reason: string): Promise<void> {
    const { data, error } = await makeRequestAxios<CancelRegularLessonResponse>(
      'POST',
      `regular-sessions/${lessonId}/cancel`,
      { reason },
      { spinner: false },
    );

    if (error || !data || data.status !== 'cancelled') {
      throw new Error(String(error || data?.message || 'Не удалось отменить занятие'));
    }
  }

  async function onCancelModalSubmit(payload: {
    mode: 'complete' | 'cancel';
    reason?: string;
    notes?: string | null;
  }): Promise<void> {
    void payload.notes;
    if (payload.mode !== 'cancel') return;

    const target = cancelTarget.value;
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

      sessions.value = sessions.value.filter(x => x.id !== target.id);
      regularSessions.value = regularSessions.value.filter(x => String(x.id) !== target.id);

      resetSlotsCache();
      await Promise.all([fetchSessions(), fetchActiveAbonement({ spinner: false })]);

      rescheduleCreatedPending.value = false;
      closeCancelConfirm();
      showResult(completedIntent === 'reschedule' ? 'lessonRescheduled' : 'lessonCanceled');
      resetScheduleFlow();
    } catch (err) {
      cancelRemoteError.value = err instanceof Error ? err.message : 'Не удалось отменить занятие';
      showCancelConfirm.value = false;
      showResult('genericError');

      if (cancelIntent.value === 'reschedule') {
        void Promise.all([fetchSessions(), fetchActiveAbonement({ spinner: false })]);
        resetScheduleFlow();
        return;
      }

      if (cancelIntent.value === 'cancel') {
        showLessonActionsModal.value = true;
      }
    } finally {
      isCancelLoading.value = false;
    }
  }

  function normalizeStartTimeForApi(start: string): string {
    return start.includes('T') ? start.replace('T', ' ') : start;
  }

  async function onCreateLessonConfirm(payload: {
    dateKey: string;
    start: string;
    end: Date;
  }): Promise<void> {
    void payload.dateKey;
    void payload.end;

    if (isCreateLoading.value) return;

    createRemoteError.value = '';
    isCreateLoading.value = true;

    try {
      const { data, error } = await makeRequestAxios<RegularSessionResponse>(
        'POST',
        'regular-sessions/student',
        { start_time: normalizeStartTimeForApi(payload.start) },
        { spinner: false }, // важно: НЕ глобальный
      );

      if (error || !data) {
        createRemoteError.value = String(error || 'Не удалось создать занятие');
        showResult('genericError');
        return; // модалка остаётся открытой
      }

      if (scheduleFlow.value === 'reschedule' && rescheduleLessonId.value) {
        const target = selectedLesson.value;
        if (!target) {
          createRemoteError.value = 'Не удалось определить занятие для переноса';
          showResult('genericError');
          return;
        }

        rescheduleCreatedPending.value = true;
        showCreateLessonModal.value = false;
        openCancelConfirm(target, 'reschedule');
        return;
      }

      resetSlotsCache();

      // обновляем данные, пока модалка всё ещё открыта (и показывает loading)
      await Promise.all([fetchSessions(), fetchActiveAbonement({ spinner: false })]);

      showCreateLessonModal.value = false; // закрываем в самом конце
      showResult('lessonCreated');
      resetScheduleFlow();
    } finally {
      isCreateLoading.value = false;
    }
  }

  async function onCreateLessonConfirmTeacher(payload: {
    studentId: number;
    dateKey: string;
    start: string;
    end: Date;
  }): Promise<void> {
    void payload.dateKey;
    void payload.end;

    if (isCreateLoading.value) return;

    createRemoteError.value = '';
    isCreateLoading.value = true;

    try {
      const { data, error } = await makeRequestAxios<RegularSessionResponse>(
        'POST',
        'regular-sessions/teacher',
        { student_id: payload.studentId, start_time: normalizeStartTimeForApi(payload.start) },
        { spinner: false },
      );

      if (error || !data) {
        createRemoteError.value = String(error || 'Не удалось создать занятие');
        showResult('genericError');
        return;
      }

      if (scheduleFlow.value === 'reschedule' && rescheduleLessonId.value) {
        const target = selectedLesson.value;
        if (!target) {
          createRemoteError.value = 'Не удалось определить занятие для переноса';
          showResult('genericError');
          return;
        }

        rescheduleCreatedPending.value = true;
        showCreateLessonModal.value = false;
        openCancelConfirm(target, 'reschedule');
        return;
      }

      resetSlotsCache();
      await Promise.all([fetchSessions(), fetchActiveAbonement({ spinner: false })]);

      showCreateLessonModal.value = false;
      showResult('lessonCreated');
      resetScheduleFlow();
    } finally {
      isCreateLoading.value = false;
    }
  }

  // =========================
  // TODO placeholders (оставляем как было)
  // =========================
  async function fetchProgress(): Promise<void> {}
  async function fetchStats(): Promise<void> {}
  async function fetchHomework(): Promise<void> {}

  async function fetchBonusSummary(): Promise<void> {
    isBonusLoading.value = true;
    try {
      const data = await getMyBonusInfo({ page: 1, limit: 1 });
      bonusPoints.value = Number(data.balance) || 0;
    } catch {
      bonusPoints.value = 0;
    } finally {
      isBonusLoading.value = false;
    }
  }

  async function hydrateStudentProfileAvatar(): Promise<void> {
    if (!isStudentRole.value) return;

    const current = authStore.user;
    if (!current) return;
    if (current.avatar && current.full_name) return;

    const { data, error } = await makeRequestAxios<StudentProfileDto[]>(
      'GET',
      'students/studentProfile',
      {},
      { spinner: false },
    );

    if (error || !data?.[0]) return;

    const profile = data[0];
    authStore.setUser({
      ...current,
      full_name: profile.full_name || profile.fullName || current.full_name,
      firstName: profile.firstName || current.firstName,
      lastName: profile.lastName || current.lastName,
      middleName: profile.middleName || current.middleName,
      avatar: profile.avatar || current.avatar || null,
    });
  }

  // =========================
  // Lifecycle
  // =========================
  onMounted(async () => {
    menuStore.startLoading('Загружаем данные…');

    try {
      await Promise.all([
        hydrateStudentProfileAvatar(),
        fetchActiveAbonement({ spinner: false }),
        fetchProgress(),
        fetchStats(),
        fetchHomework(),
        fetchSessions(),
        fetchBonusSummary(),
      ]);
    } finally {
      menuStore.stopLoading();
    }

    // Анимация прогресса — как и была, просто после загрузки
    progressTarget.value = 0;
    requestAnimationFrame(() => {
      progressTarget.value = progress.value.percent;
    });
  });
</script>
