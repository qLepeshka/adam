import { defineStore } from 'pinia';

/**
 * @file stores/payment.ts
 * @description
 * Payment store — хранит нормализованный “активный платеж” ТОЛЬКО для UI.
 *
 * ------------------------------------------------------------
 * Источник истины:
 * - GET /payment/active-payments (см. composables/useActivePayment.fetchActivePayment)
 *
 * ------------------------------------------------------------
 * UX-правила:
 * 1) При сетевой ошибке НЕ сбрасываем `payment`, чтобы UI не “мигал”.
 *    - Ошибка обрабатывается в composable: store.markFetched(false, error)
 *
 * 2) При переходе pending -> “нет активного платежа” (has_active_payment=false),
 *    поднимаем событие `pendingFinishedAt`, чтобы UI мог:
 *    - сделать один дополнительный fetch /payment/active-payments,
 *      и (если бек прислал token_update/role) обновить authStore,
 *    - показать модалку результата оплаты,
 *    - выполнить редирект (например, с /demo на /) без перезагрузки.
 *
 * ------------------------------------------------------------
 * ВАЖНО:
 * - Этот store — только состояние UI. Истина — на бэке.
 * - В этом store мы НЕ трогаем authStore и НЕ меняем роль — только поднимаем событие.
 */

/**
 * Нормализованная модель платежа для UI.
 */
export type PaymentNormalized = {
  /** Идентификатор счёта/заказа (order_id на бекенде). */
  orderId: string;
  /** Сумма платежа (в рублях для UI). */
  amount: number;
  /**
   * Статус платежа:
   * - 0 = pending (NEW)
   * - 1 = paid/confirmed (по текущей логике бека)
   */
  status: number;
  /** Дедлайн оплаты (строка, обычно "YYYY-MM-DD HH:mm:ss" или ISO). */
  dueDate: string;
  /** Ссылка на оплату. */
  paymentUrl: string;
  /** Название продукта (абонемент/оффер). */
  productName: string;
};

/**
 * Token update, который бек может вернуть из /payment/active-payments,
 * когда обнаружил, что роль в БД уже student, а в JWT ещё pre_student.
 */
export type TokenUpdate = {
  token: string;
  jitsi_token: string;
};

/**
 * Ответ эндпоинта "активный платеж".
 *
 * Контракт может слегка “плавать” (snake_case/camelCase/поля банка), поэтому:
 * - `payment` хранится как unknown и нормализуется через normalizePayment()
 */
export type ActivePaymentResponse = {
  has_active_payment: boolean;
  payment?: unknown;
  message?: string;

  /** Иногда бек может прислать роль (например, когда роль уже стала student). */
  role?: string;

  /**
   * Потенциальное обновление токена.
   * Пример с бека:
   * token_update: { token: "...", jitsi_token: "..." } | null
   */
  token_update?: TokenUpdate | null | unknown;
};

/**
 * Тип состояния Pinia store.
 */
export type PaymentState = {
  /** Текущий активный платеж (если есть). */
  payment: PaymentNormalized | null;

  /** Timestamp последнего fetch’а (успех/ошибка). */
  lastFetchedAt: number;

  /** Текст последней ошибки (если был запрос). */
  lastError: string;

  /**
   * Событие: “pending платеж завершился” (pending -> нет активного).
   * Обновляется timestamp’ом, чтобы удобно “watch”-ить на фронте.
   */
  pendingFinishedAt: number;

  /** orderId завершившегося pending (для логов/дебага). */
  pendingFinishedOrderId: string;
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function getString(obj: Record<string, unknown>, ...keys: string[]): string {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'string') {
      const s = v.trim();
      if (s) return s;
    }
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  }
  return '';
}

/**
 * Нормализуем сумму к рублям.
 *
 * Эвристика:
 * - если число “слишком большое” (похоже на копейки) — делим на 100.
 */
function normalizeAmountToRub(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;

  // 100_000: нормальный отсекатель для “копеек” при обычных ценах
  if (n >= 100_000) return n / 100;

  return n;
}

/**
 * Нормализует сырые данные платежа (snake_case / camelCase / Tinkoff).
 */
export function normalizePayment(raw: unknown): PaymentNormalized | null {
  if (!isRecord(raw)) return null;

  const orderId = getString(raw, 'order_id', 'orderId', 'OrderId', 'PaymentId');

  const amountRaw = raw.amount ?? raw.Amount;
  const amount = normalizeAmountToRub(amountRaw);

  const statusRaw = raw.status ?? raw.Status;
  const status =
    typeof statusRaw === 'number'
      ? statusRaw
      : typeof statusRaw === 'string'
        ? statusRaw.trim().toUpperCase() === 'NEW'
          ? 0
          : Number(statusRaw) || 0
        : 0;

  const dueDate = getString(raw, 'due_date', 'dueDate', 'RedirectDueDate');
  const paymentUrl = getString(raw, 'payment_url', 'paymentUrl', 'PaymentURL', 'paymentURL');
  const productName = getString(raw, 'product_name', 'productName');

  // Минимальная валидация: нужен хоть один “якорь” для UI
  if (!orderId && !paymentUrl && !dueDate) return null;

  return {
    orderId,
    amount,
    status: Number.isFinite(status) ? status : 0,
    dueDate,
    paymentUrl,
    productName,
  };
}

export const usePaymentStore = defineStore('payment', {
  state: (): PaymentState => ({
    payment: null,
    lastFetchedAt: 0,
    lastError: '',
    pendingFinishedAt: 0,
    pendingFinishedOrderId: '',
  }),

  getters: {
    /** Есть ли вообще “активный платеж” в сторе. */
    hasActivePayment: (s): boolean => s.payment !== null,

    /** Платёж в pending состоянии (status === 0). */
    hasPendingPayment: (s): boolean => s.payment !== null && s.payment.status === 0,

    /** OrderId для UI. */
    orderId: (s): string => s.payment?.orderId ?? '',

    /** Название продукта. */
    productName: (s): string => s.payment?.productName ?? '',

    /** Дедлайн оплаты как строка. */
    dueDateRaw: (s): string => s.payment?.dueDate ?? '',

    /** URL оплаты. */
    paymentUrl: (s): string => s.payment?.paymentUrl ?? '',

    /** Сумма как number (рубли). */
    amountNumber: (s): number => s.payment?.amount ?? 0,
  },

  actions: {
    /**
     * Сбросить событие завершения pending.
     * Нужно, чтобы watch не срабатывал повторно.
     */
    clearPendingFinished(): void {
      this.pendingFinishedAt = 0;
      this.pendingFinishedOrderId = '';
    },

    /**
     * Установить payment из сырого объекта (как пришло с API).
     */
    setFromApi(rawPayment: unknown): void {
      this.payment = normalizePayment(rawPayment);
    },

    /**
     * Применить ответ /payment/active-payments.
     */
    applyActivePaymentResponse(resp: ActivePaymentResponse | null | undefined): void {
      const prev = this.payment;

      if (!resp) {
        // UX: на “пустом” ответе ничего не трогаем
        return;
      }

      if (resp.has_active_payment) {
        if (!resp.payment) return;

        const normalized = normalizePayment(resp.payment);
        if (normalized) this.payment = normalized;
        return;
      }

      // has_active_payment=false => активного платежа нет
      this.payment = null;

      // pending -> none => событие "pending завершился"
      if (prev && prev.status === 0) {
        this.pendingFinishedAt = Date.now();
        this.pendingFinishedOrderId = prev.orderId || '';
      }
    },

    /**
     * Полностью очистить состояние платежа (полезно при logout).
     */
    clear(): void {
      this.payment = null;
      this.lastError = '';
      this.lastFetchedAt = 0;
      this.pendingFinishedAt = 0;
      this.pendingFinishedOrderId = '';
    },

    /**
     * Отметить результат запроса (успех/ошибка).
     */
    markFetched(ok: boolean, errorMessage: unknown = ''): void {
      this.lastFetchedAt = Date.now();
      this.lastError = ok ? '' : String(errorMessage || 'Ошибка');
    },
  },

  persist: true,
});
