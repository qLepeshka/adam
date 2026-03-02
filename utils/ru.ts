/**
 * utils/ru.ts
 *
 * Русскоязычные утилиты форматирования (склонения, деньги, обратный отсчёт).
 *
 * Принципы:
 * - Функции чистые и безопасные: не бросают исключения.
 * - На невалидных входах возвращают безопасный результат.
 */

export type RuPluralForms = [one: string, few: string, many: string];

/**
 * Возвращает корректную форму слова в зависимости от числа (русское склонение).
 *
 * @example
 * pluralRu(1, ['день','дня','дней']) -> 'день'
 * pluralRu(2, ['день','дня','дней']) -> 'дня'
 * pluralRu(5, ['день','дня','дней']) -> 'дней'
 *
 * @param n Число (допускаются любые значения; будет приведено к целому по модулю).
 * @param forms Три формы: [one, few, many] — например ["минута","минуты","минут"].
 * @returns Подходящая форма слова.
 */
export function pluralRu(n: number, forms: RuPluralForms): string {
  const num = Number.isFinite(n) ? Math.abs(Math.trunc(n)) : 0;

  const lastTwo = num % 100;
  const lastOne = num % 10;

  if (lastTwo >= 11 && lastTwo <= 14) return forms[2];
  if (lastOne === 1) return forms[0];
  if (lastOne >= 2 && lastOne <= 4) return forms[1];
  return forms[2];
}

/**
 * Форматирует обратный отсчёт на русском: дни/часы/минуты/секунды.
 *
 * Поведение:
 * - diffMs <= 0 -> "Время истекло"
 * - diffMs не число -> ''
 * - иначе -> "1 день 2 часа 3 минуты 4 секунды" (с корректными склонениями)
 *
 * @param diffMs Разница в миллисекундах (обычно targetMs - nowMs).
 * @returns Человекочитаемая строка отсчёта.
 */
export function formatCountdownRu(diffMs: number): string {
  if (!Number.isFinite(diffMs)) return '';
  if (diffMs <= 0) return 'Время истекло';

  const totalSec = Math.floor(diffMs / 1000);

  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const parts: string[] = [];

  if (days > 0) parts.push(`${days} ${pluralRu(days, ['день', 'дня', 'дней'])}`);
  if (hours > 0) parts.push(`${hours} ${pluralRu(hours, ['час', 'часа', 'часов'])}`);
  if (minutes > 0) parts.push(`${minutes} ${pluralRu(minutes, ['минута', 'минуты', 'минут'])}`);

  // Секунды показываем всегда, если всё остальное = 0,
  // иначе — только если seconds > 0.
  if (seconds > 0 || parts.length === 0) {
    parts.push(`${seconds} ${pluralRu(seconds, ['секунда', 'секунды', 'секунд'])}`);
  }

  return parts.join(' ');
}

/**
 * Форматирует сумму в рублях (или другой валюте) с пробелами по тысячам.
 *
 * @example
 * formatRub(24243) -> "24 243 ₽"
 * formatRub(1000.4) -> "1 000 ₽"
 *
 * @param amount Сумма (будет округлена до целого).
 * @param suffix Суффикс валюты, по умолчанию "₽".
 * @returns Строка суммы с разделением тысяч пробелом.
 */
export function formatRub(amount: number, suffix: string = '₽'): string {
  const n = Number(amount);
  const safe = Number.isFinite(n) ? Math.round(n) : 0;
  const spaced = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${spaced} ${suffix}`.trim();
}
