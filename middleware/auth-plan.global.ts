/**
 * @file middleware/auth-plan.global.ts
 * @description
 * Глобальный route middleware Nuxt для контроля доступа ПО РОЛЯМ (UX-ограничение).
 *
 * Приложение работает как SPA (nuxt.config.ts: ssr=false),
 * поэтому middleware выполняется только на клиенте и защищает:
 * - навигацию через router.push / NuxtLink
 * - ручной ввод URL в адресной строке (попытка перехода на закрытые страницы)
 *
 * НЕ защищает API напрямую. Настоящая безопасность должна быть на сервере:
 * - проверка JWT
 * - проверка роли/прав на эндпоинтах
 *
 * ------------------------------------------------------------
 * Роли (источник истины — бек, хранится в authStore.user.role):
 * - admin
 * - assistant
 * - teacher
 * - pre_student
 * - student
 *
 * ------------------------------------------------------------
 * Публичные маршруты:
 * - /auth/** (login, register)
 *
 * ------------------------------------------------------------
 * Таблица разрешённых путей (ALLOWLIST)
 *
 * Обозначения:
 * - EXACT: точное совпадение пути
 * - PREFIX: путь начинается с указанного префикса (нужно для динамических /[id], /[room] и т.д.)
 *
 * Role: admin
 * - EXACT: /videoconference
 * - PREFIX: /videoconference/
 * - EXACT: /chats
 * - PREFIX: /chats/
 * - EXACT: /textbooks
 * - PREFIX: /textbooks/
 * - EXACT: /books
 * - PREFIX: /books/
 *
 * Role: assistant
 * - EXACT: /videoconference
 * - PREFIX: /videoconference/
 *
 * Role: pre_student
 * - EXACT: /demo            (главная для pre_student)
 * - EXACT: /board
 * - PREFIX: /board/
 * - EXACT: /videoconference
 * - PREFIX: /videoconference/
 * - (опционально можно добавить /support если захотите)
 *
 * Role: teacher
 * - ALL pages EXCEPT:
 *   - EXACT: /demo (запрещён)
 *
 * Role: student
 * - ALL pages EXCEPT:
 *   - EXACT: /demo (запрещён)
 *   - EXACT: /textbooks/builder (запрещён)
 *   - PREFIX: /textbooks/builder/
 *
 * ------------------------------------------------------------
 * Поведение:
 * 1) /auth/** всегда доступен (публичный).
 * 2) Если нет token -> редирект на /auth/login?redirect=<to.fullPath>
 *  3) Если token есть, но role неизвестна/не загружена:
 *    - жёстко редиректим на /demo (чтобы не было “утечек” UI до гидрации)
 *    - после гидрации роль появится, и middleware начнёт работать строго по allowlist
 *    - как только role появится (hydration завершится), следующее срабатывание middleware приведёт к строгому правилу.
 * 4) Если роль известна -> строгий allowlist.
 * 5) Если роль пытается открыть запрещённый URL (в том числе вручную) -> редирект на домашнюю страницу роли.
 */

import { defineNuxtRouteMiddleware, navigateTo } from '#app';

const AUTH_PREFIX = '/auth';
const LOGIN_PATH = '/auth/login';

const HOME_PATH = '/';
const DEMO_PATH = '/demo';
const VC_PATH = '/videoconference';
const BOARD_PATH = '/board';
const CHATS_PATH = '/chats';
const TEXTBOOKS_PATH = '/textbooks';
const TEXTBOOKS_BUILDER_PATH = '/textbooks/builder';
const BOOKS_PATH = '/books';

type AppRole = 'admin' | 'assistant' | 'teacher' | 'pre_student' | 'student';

type Rule = { kind: 'exact'; path: string } | { kind: 'prefix'; path: string };

function isAppRole(v: unknown): v is AppRole {
  return (
    v === 'admin' || v === 'assistant' || v === 'teacher' || v === 'pre_student' || v === 'student'
  );
}

/** Домашняя страница по роли. */
function homeByRole(role: AppRole): string {
  if (role === 'pre_student') return DEMO_PATH;
  if (role === 'admin' || role === 'assistant') return VC_PATH;
  return HOME_PATH; // teacher/student
}

/**
 * Правила доступа (ALLOWLIST) для ролей с ограничениями.
 * teacher/student — allowAllExcept (см. отдельный блок ниже).
 */
const ROLE_RULES: Record<'admin' | 'assistant' | 'pre_student', Rule[]> = {
  admin: [
    { kind: 'exact', path: VC_PATH },
    { kind: 'prefix', path: `${VC_PATH}/` },
    { kind: 'exact', path: CHATS_PATH },
    { kind: 'prefix', path: `${CHATS_PATH}/` },
    { kind: 'exact', path: TEXTBOOKS_PATH },
    { kind: 'prefix', path: `${TEXTBOOKS_PATH}/` },
    { kind: 'exact', path: BOOKS_PATH },
    { kind: 'prefix', path: `${BOOKS_PATH}/` },
  ],
  assistant: [
    { kind: 'exact', path: VC_PATH },
    { kind: 'prefix', path: `${VC_PATH}/` },
  ],
  pre_student: [
    { kind: 'exact', path: DEMO_PATH },

    { kind: 'exact', path: BOARD_PATH },
    { kind: 'prefix', path: `${BOARD_PATH}/` },

    { kind: 'exact', path: VC_PATH },
    { kind: 'prefix', path: `${VC_PATH}/` },

    { kind: 'exact', path: '/settings' },
    { kind: 'prefix', path: '/settings/' },
  ],
};

/** Запрещённые страницы для ролей с почти-полным доступом. */
const DENY_FOR_TEACHER: Rule[] = [{ kind: 'exact', path: DEMO_PATH }];
const DENY_FOR_STUDENT: Rule[] = [
  { kind: 'exact', path: DEMO_PATH },
  { kind: 'exact', path: TEXTBOOKS_BUILDER_PATH },
  { kind: 'prefix', path: `${TEXTBOOKS_BUILDER_PATH}/` },
];

/**
 * Совпадение пути с правилом.
 * @param path route.path (без query/hash)
 * @param rule правило exact/prefix
 */
function matchRule(path: string, rule: Rule): boolean {
  if (rule.kind === 'exact') return path === rule.path;
  return path.startsWith(rule.path);
}

/**
 * Проверяет, разрешён ли путь для роли.
 * @param role известная роль приложения
 * @param path route.path
 */
function isAllowedPathForRole(role: AppRole, path: string): boolean {
  // teacher: всё можно, кроме deny-list
  if (role === 'teacher') {
    return !DENY_FOR_TEACHER.some(r => matchRule(path, r));
  }

  // student: всё можно, кроме deny-list
  if (role === 'student') {
    return !DENY_FOR_STUDENT.some(r => matchRule(path, r));
  }

  // роли с жёстким allowlist
  if (role === 'admin' || role === 'assistant' || role === 'pre_student') {
    const rules = ROLE_RULES[role];
    return rules.some(r => matchRule(path, r));
  }

  return false;
}

export default defineNuxtRouteMiddleware(to => {
  const auth = useAuthStore();

  // 1) Публичные страницы /auth/**
  if (to.path.startsWith(AUTH_PREFIX)) return;

  // 2) Нет токена -> логин
  if (!auth.isAuthed) {
    return navigateTo({ path: LOGIN_PATH, query: { redirect: to.fullPath } });
  }

  // 3) Токен есть, но user/role может ещё не быть (persist/hydration)
  const rawRole = auth.user?.role;

  // роль не загружена/битая
  if (!isAppRole(rawRole)) {
    if (to.path === DEMO_PATH) return;

    return navigateTo({
      path: DEMO_PATH,
      query: { redirect: to.fullPath },
    });
  }

  const role = rawRole;

  // 4) "/" приводим к домашней по роли
  if (to.path === HOME_PATH) {
    const home = homeByRole(role);
    if (home !== HOME_PATH) return navigateTo(home);
  }

  // 5) Строгий allowlist
  if (!isAllowedPathForRole(role, to.path)) {
    return navigateTo(homeByRole(role));
  }
});
