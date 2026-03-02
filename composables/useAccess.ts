/**
 * @file composables/useAccess.ts
 * @description
 * Composable для проверки доступа к функциям/разделам приложения ПО РОЛЯМ.
 *
 * Роли в системе:
 * - admin
 * - assistant
 * - teacher
 * - pre_student
 * - student
 *
 * Назначение:
 * - Дать единый API для UI: canAccess(feature), getFeatureState(feature)
 * - Централизовать правила доступа для меню/страниц/кнопок
 * - Упростить блокировки в Sidebar и guards на действия
 *
 * Правила (UX) — ДОЛЖНЫ совпадать с middleware/auth-plan.global.ts:
 * - teacher: доступ ко всем разделам, кроме /demo (страница demo запрещена)
 * - student: доступ ко всем разделам, кроме /demo и конструктора учебников
 * - admin: доступ к видеоконференции, чатам и учебникам (список/конструктор/просмотр)
 * - assistant: доступ только к видеоконференции (/videoconference)
 * - pre_student: доступ только к:
 *   - Главная (demo) -> /demo
 *   - Видеоконференция -> /videoconference
 *   - Доска -> /board
 *   - Настройки -> /settings
 *
 * Примечание:
 * - Middleware дополнительно обрабатывает случай, когда token есть, а role ещё не поднялась
 *   (persist/hydration): там есть отдельная логика редиректов.
 *
 * Важно про безопасность:
 * - Эти проверки — только UX (фронт).
 * - Реальная защита должна быть на сервере (роль/права по токену/БД).
 */

import { computed } from 'vue';

import { useRoute, useRouter } from '#imports';

/** Ключи разделов (синхронизируй с NavKey в Sidebar). */
export type FeatureKey =
  | 'home'
  | 'demo'
  | 'schedule'
  | 'homework'
  | 'balance'
  | 'dictionaries'
  | 'bonuses'
  | 'materials'
  | 'videoconference'
  | 'board'
  | 'chats'
  | 'support'
  | 'textbook'
  | 'books'
  | 'settings';

/** Роли приложения */
export type AppRole = 'admin' | 'assistant' | 'teacher' | 'pre_student' | 'student';

/** Состояние доступа к фиче. */
export type FeatureState = {
  allowed: boolean; /** Разрешено ли пользоваться фичей. */
  locked: boolean; /** Заблокировано ли (синоним !allowed). */
  reason: string | null; /** Причина блокировки (tooltip/alert). */
  upgradePath: string; /** Куда вести пользователя, если нужно “повысить доступ”. */
};

/** Composable доступа по ролям. */
export function useAccess() {
  const auth = useAuthStore();
  const router = useRouter();
  const route = useRoute();

  const role = computed<AppRole | null>(() => {
    const r = auth.user?.role;
    if (
      r === 'admin' ||
      r === 'assistant' ||
      r === 'teacher' ||
      r === 'pre_student' ||
      r === 'student'
    )
      return r;
    return null;
  });

  const isTeacher = computed<boolean>(() => role.value === 'teacher');
  const isStudent = computed<boolean>(() => role.value === 'student');
  const isPreStudent = computed<boolean>(() => role.value === 'pre_student');
  const isAdmin = computed<boolean>(() => role.value === 'admin');
  const isAssistant = computed<boolean>(() => role.value === 'assistant');
  const isStaff = computed<boolean>(() => isAdmin.value || isAssistant.value);

  /**
   * Путь “куда редиректить”, если доступ запрещён (настройки/апгрейд).
   * ВАЖНО:
   * - по текущей модели приложения "закрыто" означает "нельзя", поэтому по умолчанию редиректим ДОМОЙ по роли
   * - но upgradePath оставляем как справочную ссылку для UI (например, если захотите делать CTA “перейти в настройки”)
   */
  const upgradePath = '/settings';

  /** Домашний путь по роли (как в middleware). */
  function homePathByRole(r: AppRole): string {
    if (r === 'pre_student') return '/demo';
    if (r === 'admin' || r === 'assistant') return '/videoconference';
    return '/';
  }

  /**
   * Карта правил по ролям.
   * - allowAll  => всегда доступно
   * - allowOnly => доступно только перечисленное
   * - deny      => запрещено перечисленное (остальное доступно)
   */
  const ROLE_RULES: Record<
    AppRole,
    { allowAll?: boolean; allowOnly?: Set<FeatureKey>; deny?: Set<FeatureKey> }
  > = {
    teacher: { allowAll: true, deny: new Set<FeatureKey>(['demo']) },
    student: { allowAll: true, deny: new Set<FeatureKey>(['demo', 'books']) },
    pre_student: {
      allowOnly: new Set<FeatureKey>([
        'home', // "Главная" = /demo (важно: homeHref решается в Sidebar)
        'videoconference',
        'board',
        'settings',
      ]),
    },
    admin: { allowOnly: new Set<FeatureKey>(['videoconference', 'chats', 'textbook', 'books']) },
    assistant: {
      allowOnly: new Set<FeatureKey>(['videoconference']),
    },
  };

  /** Возвращает человекочитаемую причину запрета. */
  function reasonByRole(_feature: FeatureKey): string {
    if (isAssistant.value) return 'Доступно только для раздела «Видеоконференция»';
    if (isAdmin.value) {
      return 'Доступно только для «Видеоконференции», «Чатов» и разделов учебников';
    }
    if (isPreStudent.value) return 'Доступно после покупки абонемента';
    return 'Недоступно для вашей роли';
  }

  /** Проверка доступа к разделу/фиче. */
  function canAccess(feature: FeatureKey): boolean {
    const r = role.value;

    if (!r) return false;

    // teacher/student: всё можно (исключения страниц обрабатывает middleware)
    const rules = ROLE_RULES[r];

    if (rules.deny?.has(feature)) return false;

    if (rules.allowAll) return true;

    if (rules.allowOnly) return rules.allowOnly.has(feature);

    return false;
  }

  /** Расширенное состояние для UI (lock + причина). */
  function getFeatureState(feature: FeatureKey): FeatureState {
    const allowed = canAccess(feature);
    const locked = !allowed;

    return {
      allowed,
      locked,
      reason: locked ? reasonByRole(feature) : null,
      upgradePath,
    };
  }

  /**
   * Редирект при запрете доступа.
   * По текущему требованию (“нельзя даже руками через URL”) — редиректим на домашнюю страницу роли.
   * Если роль ещё не поднялась (persist/hydration) — редиректим на /demo (как в middleware).
   */
  async function redirectToUpgrade(redirectTo?: string): Promise<void> {
    const _target = redirectTo ?? route.fullPath;
    const r = role.value;

    // роль ещё не поднялась: ведём на /demo (жёсткий safe экран до гидрации)
    if (!r) {
      await router.push('/demo'); // ✅ без redirect до гидрации
      return;
    }

    await router.push(homePathByRole(r));
  }

  /**
   * Guard для кликов/действий:
   * - если доступ есть -> выполняем onAllowed (если передан)
   * - если нет -> редиректим (см. redirectToUpgrade) и возвращаем false
   */
  async function guardFeature(
    feature: FeatureKey /** Ключ раздела/фичи. */,
    onAllowed?: () => void | Promise<void> /** Действие при разрешённом доступе. */,
    redirectTo?: string /** Куда хотел попасть (для query.redirect). */,
  ): Promise<boolean> {
    if (canAccess(feature)) {
      if (onAllowed) await onAllowed();
      return true;
    }

    await redirectToUpgrade(redirectTo);
    return false;
  }

  return {
    role,
    isTeacher,
    isStudent,
    isPreStudent,
    isAdmin,
    isAssistant,
    isStaff,
    canAccess,
    getFeatureState,
    redirectToUpgrade,
    guardFeature,
  };
}
