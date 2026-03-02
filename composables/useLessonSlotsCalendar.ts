import { computed, type ComputedRef, type Ref, ref, watch } from 'vue';

import {
  buildDateTimeFromDayAndTime,
  formatRuMonthYear,
  formatRuWeekdayDayMonth,
  formatTimeHHmm,
  isPastDay,
  isSameDay,
  startOfDay,
  toDateKey,
  todayStart,
} from '~/utils/dateTime';

/**
 * @fileoverview
 * Composable: useLessonSlotsCalendar
 *
 * Унифицированная логика выбора даты/времени занятия:
 * - Управляет состоянием mini-календаря (page, calRef) и выбранной датой/временем.
 * - Запрашивает слоты на месяц и на день (через колбэки).
 * - Нормализует разнородные форматы слотов (строки / объекты).
 * - Фильтрует слоты: прошедшие и нарушающие правило "минимум N часов до начала".
 * - Обеспечивает anti-empty-flash: empty-state показывается только после первой резолюции запроса дня.
 * - Пагинация слотов.
 *
 * Важно:
 * - Этот composable НЕ делает HTTP запросы напрямую — только вызывает переданные request* колбэки.
 * - Timezone: расчёт `now` и сравнение дат происходит в локальной TZ браузера.
 * - Для надёжного парсинга дат рекомендуется передавать ISO-строки или использовать `start` (HH:mm) + date.
 */

/**
 * Данные страницы календаря (месяц/год) в формате v-calendar.
 * @public
 */
export type PageData = { month: number; year: number };

/**
 * Тип страницы календаря (alias для согласованности интерфейсов).
 * @public
 */
export type CalendarPage = { month: number; year: number };

type CalendarApi = {
  movePrev?: () => Promise<void>;
  moveNext?: () => Promise<void>;
  pages?: CalendarPage[];
};

/**
 * День в календаре, приходящий из слота `#day-content` v-calendar.
 * @public
 */
export type CalendarDay = { date: Date; inMonth: boolean; day: number };

/**
 * Слот может приходить:
 * - строкой (например: "06:00" или ISO-строка)
 * - объектом (например: { start: "06:00", start_datetime: "2026-02-10T06:00:00Z", ... })
 *
 * @public
 */
export type SlotLike =
  | string
  | {
      /** Время начала: "HH:mm" или ISO-строка (в зависимости от бэка). */
      start?: string;
      /** Время окончания или datetime окончания (опционально). */
      end?: string;
      /** Datetime старта (предпочтительно, если есть). */
      start_datetime?: string;
      /** Доступность слота (опционально). */
      available?: boolean;
    };

/**
 * Данные слотов на конкретную дату.
 * Поддерживается 2 формата:
 * 1) string[] (исторический формат)
 * 2) { slots: SlotLike[]; error?: string } (расширенный формат)
 *
 * @public
 */
export type SlotDataLike =
  | string[]
  | {
      slots: SlotLike[];
      error?: string;
    };

/**
 * ViewModel слота для UI.
 * @public
 */
export type SlotViewModel = {
  /** Уникальный ключ для v-for. */
  key: string;

  /**
   * Значение для записи в selectedTimeModel.
   * Обычно "HH:mm" (slot.start), либо строка слота.
   */
  value: string;

  /** Отображаемая метка (обычно "HH:mm"). */
  label: string;

  /** Вычисленная дата-время старта (в локальной TZ) или null если не удалось определить. */
  start: Date | null;

  /** Заблокирован ли слот (например, меньше N часов до старта или некорректные данные). */
  disabled: boolean;

  /** Причина блокировки (для title/tooltip). */
  disabledReason?: string;
};

/**
 * Колбэк запроса дневных слотов.
 * @public
 */
export type RequestDaySlots = (payload: { date: Date; dateKey: string }) => void;

/**
 * Колбэк запроса месячных слотов.
 * @public
 */
export type RequestMonthSlots = (payload: { year: number; month: number }) => void;

/**
 * Параметры useLessonSlotsCalendar.
 * @public
 */
export type UseLessonSlotsCalendarOptions = {
  /**
   * Признак, что UI (модалка/виджет) открыт.
   * Может быть Ref или ComputedRef.
   * При открытии composable прогревает: запрос месяца и дня.
   */
  show: Ref<boolean> | ComputedRef<boolean>;

  /** Выбранная дата (start of day). Управляется снаружи через v-model. */
  selectedDate: Ref<Date>;

  /** Выбранное время (обычно "HH:mm"). Управляется снаружи через v-model. */
  selectedTime: Ref<string>;

  /** Длительность занятия в минутах. */
  durationMinutes: Ref<number> | ComputedRef<number>;

  /**
   * Слоты по ключу даты (YYYY-MM-DD).
   * Composable сам нормализует формат.
   */
  slotsByDate: Ref<Record<string, SlotDataLike>> | ComputedRef<Record<string, SlotDataLike>>;

  /** Флаг загрузки дневных слотов. */
  isSlotsLoading: Ref<boolean> | ComputedRef<boolean>;

  /** Минимальная страница (месяц/год) для календаря. */
  minPage: Ref<PageData> | ComputedRef<PageData>;

  /** Максимальная страница (месяц/год) для календаря. */
  maxPage: Ref<PageData> | ComputedRef<PageData>;

  /** Запрос дневных слотов (реализуется снаружи). */
  requestDaySlots: RequestDaySlots;

  /**
   * Запрос месячных слотов (опционально).
   * Если в конкретной модалке нет месячного эндпоинта — можно не передавать.
   */
  requestMonthSlots?: RequestMonthSlots;

  /**
   * Правило: минимальное количество часов до начала слота.
   * По умолчанию: 12.
   */
  minHoursBeforeSlot?: number;
};

/**
 * Возвращаемое значение useLessonSlotsCalendar.
 * @public
 */
export type UseLessonSlotsCalendarReturn = {
  // refs
  calRef: Ref<CalendarApi | null>;
  page: Ref<PageData>;

  // computed labels
  calendarMonthTitle: ComputedRef<string>;
  rightTitle: ComputedRef<string>;
  leftSummary: ComputedRef<string>;

  // rule / UX
  ruleNoticeText: ComputedRef<string>;
  /** true, когда слоты есть, но все отфильтрованы правилом N часов (и нет API error) */
  allFilteredByRule: ComputedRef<boolean>;
  showEmptyState: ComputedRef<boolean>;
  emptyTitle: ComputedRef<string>;
  emptyHint: ComputedRef<string>;
  slotsError: ComputedRef<string | undefined>;

  // slots
  slotVMs: ComputedRef<SlotViewModel[]>;
  selectableSlots: ComputedRef<SlotViewModel[]>;
  pagedSlots: ComputedRef<SlotViewModel[]>;
  hasChosenDateTime: ComputedRef<boolean>;
  canConfirm: ComputedRef<boolean>;

  // pagination
  pageIndex: Ref<number>;
  pageCount: ComputedRef<number>;
  canPrev: ComputedRef<boolean>;
  canNext: ComputedRef<boolean>;

  // actions
  onPagesUpdate: (pages: CalendarPage[]) => void;
  goPrev: () => Promise<void>;
  goNext: () => Promise<void>;
  selectDay: (day: CalendarDay) => Promise<void>;
  selectTime: (value: string) => void;
  prevPage: () => void;
  nextPage: () => void;

  // helpers for UI
  isPast: (date: Date) => boolean;
  dayCircleClass: (day: CalendarDay) => string;

  // time builders
  buildStartDateTime: () => Date;
  buildEndDateTime: () => Date;

  // requests
  requestDay: (date: Date) => void;
  requestMonth: (year: number, month: number) => void;
};

/**
 * Безопасный парсер даты/времени из API.
 * Ожидает ISO или строку, которую понимает Date-конструктор.
 *
 * ⚠️ Внимание: строки вида "YYYY-MM-DD HH:mm:ss" могут парситься по-разному в разных браузерах.
 * Если бэк отдаёт такой формат — лучше нормализовать до ISO (replace(' ', 'T')) на уровне адаптера.
 *
 * @param s - исходная строка даты/времени
 * @returns Date или null если строка пуста/некорректна
 */
function parseApiDateTime(s: string): Date | null {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Начальная страница календаря (месяц/год) на основе selectedDate.
 *
 * @param selectedDate - выбранная дата или null/undefined
 * @returns PageData
 */
function getInitialPage(selectedDate: Date | null | undefined): PageData {
  const d = selectedDate ?? todayStart();
  return { month: d.getMonth() + 1, year: d.getFullYear() };
}

/**
 * Composable для управления календарём и слотами выбора времени занятия.
 *
 * @param options - параметры composable
 * @returns публичное API для UI
 */
export function useLessonSlotsCalendar(
  options: UseLessonSlotsCalendarOptions,
): UseLessonSlotsCalendarReturn {
  const minHoursBeforeSlot = options.minHoursBeforeSlot ?? 12;

  // ======================================
  // Calendar state
  // ======================================
  const calRef = ref<CalendarApi | null>(null);
  const page = ref<PageData>(getInitialPage(options.selectedDate.value));

  /** Становится true, когда пользователь действительно кликнул день (а не просто открыл модалку). */
  const hasUserPickedDate = ref(false);

  /**
   * Наборы ключей дней для anti-empty-flash:
   * - requestedDayKeys: дни, по которым был инициирован requestDaySlots
   * - resolvedDayKeys: дни, по которым загрузка завершилась (isSlotsLoading=false после запроса)
   */
  const requestedDayKeys = ref<Set<string>>(new Set<string>());
  const resolvedDayKeys = ref<Set<string>>(new Set<string>());

  /** Ключ выбранной даты (YYYY-MM-DD). */
  const selectedKey = computed<string>(() => toDateKey(options.selectedDate.value));

  // ======================================
  // SlotData normalize
  // ======================================
  const slotData = computed<{ slots: SlotLike[]; error?: string }>(() => {
    const raw = options.slotsByDate.value[selectedKey.value];

    if (!raw) return { slots: [] };

    if (Array.isArray(raw)) return { slots: raw };

    const slots = Array.isArray(raw.slots) ? raw.slots : [];
    return { slots, error: raw.error };
  });

  const rawSlots = computed<SlotLike[]>(() => slotData.value.slots ?? []);
  const slotsError = computed<string | undefined>(() => slotData.value.error);

  // ======================================
  // Time / rules
  // ======================================
  /** Текущая дата/время (локальная TZ). */
  const now = (): Date => new Date();

  /** Минимально допустимое время старта слота: now + N hours. */
  const minAllowedStart = computed<Date>(() => {
    const ms = minHoursBeforeSlot * 60 * 60 * 1000;
    return new Date(now().getTime() + ms);
  });

  /**
   * Вычисляет Date старта слота в привязке к выбранной дате.
   *
   * Приоритеты:
   * 1) slot.start_datetime (если объект)
   * 2) slot.start как ISO (если внезапно ISO)
   * 3) slot.start как "HH:mm" + date
   * 4) строка-слот: ISO или "HH:mm"
   *
   * @param slot - слот (строка или объект)
   * @param date - дата дня (обычно selectedDate)
   * @returns Date или null если не удалось распарсить/собрать
   */
  function slotStartDate(slot: SlotLike, date: Date): Date | null {
    if (typeof slot === 'object' && slot) {
      const dt = parseApiDateTime(String(slot.start_datetime || ''));
      if (dt) return dt;

      const maybe = String(slot.start || '');
      const iso = parseApiDateTime(maybe);
      if (iso) return iso;

      return buildDateTimeFromDayAndTime(date, maybe) ?? null;
    }

    if (typeof slot === 'string') {
      const iso = parseApiDateTime(slot);
      if (iso) return iso;

      return buildDateTimeFromDayAndTime(date, slot) ?? null;
    }

    return null;
  }

  /**
   * Значение слота для selectedTime.
   * Исторически: для object-слотов это slot.start, иначе строка слота.
   *
   * @param slot - слот
   * @returns строковое значение
   */
  function slotValue(slot: SlotLike): string {
    if (typeof slot === 'object' && slot) return String(slot.start || '');
    return String(slot || '');
  }

  /**
   * Человеческий label слота для UI.
   *
   * @param slot - слот
   * @returns метка (обычно "HH:mm")
   */
  function slotLabel(slot: SlotLike): string {
    if (typeof slot === 'object' && slot) {
      const dt = slotStartDate(slot, options.selectedDate.value);
      if (dt) return formatTimeHHmm(dt);
      return String(slot.start || '');
    }

    const dt = slotStartDate(slot, options.selectedDate.value);
    if (dt) return formatTimeHHmm(dt);
    return String(slot);
  }

  /**
   * Нормализованные слоты для UI с disabled/disabledReason.
   */
  const slotVMs = computed<SlotViewModel[]>(() => {
    const date = options.selectedDate.value;

    return rawSlots.value.map((s, idx) => {
      const value = slotValue(s);
      const start = slotStartDate(s, date);

      let disabled = false;
      let disabledReason = '';

      if (!start) {
        disabled = true;
        disabledReason = 'Невозможно определить время слота';
      } else if (start.getTime() < minAllowedStart.value.getTime()) {
        disabled = true;
        disabledReason =
          start.getTime() < now().getTime()
            ? 'Время уже прошло'
            : `Доступно только не позднее чем за ${minHoursBeforeSlot} часов`;
      }

      return {
        key: `${selectedKey.value}:${value}:${idx}`,
        value,
        label: slotLabel(s),
        start,
        disabled,
        disabledReason: disabledReason || undefined,
      };
    });
  });

  /** Только кликабельные слоты. */
  const selectableSlots = computed<SlotViewModel[]>(() => slotVMs.value.filter(s => !s.disabled));
  const hasAnySlots = computed<boolean>(() => slotVMs.value.length > 0);
  const hasSelectableSlots = computed<boolean>(() => selectableSlots.value.length > 0);
  /**
   * true, когда слоты пришли, но все скрыты правилом "N часов до начала"
   * (и это НЕ ошибка API)
   */
  const allFilteredByRule = computed(
    () => hasAnySlots.value && !hasSelectableSlots.value && !slotsError.value,
  );

  // ======================================
  // Anti-empty-flash
  // ======================================
  const hasRequestedSelected = computed<boolean>(() =>
    requestedDayKeys.value.has(selectedKey.value),
  );
  const hasResolvedSelected = computed<boolean>(() => resolvedDayKeys.value.has(selectedKey.value));

  /**
   * Считаем день "резолвнутым", когда:
   * - загрузка закончилась (isSlotsLoading=false)
   * - и этот день ранее был "запрошен"
   */
  watch(
    () => options.isSlotsLoading.value,
    loading => {
      if (loading) return;
      if (!hasRequestedSelected.value) return;
      resolvedDayKeys.value.add(selectedKey.value);
    },
  );

  /**
   * Empty-state показывается:
   * - только после запроса и резолюции
   * - и если нет ни одного selectable слота
   *
   * То есть ситуация "слоты пришли, но все заблокированы 12ч правилом" тоже считается empty,
   * но с особым текстом (emptyTitle/emptyHint).
   */
  const showEmptyState = computed<boolean>(() => {
    if (options.isSlotsLoading.value) return false;
    if (!hasRequestedSelected.value) return false;
    if (!hasResolvedSelected.value) return false;
    return !hasSelectableSlots.value;
  });

  const emptyTitle = computed<string>(() => {
    if (slotsError.value) return slotsError.value;

    if (hasAnySlots.value && !hasSelectableSlots.value) {
      return `Запись доступна только не позднее чем за ${minHoursBeforeSlot} часов`;
    }

    return 'Свободных слотов пока нет';
  });

  const emptyHint = computed<string>(() => {
    if (slotsError.value) return 'Выберите другую дату или попробуйте позже.';
    if (hasAnySlots.value && !hasSelectableSlots.value)
      return 'Выберите другую дату/время — мы покажем доступные слоты.';
    return 'Выберите другую дату — мы покажем доступное время.';
  });

  // ======================================
  // Pagination (по selectable slots, чтобы не показывать “некликабельные” пачками)
  // ======================================
  const PAGE_SIZE = 6;
  const pageIndex = ref<number>(0);

  const pageCount = computed<number>(() =>
    Math.max(1, Math.ceil(selectableSlots.value.length / PAGE_SIZE)),
  );

  const pagedSlots = computed<SlotViewModel[]>(() => {
    const start = pageIndex.value * PAGE_SIZE;
    return selectableSlots.value.slice(start, start + PAGE_SIZE);
  });

  const canPrev = computed<boolean>(() => pageIndex.value > 0);
  const canNext = computed<boolean>(() => pageIndex.value < pageCount.value - 1);

  watch(
    () => pageCount.value,
    () => {
      if (pageIndex.value > pageCount.value - 1) {
        pageIndex.value = Math.max(0, pageCount.value - 1);
      }
    },
  );

  /**
   * При смене выбранного дня:
   * - сбрасываем пагинацию
   * - сбрасываем выбранное время
   */
  watch(
    () => selectedKey.value,
    () => {
      pageIndex.value = 0;
      options.selectedTime.value = '';
    },
  );

  // ======================================
  // Labels / summary
  // ======================================
  const calendarMonthTitle = computed<string>(() =>
    formatRuMonthYear(new Date(page.value.year, page.value.month - 1, 1), 'title'),
  );

  const rightTitle = computed<string>(() =>
    formatRuWeekdayDayMonth(options.selectedDate.value, { capitalizeMonth: true }),
  );

  /**
   * Выбраны ли и дата, и допустимое время.
   * Используется для "summary слева".
   */
  const hasChosenDateTime = computed<boolean>(() => {
    if (!hasUserPickedDate.value) return false;
    if (options.isSlotsLoading.value) return false;
    if (!hasSelectableSlots.value) return false;

    return selectableSlots.value.some(s => s.value === options.selectedTime.value);
  });

  /**
   * Собирает Date начала занятия из selectedDate + selectedTime.
   * Если не удалось — возвращает копию selectedDate.
   */
  function buildStartDateTime(): Date {
    return (
      buildDateTimeFromDayAndTime(options.selectedDate.value, options.selectedTime.value) ??
      new Date(options.selectedDate.value)
    );
  }

  /**
   * Собирает Date окончания занятия по длительности.
   */
  function buildEndDateTime(): Date {
    const start = buildStartDateTime();
    const end = new Date(start.getTime());

    const minutes = options.durationMinutes.value;

    end.setMinutes(end.getMinutes() + minutes);
    return end;
  }

  const leftSummary = computed<string>(() => {
    if (!hasChosenDateTime.value) return '';

    const start = buildStartDateTime();
    const end = buildEndDateTime();

    return `${formatTimeHHmm(start)} - ${formatTimeHHmm(end)}, ${formatRuWeekdayDayMonth(options.selectedDate.value, { capitalizeMonth: false })}`;
  });

  /**
   * Можно ли нажать "Запланировать".
   */
  const canConfirm = computed<boolean>(() => {
    if (options.isSlotsLoading.value) return false;
    if (!hasSelectableSlots.value) return false;
    if (!options.selectedTime.value) return false;
    return selectableSlots.value.some(s => s.value === options.selectedTime.value);
  });

  const ruleNoticeText = computed<string>(
    () =>
      `*Запись / перенос / отмена доступны не позднее чем за ${minHoursBeforeSlot} часов до начала занятия.`,
  );

  // ======================================
  // Requests
  // ======================================
  /**
   * Запрос месячных слотов (если колбэк передан).
   */
  function requestMonth(year: number, month: number): void {
    options.requestMonthSlots?.({ year, month });
  }

  /**
   * Запрос дневных слотов.
   * Ставит флаг requestedDayKeys, чтобы позже корректно показать empty-state только после резолюции.
   */
  function requestDay(date: Date): void {
    const dateKey = toDateKey(date);
    requestedDayKeys.value.add(dateKey);
    options.requestDaySlots({ date, dateKey });
  }

  // ======================================
  // Calendar actions
  // ======================================
  /**
   * Хэндлер v-calendar update:pages.
   * Синхронизирует page и запрашивает месяц.
   */
  function onPagesUpdate(pages: CalendarPage[]): void {
    const p = pages?.[0];
    if (!p?.month || !p?.year) return;

    page.value = { month: p.month, year: p.year };
    requestMonth(p.year, p.month);
  }

  /**
   * Перейти на предыдущий месяц через VCalendar API.
   */
  async function goPrev(): Promise<void> {
    const api = calRef.value;
    await api?.movePrev?.();

    const p = api?.pages?.[0] as CalendarPage | undefined;
    if (!p?.month || !p?.year) return;

    page.value = { month: p.month, year: p.year };
    requestMonth(p.year, p.month);
  }

  /**
   * Перейти на следующий месяц через VCalendar API.
   */
  async function goNext(): Promise<void> {
    const api = calRef.value;
    await api?.moveNext?.();

    const p = api?.pages?.[0] as CalendarPage | undefined;
    if (!p?.month || !p?.year) return;

    page.value = { month: p.month, year: p.year };
    requestMonth(p.year, p.month);
  }

  /**
   * Выбор дня пользователем.
   * - игнорируем дни не в текущем месяце
   * - игнорируем прошедшие дни
   * - сбрасываем время и пагинацию
   * - триггерим запрос дня и месяца (месячный — чтобы подсветки availability были актуальны)
   */
  async function selectDay(day: CalendarDay): Promise<void> {
    if (!day.inMonth) return;

    const d = startOfDay(day.date) ?? new Date(day.date);
    if (isPastDay(d)) return;

    hasUserPickedDate.value = true;
    pageIndex.value = 0;

    options.selectedDate.value = d;
    options.selectedTime.value = '';

    requestDay(d);
    requestMonth(d.getFullYear(), d.getMonth() + 1);
  }

  /**
   * Прошлая ли дата (для UI).
   */
  function isPast(date: Date): boolean {
    return isPastDay(date);
  }

  /**
   * Выбран ли конкретный день.
   */
  function isSelectedDay(date: Date): boolean {
    return toDateKey(date) === selectedKey.value;
  }

  /**
   * Есть ли на день какие-либо слоты (для подсветки дня в календаре).
   * Не учитывает правило 12 часов — это именно "есть данные".
   */
  function isAvailableDay(date: Date): boolean {
    const raw = options.slotsByDate.value[toDateKey(date)];
    if (!raw) return false;

    if (Array.isArray(raw)) return raw.length > 0;

    const slots = Array.isArray(raw.slots) ? raw.slots : [];
    return slots.length > 0;
  }

  /**
   * CSS класс кружка дня в календаре.
   */
  function dayCircleClass(day: CalendarDay): string {
    if (!day.inMonth) return 'text-black/20';
    if (isPastDay(day.date)) return 'text-black/25';

    const today = todayStart();
    const isToday = isSameDay(day.date, today);
    const isSelected = isSelectedDay(day.date);

    if (isSelected) return 'bg-[#1F2330] text-white';
    if (isToday) return 'ring-1 ring-[#1F2330] text-[#1F2330]';
    if (isAvailableDay(day.date)) return 'bg-[#EAF1FF] text-[#1F2330]';

    return 'text-[#1F2330]';
  }

  // ======================================
  // Open behaviour: прогрев day+month (и без мигания empty)
  // ======================================
  watch(
    () => options.show.value,
    open => {
      if (!open) return;

      hasUserPickedDate.value = false;
      pageIndex.value = 0;

      const d = options.selectedDate.value ?? todayStart();
      page.value = getInitialPage(d);

      requestMonth(page.value.year, page.value.month);
      requestDay(d);
    },
  );

  // ======================================
  // Slot selection
  // ======================================
  /**
   * Выбор времени (value) слота.
   */
  function selectTime(value: string): void {
    // Пользователь может выбрать слот без явного клика по дню (день уже предвыбран при открытии).
    // В таком случае считаем, что выбор даты/времени состоялся, чтобы summary обновлялся сразу.
    hasUserPickedDate.value = true;
    options.selectedTime.value = value;
  }

  /**
   * Пагинация назад.
   */
  function prevPage(): void {
    if (!canPrev.value) return;
    pageIndex.value -= 1;
  }

  /**
   * Пагинация вперёд.
   */
  function nextPage(): void {
    if (!canNext.value) return;
    pageIndex.value += 1;
  }

  return {
    // refs
    calRef,
    page,

    // computed labels
    calendarMonthTitle,
    rightTitle,
    leftSummary,

    // rule / UX
    ruleNoticeText,
    allFilteredByRule,
    showEmptyState,
    emptyTitle,
    emptyHint,
    slotsError,

    // slots
    slotVMs,
    selectableSlots,
    pagedSlots,
    hasChosenDateTime,
    canConfirm,

    // pagination
    pageIndex,
    pageCount,
    canPrev,
    canNext,

    // actions
    onPagesUpdate,
    goPrev,
    goNext,
    selectDay,
    selectTime,
    prevPage,
    nextPage,

    // helpers for UI
    isPast,
    dayCircleClass,

    // time builders
    buildStartDateTime,
    buildEndDateTime,

    // requests
    requestDay,
    requestMonth,
  };
}
