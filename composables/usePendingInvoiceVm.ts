/**
 * @file composables/usePendingInvoiceVm.ts
 * @description
 * ViewModel-композабл для отображения активного счета (pending payment).
 *
 * Источник истины (store):
 * - stores/payment.ts (данные приходят из бекенда через /payment/active-payments)
 *
 * Что делает:
 * - Форматирует суммы/даты и таймер ожидания.
 * - Отдает готовые поля для UI без бизнес-логики в компонентах.
 */
import { useNow } from '@vueuse/core';
import { computed } from 'vue';

import { formatRuNumericDate, parseApiDateTime } from '~/utils/dateTime';
import { formatCountdownRu, formatRub } from '~/utils/ru';

/**
 * ViewModel для “плитки счета”.
 * Всё, что нужно UI (шаблону), собираем здесь — компонент остаётся тупым.
 */
export type PendingInvoiceVm = {
  number: string;
  date: string;
  type: string;
  waiting: string;
  amountText: string;
  isExpired: boolean;
  canPay: boolean;
  paymentUrl: string;
};

/**
 * Возвращает ViewModel для отображения активного pending-счёта.
 *
 * - счёт считается “pending”, если store.hasPendingPayment === true
 * - waiting обновляется каждую секунду (useNow)
 * - openPayment() безопасен для SSR (проверяет window)
 */
export function usePendingInvoiceVm() {
  const store = usePaymentStore();
  const now = useNow({ interval: 1000 });

  /** Дата дедлайна как Date (или null если не распарсили). */
  const dueAt = computed<Date | null>(() => {
    const raw = store.dueDateRaw;
    if (!raw) return null;

    const d1 = parseApiDateTime(raw);
    if (d1 && !Number.isNaN(d1.getTime())) return d1;

    const d2 = new Date(raw); // ISO fallback
    if (!Number.isNaN(d2.getTime())) return d2;

    return null;
  });

  /** Сколько миллисекунд осталось до дедлайна (<=0 значит просрочено). */
  const diffMs = computed<number>(() => {
    const d = dueAt.value;
    if (!d) return 0;
    return d.getTime() - now.value.getTime();
  });

  /** Текст ожидания (форматированный countdown), только если есть pending payment. */
  const waiting = computed<string>(() => {
    if (!store.hasPendingPayment) return '';
    return formatCountdownRu(diffMs.value);
  });

  /** Собранный VM для шаблона. */
  const vm = computed<PendingInvoiceVm>(() => {
    const d = dueAt.value;
    const isExpired = store.hasPendingPayment ? diffMs.value <= 0 : false;

    return {
      number: store.orderId,
      date: d ? formatRuNumericDate(d) : '',
      type: store.productName,
      waiting: waiting.value,
      amountText: formatRub(store.amountNumber),
      isExpired,
      canPay: store.hasPendingPayment && !isExpired && Boolean(store.paymentUrl),
      paymentUrl: store.paymentUrl,
    };
  });

  /**
   * Открыть страницу оплаты (если можно).
   * Ничего не делает, если:
   * - нет pending платежа
   * - счёт просрочен
   * - нет paymentUrl
   * - SSR (нет window)
   */
  function openPayment(): void {
    if (!vm.value.canPay) return;
    if (typeof window === 'undefined') return;
    window.open(vm.value.paymentUrl, '_blank', 'noopener,noreferrer');
  }

  return { vm, dueAt, diffMs, waiting, openPayment };
}
