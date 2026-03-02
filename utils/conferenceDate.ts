/**
 * utils/conferenceDate.ts
 *
 * Предметные (domain) утилиты для “занятий/конференций”:
 * - форматирование строки интервала занятия для UI
 * - форматирование статуса занятия ("идет/завершилось/отсчёт до начала")
 *
 * Принцип:
 * - Никаких “общих” датовых утилит здесь не держим (это в utils/dateTime.ts).
 * - Здесь только то, что понимает термины “занятие”, “длительность”, “статус”.
 */

import { formatRuDayMonthGenitive, formatRuWeekdayTitle, formatTimeHHmm } from '~/utils/dateTime';
import { formatCountdownRu } from '~/utils/ru';

const MOSCOW_TZ = 'Europe/Moscow';

/**
 * Возвращает смещение таймзоны (ms) для конкретного момента времени.
 * tzOffset = zonedTime - utcTime.
 */
function getTimeZoneOffsetMs(timeZone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  // "Как будто" это UTC-дата из отображения в timeZone
  const asUtcMs = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second),
  );

  return asUtcMs - date.getTime();
}

/**
 * Интерпретирует компоненты Date как "московское стеночное время"
 * (без учета локальной таймзоны пользователя) и возвращает реальный Date-момент (instant).
 *
 * Пример:
 * - startTime = Date(2026-02-24 10:00:00) в любой локальной TZ
 * - трактуем это как "10:00 по Москве"
 * - получаем корректный epoch для 10:00 МСК
 */
function moscowWallTimeToInstant(dateWithMoscowComponents: Date): Date {
  const y = dateWithMoscowComponents.getFullYear();
  const m = dateWithMoscowComponents.getMonth();
  const d = dateWithMoscowComponents.getDate();
  const hh = dateWithMoscowComponents.getHours();
  const mm = dateWithMoscowComponents.getMinutes();
  const ss = dateWithMoscowComponents.getSeconds();

  // 1) делаем "угадайку" как будто это UTC
  const utcGuessMs = Date.UTC(y, m, d, hh, mm, ss);

  // 2) находим смещение Москвы для момента около utcGuess
  const offset1 = getTimeZoneOffsetMs(MOSCOW_TZ, new Date(utcGuessMs));
  let utcMs = utcGuessMs - offset1;

  // 3) второй проход (полезно для DST-зон; Москва сейчас без DST, но это безопасно)
  const offset2 = getTimeZoneOffsetMs(MOSCOW_TZ, new Date(utcMs));
  utcMs = utcGuessMs - offset2;

  return new Date(utcMs);
}

/**
 * Преобразует дату (момент времени) в московский часовой пояс.
 *
 * @param date Дата в любом часовом поясе.
 * @returns Новая Date с компонентами московского времени.
 */
export function toMoscowDate(date: Date): Date {
  const parts = new Intl.DateTimeFormat('ru-RU', {
    timeZone: MOSCOW_TZ,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};

  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }

  return new Date(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second),
  );
}

/**
 * Приводит число к минимальному значению.
 *
 * @param n Входное число.
 * @param min Минимально допустимое значение.
 * @returns n, но не меньше min.
 */
function clampMin(n: number, min: number): number {
  return n < min ? min : n;
}

/**
 * Форматирует дату занятия в виде:
 * "Вторник, 12 января 10:00 - 10:40"
 *
 * @remarks
 * - startTime трактуется как "московское стеночное время" (компоненты Date = МСК),
 *   и НЕ зависит от локального времени пользователя.
 * - durationMinutes < 0 будет приведено к 0.
 *
 * @param startTime Дата/время начала занятия (Date, компоненты которого считаются МСК).
 * @param durationMinutes Длительность занятия в минутах.
 * @returns Строка для UI или '' при невалидных входных данных.
 */
export function formatConferenceDate(startTime: Date | null, durationMinutes: number): string {
  if (!startTime) return '';

  // Ключевое изменение: игнорируем локальную TZ, трактуем компоненты как МСК
  const startInstant = moscowWallTimeToInstant(startTime);

  if (Number.isNaN(startInstant.getTime())) return '';

  const dur = clampMin(Number(durationMinutes) || 0, 0);
  const endInstant = new Date(startInstant.getTime() + dur * 60_000);

  // Форматируем в Москве
  const start = toMoscowDate(startInstant);
  const end = toMoscowDate(endInstant);

  const weekday = formatRuWeekdayTitle(start);
  const dayMonth = formatRuDayMonthGenitive(start);

  const startHHmm = formatTimeHHmm(start);
  const endHHmm = formatTimeHHmm(end);

  return `${weekday}, ${dayMonth} ${startHHmm} - ${endHHmm}`.trim();
}

/**
 * Возвращает статус занятия для UI:
 * - "Занятие идет"          (если now между start и end)
 * - "Занятие завершилось"   (если now >= end)
 * - "…дней …часов …"        (если now < start — обратный отсчёт до начала)
 *
 * @remarks
 * - now можно передать извне (например, из useNow), чтобы не создавать Date() в computed.
 * - durationMinutes < 0 будет приведено к 0.
 *
 * @param startTime Время начала занятия (локальный Date).
 * @param durationMinutes Длительность занятия в минутах.
 * @param now Текущее время (по умолчанию new Date()).
 * @returns Строка статуса или '' при невалидных входных данных.
 */
export function getTimeRemaining(
  startTime: Date | null,
  durationMinutes: number,
  now: Date = new Date(),
): string {
  if (!startTime) return '';

  const start = toMoscowDate(new Date(startTime));

  if (Number.isNaN(start.getTime())) return '';

  const dur = clampMin(Number(durationMinutes) || 0, 0);

  const startMs = start.getTime();
  const endMs = startMs + dur * 60_000;

  const nowMs = toMoscowDate(now).getTime();

  if (nowMs >= startMs && nowMs < endMs) return 'Занятие идет';
  if (nowMs >= endMs) return 'Занятие завершилось';

  return formatCountdownRu(startMs - nowMs);
}
