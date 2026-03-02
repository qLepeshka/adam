<template>
  <div class="w-full">
    <div
      class="relative flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center overflow-hidden rounded-2xl bg-[linear-gradient(144.48deg,#F4F5F7_20.83%,#D6E7F0_103.84%)] px-4 py-6 text-center ring-1 ring-black/5 sm:min-h-[700px] sm:rounded-[35px] sm:px-8 sm:py-10"
    >
      <!-- Decorative layers (non-interactive) -->
      <div class="card-border" />
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_160px_at_18%_12%,rgba(255,255,255,0.55),transparent_70%)]"
      />

      <div class="relative w-full max-w-[760px]">
        <div class="space-y-7 sm:space-y-10">
          <!-- Loading role -->
          <div v-if="uiState === 'loading'" class="mx-auto w-full max-w-[640px] text-center">
            <div class="space-y-2 text-[#1F2330] [text-shadow:0_1px_0_rgba(255,255,255,0.35)]">
              <div class="text-[18px] font-semibold">Загрузка…</div>
              <div class="text-[14px] leading-[1.45] text-black/60">
                Подтягиваем данные аккаунта
              </div>
            </div>
          </div>

          <!-- Error state -->
          <div
            v-else-if="uiState === 'error'"
            class="mx-auto w-full max-w-[640px] rounded-[22px] bg-black/[0.05] p-6 text-left ring-1 ring-black/10 backdrop-blur-sm"
          >
            <div class="text-[16px] font-semibold text-[#1F2330]">
              Не получилось загрузить занятие
            </div>
            <div class="mt-2 text-[14px] leading-[1.45] text-black/60">{{ errorMessage }}</div>
            <div class="mt-6 flex justify-center sm:justify-start">
              <ui-app-button
                preset="black"
                native-type="button"
                :height="54"
                :radius="16"
                :width="240"
                :font-size="16"
                class-name="font-semibold"
                @click="fetchSession"
              >
                Повторить
              </ui-app-button>
            </div>
          </div>

          <!-- Empty state -->
          <div v-else-if="uiState === 'empty'" class="mx-auto w-full max-w-[720px] text-center">
            <div
              class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white/45 text-black/45 ring-1 ring-black/10"
              aria-hidden="true"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="17"
                  rx="3"
                  stroke="currentColor"
                  stroke-width="1.8"
                />
                <path
                  d="M8 2.8v3M16 2.8v3M3 9.5h18"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
              </svg>
            </div>
            <div class="space-y-2 text-[#1F2330] [text-shadow:0_1px_0_rgba(255,255,255,0.35)]">
              <div class="text-[18px] font-semibold">{{ emptyTitle }}</div>
              <div class="text-[14px] leading-[1.45] text-black/60">{{ emptyMessage }}</div>
            </div>
          </div>

          <!-- Blocked state -->
          <div v-else-if="uiState === 'blocked'" class="mx-auto w-full max-w-[720px] text-center">
            <div
              class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white/45 text-black/45 ring-1 ring-black/10"
              aria-hidden="true"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect
                  x="5"
                  y="10"
                  width="14"
                  height="10"
                  rx="2.5"
                  stroke="currentColor"
                  stroke-width="1.8"
                />
                <path
                  d="M8 10V7.6a4 4 0 1 1 8 0V10"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
              </svg>
            </div>
            <div class="space-y-2 text-[#1F2330] [text-shadow:0_1px_0_rgba(255,255,255,0.35)]">
              <div class="text-[18px] font-semibold">Доступ к данному функционалу заблокирован</div>
              <div class="text-[14px] leading-[1.45] text-black/60">
                Обратитесь с этим вопросом в поддержку.
              </div>
            </div>
          </div>

          <!-- Main state -->
          <div v-else class="mx-auto w-full max-w-[720px]">
            <div class="space-y-7 sm:space-y-10">
              <!-- Title: показываем только в main -->
              <div
                class="text-[22px] leading-[1.25] font-bold tracking-[0.01em] text-[#211C37] sm:text-[25px]"
              >
                {{ titleText }}
              </div>

              <!-- Session info -->
              <div
                class="space-y-4 text-[14px] leading-[1.5] text-[#1F2330] [text-shadow:0_1px_0_rgba(255,255,255,0.35)] sm:space-y-5 sm:text-[16px] sm:leading-[1.55]"
              >
                <div
                  class="flex flex-col items-center gap-2 sm:flex-row sm:items-baseline sm:justify-center sm:gap-3"
                >
                  <span class="font-semibold">Начало:</span>
                  <span class="text-center sm:text-left">{{ startLine }}</span>
                </div>

                <!-- Upcoming -->
                <div
                  v-if="statusKind === 'upcoming'"
                  class="flex flex-col items-center gap-2 sm:flex-row sm:items-baseline sm:justify-center sm:gap-3"
                >
                  <div class="flex flex-col items-center sm:flex-row sm:items-baseline sm:gap-1">
                    <span class="shrink-0 font-semibold text-blue-600">Начнется через:</span>
                    <span
                      class="mt-0.5 min-w-[220px] text-center font-mono whitespace-nowrap text-blue-600 tabular-nums sm:mt-0 sm:min-w-[260px] sm:text-left"
                      :title="timeStatusText"
                    >
                      {{ timeStatusText || '—' }}
                    </span>
                  </div>
                </div>

                <!-- Live / Ended -->
                <div
                  v-else
                  class="flex flex-col items-center gap-2 sm:flex-row sm:items-baseline sm:justify-center sm:gap-3"
                >
                  <span class="font-semibold">Статус:</span>
                  <span
                    class="font-semibold"
                    :class="statusKind === 'live' ? 'text-green-700' : 'text-red-700'"
                  >
                    {{ timeStatusText }}
                  </span>
                </div>

                <div
                  class="flex flex-col items-center gap-2 sm:flex-row sm:items-baseline sm:justify-center sm:gap-3"
                >
                  <span class="font-semibold">Идентификатор конференции:</span>
                  <span class="font-mono text-[15px]">{{ sessionLink || '—' }}</span>
                </div>
              </div>

              <!-- Primary action -->
              <div class="flex w-full flex-col items-center gap-3">
                <ui-app-button
                  preset="primary"
                  native-type="button"
                  :height="isMobileViewport ? 52 : 62"
                  :radius="18"
                  :width="isMobileViewport ? undefined : 360"
                  :full-width="isMobileViewport"
                  :font-size="isMobileViewport ? 16 : 18"
                  :px="isMobileViewport ? 18 : 40"
                  class-name="font-bold transition-all duration-200 sm:hover:scale-[1.02]"
                  :disabled="!sessionLink || isJoinDisabled"
                  @click="onJoin"
                >
                  {{ joinButtonText }}
                </ui-app-button>
                <div v-if="!sessionLink" class="text-[12px] text-black/55">
                  Ссылка на конференцию пока не сформирована.
                </div>
                <div v-else-if="isJoinDisabled" class="text-[12px] text-black/55">
                  Подключение недоступно: занятие уже завершилось.
                </div>
              </div>

              <!-- Secondary actions -->
              <div
                v-if="showActions"
                class="flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-6"
              >
                <ui-app-button
                  v-if="canComplete"
                  preset="black"
                  native-type="button"
                  :height="isMobileViewport ? 50 : 62"
                  :radius="18"
                  :width="isMobileViewport ? undefined : 320"
                  :full-width="isMobileViewport"
                  :font-size="isMobileViewport ? 16 : 18"
                  :px="isMobileViewport ? 18 : 40"
                  :disabled="isActionLoading || !sessionId"
                  @click="openAction('complete')"
                >
                  Завершить занятие
                </ui-app-button>
                <ui-app-button
                  v-if="canCancel"
                  preset="black"
                  native-type="button"
                  :height="isMobileViewport ? 50 : 62"
                  :radius="18"
                  :width="isMobileViewport ? undefined : 320"
                  :full-width="isMobileViewport"
                  :font-size="isMobileViewport ? 16 : 18"
                  :px="isMobileViewport ? 18 : 40"
                  :disabled="isActionLoading || !sessionId || statusKind !== 'upcoming'"
                  @click="openAction('cancel')"
                >
                  {{ cancelButtonText }}
                </ui-app-button>
              </div>

              <!-- Action error -->
              <div v-if="actionError" class="text-left text-[13px] text-red-600">
                {{ actionError }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal (complete/cancel) -->
      <modals-regular-modal-reason
        :show="isActionModalOpen"
        :mode="actionModalMode"
        :loading="isActionLoading"
        :error="actionError"
        @cancel="closeAction"
        @submit="onActionSubmit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useIntervalFn, useMediaQuery } from '@vueuse/core';
  import { computed, onBeforeUnmount, ref, watch } from 'vue';

  import { useAccess } from '#imports';
  import { formatConferenceDate, getTimeRemaining, toMoscowDate } from '~/utils/conferenceDate';
  import { parseApiDateTime, todayStart } from '~/utils/dateTime';

  type RegularSessionDto = {
    id: number | string;
    start_time: string;
    duration_minutes?: number | null;
    class_duration?: number | null;
    duration?: number | null;
    session_link?: string | null;
    status: 'scheduled' | 'cancelled' | 'completed' | string;
  };

  type NearSessionResponse = {
    has_upcoming: boolean;
    message?: string;
    session?: RegularSessionDto;
  };

  type ActionMode = 'complete' | 'cancel';
  type UiState = 'main' | 'empty' | 'blocked' | 'error' | 'loading';

  // =========================
  // Deps
  // =========================
  const { makeRequestAxios } = useAxios();
  const router = useRouter();
  const isMobileViewport = useMediaQuery('(max-width: 639px)');
  const { role, isTeacher, isStudent, isStaff, isPreStudent, isAssistant, isAdmin } = useAccess();
  const isDemoRole = computed<boolean>(() => isPreStudent.value || isAssistant.value);

  // =========================
  // Role readiness (важно для pre_student: иногда роль в сторе появляется чуть позже)
  // =========================
  const isRoleReady = computed<boolean>(() => Boolean(role.value));

  // =========================
  // Base state
  // =========================
  const errorMessage = ref('');
  const emptyTitle = ref('Пока нет запланированных занятий');
  const emptyMessage = ref('');
  const isBlocked = ref(false);
  const hasUpcoming = ref(true);

  const session = ref<RegularSessionDto | null>(null);
  const startTime = ref<Date | null>(null);
  const durationMinutes = ref(0);
  const sessionLink = ref('');

  // actions state
  const isActionLoading = ref(false);
  const actionError = ref('');

  // modal state
  const isActionModalOpen = ref(false);
  const actionModalMode = ref<ActionMode>('complete');

  // =========================
  // Text / permissions
  // =========================
  const titleText = computed<string>(() => 'Пожалуйста, ожидайте начала видеоконференции');
  const joinButtonText = computed<string>(() =>
    isTeacher.value ? 'Начать видеоконференцию' : 'Подключиться',
  );

  // teacher/assistant — complete; teacher/student/pre_student/assistant — cancel
  const canCancelByRole = computed<boolean>(
    () => isTeacher.value || isStudent.value || isPreStudent.value || isAssistant.value,
  );
  const canCompleteByRole = computed<boolean>(
    () => isTeacher.value || isAssistant.value || isAdmin.value,
  );
  const cancelButtonText = computed<string>(() =>
    isDemoRole.value ? 'Отменить демо-занятие' : 'Отменить занятие',
  );

  const sessionId = computed<string>(() =>
    session.value?.id != null ? String(session.value.id) : '',
  );

  function extractDurationMinutes(s: RegularSessionDto): number {
    const v = s.duration_minutes ?? s.class_duration ?? s.duration ?? 0;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 60;
  }

  // =========================
  // UI state
  // =========================
  const uiState = computed<UiState>(() => {
    if (!isRoleReady.value) return 'loading';
    if (errorMessage.value) return 'error';
    if (isBlocked.value) return 'blocked';
    if (!hasUpcoming.value) return 'empty';
    return 'main';
  });

  // =========================
  // Time status (utils)
  // =========================
  const now = ref<Date>(toMoscowDate(new Date()));

  const { pause: stopTicker, resume: startTicker } = useIntervalFn(
    () => (now.value = toMoscowDate(new Date())),
    500,
    { immediate: false },
  );

  const timeStatusText = computed<string>(() =>
    getTimeRemaining(startTime.value, durationMinutes.value, now.value),
  );

  const statusKind = computed<'upcoming' | 'live' | 'ended'>(() => {
    const s = timeStatusText.value;
    if (s === 'Занятие идет') return 'live';
    if (s === 'Занятие завершилось') return 'ended';
    return 'upcoming';
  });

  // Join: не даём входить только если занятие "ended"
  const isJoinDisabled = computed<boolean>(() => statusKind.value === 'ended');

  const isScheduledSession = computed<boolean>(() => session.value?.status === 'scheduled');
  const isCompletedSession = computed<boolean>(() => session.value?.status === 'completed');
  const isCancelledSession = computed<boolean>(() => session.value?.status === 'cancelled');
  const canCancelByTime = computed<boolean>(() => {
    const st = startTime.value;
    if (!st) return false;
    const cancelDeadlineTs = st.getTime() - 12 * 60 * 60 * 1000;
    return now.value.getTime() < cancelDeadlineTs;
  });
  const canCancel = computed<boolean>(
    () => canCancelByRole.value && isScheduledSession.value && canCancelByTime.value,
  );
  const canComplete = computed<boolean>(() => {
    if (!canCompleteByRole.value || isCompletedSession.value || isCancelledSession.value)
      return false;
    return statusKind.value === 'live' || statusKind.value === 'ended';
  });
  const showActions = computed<boolean>(() => canComplete.value || canCancel.value);

  const startLine = computed<string>(() =>
    formatConferenceDate(startTime.value, durationMinutes.value),
  );

  watch(
    () => [uiState.value, startTime.value, statusKind.value] as const,
    ([state, st, kind]) => {
      if (state !== 'main' || !st) {
        stopTicker();
        return;
      }
      if (kind === 'upcoming') startTicker();
      else stopTicker();
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    stopTicker();
  });

  // =========================
  // Helpers
  // =========================
  function resetSession(): void {
    session.value = null;
    sessionLink.value = '';
    startTime.value = null;
    durationMinutes.value = 0;
    now.value = new Date();
  }

  function setEmpty(title: string, message: string): void {
    hasUpcoming.value = false;
    emptyTitle.value = title;
    emptyMessage.value = message;
    resetSession();
  }

  function setBlocked(): void {
    isBlocked.value = true;
    hasUpcoming.value = false;
    emptyMessage.value = '';
    resetSession();
  }

  function applySessionToUi(s: RegularSessionDto): void {
    session.value = s;
    sessionLink.value = s.session_link ? String(s.session_link) : '';
    startTime.value = parseApiDateTime(String(s.start_time ?? '')) ?? todayStart();
    durationMinutes.value = extractDurationMinutes(s);
    now.value = new Date();
    hasUpcoming.value = true;
  }

  async function fetchNearSession(
    endpoint: string,
    emptyTitleText: string,
    emptyDefaultMessage: string,
  ): Promise<boolean> {
    const { data, error } = await makeRequestAxios<NearSessionResponse>(
      'GET',
      endpoint,
      undefined,
      { spinner: true, spinnerMessage: 'Загружаем ближайшее занятие…' },
    );
    if (error) throw new Error(String(error));

    if (!data?.has_upcoming || !data.session) {
      setEmpty(emptyTitleText, data?.message || emptyDefaultMessage);
      return false;
    }

    applySessionToUi(data.session);
    return true;
  }

  // =========================
  // Fetch nearest session
  // =========================
  async function fetchSession(): Promise<void> {
    // если роль еще не поднялась — просто ждём (важно: иначе улетим в blocked)
    if (!isRoleReady.value) return;

    errorMessage.value = '';
    actionError.value = '';
    emptyMessage.value = '';
    isBlocked.value = false;
    hasUpcoming.value = true;

    try {
      // pre_student -> meet/near-demo-session
      if (isPreStudent.value) {
        if (import.meta.dev) {
          console.info('[videoconference] pre_student fetch -> GET meet/near-demo-session');
        }
        await fetchNearSession(
          'meet/near-demo-session',
          'Пока занятий нет',
          'Как только преподаватель назначит урок, он появится здесь.',
        );
        return;
      }

      // student -> meet/near-session
      if (isStudent.value) {
        if (import.meta.dev) {
          console.info('[videoconference] student fetch -> GET meet/near-session');
        }
        await fetchNearSession(
          'meet/near-session',
          'Пока занятий нет',
          'Как только преподаватель назначит урок, он появится здесь.',
        );
        return;
      }

      // teacher -> meet/near-session
      if (isTeacher.value) {
        if (import.meta.dev) {
          console.info('[videoconference] teacher fetch -> GET meet/near-session');
        }
        await fetchNearSession(
          'meet/near-session',
          'Пока занятий нет',
          'У вас пока нет уроков в расписании.',
        );
        return;
      }

      // assistant -> meet/near-demo-session
      if (isAssistant.value) {
        if (import.meta.dev) {
          console.info('[videoconference] assistant fetch -> GET meet/near-demo-session');
        }
        await fetchNearSession(
          'meet/near-demo-session',
          'Пока занятий нет',
          'У вас пока нет запланированных демо.',
        );
        return;
      }

      // admin fallback -> meet/near-session
      if (isAdmin.value && isStaff.value) {
        if (import.meta.dev) {
          console.info('[videoconference] admin fetch -> GET meet/near-session');
        }
        await fetchNearSession(
          'meet/near-session',
          'Пока занятий нет',
          'Сейчас в системе нет ближайших занятий.',
        );
        return;
      }

      // unknown role => blocked
      setBlocked();
    } catch (e: unknown) {
      errorMessage.value = e instanceof Error ? e.message : 'Ошибка загрузки';
      hasUpcoming.value = false;
      resetSession();
    }
  }

  function onJoin(): void {
    if (!sessionLink.value || isJoinDisabled.value) return;
    router.push(`/videoconference/${sessionLink.value}`);
  }

  // =========================
  // Modal actions
  // =========================
  function openAction(mode: ActionMode): void {
    if (!sessionId.value) return;
    actionError.value = '';
    actionModalMode.value = mode;
    isActionModalOpen.value = true;
  }

  function closeAction(): void {
    if (isActionLoading.value) return;
    isActionModalOpen.value = false;
  }

  // =========================
  // Actions -> API (from modal submit)
  // =========================
  const COMPLETE_ENDPOINT = (id: string) => `regular-sessions/${id}/complete`;
  const CANCEL_ENDPOINT = (id: string) => `regular-sessions/${id}/cancel`;
  const DEMO_CANCEL_ENDPOINT = (id: string) => `demo/${id}/cancel`;

  async function onActionSubmit(payload: {
    mode: ActionMode;
    notes?: string | null;
    reason?: string;
  }): Promise<void> {
    if (!sessionId.value) return;

    actionError.value = '';
    isActionLoading.value = true;

    try {
      if (payload.mode === 'complete') {
        const { error } = await makeRequestAxios(
          'POST',
          COMPLETE_ENDPOINT(sessionId.value),
          { notes: payload.notes ?? null },
          { spinner: true, spinnerMessage: 'Завершаем занятие…', spinnerDelayMs: 0 },
        );
        if (error) {
          actionError.value = String(error);
          return;
        }
      } else {
        const cancelEndpoint = isDemoRole.value
          ? DEMO_CANCEL_ENDPOINT(sessionId.value)
          : CANCEL_ENDPOINT(sessionId.value);
        const { error } = await makeRequestAxios(
          'POST',
          cancelEndpoint,
          isDemoRole.value ? {} : { reason: payload.reason },
          { spinner: true, spinnerMessage: 'Отменяем занятие…', spinnerDelayMs: 0 },
        );
        if (error) {
          actionError.value = String(error);
          return;
        }
      }

      isActionModalOpen.value = false;
      await fetchSession();
    } finally {
      isActionLoading.value = false;
    }
  }

  // =========================
  // Lifecycle
  // =========================
  // Важно: без watchEffect — чтобы не дергать API много раз из-за реактивных изменений.
  watch(
    () => role.value,
    r => {
      if (!r) return;
      void fetchSession();
    },
    { immediate: true },
  );
</script>
