import { useIntervalFn } from '@vueuse/core';
import { computed, onBeforeUnmount, onMounted, watch } from 'vue';

import { useAxios } from '#imports';
import type { UserRole } from '~/stores/auth';
import type { ActivePaymentResponse } from '~/stores/payment';

/**
 * @file composables/useActivePayment.ts
 * @description
 * Composable для работы с "активным платежом" и обновлением auth/payment стейта после успешной оплаты.
 *
 * Источник истины (бек):
 * - GET /payment/active-payments
 *
 * Что делает:
 * - Периодически опрашивает бек, чтобы подтянуть статус активного платежа.
 * - При ответе может обновить токены (token_update) и роль пользователя (role).
 * - Держит 2 режима polling:
 *   - slow polling: раз в 60 секунд (включается вручную startPolling()).
 *   - fast polling: раз в 5 секунд, ТОЛЬКО пока paymentStore.hasPendingPayment === true.
 *
 * Почему нужны события focus/visibility:
 * - Браузер душит интервалы в фоне → polling может сработать с задержкой.
 * - Чтобы UI обновлялся сразу после возвращения пользователя во вкладку,
 *   мы дергаем fetchActivePayment() на:
 *   - window focus
 *   - document visibilitychange -> visible
 *
 * Важно про конкурентные запросы:
 * - fetchActivePayment может дергаться из разных источников (interval + focus/visibility + watch).
 * - Используем "последний запрос wins": устаревшие ответы игнорируются.
 */

export type FetchActivePaymentOptions = {
  /**
   * Показывать ли глобальный spinner на время запроса.
   * По умолчанию false.
   */
  spinner?: boolean;
};

type TokenUpdate = { token: string; jitsi_token: string };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function getTokenUpdate(v: unknown): TokenUpdate | null {
  if (!isRecord(v)) return null;

  const token = typeof v.token === 'string' ? v.token : '';
  const jitsi = typeof v.jitsi_token === 'string' ? v.jitsi_token : '';

  if (!token || !jitsi) return null;
  return { token, jitsi_token: jitsi };
}

function normalizeRole(v: unknown): UserRole | null {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return null;

  if (s === 'student') return 'student';
  if (s === 'pre_student') return 'pre_student';
  if (s === 'teacher') return 'teacher';
  if (s === 'assistant') return 'assistant';
  if (s === 'admin') return 'admin';

  return null;
}

export function useActivePayment() {
  const paymentStore = usePaymentStore();
  const authStore = useAuthStore();
  const { makeRequestAxios } = useAxios();

  /**
   * Защита от race-condition:
   * если запрос A стартовал раньше запроса B, но ответил позже —
   * мы игнорируем A и применяем только самый свежий ответ.
   */
  let fetchSeq = 0;

  /**
   * Применяет изменения auth из ответа /payment/active-payments.
   * - Если пришел token_update → обновляем токены.
   * - Если пришла валидная role → обновляем роль пользователя.
   *
   * Важно:
   * - Не "додумываем" роль, если бек её не прислал.
   * - Роль меняем только если authStore.user уже есть.
   */
  function applyAuthUpdateFromActivePayment(resp: ActivePaymentResponse | null | undefined): void {
    if (!resp) return;

    const tu = getTokenUpdate(resp.token_update);
    if (tu) {
      authStore.setTokens(tu.token, tu.jitsi_token);
    }

    const roleFromResp = normalizeRole(resp.role);
    if (roleFromResp && authStore.user && authStore.user.role !== roleFromResp) {
      authStore.setUser({ ...authStore.user, role: roleFromResp });
    }
  }

  /**
   * Тянет актуальный статус активных платежей с бэка и синхронизирует стейты:
   * - authStore: токены/роль (если пришли в ответе)
   * - paymentStore: applyActivePaymentResponse + markFetched
   */
  async function fetchActivePayment(opts: FetchActivePaymentOptions = {}): Promise<void> {
    const seq = ++fetchSeq;

    const { data, error } = await makeRequestAxios<ActivePaymentResponse>(
      'GET',
      'payment/active-payments',
      {},
      { spinner: opts.spinner === true },
    );

    // устаревший ответ — игнорируем
    if (seq !== fetchSeq) return;

    if (error) {
      paymentStore.markFetched(false, error);
      return;
    }

    applyAuthUpdateFromActivePayment(data);
    paymentStore.applyActivePaymentResponse(data);
    paymentStore.markFetched(true);
  }

  // ---------- slow polling (60s), включается вручную ----------
  const slow = useIntervalFn(() => void fetchActivePayment({ spinner: false }), 60_000, {
    immediate: false,
  });

  // локальный флаг (не глобальный!), чтобы разные инстансы composable не конфликтовали
  let slowPollingStarted = false;

  /**
   * Включает slow polling (раз в 60 секунд).
   * Если уже включён — ничего не делает.
   */
  function startPolling(): void {
    if (slowPollingStarted) return;
    slowPollingStarted = true;
    slow.resume();
  }

  /**
   * Выключает slow polling.
   * Fast polling управляется отдельно (watch(isPending)).
   */
  function stopPolling(): void {
    slowPollingStarted = false;
    slow.pause();
  }

  // ---------- fast polling (5s) ONLY while pending ----------
  const isPending = computed(() => paymentStore.hasPendingPayment);

  const fast = useIntervalFn(() => void fetchActivePayment({ spinner: false }), 5_000, {
    immediate: false,
  });

  function startFast(): void {
    fast.resume();
  }

  function stopFast(): void {
    fast.pause();
  }

  watch(
    isPending,
    pending => {
      if (pending) {
        // сразу дернем, чтобы не ждать 5 сек
        void fetchActivePayment({ spinner: false });
        startFast();
        return;
      }
      stopFast();
    },
    { immediate: true },
  );

  // ---------- instant refresh on focus/visibility ----------
  function onReturnToTab(): void {
    void fetchActivePayment({ spinner: false });
  }

  function onVisibilityChange(): void {
    if (document.visibilityState === 'visible') onReturnToTab();
  }

  onMounted(() => {
    window.addEventListener('focus', onReturnToTab);
    document.addEventListener('visibilitychange', onVisibilityChange);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('focus', onReturnToTab);
    document.removeEventListener('visibilitychange', onVisibilityChange);

    // на всякий случай гасим интервалы этого инстанса
    slow.pause();
    fast.pause();
  });

  return {
    fetchActivePayment,

    // slow polling control
    startPolling,
    stopPolling,

    // stores
    paymentStore,
  };
}
