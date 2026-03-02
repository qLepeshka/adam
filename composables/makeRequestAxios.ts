/**
 * @description
 * Унифицированный axios-клиент для запросов к API.
 *
 * Основные задачи:
 * - Выполнять запросы к `${apiServerUrl}/api/v1/${oper}`
 * - Автоматически подставлять `Authorization: Bearer <jwt>` из auth store
 * - Возвращать нормализованный ответ: { data, error, status }
 * - Поддерживать режим моков (пока бек не готов), чтобы потом его отключить без рефакторинга компонентов
 * - (UX) Управлять глобальным спиннером через menuStore:
 *    - отложенный показ (spinnerDelayMs), чтобы не мигал на быстрых запросах
 *    - минимальное время видимости (spinnerMinVisibleMs), чтобы не моргал, если уже успел показаться
 *
 * Важно:
 * - Это НЕ слой безопасности. Любые "планы/права" на фронте — только UX.
 * - Реальная защита всегда на сервере.
 *
 * Примеры использования:
 * ```ts
 * const { makeRequestAxios } = useAxios();
 *
 * // 1) Обычный запрос (глобальный спиннер включится сам с задержкой по умолчанию)
 * const { data, error } = await makeRequestAxios<UserDto>('GET', 'authentication/me');
 *
 * // 2) Отключить глобальный спиннер для фоновых/периодических запросов
 * await makeRequestAxios('GET', 'payment/active-payments', {}, { spinner: false });
 *
 * // 3) Показать сообщение в глобальном спиннере/оверлее
 * await makeRequestAxios('GET', 'demo/available-slots', { date: '2026-02-03', duration: 40 }, {
 *   spinnerMessage: 'Загружаем слоты…',
 * });
 *
 * // 4) Показать глобальный спиннер мгновенно (без задержки)
 * await makeRequestAxios('POST', 'demo/', { start_time: new Date().toISOString(), duration: 40 }, {
 *   spinnerDelayMs: 0,
 * });
 *
 * // 5) Удерживать глобальный спиннер минимум N мс, если он уже успел показаться
 * //    (полезно, чтобы убрать "включился-выключился" при сериях быстрых запросов)
 * await makeRequestAxios('GET', 'demo/available-slots', { date: '2026-02-03', duration: 40 }, {
 *   spinnerDelayMs: 0,
 *   spinnerMinVisibleMs: 400,
 * });
 *
 * // 6) Моки (спиннер тоже может отработать, если не отключать)
 * await makeRequestAxios('GET', 'demo/my-demo', {}, {
 *   mock: true,
 *   mockDelayMs: 300,
 *   mockData: [{ id: 1, status: 'scheduled' }],
 * });
 * ```
 */

import axios, { type AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios';

import { useRouter, useRuntimeConfig } from '#imports';
import { toFriendlyAuthError } from '~/utils/apiErrors';

/** Допустимые HTTP методы. */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

/** Параметры запроса. */
export type RequestParams = Record<string, unknown>;

/** Нормализованный ответ для всех запросов. */
export interface ApiResponse<T> {
  data?: T;
  /** Данные ответа (если запрос успешен). */
  error?: string;
  /** Текстовая ошибка (если запрос неуспешен). */
  status?: number; /** HTTP статус ответа (если известен). */
}

/** Опции выполнения запроса. */
export interface MakeRequestOptions<T> {
  token?: string | null;
  /** JWT токен (если нужно переопределить токен из auth store). */
  headers?: Record<string, string>;
  /** Дополнительные заголовки. */

  mock?: boolean;
  /** Включить мок-режим (вернёт mockData без реального HTTP). */
  mockData?: T;
  /** Данные, которые вернутся в мок-режиме. */
  mockDelayMs?: number;
  /** Задержка мок-ответа (мс), чтобы имитировать сеть. */

  spinner?: boolean;
  /** Управление глобальным спиннером (по умолчанию false). */
  spinnerMessage?: string;
  /** Сообщение для спиннера/оверлея (опционально). */
  spinnerDelayMs?: number; /** Задержка перед показом спиннера (мс), по умолчанию 150. */

  /**
   * Минимальное время показа глобального спиннера (мс).
   *
   * Зачем:
   * - убирает "мигание", если спиннер уже успел появиться, но запрос почти сразу завершился.
   *
   * Как работает:
   * - если спиннер НЕ успел показаться (запрос быстрее delay) — ничего не ждём
   * - если спиннер уже показан — держим его минимум spinnerMinVisibleMs
   */
  spinnerMinVisibleMs?: number;
}

let isUnauthorizedRedirectInProgress = false;

/** Очищает авторизационные данные (UX-реакция на 401/403). */
function clearAuthData(auth: ReturnType<typeof useAuthStore>): void {
  auth.logout();
}

/** Строит URL с query-параметрами корректно (включая спецсимволы). */
function buildUrl(baseUrl: string, params: RequestParams): string {
  const url = new URL(baseUrl);
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    url.searchParams.set(key, String(value));
  });
  return url.toString();
}

/** Извлекает "человеческую" ошибку из AxiosError. */
function extractErrorMessage(err: AxiosError | Error): { message: string; status?: number } {
  if (!axios.isAxiosError(err)) {
    return { message: err.message || 'Произошла ошибка' };
  }

  const status = err.response?.status;
  const friendly = toFriendlyAuthError(err);

  return { message: friendly.message, status };
}

/**
 * Основной composable.
 *
 * @returns Объект с методом makeRequestAxios().
 */
export const useAxios = () => {
  const router = useRouter();
  const auth = useAuthStore();

  // минимальная типизация runtime config, чтобы TS не ругался
  const runtime = useRuntimeConfig() as unknown as {
    public: {
      apiServerUrl: string;
      mockApi?: boolean;
    };
  };

  /**
   * Унифицированный запрос к API.
   *
   * @template T Тип данных ответа.
   * @param method HTTP метод (GET/POST/PUT/DELETE/PATCH).
   * @param oper Операция относительно `/api/v1/` (пример: `authentication/me`).
   * @param params Тело запроса или query параметры (для GET/DELETE).
   * @param options Доп. опции (token/headers/mock/spinner).
   * @returns Нормализованный ответ `{ data, error, status }`.
   */
  const makeRequestAxios = async <T>(
    method: HttpMethod,
    oper: string,
    params?: RequestParams,
    options?: MakeRequestOptions<T>,
  ): Promise<ApiResponse<T>> => {
    if (typeof window === 'undefined') {
      return { error: 'makeRequestAxios доступен только на клиенте' };
    }

    const menuStore = useMenuStore();

    // =========================
    // Spinner (UX)
    // =========================
    const shouldUseSpinner = options?.spinner === true; // default false
    const spinnerMessage = (options?.spinnerMessage ?? '').trim();
    const spinnerDelayMs = Math.max(0, options?.spinnerDelayMs ?? 150);
    const spinnerMinVisibleMs = Math.max(0, options?.spinnerMinVisibleMs ?? 0);

    let spinnerTimer: ReturnType<typeof setTimeout> | null = null;
    let spinnerStarted = false;
    let spinnerShownAtMs: number | null = null;

    const startSpinner = (): void => {
      if (!shouldUseSpinner || spinnerStarted) return;
      spinnerStarted = true;
      spinnerShownAtMs = Date.now();
      // ВАЖНО: menuStore должен быть с loadingCount (startLoading/stopLoading)
      menuStore.startLoading(spinnerMessage);
    };

    const scheduleSpinner = (): void => {
      if (!shouldUseSpinner) return;

      if (spinnerDelayMs === 0) {
        startSpinner();
        return;
      }

      spinnerTimer = setTimeout(() => {
        startSpinner();
      }, spinnerDelayMs);
    };

    const stopSpinner = async (): Promise<void> => {
      if (spinnerTimer) {
        clearTimeout(spinnerTimer);
        spinnerTimer = null;
      }

      if (!spinnerStarted) return;

      // если спиннер успел показаться — удерживаем минимум spinnerMinVisibleMs
      if (spinnerShownAtMs && spinnerMinVisibleMs > 0) {
        const elapsed = Date.now() - spinnerShownAtMs;
        const remain = spinnerMinVisibleMs - elapsed;
        if (remain > 0) await new Promise(r => setTimeout(r, remain));
      }

      menuStore.stopLoading();
      spinnerStarted = false;
      spinnerShownAtMs = null;
    };

    // включаем “отложенный” спиннер ДО любого await, чтобы покрывать и мок, и сеть
    scheduleSpinner();

    try {
      // =========================
      // Mock
      // =========================
      const isMock = Boolean(options?.mock ?? runtime.public.mockApi);
      if (isMock) {
        const delay = options?.mockDelayMs ?? 200;
        if (delay > 0) await new Promise(r => setTimeout(r, delay));
        return { data: options?.mockData, status: 200 };
      }

      // =========================
      // Build request
      // =========================
      const baseUrl = `${runtime.public.apiServerUrl}/api/v1/`;
      let url = `${baseUrl}${oper}`;

      const token = options?.token ?? auth.token;

      const axiosConfig: AxiosRequestConfig = {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          from: 'selfree-web-app',
          ...(options?.headers ?? {}),
        },
      };

      const upper = method.toUpperCase() as HttpMethod;

      // GET/DELETE — params в query
      if ((upper === 'GET' || upper === 'DELETE') && params && Object.keys(params).length > 0) {
        url = buildUrl(url, params);
      }

      // =========================
      // Request
      // =========================
      let response: AxiosResponse<T>;

      if (upper === 'GET') response = await axios.get<T>(url, axiosConfig);
      else if (upper === 'DELETE') response = await axios.delete<T>(url, axiosConfig);
      else if (upper === 'POST') response = await axios.post<T>(url, params ?? {}, axiosConfig);
      else if (upper === 'PUT') response = await axios.put<T>(url, params ?? {}, axiosConfig);
      else response = await axios.patch<T>(url, params ?? {}, axiosConfig);

      return { data: response.data, status: response.status };
    } catch (e: unknown) {
      const err = e as AxiosError | Error;
      const { message, status } = extractErrorMessage(err);

      // Если токен невалиден / истёк (401) или нет прав (403) — чистим сессию на клиенте (UX).
      // Дополнительно делаем редирект на страницу логина, но только если мы НЕ уже на /auth/*,
      // чтобы не создавать лишние router.push и не ловить "спам редиректов" от фоновых запросов.
      if (status === 401 || status === 403) {
        clearAuthData(auth);

        // Важно: если мы уже на странице логина/регистрации, повторный push не нужен.
        // Это защищает от циклов и лишних навигаций при периодических запросах (polling).
        if (
          !router.currentRoute.value.path.startsWith('/auth') &&
          !isUnauthorizedRedirectInProgress
        ) {
          isUnauthorizedRedirectInProgress = true;

          try {
            await router.push({
              path: '/auth/login',
              query: {
                reason: 'session_expired',
                redirect: router.currentRoute.value.fullPath,
              },
            });
          } finally {
            isUnauthorizedRedirectInProgress = false;
          }
        }
      }

      return { error: message, status };
    } finally {
      await stopSpinner();
    }
  };

  return { makeRequestAxios };
};
