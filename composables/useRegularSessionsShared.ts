import { ref } from 'vue';

import { formatTimeHHmm, toDateKey } from '~/utils/dateTime';

/**
 * Общий композабл для регулярных занятий (главная + расписание).
 *
 * Зачем нужен:
 * - Логика форматирования и подписи участника дублировалась на страницах.
 * - Любая правка (дата/время, подписи ролей, бейджи статусов) требовала менять 2 места.
 *
 * Внутри 3 раздела (как единая точка поддержки):
 * 1) Data layer   — маппинг/диапазоны/статусы для списка занятий.
 * 2) Actions layer— общее state-machine ядро для cancel/reschedule UI.
 * 3) Helper layer — форматирование summary, участник, подписи/бейджи.
 *
 * Важно: текущие страницы могут подключать слой поэтапно.
 * Это позволяет не ломать рабочий поток и мигрировать без риска.
 */

export type ViewerRole = 'student' | 'teacher';
export type ParticipantRole = 'student' | 'teacher';
export type RegularSessionStatus = 'scheduled' | 'completed' | 'cancelled';

export type ParticipantMeta = {
  name: string;
  caption: string;
  role: ParticipantRole;
  avatarSrc: string | null;
};

export type SharedRegularSessionDto = {
  id: number;
  start_time: string;
  status: RegularSessionStatus;
  teacher_name?: string;
  teacher_avatar?: string | null;
  student_name?: string;
  student_avatar?: string | null;
  class_type_name?: string;
  duration_minutes?: number;
};

export type SharedSessionViewModel = {
  id: string;
  dateKey: string;
  title: string;
  participantName: string;
  participantCaption: string;
  participantRole: ParticipantRole;
  participantAvatarSrc: string | null;
  time: string;
  durationMinutes: number;
  status: RegularSessionStatus;
  statusLabel: string;
  statusBadgeClass: string;
  startAt: Date;
};

export type SharedActionIntent = 'cancel' | 'reschedule';
export type SharedScheduleFlow = 'create' | 'reschedule';

function capitalizeFirst(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

// ============================================================================
// 3) Helper layer
// ============================================================================

/**
 * Формат summary для сценариев, где известен старт и длительность.
 * Пример: "09:00 - 10:00, Пятница, 27 февраля"
 */
function formatLessonSummaryByStart(startAt: Date, durationMinutes: number): string {
  const endAt = new Date(startAt.getTime() + durationMinutes * 60 * 1000);
  const timeRange = `${formatTimeHHmm(startAt)} - ${formatTimeHHmm(endAt)}`;
  const dateText = capitalizeFirst(
    startAt.toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );
  return `${timeRange}, ${dateText}`;
}

/**
 * Формат summary для сценариев, где уже есть строка диапазона времени и дата дня.
 * Пример входа: "09:00 -\n10:00" + 2026-02-27
 * Пример выхода: "09:00 - 10:00, Пятница, 27 февраля"
 */
function formatLessonSummaryByDateAndRange(date: Date, timeRange: string): string {
  const normalizedRange = timeRange.replace(/\s*\n\s*/g, ' ');
  const dateText = capitalizeFirst(
    date.toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );
  return `${normalizedRange}, ${dateText}`;
}

/**
 * Единый расчёт "кого показываем" в карточках/модалках.
 * viewerRole=student -> показываем преподавателя.
 * viewerRole=teacher -> показываем ученика.
 */
function buildParticipantMeta(params: {
  viewerRole: ViewerRole;
  teacherName?: string | null;
  teacherAvatar?: string | null;
  studentName?: string | null;
  studentAvatar?: string | null;
}): ParticipantMeta {
  const { viewerRole, teacherName, teacherAvatar, studentName, studentAvatar } = params;

  if (viewerRole === 'student') {
    return {
      name: String(teacherName || 'Преподаватель'),
      caption: 'Преподаватель',
      role: 'teacher',
      avatarSrc: teacherAvatar ?? null,
    };
  }

  return {
    name: String(studentName || 'Ученик'),
    caption: 'Ученик',
    role: 'student',
    avatarSrc: studentAvatar ?? null,
  };
}

function getSessionStatusLabelRu(status: RegularSessionStatus): string {
  if (status === 'completed') return 'Проведено';
  if (status === 'cancelled') return 'Отменено';
  return 'Запланировано';
}

function getSessionStatusBadgeClass(status: RegularSessionStatus): string {
  if (status === 'completed') return 'bg-[#E9F8EE] text-[#2C7A4B]';
  if (status === 'cancelled') return 'bg-[#FDEDEE] text-[#B5475A]';
  return 'bg-[#EEF2FF] text-[#4B5FB0]';
}

// ============================================================================
// 1) Data layer
// ============================================================================

function toApiRangeFrom(date: Date): string {
  return `${toDateKey(date)} 00:00:00`;
}

function toApiRangeTo(date: Date): string {
  return `${toDateKey(date)} 23:59:59`;
}

function mapRegularSessionToView(
  session: SharedRegularSessionDto,
  params: {
    viewerRole: ViewerRole;
    parseDate: (value: string) => Date | null;
    defaultDurationMinutes?: number;
  },
): SharedSessionViewModel | null {
  const { viewerRole, parseDate, defaultDurationMinutes = 60 } = params;

  const startAt = parseDate(session.start_time);
  if (!startAt) return null;

  const participant = buildParticipantMeta({
    viewerRole,
    teacherName: session.teacher_name,
    teacherAvatar: session.teacher_avatar,
    studentName: session.student_name,
    studentAvatar: session.student_avatar,
  });

  const durationMinutes = Number(session.duration_minutes || defaultDurationMinutes);

  return {
    id: String(session.id),
    dateKey: toDateKey(startAt),
    title: session.class_type_name ? String(session.class_type_name) : 'Занятие',
    participantName: participant.name,
    participantCaption: participant.caption,
    participantRole: participant.role,
    participantAvatarSrc: participant.avatarSrc,
    time: formatTimeHHmm(startAt),
    durationMinutes,
    status: session.status,
    statusLabel: getSessionStatusLabelRu(session.status),
    statusBadgeClass: getSessionStatusBadgeClass(session.status),
    startAt,
  };
}

function mapRegularSessionsToView(
  sessions: SharedRegularSessionDto[],
  params: {
    viewerRole: ViewerRole;
    parseDate: (value: string) => Date | null;
    defaultDurationMinutes?: number;
  },
): SharedSessionViewModel[] {
  return sessions
    .map(session => mapRegularSessionToView(session, params))
    .filter((item): item is SharedSessionViewModel => Boolean(item));
}

// ============================================================================
// 2) Actions layer
// ============================================================================

/**
 * Базовое, переиспользуемое состояние UI-флоу действий с занятием.
 * Не вызывает API и не знает про конкретные страницы.
 *
 * Поведение специально сделано совместимым с текущей логикой:
 * - rescheduleCreatedPending=true блокирует закрытие reason-модалки
 * - reset() возвращает состояние в дефолт, как на обеих страницах сейчас
 */
function useRegularSessionActionsLayer<TLesson>() {
  const selectedLesson = ref<TLesson | null>(null);

  const showLessonActionsModal = ref(false);
  const showCancelConfirm = ref(false);

  const scheduleFlow = ref<SharedScheduleFlow>('create');
  const rescheduleLessonId = ref<string | number | null>(null);
  const rescheduleCreatedPending = ref(false);

  const cancelIntent = ref<SharedActionIntent>('cancel');
  const cancelTarget = ref<TLesson | null>(null);
  const cancelRemoteError = ref('');

  function openLessonActions(lesson: TLesson): void {
    selectedLesson.value = lesson;
    showLessonActionsModal.value = true;
  }

  function openCancelConfirm(target: TLesson, intent: SharedActionIntent): void {
    cancelTarget.value = target;
    cancelIntent.value = intent;
    cancelRemoteError.value = '';
    showCancelConfirm.value = true;
  }

  function closeCancelConfirm(): { blocked: boolean } {
    if (rescheduleCreatedPending.value) {
      cancelRemoteError.value =
        'Чтобы завершить перенос, укажите причину отмены исходного занятия.';
      showCancelConfirm.value = true;
      return { blocked: true };
    }

    showCancelConfirm.value = false;
    cancelRemoteError.value = '';
    cancelTarget.value = null;
    cancelIntent.value = 'cancel';
    return { blocked: false };
  }

  function beginReschedule(lessonId: string | number): void {
    scheduleFlow.value = 'reschedule';
    rescheduleLessonId.value = lessonId;
    showLessonActionsModal.value = false;
  }

  function markRescheduleCreatedPending(next = true): void {
    rescheduleCreatedPending.value = next;
  }

  function reset(): void {
    selectedLesson.value = null;
    showLessonActionsModal.value = false;
    showCancelConfirm.value = false;

    scheduleFlow.value = 'create';
    rescheduleLessonId.value = null;
    rescheduleCreatedPending.value = false;

    cancelIntent.value = 'cancel';
    cancelTarget.value = null;
    cancelRemoteError.value = '';
  }

  return {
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
    beginReschedule,
    markRescheduleCreatedPending,
    reset,
  };
}

export function useRegularSessionsShared() {
  return {
    // 1) Data layer
    toApiRangeFrom,
    toApiRangeTo,
    mapRegularSessionToView,
    mapRegularSessionsToView,

    // 2) Actions layer
    useRegularSessionActionsLayer,

    // 3) Helper layer
    buildParticipantMeta,
    formatLessonSummaryByStart,
    formatLessonSummaryByDateAndRange,
    getSessionStatusLabelRu,
    getSessionStatusBadgeClass,
  };
}
