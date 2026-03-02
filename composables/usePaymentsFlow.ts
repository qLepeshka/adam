/**
 * @file composables/usePaymentsFlow.ts
 * @description
 * Composable для создания платежа и безопасного открытия платежной страницы.
 *
 * Источник истины (бек):
 * - POST /payment/create-payment
 *
 * Особенности:
 * - Safari требует открыть окно синхронно (before await).
 * - Возвращает boolean успеха и управляет UX-флоу.
 */

export type CreatePaymentResponse = {
  Success: boolean;
  PaymentId: string;
  OrderId: string;
  Amount: number; // копейки
  PaymentURL: string;
  RedirectDueDate?: string;
  Message?: string;
  Details?: string;
};

export function usePaymentsFlow() {
  const { makeRequestAxios } = useAxios();

  function isSafariBrowser(): boolean {
    if (typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent;
    return /Safari/.test(ua) && !/Chrome|CriOS|Edg\//.test(ua);
  }

  async function createPaymentAndOpen(args: {
    offerId: number | null;
    abonementId: number | null;
    productName: string;
  }): Promise<boolean> {
    const isSafari = isSafariBrowser();

    // ВАЖНО: без noopener/noreferrer, иначе Safari может оставить about:blank
    const popup =
      isSafari && typeof window !== 'undefined' ? window.open('about:blank', '_blank') : null;

    // можно показать что-то сразу, чтобы вкладка не была пустой
    try {
      popup?.document?.write('<p style="font-family:system-ui">Открываем оплату…</p>');
    } catch {}

    const { data, error } = await makeRequestAxios<CreatePaymentResponse>(
      'POST',
      'payment/create-payment',
      {
        offer_id: args.offerId,
        abonement_id: args.abonementId,
      },
      { spinner: true, spinnerMessage: 'Создаём счёт…' },
    );

    const url = data?.PaymentURL;

    if (error || !data?.Success || !url) {
      if (popup && !popup.closed) popup.close();
      window.alert(String(error || data?.Message || data?.Details || 'Ошибка создания платежа'));
      return false;
    }

    if (isSafari) {
      // replace обычно надёжнее на Safari
      if (popup && !popup.closed) {
        try {
          popup.location.replace(url);
          popup.focus();
          return true;
        } catch {
          // fallback если Safari всё равно заупрямился
          window.location.href = url; // или window.open(url, '_blank')
          return true;
        }
      }

      // если popup заблокирован/не вернулся
      window.open(url, '_blank');
      return true;
    }

    window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  }

  return { createPaymentAndOpen };
}
