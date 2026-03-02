<template>
  <div class="w-full">
    <ui-app-page-hero
      :title="`Привет, ${userDisplayName}`"
      emoji="👋"
      description="Начни с малого — купи абонемент или запишись на пробное занятие и почувствуй прогресс уже на первой неделе"
    />

    <div class="flex gap-3">
      <!-- LEFT COLUMN -->
      <div class="w-[450px] min-w-0 space-y-3">
        <payment-pending-invoice-card
          :visible="invoiceVisible"
          :invoice="invoiceVmForCard"
          @pay="onPay"
        />

        <div class="grid grid-cols-2 gap-3">
          <div
            class="card-interactive flex min-h-[140px] cursor-pointer flex-col rounded-[26px] bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E1E8ED_114.45%)] p-5 text-left ring-1 ring-black/5"
            @click="onBuyAbonement"
          >
            <div class="card-border" />
            <div
              class="card-glow bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.35),transparent_65%)]"
            />
            <div class="card-sheen bg-white/35 blur-[1px]" />

            <div class="relative flex h-full flex-col">
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <img
                    src="/icons/general/check.svg"
                    alt=""
                    class="h-[25px] w-[25px]"
                    draggable="false"
                  />
                  <div class="text-[18px] leading-none font-bold text-[#202020]">Абонемент</div>
                  <div
                    class="grid h-[33px] w-[33px] shrink-0 place-items-center rounded-full bg-white/80 ring-1 ring-black/5"
                  >
                    <span class="-mt-[2px] text-[22px] leading-none text-[#202020]">+</span>
                  </div>
                </div>
              </div>

              <div class="mt-auto pt-6 text-[18px] leading-[1.15] text-[#202020]">
                Купи абонемент
                <br />
                с выгодой
                <span class="font-bold">до 30%</span>
              </div>
            </div>
          </div>

          <div
            class="card-interactive flex min-h-[140px] flex-col rounded-[26px] bg-[linear-gradient(144.48deg,#F4F5F7_20.83%,#D6E7F0_103.84%)] p-5 ring-1 ring-black/5"
          >
            <div class="card-border" />
            <div
              class="card-glow bg-[radial-gradient(140px_140px_at_20%_10%,rgba(179,214,255,0.35),transparent_65%)]"
            />
            <div class="card-sheen bg-white/35 blur-[1px]" />

            <div class="relative flex h-full flex-col">
              <div class="flex items-center gap-3">
                <img src="/icons/general/gift.svg" alt="" class="h-6 w-6" draggable="false" />
                <div class="text-[20px] leading-none font-bold text-[#202020]">Бонусы</div>
              </div>

              <div class="mt-auto pt-6">
                <div class="text-[52px] leading-none font-bold text-[#202020]">0</div>
                <div class="mt-2 text-[15px] leading-none text-[#7E879C]">
                  нет активного абонемента
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN -->
      <aside class="w-[420px] shrink-0">
        <div
          class="relative overflow-hidden rounded-[35px] bg-[linear-gradient(144.48deg,#F4F5F7_20.83%,#D6E7F0_103.84%)] p-5 ring-1 ring-black/5"
        >
          <div class="card-border" />
          <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_160px_at_18%_12%,rgba(255,255,255,0.55),transparent_70%)]"
          />

          <div class="relative overflow-hidden rounded-[30px] bg-white ring-1 ring-black/[3%]">
            <div class="card-border" />
            <div
              class="card-glow bg-[radial-gradient(220px_160px_at_18%_15%,rgba(93,95,239,0.12),transparent_70%)]"
            />
            <div class="card-sheen bg-white/35 blur-[1px]" />

            <ClientOnly>
              <pages-index-home-mini-calendar
                :model-value="selectedDate"
                :events="calendarEventDays"
                :disable-past="true"
                @update:model-value="onCalendarSelected"
              />
              <template #fallback>
                <div class="h-[320px] rounded-[30px] bg-[#F4F6FB]" />
              </template>
            </ClientOnly>
          </div>

          <div
            v-if="hasScheduledDemo"
            class="mt-5 flex min-h-[130px] flex-col rounded-[30px] bg-white p-5"
          >
            <div class="text-center text-[15px] leading-none text-[#C7C9D1]">
              Запланированное занятие:
            </div>

            <div class="mt-4 flex-1">
              <div v-if="sessionsToShow.length === 0" class="py-2 text-center">
                <div class="text-[15px] text-[#8B93A7]">На выбранную дату занятий нет</div>
              </div>

              <div v-else class="space-y-4">
                <div v-for="item in sessionsToShow" :key="item.id" class="flex items-start gap-3">
                  <img
                    src="/icons/general/schedule.svg"
                    alt=""
                    class="h-[33px] w-[33px] shrink-0"
                  />
                  <div class="min-w-0 flex-1">
                    <div class="text-[20px] leading-[1.15] font-semibold text-[#333333]">
                      {{ item.dateLabel }}
                    </div>
                    <div
                      v-if="item.timeLabel"
                      class="mt-1 flex items-center gap-2 text-[15px] leading-none text-[#8B93A7]"
                    >
                      <span>{{ item.timeLabel }}</span>
                      <span
                        class="rounded-full px-2 py-1 text-[11px] leading-none font-medium"
                        :class="item.statusBadgeClass"
                      >
                        {{ item.statusLabel }}
                      </span>
                    </div>
                  </div>

                  <button
                    v-if="item.status === 'scheduled'"
                    type="button"
                    class="mt-1 shrink-0"
                    aria-label="Редактировать"
                    @click="openModifyLesson(item)"
                  >
                    <img
                      src="/icons/general/board.svg"
                      alt=""
                      class="h-[20px] w-[20px] opacity-20"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            v-else
            type="button"
            class="group card-interactive relative mt-5 flex w-full items-center gap-4 overflow-hidden rounded-[30px] bg-white p-4 text-left ring-1 ring-black/5"
            @click="onAddTrialLesson"
          >
            <div class="card-border" />
            <div
              class="card-glow bg-[radial-gradient(220px_160px_at_18%_15%,rgba(93,95,239,0.12),transparent_70%)]"
            />
            <div class="card-sheen bg-white/35 blur-[1px]" />

            <div
              class="relative grid aspect-square size-12 shrink-0 place-items-center rounded-full bg-[#202020] text-[28px] leading-none text-white"
            >
              +
            </div>
            <div class="relative min-w-0">
              <div class="text-[18px] font-semibold text-[#202020]">Добавить пробное занятие</div>
              <div class="text-[14px] text-[#8B93A7]">{{ trialButtonSubtitle }}</div>
            </div>

            <span
              aria-hidden="true"
              class="relative ml-auto text-[#1F2330]/25 transition group-hover:text-[#1F2330]/40"
            >
              ↗
            </span>
          </button>
        </div>
      </aside>
    </div>

    <div v-if="!invoiceVisible" class="mt-6">
      <div
        class="card-interactive relative overflow-hidden rounded-[40px] bg-[linear-gradient(135deg,#D7E2FF_0%,#E9EEFF_35%,#FFFFFF_110%)] p-8 ring-1 ring-black/5"
      >
        <div class="card-border" />
        <div
          class="card-glow bg-[radial-gradient(260px_180px_at_18%_10%,rgba(93,95,239,0.22),transparent_70%)]"
        />
        <div class="card-sheen bg-white/35 blur-[1px]" />
        <div
          class="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(93,95,239,0.30),transparent_60%)] blur-[2px]"
        />

        <div class="relative">
          <div class="text-center text-[30px] leading-[1.1] font-bold text-[#000000]">
            Нужна помощь с записью на занятие
            <br />
            или покупкой абонемента?
          </div>

          <div class="mt-5 flex items-center justify-between gap-6">
            <div class="text-left text-[16px] leading-[1.35] text-[#202020] opacity-90">
              Свяжитесь с нами по телефону
              <a
                href="tel:+70001111111"
                class="ml-1 inline-flex items-center gap-2 rounded font-semibold text-[#5D5FEF] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#5D5FEF]/25 focus-visible:outline-none"
              >
                +7 (000) 111-11-11
                <span aria-hidden="true" class="text-[#5D5FEF]/70">↗</span>
              </a>
              <br />
              или оставьте заявку. Наши менеджеры всегда готовы вам помочь.
            </div>

            <ui-app-button
              preset="primary"
              :radius="23"
              :font-size="20"
              :max-width="269"
              full-width
              class-name="!h-[73px] font-light"
              @click="onNeedHelp"
            >
              НУЖНА ПОМОЩЬ
            </ui-app-button>
          </div>
        </div>
      </div>
    </div>

    <modals-demo-modal-actions
      :show="showModifyLessonModal"
      :duration-minutes="modifyDurationMinutes"
      :summary="modifySummary"
      :is-past-lesson="modifyIsPastLesson"
      @cancel="closeModifyLesson"
      @cancel-lesson="onAskCancelLesson"
      @reschedule="onRescheduleLesson"
    />

    <modals-demo-modal-create
      v-model:selected-date="selectedDate"
      v-model:selected-time="selectedTime"
      :show="showTrialModal"
      :user-display-name="userDisplayName"
      :user-avatar-src="userAvatarSrc"
      :duration-minutes="TRIAL_DURATION"
      :slots-by-date="slotsByDate"
      :is-slots-loading="isTrialSlotsLoading"
      :min-page="minPage"
      :max-page="maxPage"
      @request-day-slots="onRequestDaySlots"
      @cancel="onTrialCancel"
      @confirm="onTrialConfirm"
    />

    <modals-base-modal-result
      :show="showResultModal"
      :preset="resultPreset"
      @close="showResultModal = false"
      @action="onResultOk"
    />

    <modals-payment-modal-abonements
      v-model="isCatalogOpen"
      :tabs="catalog.tabs.value"
      :active-tab="catalog.activeTab.value"
      :cards="catalog.activeCards.value"
      :is-loading="catalog.isLoading.value"
      @check-active-payments="fetchActivePayment({ spinner: false })"
      @tab-change="catalog.setTab"
      @buy="onBuyFromModal"
    />
    <modals-base-modal-confirm
      :show="showCancelConfirm"
      title="Отменить занятие?"
      :description="cancelConfirmDescription"
      confirm-text="Да, отменить"
      cancel-text="Не отменять"
      :is-loading="isCancelLoading"
      @cancel="closeCancelConfirm"
      @confirm="confirmCancelLesson"
    />
    <modals-payment-modal-already-created v-model="showPaymentAlreadyCreated" />
  </div>
</template>

<script setup lang="ts">
  import { useIntervalFn } from '@vueuse/core';
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  import type { ResultPresetKey } from '~/components/modals/base/ModalResult.vue';
  import {
    extractYmdFromDateTimeString,
    formatRuNumericDateTime,
    formatRuWeekdayWithDots,
    formatTimeHHmm,
    isPastDateTime,
    parseApiDateTime,
    startOfDay,
    toApiDateTimeLocal,
    toDateKey,
    todayStart,
  } from '~/utils/dateTime';

  // =========================
  // Types
  // =========================
  type DemoSessionStatus = 'scheduled' | 'completed' | 'cancelled';

  type DemoSessionDto = {
    id: number;
    status: DemoSessionStatus;
    duration: number;
    start_time: string; // ISO или "YYYY-MM-DD HH:mm:ss"
    assistant_name?: string;
    assistant_phone?: string;
  };

  type UiSessionItem = {
    id: number;
    status: DemoSessionStatus;
    dateLabel: string;
    assistantName?: string;
    timeLabel?: string;
    statusLabel: string;
    statusBadgeClass: string;
  };

  type CancelDemoResponse = {
    success: boolean;
    message?: string;
    demo_session_id?: string | number;
  };

  type CreateDemoResponse = {
    success: boolean;
    demo_session?: {
      id: number;
      assistant_name: string;
      start_time: string;
      duration: number;
      status: 'scheduled';
    };
    message?: string;
  };

  type ApiAvailableSlotDto = { start: string };

  type AvailableSlotsResponse = {
    date: string;
    duration: string | number;
    available_slots: ApiAvailableSlotDto[];
    total_slots: number;
  };

  type MyDemoResponse = DemoSessionDto[] | { demo_sessions: DemoSessionDto[] };

  type PendingInvoiceCardVm = {
    number: string;
    date: string;
    type: string;
    waiting: string;
    amountText: string;
    canPay?: boolean;
  };

  // =========================
  // Const
  // =========================
  const TRIAL_DURATION = 40;
  const SLOT_DEDUP_TTL_MS = 60_000;

  // =========================
  // Stores / Composables
  // =========================
  const authStore = useAuthStore();
  const menuStore = useMenuStore();
  const { makeRequestAxios } = useAxios();
  const router = useRouter();

  // ✅ Payments (новая архитектура)
  const { paymentStore, fetchActivePayment, startPolling, stopPolling } = useActivePayment();
  const { vm: pendingInvoiceVm, openPayment } = usePendingInvoiceVm();
  const { createPaymentAndOpen } = usePaymentsFlow();
  const catalog = useAbonementsCatalog();

  // =========================
  // User UI
  // =========================
  const userDisplayName = computed<string>(() => {
    const u = authStore.user as any;
    if (!u) return 'Ученик';
    if (u.full_name) return String(u.full_name);

    const parts = [u.lastName, u.firstName, u.middleName].filter(Boolean);
    if (parts.length) return parts.join(' ');

    return String(u.email ?? 'Ученик');
  });

  const userAvatarSrc = computed<string | null>(() => {
    const u = authStore.user as any;
    // подставь сюда реальные поля, которые у тебя есть в user (avatarUrl / avatar_url / avatar)
    return (u?.avatarUrl ?? u?.avatar_url ?? u?.avatar ?? null) as string | null;
  });

  // =========================
  // Payments UI
  // =========================
  const invoiceVisible = computed<boolean>(() => paymentStore.hasPendingPayment);

  const invoiceVmForCard = computed<PendingInvoiceCardVm>(() => ({
    number: pendingInvoiceVm.value.number,
    date: pendingInvoiceVm.value.date,
    type: pendingInvoiceVm.value.type,
    waiting: pendingInvoiceVm.value.waiting,
    amountText: pendingInvoiceVm.value.amountText,
    canPay: pendingInvoiceVm.value.canPay,
  }));

  async function onPay(): Promise<void> {
    openPayment();
    await fetchActivePayment({ spinner: false });
    startPolling();
  }

  // =========================
  // Modals / UI state
  // =========================
  const showModifyLessonModal = ref(false);
  const showTrialModal = ref(false);
  const showResultModal = ref(false);
  const isCatalogOpen = ref(false);
  const showPaymentAlreadyCreated = ref(false);

  const showCancelConfirm = ref(false);
  const isCancelLoading = ref(false);

  const resultPreset = ref<ResultPresetKey>('trialLessonCreated');

  function showResult(preset: ResultPresetKey): void {
    resultPreset.value = preset;
    showResultModal.value = true;
  }

  function showGenericError(message?: unknown): void {
    // Если хочешь текст ошибки прямо в описании — тогда надо расширять ModalResult (см. ниже примечание).
    // Пока — единый пресет.
    console.warn(message);
    showResult('genericError');
  }

  const redirectAfterResultOk = ref<string | null>(null);

  // =========================
  // Demo sessions (data)
  // =========================
  const demoSessions = ref<DemoSessionDto[]>([]);

  async function fetchMyDemoSessions(): Promise<void> {
    const { data, error } = await makeRequestAxios<MyDemoResponse>(
      'GET',
      'demo/my-demo',
      {},
      {
        spinner: true,
        spinnerMessage: 'Загружаем занятия…',
        spinnerDelayMs: 150,
        spinnerMinVisibleMs: 400,
      },
    );

    if (error || !data) {
      console.warn('[demo/my-demo] failed:', error);
      return;
    }

    if (Array.isArray(data)) {
      demoSessions.value = data;
      return;
    }

    const anyData = data as any;

    if (Array.isArray(anyData?.demo_sessions)) {
      demoSessions.value = anyData.demo_sessions;
      return;
    }
    if (Array.isArray(anyData?.demoSessions)) {
      demoSessions.value = anyData.demoSessions;
      return;
    }
    if (Array.isArray(anyData?.data)) {
      demoSessions.value = anyData.data;
      return;
    }

    console.warn('[demo/my-demo] unexpected response shape:', data);
    demoSessions.value = [];
  }

  const calendarEventDays = computed<readonly string[]>(() => {
    const days = demoSessions.value
      .filter(s => String(s.status).trim().toLowerCase() === 'scheduled')
      .map(s => extractYmdFromDateTimeString(s.start_time))
      .filter(Boolean);

    return Array.from(new Set(days));
  });

  // =========================
  // Active session (modify/reschedule/cancel)
  // =========================
  const activeSessionId = ref<number | null>(null);
  const rescheduleSessionId = ref<number | null>(null);

  const activeSession = computed<DemoSessionDto | null>(() =>
    activeSessionId.value
      ? (demoSessions.value.find(s => s.id === activeSessionId.value) ?? null)
      : null,
  );

  function openModifyLesson(item: UiSessionItem): void {
    activeSessionId.value = item.id;
    showModifyLessonModal.value = true;
  }

  function closeModifyLesson(): void {
    showModifyLessonModal.value = false;
    activeSessionId.value = null;
  }

  const modifySummary = computed(() => {
    const s = activeSession.value;
    if (!s) return '';
    const dt = parseApiDateTime(s.start_time);
    if (!dt) return '';
    return `${formatRuWeekdayWithDots(dt)} • ${formatTimeHHmm(dt)}`;
  });

  const modifyDurationMinutes = computed(() => activeSession.value?.duration ?? TRIAL_DURATION);

  const modifyIsPastLesson = computed(() => {
    const s = activeSession.value;
    const dt = s ? parseApiDateTime(s.start_time) : null;
    return dt ? isPastDateTime(dt) : false;
  });

  // =========================
  // Cancel confirm modal
  // =========================
  const cancelConfirmDescription = computed(() => {
    const s = activeSession.value;
    if (!s) return 'Вы уверены?';
    const dt = parseApiDateTime(s.start_time);
    if (!dt) return 'Занятие будет отменено и пропадёт из расписания.';
    return `Занятие ${formatRuWeekdayWithDots(dt)} • ${formatTimeHHmm(dt)} будет отменено.`;
  });

  function openCancelConfirm(): void {
    showCancelConfirm.value = true;
  }

  function closeCancelConfirm(): void {
    showCancelConfirm.value = false;
  }

  function onAskCancelLesson(): void {
    // активная сессия уже выбрана при openModifyLesson()
    showModifyLessonModal.value = false;
    openCancelConfirm();
  }

  async function confirmCancelLesson(): Promise<void> {
    const s = activeSession.value;
    if (!s) return;

    isCancelLoading.value = true;

    let data: CancelDemoResponse | undefined;
    let error: unknown;

    try {
      const res = await makeRequestAxios<CancelDemoResponse>('POST', `demo/${s.id}/cancel`);
      data = res.data;
      error = res.error;
    } finally {
      isCancelLoading.value = false;
    }

    if (error || !data?.success) {
      showGenericError(error || data?.message);
      return;
    }

    closeCancelConfirm();
    closeModifyLesson();
    resetSlotsCache();
    await fetchMyDemoSessions();
    showResult('trialLessonCanceled');
  }

  // =========================
  // Trial modal selection (parent = source of truth)
  // =========================
  const selectedDate = ref<Date>(todayStart());
  const selectedTime = ref<string>('');
  const isInitialDate = ref(true);

  const minPage = { month: 1, year: 2020 };
  const maxPage = { month: 12, year: 2030 };

  const slotsByDate = ref<Record<string, string[]>>({});
  const loadedDays = ref(new Map<string, number>());
  const activeDayRequestSeq = ref(new Map<string, number>());
  const dayRequestSeq = ref(0);

  function resetSlotsCache(): void {
    slotsByDate.value = {};
    loadedDays.value.clear();
    activeDayRequestSeq.value.clear();
  }

  function normalizeSlotTime(v: unknown): string {
    const raw = String(v ?? '').trim();
    if (!raw) return '';
    if (/^\d{2}:\d{2}$/.test(raw)) return raw;

    const dt = parseApiDateTime(raw);
    if (dt) return formatTimeHHmm(dt);

    return raw;
  }

  function uniqTimes(list: string[]): string[] {
    return Array.from(new Set(list.map(s => s.trim()).filter(Boolean)));
  }

  function ensureSelectedTimeForDay(dateKey: string): void {
    const list = slotsByDate.value[dateKey] ?? [];
    if (!list.length) {
      selectedTime.value = '';
      return;
    }
    if (!selectedTime.value || !list.includes(selectedTime.value)) selectedTime.value = list[0];
  }

  function isDayLoaded(key: string): boolean {
    const ts = loadedDays.value.get(key);
    return Boolean(ts) && Date.now() - Number(ts) < SLOT_DEDUP_TTL_MS;
  }

  function markDayLoaded(key: string): void {
    loadedDays.value.set(key, Date.now());
  }

  const dayLoadingCount = ref(0);
  const isTrialSlotsLoading = computed<boolean>(() => dayLoadingCount.value > 0);

  async function onRequestDaySlots(payload: {
    dateKey: string;
    durationMinutes: number;
  }): Promise<void> {
    const dateKey = String(payload?.dateKey ?? '').trim();
    const durationMinutes = TRIAL_DURATION;

    if (!dateKey) return;

    const dedupKey = `${dateKey}|${durationMinutes}`;
    if (isDayLoaded(dedupKey)) return;

    dayRequestSeq.value += 1;
    const requestSeq = dayRequestSeq.value;
    activeDayRequestSeq.value.set(dedupKey, requestSeq);

    dayLoadingCount.value++;

    try {
      const { data, error } = await makeRequestAxios<AvailableSlotsResponse>(
        'GET',
        'demo/available-slots',
        { date: dateKey, duration: durationMinutes },
        { spinner: false },
      );

      if (activeDayRequestSeq.value.get(dedupKey) !== requestSeq) return;

      if (error || !data) {
        loadedDays.value.delete(dedupKey);
        slotsByDate.value = { ...slotsByDate.value, [dateKey]: [] };
        if (toDateKey(selectedDate.value) === dateKey) ensureSelectedTimeForDay(dateKey);
        return;
      }

      markDayLoaded(dedupKey);

      const raw = data.available_slots ?? [];
      const times = raw.map(s => normalizeSlotTime(s.start)).filter(Boolean);
      const uniq = uniqTimes(times);

      slotsByDate.value = { ...slotsByDate.value, [dateKey]: uniq };
      if (toDateKey(selectedDate.value) === dateKey) ensureSelectedTimeForDay(dateKey);
    } catch (e) {
      if (activeDayRequestSeq.value.get(dedupKey) !== requestSeq) return;

      console.warn(e);
      loadedDays.value.delete(dedupKey);
      slotsByDate.value = { ...slotsByDate.value, [dateKey]: [] };
      if (toDateKey(selectedDate.value) === dateKey) ensureSelectedTimeForDay(dateKey);
    } finally {
      if (activeDayRequestSeq.value.get(dedupKey) === requestSeq) {
        activeDayRequestSeq.value.delete(dedupKey);
      }
      dayLoadingCount.value = Math.max(0, dayLoadingCount.value - 1);
    }
  }

  function onCalendarSelected(v: unknown): void {
    isInitialDate.value = false;

    if (v instanceof Date) {
      selectedDate.value = startOfDay(v) ?? v;
      return;
    }

    const s = String(v ?? '').trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(s);

    if (Number.isNaN(d.getTime())) return;
    selectedDate.value = startOfDay(d) ?? d;
  }

  function onAddTrialLesson(): void {
    selectedTime.value = '';
    showTrialModal.value = true;

    void onRequestDaySlots({
      dateKey: toDateKey(selectedDate.value),
      durationMinutes: TRIAL_DURATION,
    });
  }

  function onTrialCancel(): void {
    showTrialModal.value = false;
    rescheduleSessionId.value = null;
    activeSessionId.value = null;
  }

  function onRescheduleLesson(): void {
    const s = activeSession.value;
    if (!s) return;

    rescheduleSessionId.value = s.id;

    const dt = parseApiDateTime(s.start_time);
    if (dt) selectedDate.value = startOfDay(dt) ?? dt;

    selectedTime.value = '';
    closeModifyLesson();
    showTrialModal.value = true;

    void onRequestDaySlots({
      dateKey: toDateKey(selectedDate.value),
      durationMinutes: TRIAL_DURATION,
    });
  }

  async function onTrialConfirm(payload: {
    dateKey: string;
    time: string;
    start: Date;
    end: Date;
    durationMinutes: number;
  }): Promise<void> {
    showTrialModal.value = false;

    const body = {
      start_time: toApiDateTimeLocal(payload.start),
      duration: payload.durationMinutes || TRIAL_DURATION,
      notes: '',
    };

    // перенос = отмена старого + создание нового
    if (rescheduleSessionId.value) {
      const oldId = rescheduleSessionId.value;

      menuStore.startLoading('Переносим занятие…');
      try {
        const { data: cancelData, error: cancelError } = await makeRequestAxios<CancelDemoResponse>(
          'POST',
          `demo/${oldId}/cancel`,
        );

        if (cancelError || !cancelData?.success) {
          showGenericError(cancelError || cancelData?.message);
          await fetchMyDemoSessions();
          rescheduleSessionId.value = null;
          return;
        }

        const { data: createData, error: createError } = await makeRequestAxios<CreateDemoResponse>(
          'POST',
          'demo/',
          body,
        );

        resetSlotsCache();

        if (!createError && createData?.success) {
          await fetchMyDemoSessions();
          rescheduleSessionId.value = null;
          showResult('trialLessonRescheduled');
          return;
        }

        showGenericError(createError || createData?.message);
        await fetchMyDemoSessions();
        rescheduleSessionId.value = null;
        return;
      } finally {
        menuStore.stopLoading();
      }
    }

    const { data, error } = await makeRequestAxios<CreateDemoResponse>('POST', 'demo/', body, {
      spinner: true,
      spinnerMessage: 'Создаём пробное занятие…',
      spinnerDelayMs: 0,
      spinnerMinVisibleMs: 500,
    });

    if (!error && data?.success) {
      resetSlotsCache();
      await fetchMyDemoSessions();
      showResult('trialLessonCreated');
      return;
    }
    await fetchMyDemoSessions();
    showResult('trialLessonError');
  }

  // =========================
  // Sessions UI (selected day)
  // =========================
  const selectedDay = computed<Date>(() => startOfDay(selectedDate.value) ?? selectedDate.value);

  type ScheduledSessionItem = {
    dto: DemoSessionDto;
    startAt: Date;
    dateKey: string;
  };

  function getSessionStatusLabel(status: DemoSessionStatus): string {
    if (status === 'completed') return 'Проведено';
    if (status === 'cancelled') return 'Отменено';
    return 'Запланировано';
  }

  function getSessionStatusBadgeClass(status: DemoSessionStatus): string {
    if (status === 'completed') return 'bg-[#E9F8EE] text-[#2C7A4B]';
    if (status === 'cancelled') return 'bg-[#FDEDEE] text-[#B5475A]';
    return 'bg-[#EEF2FF] text-[#4B5FB0]';
  }

  function toUiSessionItem(s: DemoSessionDto): UiSessionItem {
    const dt = parseApiDateTime(s.start_time);
    const dateLabel = dt ? formatRuWeekdayWithDots(dt) : '';
    const time = dt ? formatTimeHHmm(dt) : '';
    return {
      id: s.id,
      status: s.status,
      dateLabel,
      timeLabel: time ? `${time} • ${s.duration} мин` : `${s.duration} мин`,
      statusLabel: getSessionStatusLabel(s.status),
      statusBadgeClass: getSessionStatusBadgeClass(s.status),
    };
  }

  const scheduledFutureSessions = computed<ScheduledSessionItem[]>(() =>
    demoSessions.value
      .filter(s => String(s.status).trim().toLowerCase() === 'scheduled')
      .map(s => {
        const dt = parseApiDateTime(s.start_time);
        return dt
          ? {
              dto: s,
              startAt: dt,
              dateKey: toDateKey(dt),
            }
          : null;
      })
      .filter((item): item is ScheduledSessionItem => {
        if (!item) return false;
        return item.startAt.getTime() >= Date.now();
      })
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime()),
  );

  const todaySessions = computed<UiSessionItem[]>(() => {
    const todayKey = toDateKey(todayStart());
    return scheduledFutureSessions.value
      .filter(s => s.dateKey === todayKey)
      .map(s => toUiSessionItem(s.dto));
  });

  const nearestFutureSession = computed<UiSessionItem[]>(() => {
    const nearest = scheduledFutureSessions.value[0];
    return nearest ? [toUiSessionItem(nearest.dto)] : [];
  });

  const selectedSessions = computed<UiSessionItem[]>(() => {
    const selectedKey = toDateKey(selectedDay.value);

    return demoSessions.value
      .map(s => {
        const dt = parseApiDateTime(s.start_time);
        return dt
          ? {
              dto: s,
              startAt: dt,
              dateKey: toDateKey(dt),
            }
          : null;
      })
      .filter((item): item is ScheduledSessionItem => Boolean(item && item.dateKey === selectedKey))
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
      .map(s => toUiSessionItem(s.dto));
  });

  const sessionsToShow = computed<UiSessionItem[]>(() => {
    if (isInitialDate.value) {
      if (todaySessions.value.length > 0) return todaySessions.value;
      return nearestFutureSession.value;
    }

    return selectedSessions.value;
  });

  const nextScheduledDemo = computed<DemoSessionDto | null>(() => {
    const scheduled = demoSessions.value
      .filter(s => String(s.status).trim().toLowerCase() === 'scheduled')
      .slice()
      .sort(
        (a, b) =>
          (parseApiDateTime(a.start_time)?.getTime() ?? 0) -
          (parseApiDateTime(b.start_time)?.getTime() ?? 0),
      );

    return scheduled[0] ?? null;
  });

  const hasScheduledDemo = computed<boolean>(() => Boolean(nextScheduledDemo.value));

  const trialButtonSubtitle = computed<string>(() => {
    if (!nextScheduledDemo.value) return 'Выберите дату в календаре и запишитесь на пробное';
    const d = parseApiDateTime(nextScheduledDemo.value.start_time);
    if (!d) return 'Есть запланированное занятие';
    return `Запланировано: ${formatRuNumericDateTime(d)}`;
  });

  // =========================
  // Abonements catalog / buy
  // =========================
  async function onBuyAbonement(): Promise<void> {
    isCatalogOpen.value = true;
    await catalog.ensureLoaded();
  }

  async function onBuyFromModal(payload: { id: string }): Promise<void> {
    const meta = catalog.getBuyPayload(payload.id);
    if (!meta) return;

    const wasPending = paymentStore.hasPendingPayment;

    const ok = await createPaymentAndOpen({
      offerId: meta.isSpecial ? Number(meta.id) : null,
      abonementId: meta.isSpecial ? null : Number(meta.id),
      productName: meta.name,
    });

    if (!ok) return;

    await fetchActivePayment({ spinner: false });

    const isPendingNow = paymentStore.hasPendingPayment;

    if (wasPending && isPendingNow) {
      showPaymentAlreadyCreated.value = true;
      isCatalogOpen.value = false;
      return;
    }

    isCatalogOpen.value = false;
  }

  function onNeedHelp(): void {
    // TODO: связать с чатом/обратным звонком
  }

  async function onResultOk(): Promise<void> {
    const to = redirectAfterResultOk.value;
    redirectAfterResultOk.value = null;

    if (to) await router.replace(to);
  }

  // =========================
  // Payment status watcher (single, no duplicates)
  // =========================
  watch(
    () => paymentStore.pendingFinishedAt,
    async ts => {
      if (!ts) return;

      // ✅ добираем финальные данные (внутри useActivePayment обновятся токены/роль)
      await fetchActivePayment({ spinner: false });

      // ✅ гасим событие после fetch’а
      paymentStore.clearPendingFinished();

      if (authStore.role === 'student') {
        showResult('paymentSuccess');
        redirectAfterResultOk.value = '/';
        return;
      }

      resultPreset.value = 'paymentError';
      showResultModal.value = true;
    },
  );

  // =========================
  // Lifecycle
  // =========================
  onMounted(async () => {
    await fetchActivePayment({ spinner: false });
    startPolling();
    await fetchMyDemoSessions();
  });

  onBeforeUnmount(() => {
    stopPolling();
  });

  // оставляем этот интервал, если он у тебя нужен для демо/слотов (не для оплат)
  useIntervalFn(() => void fetchMyDemoSessions(), 60_000, { immediate: false });
</script>
