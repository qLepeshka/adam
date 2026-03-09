import { defineStore } from 'pinia';

import type {GrammarResult} from '~/types/test';

/**
 * @file stores/auth.ts
 * @description
 * Auth store (ТОЛЬКО под реальный бекенд).
 *
 * ------------------------------------------------------------
 * Источник истины:
 * - login: возвращает token, jitsiToken, user (включая роль)
 * - далее в приложении роль/токены могут обновиться после оплаты:
 *   через GET /payment/active-payments (см. composables/useActivePayment)
 *   когда бек вернул `token_update` и/или `role`.
 *
 * ------------------------------------------------------------
 * Роли в системе (источник истины — бек):
 * - admin
 * - assistant
 * - teacher
 * - pre_student
 * - student
 * ------------------------------------------------------------
 * Связь с middleware:
 * - Глобальный middleware: middleware/auth-plan.global.ts
 * - Именно middleware реализует “закрытие роутов руками через URL” (SPA, ssr=false).
 *
 * Правила доступа (по текущему middleware):
 *
 * 0) Публичные маршруты:
 * - /auth/** (login, register) доступны всегда.
 *
 * 1) Если нет token:
 * - редирект на /auth/login?redirect=<to.fullPath>
 *
 * 2) Если token есть, но роль ещё не загружена/битая (persist/hydration не поднял user):
 * - жёсткий редирект на /demo?redirect=<to.fullPath>
 *   (после гидрации, когда роль появится, middleware применит строгие правила ниже)
 *
 * 3) Если роль известна:
 *
 * - admin / assistant:
 *   Разрешено только:
 *   - /videoconference
 *   - /videoconference/**
 *   Любой другой путь -> редирект на /videoconference
 *
 * - pre_student:
 *   Разрешено:
 *   - /demo                (домашняя)
 *   - /board
 *   - /board/**
 *   - /videoconference
 *   - /videoconference/**
 *   - /settings
 *   - /settings/**
 *   Любой другой путь -> редирект на /demo
 *   Также: "/" -> "/demo"
 *
 * - teacher:
 *   Разрешено ВСЁ, кроме:
 *   - /demo (запрещён)
 *   "/" остаётся "/"
 *
 * - student:
 *   Разрешено ВСЁ, кроме:
 *   - /demo (запрещён)
 *   "/" остаётся "/"
 * ------------------------------------------------------------
 * Важно про безопасность:
 * - Store НЕ является защитой. Это только состояние клиента и UX.
 * - Настоящая защита должна быть на сервере (JWT/роль/права на эндпоинтах).
 *
 * ------------------------------------------------------------
 * Persist:
 * - persist: true сохраняет token/tokenJitsi/user между перезагрузками.
 */

export type UserRole = 'admin' | 'assistant' | 'teacher' | 'pre_student' | 'student';

export type UserData = {
  id: number;
  role: UserRole;
  full_name?: string;
  email?: string;
  phone: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  age?: number;
  avatar?: string | null;
  grammarResult?: GrammarResult;
};

export type AuthPayload = {
  token: string;
  tokenJitsi: string;
  user: UserData;
};
export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
    tokenJitsi: null as string | null,
    user: null as UserData | null,
    avatarRefreshKey: 0,
  }),

  getters: {
    isAuthed: (state): boolean => Boolean(state.token),
    role: (state): UserRole | null => state.user?.role ?? null,
  },

  actions: {
    /**
     * Установить авторизацию после успешного login.
     */
    setAuth(payload: AuthPayload): void {
      this.token = payload.token;
      this.tokenJitsi = payload.tokenJitsi;
      this.user = payload.user;
    },

    /**
     * Обновить только user (например, если бек поменял роль).
     */
    setUser(user: UserData | null): void {
      this.user = user;
    },

    bumpAvatarRefreshKey(next?: number): void {
      this.avatarRefreshKey = typeof next === 'number' ? next : Date.now();
    },

    /**
     * Обновить токены отдельно.
     * Используется, когда /payment/active-payments вернул token_update.
     */
    setTokens(token: string | null, tokenJitsi: string | null): void {
      this.token = token;
      this.tokenJitsi = tokenJitsi;
    },

    /**
     * Полный выход.
     */
    logout(): void {
      this.token = null;
      this.tokenJitsi = null;
      this.user = null;
    },
  },

  persist: true,
});
