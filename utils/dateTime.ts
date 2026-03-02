/**
 * utils/dateTime.ts
 * Единые утилиты дат/времени для UI и работы с данными.
 *
 * Принципы:
 * - Все функции безопасны: не падают, на невалидных входах возвращают null/''/false.
 * - Для UI используем русскую локаль и понятные форматы.
 * - Для сравнения дат всегда используем "start of day" (00:00:00).
 * - Для ключей используем стабильный формат YYYY-MM-DD (локальная дата).
 */

/**
 * Поддерживаемые форматы для `formatRuDateTime`.
 */
export type RuDateTimeFormat =
  | 'dd.mm.yyyy'
  | 'dd.mm.yyyy-hh:mm'
  | 'time-hh:mm'
  | 'month-year'
  | 'long-ru'
  | 'long-ru-with-time';

/**
 * Опции для `formatRuDateTime`.
 */
export interface FormatRuDateTimeOptions {
  /**
   * Формат вывода.
   * @defaultValue 'dd.mm.yyyy'
   */
  format?: RuDateTimeFormat;
  /**
   * Использовать UTC-геттеры при форматировании.
   * @defaultValue false
   */
  utc?: boolean;
  /**
   * Падеж/регистр месяца в форматах, где он присутствует.
   *
   * @remarks
   * - 'lower' — строчный месяц (например "май")
   * - 'title' — Title Case (например "Май")
   * - 'auto' — как 'title' (оставлено для совместимости/читаемости)
   *
   * @defaultValue 'auto'
   */
  monthCase?: 'lower' | 'title' | 'auto';
}

/**
 * Доп. опции для UI-заголовков.
 */
export interface RuUiDateOptions {
  /**
   * Делать ли месяц в Title Case (где применимо).
   * @defaultValue false
   */
  capitalizeMonth?: boolean;
  /**
   * Делать ли день недели в Title Case.
   * @defaultValue true
   */
  capitalizeWeekday?: boolean;
}

/**
 * Русские месяцы (родительный падеж): "января", "февраля", ...
 * Используются для форматов вида "13 января".
 */
const RU_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const;

/**
 * Русские месяцы (именительный падеж): "январь", "февраль", ...
 * Используются для форматов вида "Январь 2026".
 */
const RU_MONTHS_NOMINATIVE = [
  'январь',
  'февраль',
  'март',
  'апрель',
  'май',
  'июнь',
  'июль',
  'август',
  'сентябрь',
  'октябрь',
  'ноябрь',
  'декабрь',
] as const;

/**
 * Дополняет число ведущим нулём до 2 знаков.
 *
 * @param n Число.
 * @returns Двухсимвольная строка (например "03").
 */
function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Делает Title Case: первая буква заглавная.
 *
 * @param s Входная строка.
 * @returns Строка с заглавной первой буквой или ''.
 */
function toTitleCase(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

/**
 * Проверяет валидность Date.
 *
 * @param d Date.
 * @returns true если дата валидна.
 */
function isValidDate(d: Date): boolean {
  return !Number.isNaN(d.getTime());
}

/**
 * Форматирует название дня недели по-русски в Title Case.
 *
 * @example
 * formatRuWeekdayTitle(new Date(2026, 0, 13)) -> "Вторник"
 *
 * @param date Валидный Date (локальное время).
 * @returns Название дня недели или '' если date невалидная.
 */
export function formatRuWeekdayTitle(date: Date): string {
  if (!isValidDate(date)) return '';
  const weekdayRaw = new Intl.DateTimeFormat('ru-RU', { weekday: 'long' }).format(date);
  return toTitleCase(weekdayRaw);
}

/**
 * Форматирует "день + месяц" по-русски (месяц в родительном падеже).
 *
 * @example
 * formatRuDayMonthGenitive(new Date(2026, 0, 13)) -> "13 января"
 *
 * @param date Валидный Date (локальное время).
 * @returns Строка "D <месяц>" или '' если date невалидная.
 */
export function formatRuDayMonthGenitive(date: Date): string {
  if (!isValidDate(date)) return '';
  const day = new Intl.DateTimeFormat('ru-RU', { day: 'numeric' }).format(date);
  const month = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(date);
  return `${day} ${month}`.trim();
}

/**
 * Парсит дату/время из API:
 * - ISO: "2026-02-04T15:00:00.000Z" / "2026-02-04T15:00:00"
 * - legacy: "2026-02-04 15:00:00"
 *
 * @remarks
 * ⚠️ Особенность текущего backend-контракта для чата:
 * - ISO, заканчивающийся на "Z", трактуем как *локальное время, ошибочно помеченное как UTC*.
 *   Иначе браузер сделает UTC->local конверсию и время "уедет" на +/− timezone.
 *
 * @param src Строка даты/времени.
 * @returns Date или null, если не распарсилось.
 */
export function parseApiDateTime(src?: string | null): Date | null {
  const s = String(src ?? '').trim();
  if (!s) return null;

  // 1) ISO с timezone (Z или +hh:mm / -hh:mm)
  if (/^\d{4}-\d{2}-\d{2}T/.test(s) && /([zZ]|[+-]\d{2}:\d{2})$/.test(s)) {
    // 1a) "...Z" → считаем как локальное время, ошибочно помеченное UTC
    const mz = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.(\d{1,3}))?[zZ]$/.exec(s);

    if (mz) {
      const [, yy, mm, dd, hh, mi, ss, ms] = mz;

      const d = new Date(
        Number(yy),
        Number(mm) - 1,
        Number(dd),
        Number(hh),
        Number(mi),
        Number(ss ?? 0),
        Number((ms ?? '0').padEnd(3, '0')),
      );

      return isValidDate(d) ? d : null;
    }

    // 1b) "+hh:mm/-hh:mm" → timezone задан явно, доверяем стандартному парсеру
    const d = new Date(s);
    return isValidDate(d) ? d : null;
  }

  // 2) "YYYY-MM-DD HH:mm:ss" или "YYYY-MM-DDTHH:mm:ss" (или без секунд)
  // СЧИТАЕМ ЭТО ЛОКАЛЬНЫМ ВРЕМЕНЕМ (никаких UTC-конверсий)
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/.exec(s);

  if (m) {
    const [, yy, mm, dd, hh, mi, ss] = m;

    const d = new Date(
      Number(yy),
      Number(mm) - 1,
      Number(dd),
      Number(hh),
      Number(mi),
      Number(ss ?? 0),
      0,
    );

    return isValidDate(d) ? d : null;
  }

  // 3) Fallback
  const d = new Date(s);
  return isValidDate(d) ? d : null;
}

/**
 * Форматирует Date в "YYYY-MM-DD HH:mm:ss" (локальное время пользователя).
 *
 * @param d Валидный Date.
 * @returns Строка даты/времени для API.
 */
export function toApiDateTimeLocal(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(
    d.getHours(),
  )}:${pad2(d.getMinutes())}:00`;
}

/**
 * Safely parses an ISO date string into a Date.
 *
 * @remarks
 * - "YYYY-MM-DD" парсится как локальная дата (без UTC-сдвига).
 *
 * @param value ISO-строка.
 * @returns Date или null на невалидном вводе.
 */
export function parseIsoDate(value: string | null | undefined): Date | null {
  const s = String(value ?? '').trim();
  if (!s) return null;

  // "YYYY-MM-DD" парсим как локальную дату, а не UTC
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) {
    const [, yy, mm, dd] = m;
    const d = new Date(Number(yy), Number(mm) - 1, Number(dd));
    return isValidDate(d) ? d : null;
  }

  const d = new Date(s);
  return isValidDate(d) ? d : null;
}

/**
 * Normalizes a Date to start of day (00:00:00.000).
 *
 * @param date Date или null/undefined.
 * @returns Новый Date в 00:00 или null на невалидном вводе.
 */
export function startOfDay(date: Date | null | undefined): Date | null {
  if (!date || !isValidDate(date)) return null;
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Возвращает начало сегодняшнего дня (локально).
 *
 * @returns Date с временем 00:00:00.000.
 */
export function todayStart(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Сравнивает даты по дню (локально), игнорируя время.
 *
 * @param a Дата A.
 * @param b Дата B.
 * @returns true, если это один и тот же календарный день.
 */
export function isSameDay(a: Date, b: Date): boolean {
  const ad = startOfDay(a);
  const bd = startOfDay(b);
  if (!ad || !bd) return false;
  return ad.getTime() === bd.getTime();
}

/**
 * Проверяет, что дата в прошлом относительно сегодняшнего дня (по дню, локально).
 *
 * @param date Дата.
 * @returns true если date < todayStart().
 */
export function isPastDay(date: Date): boolean {
  const d = startOfDay(date);
  if (!d) return false;
  return d.getTime() < todayStart().getTime();
}

/**
 * Проверяет, что дата в будущем относительно сегодняшнего дня (по дню, локально).
 *
 * @param date Дата.
 * @returns true если date > todayStart().
 */
export function isFutureDay(date: Date): boolean {
  const d = startOfDay(date);
  if (!d) return false;
  return d.getTime() > todayStart().getTime();
}

/**
 * Builds stable YYYY-MM-DD key from Date (local date parts).
 *
 * @param date Валидный Date.
 * @returns Ключ "YYYY-MM-DD".
 */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

/**
 * Formats Date to HH:mm (local time).
 *
 * @param date Валидный Date.
 * @returns Время "HH:mm".
 */
export function formatTimeHHmm(date: Date): string {
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `${hh}:${mm}`;
}

/**
 * Builds Date from (day date + "HH:mm") using local time.
 *
 * @param day Дата дня (время игнорируется).
 * @param timeHHmm Строка времени "HH:mm".
 * @returns Date или null на невалидном вводе.
 */
export function buildDateTimeFromDayAndTime(day: Date, timeHHmm: string): Date | null {
  const base = startOfDay(day);
  if (!base) return null;

  const [hhRaw, mmRaw] = timeHHmm.split(':');
  const hh = Number(hhRaw);
  const mm = Number(mmRaw);

  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;

  const d = new Date(base);
  d.setHours(hh, mm, 0, 0);
  return d;
}

/**
 * Formats an ISO date string to Russian human-readable formats.
 *
 * @param isoString ISO-строка даты/времени (или null/undefined).
 * @param options Опции форматирования.
 * @returns Строка или '' на невалидном вводе.
 */
export function formatRuDateTime(
  isoString: string | null | undefined,
  options: FormatRuDateTimeOptions = {},
): string {
  const date = parseIsoDate(isoString);
  if (!date) return '';

  const format: RuDateTimeFormat = options.format ?? 'dd.mm.yyyy';
  const useUtc = options.utc ?? false;

  const day = useUtc ? date.getUTCDate() : date.getDate();
  const monthIndex = useUtc ? date.getUTCMonth() : date.getMonth();
  const year = useUtc ? date.getUTCFullYear() : date.getFullYear();
  const hours = useUtc ? date.getUTCHours() : date.getHours();
  const minutes = useUtc ? date.getUTCMinutes() : date.getMinutes();

  const dd = pad2(day);
  const mm = pad2(monthIndex + 1);
  const yyyy = String(year);
  const hhmm = `${pad2(hours)}:${pad2(minutes)}`;

  const monthGen = RU_MONTHS_GENITIVE[monthIndex] ?? '';
  const monthNom = RU_MONTHS_NOMINATIVE[monthIndex] ?? '';

  const monthCase = options.monthCase ?? 'auto';
  const monthYearBase =
    monthCase === 'lower'
      ? monthNom
      : monthCase === 'title'
        ? toTitleCase(monthNom)
        : toTitleCase(monthNom);

  switch (format) {
    case 'dd.mm.yyyy':
      return `${dd}.${mm}.${yyyy}`;

    case 'dd.mm.yyyy-hh:mm':
      return `${dd}.${mm}.${yyyy} ${hhmm}`;

    case 'time-hh:mm':
      return hhmm;

    case 'month-year':
      return `${monthYearBase} ${yyyy}`;

    case 'long-ru': {
      const monthWord = monthCase === 'title' ? toTitleCase(monthGen) : monthGen;
      return `${day} ${monthWord} ${yyyy}`;
    }

    case 'long-ru-with-time': {
      const monthWord = monthCase === 'title' ? toTitleCase(monthGen) : monthGen;
      return `${day} ${monthWord} ${yyyy}, ${hhmm}`;
    }

    default: {
      const _never: never = format;
      return `${dd}.${mm}.${yyyy}`;
    }
  }
}

/**
 * UI helper: "Май 2025" / "май 2025" (на базе Date, без ISO).
 *
 * @example
 * formatRuMonthYear(new Date(2026, 0, 1)) -> "Январь 2026"
 *
 * @param date Валидный Date.
 * @param monthCase Регистр месяца.
 * @returns Строка "Месяц YYYY" или ''.
 */
export function formatRuMonthYear(date: Date, monthCase: 'lower' | 'title' = 'title'): string {
  if (!isValidDate(date)) return '';
  const monthNom = RU_MONTHS_NOMINATIVE[date.getMonth()] ?? '';
  const m = monthCase === 'title' ? toTitleCase(monthNom) : monthNom;
  return `${m} ${date.getFullYear()}`;
}

/**
 * UI helper: "Вторник, 30.12.2025"
 *
 * @param date Валидный Date.
 * @param opts Опции капитализации.
 * @returns Строка или ''.
 */
export function formatRuWeekdayWithDots(date: Date, opts: RuUiDateOptions = {}): string {
  if (!isValidDate(date)) return '';

  const weekdayRaw = new Intl.DateTimeFormat('ru-RU', { weekday: 'long' }).format(date);
  const weekday = opts.capitalizeWeekday === false ? weekdayRaw : toTitleCase(weekdayRaw);

  const dd = pad2(date.getDate());
  const mm = pad2(date.getMonth() + 1);
  const yyyy = String(date.getFullYear());

  return `${weekday}, ${dd}.${mm}.${yyyy}`;
}

/**
 * UI helper: "Четверг, 25 декабря" / "Четверг, 25 Декабря"
 *
 * @param date Валидный Date.
 * @param opts Опции капитализации.
 * @returns Строка или ''.
 */
export function formatRuWeekdayDayMonth(date: Date, opts: RuUiDateOptions = {}): string {
  if (!isValidDate(date)) return '';

  const weekdayRaw = new Intl.DateTimeFormat('ru-RU', { weekday: 'long' }).format(date);
  const monthRaw = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(date);
  const day = new Intl.DateTimeFormat('ru-RU', { day: 'numeric' }).format(date);

  const weekday = opts.capitalizeWeekday === false ? weekdayRaw : toTitleCase(weekdayRaw);
  const month = opts.capitalizeMonth ? toTitleCase(monthRaw) : monthRaw;

  return `${weekday}, ${day} ${month}`;
}

/**
 * Достаёт "YYYY-MM-DD" из ISO/legacy datetime строки ("YYYY-MM-DDTHH:mm:ss", "YYYY-MM-DD HH:mm:ss").
 *
 * @param src Строка даты/времени.
 * @returns "YYYY-MM-DD" или ''.
 */
export function extractYmdFromDateTimeString(src?: string | null): string {
  const s = String(src ?? '').trim();
  if (!s) return '';
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return m?.[1] ?? '';
}

/**
 * Форматирует Date в "dd.mm.yyyy" (локально).
 *
 * @param date Валидный Date.
 * @returns Строка даты или ''.
 */
export function formatRuNumericDate(date: Date): string {
  if (!isValidDate(date)) return '';
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()}`;
}

/**
 * Форматирует Date в "dd.mm.yyyy HH:mm" (локально).
 *
 * @param date Валидный Date.
 * @returns Строка даты/времени или ''.
 */
export function formatRuNumericDateTime(date: Date): string {
  if (!isValidDate(date)) return '';
  return `${formatRuNumericDate(date)} ${formatTimeHHmm(date)}`;
}

/**
 * Проверка "прошло ли время" (точно по времени, не по дню).
 *
 * @param date Валидный Date.
 * @param nowMs Текущее время в мс (по умолчанию Date.now()).
 * @returns true если date < nowMs.
 */
export function isPastDateTime(date: Date, nowMs: number = Date.now()): boolean {
  if (!isValidDate(date)) return false;
  return date.getTime() < nowMs;
}
