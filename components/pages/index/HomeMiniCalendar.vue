<template>
  <div class="mc-shell">
    <!-- Header -->
    <div class="mc-header">
      <button type="button" class="mc-nav mc-fx" aria-label="Предыдущий месяц" @click="goPrev">
        <span class="mc-fx-border" aria-hidden="true" />
        <span class="mc-fx-glow" aria-hidden="true" />
        <span class="mc-fx-sheen" aria-hidden="true" />
        <span class="mc-arrow relative">‹</span>
      </button>

      <div class="mc-title">{{ title }}</div>

      <button type="button" class="mc-nav mc-fx" aria-label="Следующий месяц" @click="goNext">
        <span class="mc-fx-border" aria-hidden="true" />
        <span class="mc-fx-glow" aria-hidden="true" />
        <span class="mc-fx-sheen" aria-hidden="true" />
        <span class="mc-arrow relative">›</span>
      </button>
    </div>

    <!-- Weekdays -->
    <div class="mc-weekdays">
      <div v-for="w in weekdayLabels" :key="w" class="mc-weekday">{{ w }}</div>
    </div>

    <!-- Calendar -->
    <div class="mc-cal">
      <VCalendar
        ref="calRef"
        :view="'monthly'"
        :expanded="true"
        :borderless="true"
        :transparent="true"
        :first-day-of-week="firstDayOfWeek"
        :page="currentPage"
        :min-page="minPage"
        :max-page="maxPage"
        @update:pages="onPagesUpdate"
      >
        <template #day-content="{ day }">
          <!-- пустая ячейка для дней не текущего месяца (как в макете) -->
          <div v-if="!day.inMonth" class="mc-emptyCell" />

          <button
            v-else
            type="button"
            class="mc-dayBtn"
            :disabled="isDisabledDay(day)"
            @click="onSelect(day)"
          >
            <div class="mc-dayInner" :class="dayInnerClass(day)">
              <span class="mc-dayNum" :class="dayNumClass(day)">
                {{ day.day }}
              </span>

              <span
                v-if="hasEvent(day.date)"
                class="mc-dot"
                :class="isPastDay(day.date) ? 'mc-dot--past' : 'mc-dot--active'"
                aria-hidden="true"
              />
            </div>
          </button>
        </template>
      </VCalendar>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Calendar as VCalendar } from 'v-calendar';
  import { computed, ref, watch } from 'vue';

  import {
    formatRuMonthYear,
    isPastDay,
    isSameDay,
    startOfDay,
    toDateKey,
    todayStart,
  } from '~/utils/dateTime';

  type MiniCalendarPage = { month: number; year: number };
  type DaySlot = { date: Date; inMonth: boolean; day: number };
  type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7;
  type CalendarApi = {
    movePrev?: () => Promise<void> | void;
    moveNext?: () => Promise<void> | void;
    pages?: Array<{ month: number; year: number }>;
  };

  const props = withDefaults(
    defineProps<{
      modelValue: Date | null;
      events?: readonly string[]; // ['YYYY-MM-DD', ...]
      minPage?: MiniCalendarPage;
      maxPage?: MiniCalendarPage;
      firstDayOfWeek?: DayOfWeek;
      disablePast?: boolean;
    }>(),
    {
      events: () => [],
      minPage: () => ({ month: 1, year: 2020 }),
      maxPage: () => ({ month: 12, year: 2035 }),
      firstDayOfWeek: 2,
      disablePast: true,
    },
  );

  const emit = defineEmits<{
    (e: 'update:modelValue', v: Date): void;
  }>();

  const calRef = ref<CalendarApi | null>(null);

  const initial = props.modelValue ?? todayStart();

  const currentPage = ref<MiniCalendarPage>({
    month: initial.getMonth() + 1,
    year: initial.getFullYear(),
  });

  watch(
    () => props.modelValue,
    d => {
      if (!d) return;
      const next = { month: d.getMonth() + 1, year: d.getFullYear() };
      if (next.month !== currentPage.value.month || next.year !== currentPage.value.year) {
        currentPage.value = next;
      }
    },
  );

  const weekdayLabels = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'] as const;

  const title = computed(() => {
    // Месяц с большой буквы
    const d = new Date(currentPage.value.year, currentPage.value.month - 1, 1);
    return formatRuMonthYear(d, 'title');
  });

  const eventSet = computed(() => new Set(props.events ?? []));
  function hasEvent(date: Date): boolean {
    return eventSet.value.has(toDateKey(date));
  }

  function isDisabledDay(day: DaySlot): boolean {
    if (!day.inMonth) return true;
    if (!props.disablePast) return false;
    return isPastDay(day.date);
  }

  function isSelected(day: DaySlot): boolean {
    if (!props.modelValue) return false;
    return toDateKey(day.date) === toDateKey(props.modelValue);
  }

  function isToday(day: DaySlot): boolean {
    return isSameDay(day.date, todayStart());
  }

  function dayInnerClass(day: DaySlot): string {
    const sel = isSelected(day);
    const tod = isToday(day);

    return [
      sel ? 'is-selected' : '',
      tod ? 'is-today' : '',
      isDisabledDay(day) ? 'is-disabled' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  function dayNumClass(day: DaySlot): string {
    if (isDisabledDay(day)) return 'num-disabled';
    return 'num-normal';
  }

  function onSelect(day: DaySlot): void {
    if (isDisabledDay(day)) return;
    const d = startOfDay(day.date);
    if (!d) return;
    emit('update:modelValue', d);
  }

  function onPagesUpdate(pages: Array<{ month: number; year: number }>): void {
    const p = pages?.[0];
    if (!p?.month || !p?.year) return;
    currentPage.value = { month: p.month, year: p.year };
  }

  async function goPrev(): Promise<void> {
    await calRef.value?.movePrev?.();
    const p = calRef.value?.pages?.[0];
    if (p?.month && p?.year) currentPage.value = { month: p.month, year: p.year };
  }

  async function goNext(): Promise<void> {
    await calRef.value?.moveNext?.();
    const p = calRef.value?.pages?.[0];
    if (p?.month && p?.year) currentPage.value = { month: p.month, year: p.year };
  }
</script>

<style scoped>
  /* ============================================================
 1) V-CALENDAR: скрываем только встроенный UI (шапка/стрелки/лейблы)
 ============================================================ */
  .mc-cal :deep(.vc-header),
  .mc-cal :deep(.vc-header-wrapper),
  .mc-cal :deep(.vc-pane-header-wrapper),
  .mc-cal :deep(.vc-pane-header),
  .mc-cal :deep(.vc-title-wrapper),
  .mc-cal :deep(.vc-title),
  .mc-cal :deep(.vc-arrows-container),
  .mc-cal :deep(.vc-arrow),
  .mc-cal :deep(.vc-prev),
  .mc-cal :deep(.vc-next),
  .mc-cal :deep(.vc-nav-header),
  .mc-cal :deep(.vc-nav-title),
  .mc-cal :deep(.vc-nav-arrow),
  .mc-cal :deep(.vc-weekdays),
  .mc-cal :deep(.vc-weekday) {
    display: none !important;
  }

  /* На случай если v-calendar оставляет “пустую строку” под скрытой шапкой */
  .mc-cal :deep(.vc-pane-header-wrapper),
  .mc-cal :deep(.vc-header-wrapper) {
    margin: 0 !important;
    padding: 0 !important;
  }

  /* Чтобы анимация смены месяцев не вылезала за края */
  .mc-cal :deep(.vc-pane),
  .mc-cal :deep(.vc-pane-container),
  .mc-cal :deep(.vc-pane-layout),
  .mc-cal :deep(.vc-pane-content) {
    overflow: hidden !important;
  }

  /* ============================================================
 2) SHELL (контейнер календаря)
 ============================================================ */
  .mc-shell {
    background: #fff;
    border-radius: 28px;
    padding: 22px 18px 18px;
    overflow: hidden;
  }

  /* ============================================================
 3) HEADER (месяц + стрелки)
 ============================================================ */
  .mc-header {
    display: grid;
    grid-template-columns: 44px 1fr 44px;
    align-items: center;
  }

  .mc-title {
    text-align: center;
    font-weight: 700;
    font-size: 20px;
    color: #1f2330;
  }

  .mc-nav {
    height: 44px;
    width: 44px;
    border-radius: 14px;
    display: grid;
    place-items: center;
    color: #9aa0aa;
    background: transparent;
    transition:
      transform 0.12s ease,
      background-color 0.12s ease,
      color 0.12s ease,
      box-shadow 0.25s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
  }

  .mc-nav:hover {
    background: rgba(255, 255, 255, 0.55);
    color: #1f2330;
    box-shadow: 0 18px 52px rgba(0, 0, 0, 0.1);
  }

  .mc-nav:active {
    transform: scale(0.985);
  }

  .mc-arrow {
    font-size: 34px;
    line-height: 1;
    transform: translateY(-1px);
  }

  /* ============================================================
 4) WEEKDAYS (ПН..ВС)
 ============================================================ */
  .mc-weekdays {
    margin-top: 14px;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    color: #65708a;
    font-weight: 600;
    font-size: 13px;
  }

  .mc-weekday {
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }

  /* ============================================================
 5) GRID (сетку дней делаем “как в макете”)
 ============================================================ */
  .mc-cal :deep(.vc-weeks) {
    margin-top: 10px;
  }

  .mc-cal :deep(.vc-week) {
    display: grid !important;
    grid-template-columns: repeat(7, 1fr) !important;
  }

  .mc-cal :deep(.vc-day) {
    padding: 0 !important;
  }

  /* Пустая ячейка для дней не текущего месяца (как в макете) */
  .mc-emptyCell {
    height: 58px;
  }

  /* ============================================================
 6) DAY BUTTON (кнопка дня + внутренний круг)
 ============================================================ */
  .mc-dayBtn {
    width: 100%;
    height: 58px;
    display: grid;
    place-items: center;
    background: transparent;
    border: none;
  }

  .mc-dayBtn:disabled {
    cursor: default;
  }

  .mc-dayInner {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    display: grid;
    place-items: center;
    position: relative;

    /* базовое состояние */
    background: transparent;
    box-shadow: inset 0 0 0 1px transparent;

    /* движения */
    transition:
      transform 0.12s ease,
      background-color 0.12s ease,
      box-shadow 0.12s ease;
  }

  /* Нажатие на доступный день */
  .mc-dayBtn:not(:disabled):active .mc-dayInner {
    transform: scale(0.98);
  }

  /* ============================================================
 7) STATES (selected / today / event / disabled)
 ============================================================ */

  /* Selected: мягкий “премиум” фон */
  .mc-dayInner.is-selected {
    background: linear-gradient(
      135deg,
      rgba(244, 245, 247, 0.95) 10%,
      rgba(225, 232, 237, 0.95) 95%
    );
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
  }

  /* Today: тонкая аккуратная рамка (чтобы не спорила с selected) */
  .mc-dayInner.is-today:not(.is-selected) {
    box-shadow: inset 0 0 0 1px rgba(31, 35, 48, 0.28);
  }

  /* Event day: “легкая карточка” (только если НЕ selected — это важно) */
  .mc-dayInner.is-event:not(.is-selected) {
    background: rgba(214, 231, 240, 0.55);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.03);
  }

  /* Disabled: ничего не подсвечиваем дополнительно */
  .mc-dayInner.is-disabled {
    background: transparent;
    box-shadow: inset 0 0 0 1px transparent;
  }

  /* ============================================================
 8) HOVER (умный hover: не перебиваем selected/event)
 ============================================================ */

  /* hover для обычных доступных дней */
  .mc-dayBtn:not(:disabled):hover .mc-dayInner:not(.is-selected):not(.is-event) {
    background: rgba(255, 255, 255, 0.65);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
  }

  /* hover для event-дней (не белим, а чуть усиливаем “голубой”) */
  .mc-dayBtn:not(:disabled):hover .mc-dayInner.is-event:not(.is-selected) {
    background: rgba(214, 231, 240, 0.75);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
  }

  /* ============================================================
 9) DAY NUMBER (цифра дня)
 ============================================================ */
  .mc-dayNum {
    font-size: 22px;
    font-weight: 700;
    color: #1f2330;
    line-height: 1;
  }

  /* цвет для disabled цифры */
  .num-disabled {
    color: rgba(31, 35, 48, 0.28);
  }

  /* ============================================================
 10) DOT (точка события)
 ============================================================ */
  .mc-dot {
    position: absolute;
    width: 6px;
    height: 6px;
    border-radius: 999px;
    right: 6px;
    top: 6px;

    /* лёгкий хайлайт, чтобы точка выглядела “дороже” */
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  .mc-dot--active {
    background: #1f2330;
  }

  .mc-dot--past {
    background: rgba(31, 35, 48, 0.28);
  }

  /* Выбранный день: точку оставляем, но слегка “собираем” визуал */
  .mc-dayInner.is-selected .mc-dot--active {
    background: #1f2330;
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.25);
  }

  /* ============================================================
 11) FX для стрелок (локально, легче чем card-interactive)
 ============================================================ */
  .mc-fx {
    position: relative;
    overflow: hidden;
  }

  .mc-fx-border,
  .mc-fx-glow,
  .mc-fx-sheen {
    position: absolute;
    inset: 0;
    pointer-events: none;
    border-radius: inherit;
  }

  .mc-fx-border {
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
  }

  .mc-fx-glow {
    opacity: 0;
    transition: opacity 0.25s ease;
    background: radial-gradient(160px 120px at 25% 18%, rgba(93, 95, 239, 0.14), transparent 70%);
  }

  .mc-fx-sheen {
    inset: -45% -65%;
    opacity: 0;
    transform: translateX(-40%) rotate(14deg);
    transition:
      transform 0.7s cubic-bezier(0.2, 0.9, 0.2, 1),
      opacity 0.25s ease;
    filter: blur(7px);
    background: linear-gradient(
      90deg,
      transparent 0%,
      transparent 44%,
      rgba(255, 255, 255, 0.18) 50%,
      transparent 56%,
      transparent 100%
    );
  }

  .mc-fx:hover .mc-fx-glow {
    opacity: 1;
  }

  .mc-fx:hover .mc-fx-sheen {
    opacity: 1;
    transform: translateX(40%) rotate(14deg);
  }

  /* motion-safe */
  @media (prefers-reduced-motion: reduce) {
    .mc-nav,
    .mc-dayInner,
    .mc-fx-glow,
    .mc-fx-sheen {
      transition: none !important;
    }
  }
</style>
