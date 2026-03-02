<template>
  <div class="w-full">
    <ui-app-page-hero
      title="Мой баланс"
      emoji="💸"
      description="Здесь — ваши абонементы, неоплаченные счета и история покупок"
    />

    <section class="mt-10">
      <div class="text-[20px] font-bold text-[#202020]">Активные абонементы</div>

      <div class="mt-5 space-y-6">
        <div class="relative">
          <div
            class="absolute top-2 bottom-2 left-1/2 hidden w-px -translate-x-1/2 bg-black/10 md:block"
            aria-hidden="true"
          />

          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <!-- ACTIVE ABONEMENT CARD (not clickable) -->
            <div
              class="card-interactive relative flex min-h-[200px] w-full flex-col overflow-hidden rounded-[26px] bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E1E8ED_114.45%)] p-6 text-left ring-1 ring-black/5"
            >
              <div class="card-border" />
              <div
                class="card-glow bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.35),transparent_65%)]"
              />
              <div class="card-sheen bg-white/35 blur-[1px]" />

              <div class="relative flex h-full flex-col">
                <div class="flex items-start justify-between gap-4">
                  <div class="flex items-center gap-3">
                    <img
                      src="/icons/general/check.svg"
                      alt="Абонемент"
                      class="h-[25px] w-[25px]"
                      draggable="false"
                    />
                    <div class="text-[18px] leading-none font-bold text-[#202020]">Абонемент</div>
                  </div>

                  <!-- Receipt icon: only clickable element -->
                  <button
                    type="button"
                    class="group grid h-[47px] w-[47px] place-items-center rounded-full disabled:pointer-events-none disabled:opacity-40"
                    :title="receiptTitle"
                    :aria-label="receiptTitle"
                    :disabled="!abonementUi.canOpenReceipt"
                    @click="onOpenReceipt"
                  >
                    <img
                      src="/icons/general/check.svg"
                      alt=""
                      class="h-[47px] w-[47px] opacity-70 transition-opacity group-hover:opacity-100"
                      draggable="false"
                    />
                  </button>
                </div>

                <div class="mt-6 text-[32px] leading-[1.05] font-medium text-[#2B2B2B]">
                  {{ abonementUi.title }}
                </div>

                <div class="mt-auto pt-6">
                  <div class="h-[14px] w-full overflow-hidden rounded-full bg-black/10">
                    <div
                      class="h-full rounded-full bg-[#2B2B2B] transition-[width] duration-700 ease-out"
                      :style="{ width: `${subPercent}%` }"
                    />
                  </div>

                  <div class="mt-3 flex items-center justify-between text-[16px] text-[#2B2B2B]">
                    <div class="font-normal">Осталось занятий</div>
                    <div class="font-semibold">{{ abonementUi.leftText }}</div>
                  </div>

                  <div class="mt-2 text-[13px] leading-[1.2] text-[#8B93A7]">
                    {{ abonementCaption }}
                  </div>
                </div>
              </div>
            </div>

            <!-- ADD ABONEMENT -->
            <button
              type="button"
              class="card-interactive relative flex min-h-[200px] w-full flex-col overflow-hidden rounded-[26px] bg-[linear-gradient(144.48deg,#F4F5F7_20.83%,#D6E7F0_103.84%)] p-6 text-left ring-1 ring-black/5 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_16px_44px_rgba(31,35,48,0.10)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2"
              aria-label="Добавить новый абонемент"
              @click="openCatalog"
              @keydown.enter.prevent="openCatalog"
              @keydown.space.prevent="openCatalog"
            >
              <div class="card-border" />
              <div
                class="card-glow bg-[radial-gradient(140px_140px_at_20%_10%,rgba(179,214,255,0.35),transparent_65%)]"
              />
              <div class="card-sheen bg-white/35 blur-[1px]" />

              <div class="relative flex h-full flex-col">
                <div class="flex items-center gap-3">
                  <div
                    class="grid h-[33px] w-[33px] shrink-0 place-items-center rounded-full bg-white/80 ring-1 ring-black/5"
                    aria-hidden="true"
                  >
                    <span class="-mt-[2px] text-[22px] leading-none text-[#202020]">+</span>
                  </div>
                  <div class="text-[18px] leading-none font-bold text-[#202020]">
                    Добавить абонемент
                  </div>
                </div>

                <div class="mt-auto pt-6 text-[18px] leading-[1.15] text-[#202020]">
                  Купи абонемент
                  <br />
                  с выгодой
                  <span class="font-bold">до 30%</span>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <payment-pending-invoice-card
            :visible="invoiceVisible"
            :invoice="invoiceCardVm"
            @pay="openPayment"
          />
          <div class="hidden md:block" aria-hidden="true" />
        </div>
      </div>
    </section>

    <section class="mt-12">
      <div class="flex items-center justify-between gap-4">
        <div class="text-[20px] leading-[1.2] font-bold text-[#2B2B2B]">История покупок</div>

        <button
          type="button"
          class="rounded-full px-4 py-2 text-[14px] font-medium text-black/55 transition hover:bg-black/[0.04] hover:text-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40"
          :disabled="isHistoryLoading"
          aria-label="Обновить историю покупок"
          title="Обновить"
          @click="fetchPaymentHistory"
        >
          Обновить
        </button>
      </div>

      <div class="mt-5">
        <div
          class="grid grid-cols-[1.35fr_1.45fr_1fr_0.9fr_56px] gap-6 px-3 pr-[46px] text-[15px] font-normal text-[#A6A6A6]"
        >
          <div>Получатель</div>
          <div>Тип операции</div>
          <div>Дата</div>
          <div>Стоимость</div>
          <div>Чек</div>
        </div>

        <div class="mt-3">
          <ui-app-scroll-area max-height="260px">
            <div class="divide-y divide-black/5">
              <!-- Loading skeleton -->
              <div v-if="isHistoryLoading" class="px-3 py-4">
                <div class="space-y-3">
                  <div
                    v-for="i in 6"
                    :key="i"
                    class="grid grid-cols-[1.35fr_1.45fr_1fr_0.9fr_56px] items-center gap-4 rounded-[14px] px-3 py-4"
                  >
                    <div class="h-5 w-[70%] animate-pulse rounded bg-black/5" />
                    <div class="h-5 w-[80%] animate-pulse rounded bg-black/5" />
                    <div class="h-5 w-[55%] animate-pulse rounded bg-black/5" />
                    <div class="h-5 w-[45%] animate-pulse rounded bg-black/5" />
                    <div class="flex justify-center">
                      <div class="h-9 w-9 animate-pulse rounded-full bg-black/5" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Error -->
              <div v-else-if="historyError" class="px-3 py-6">
                <div class="rounded-[16px] bg-black/[0.02] p-4 ring-1 ring-black/5">
                  <div class="text-[16px] font-semibold text-[#202020]">
                    Не удалось загрузить историю
                  </div>
                  <div class="mt-1 text-[14px] leading-[1.35] text-black/45">
                    {{ historyError }}
                  </div>

                  <div class="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      class="rounded-full bg-black/5 px-4 py-2 text-[14px] font-medium text-[#202020] transition hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2"
                      @click="fetchPaymentHistory"
                    >
                      Повторить
                    </button>

                    <div class="text-[13px] text-black/35">
                      Если ошибка повторяется — проверь доступность API и токен.
                    </div>
                  </div>
                </div>
              </div>

              <!-- Empty -->
              <div v-else-if="history.length === 0" class="px-3 py-6">
                <div class="rounded-[16px] bg-black/[0.02] p-4 ring-1 ring-black/5">
                  <div class="text-[15px] font-semibold text-[#202020]">Пока нет покупок</div>
                  <div class="mt-1 text-[14px] leading-[1.35] text-black/45">
                    Здесь появятся оплаченные абонементы и персональные предложения.
                  </div>
                </div>
              </div>

              <!-- Rows -->
              <div
                v-for="row in history"
                v-else
                :key="row.key"
                class="group grid grid-cols-[1.35fr_1.45fr_1fr_0.9fr_56px] items-center gap-4 rounded-[14px] px-3 py-4 transition-colors duration-150 hover:bg-black/[0.02]"
              >
                <div class="text-[15px] font-medium text-[#404040]">{{ row.receiver }}</div>
                <div class="text-[15px] font-medium text-[#B4B1B1]">{{ row.operation }}</div>
                <div class="min-w-[150px] text-[15px] font-medium text-[#B4B1B1]">
                  {{ row.date }}
                </div>
                <div class="text-[15px] font-bold text-[#404040]">
                  {{ formatRub(row.amountRub) }}
                </div>

                <div class="flex justify-center">
                  <button
                    type="button"
                    class="flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-150 hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/15 active:bg-black/10 disabled:pointer-events-none disabled:opacity-35"
                    :disabled="!row.canOpenReceipt"
                    :aria-label="row.receiptTitle"
                    :title="row.receiptTitle"
                    @click="onOpenHistoryReceipt(row)"
                  >
                    <img
                      src="/icons/general/check.svg"
                      alt=""
                      class="h-6 w-6 opacity-35 transition-opacity group-hover:opacity-55"
                      draggable="false"
                    />
                  </button>
                </div>
              </div>
            </div>
          </ui-app-scroll-area>
        </div>
      </div>
    </section>

    <!-- Модалка каталога — максимально тупая: только UI и события -->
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
  </div>
</template>

<script setup lang="ts">
  import { useDocumentVisibility, useTransition } from '@vueuse/core';
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  import { formatRub } from '~/utils/ru';

  type HistoryRow = {
    key: string;
    receiver: string;
    operation: string;
    date: string;
    amountRub: number; // оставляем в копейках (как было в демо)
    canOpenReceipt: boolean;
    receiptTitle: string;
    // на будущее:
    receiptUrl?: string | null;
  };

  type InvoiceCardVm = {
    number: string;
    date: string;
    type: string;
    waiting: string;
    amountText: string;
    canPay?: boolean;
  };

  type PaymentHistoryApiItem = {
    amount_rub: string; // "242.43"
    created_at: string;
    product_type: 'abonement' | 'offer' | string;
    product?: {
      type: 'abonement' | 'offer' | string;
      name: string;
    };
    // пока с бека не приходит чек — оставляем заглушку
    receipt_url?: string | null;
  };

  type PaymentHistoryApiResponse = {
    payments: PaymentHistoryApiItem[];
  };

  // =========================
  // State
  // =========================
  const isCatalogOpen = ref(false);

  // =========================
  // Axios
  // =========================
  const { makeRequestAxios } = useAxios();

  // =========================
  // Composables
  // =========================
  const { paymentStore, fetchActivePayment, startPolling, stopPolling } = useActivePayment();
  const { vm: invoiceVm, openPayment } = usePendingInvoiceVm();
  const { createPaymentAndOpen } = usePaymentsFlow();
  const catalog = useAbonementsCatalog();

  const { ui: abonementUi, fetchActiveAbonement } = useActiveAbonement();

  // =========================
  // Derived (invoice tile)
  // =========================
  const invoiceVisible = computed<boolean>(() => paymentStore.hasPendingPayment);

  const invoiceCardVm = computed<InvoiceCardVm>(() => ({
    number: invoiceVm.value?.number ?? '',
    date: invoiceVm.value?.date ?? '',
    type: invoiceVm.value?.type ?? '',
    waiting: invoiceVm.value?.waiting ?? '',
    amountText: invoiceVm.value?.amountText ?? '',
    canPay: invoiceVm.value?.canPay,
  }));

  // =========================
  // Abonement captions / receipt titles
  // =========================
  type CaptionKey = typeof abonementUi.value.captionKey;
  type ReceiptKey = typeof abonementUi.value.receiptTitleKey;

  const CAPTIONS: Record<CaptionKey, string> = {
    'caption.loading': 'Загрузка…',
    'caption.none': 'Нет абонемента',
    'caption.active': 'Активен',
    'caption.empty': 'Занятия закончились',
    'caption.expired': 'Срок истёк',
    'caption.paused': 'На паузе',
  };

  const RECEIPT_TITLES: Record<ReceiptKey, string> = {
    'receipt.available': 'Чек об оплате',
    'receipt.unavailable': 'Чек недоступен',
  };

  const abonementCaption = computed(() => CAPTIONS[abonementUi.value.captionKey] ?? '—');
  const receiptTitle = computed(() => RECEIPT_TITLES[abonementUi.value.receiptTitleKey] ?? 'Чек');

  // =========================
  // UI actions
  // =========================
  async function openCatalog(): Promise<void> {
    isCatalogOpen.value = true;
    await catalog.ensureLoaded();
  }

  async function onBuyFromModal(payload: { id: string }): Promise<void> {
    const meta = catalog.getBuyPayload(payload.id);
    if (!meta) return;

    const ok = await createPaymentAndOpen({
      offerId: meta.isSpecial ? Number(meta.id) : null,
      abonementId: meta.isSpecial ? null : Number(meta.id),
      productName: meta.name,
    });

    if (!ok) return;

    isCatalogOpen.value = false;

    // обновляем источники правды
    await fetchActivePayment({ spinner: false });
    await fetchActiveAbonement({ spinner: false });

    // UX: после покупки — сразу обновим историю
    await fetchPaymentHistory();
  }

  function onOpenReceipt(): void {
    // TODO: позже откроем чек (url/модалка). Пока — заглушка.
    console.log('[receipt] open receipt is not implemented yet', {
      paymentId: abonementUi.value.paymentId,
    });
  }

  function onOpenHistoryReceipt(row: HistoryRow): void {
    if (!row.canOpenReceipt) return;

    // TODO: позже откроем чек (url/модалка). Пока — заглушка.
    console.log('[history-receipt] open receipt is not implemented yet', row);
  }

  // =========================
  // History (API)
  // =========================
  const history = ref<HistoryRow[]>([]);
  const isHistoryLoading = ref(false);
  const historyError = ref<string>('');

  function formatRuDate(input: string): string {
    const d = new Date(input);
    if (Number.isNaN(d.getTime())) return String(input || '—');

    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(d);
  }

  function toRubKopeks(amountRub: string): number {
    // amount_rub приходит строкой "242.43"
    const n = Number(String(amountRub).replace(',', '.'));
    if (!Number.isFinite(n)) return 0;
    return Math.round(n * 100);
  }

  async function fetchPaymentHistory(): Promise<void> {
    isHistoryLoading.value = true;
    historyError.value = '';

    try {
      const res = (await makeRequestAxios('GET', 'payment/history')) as {
        data: PaymentHistoryApiResponse;
      };

      const items = res.data?.payments ?? [];

      history.value = items.map(p => {
        const opName =
          p.product?.name ||
          (p.product_type === 'offer' ? 'Персональное предложение' : 'Абонемент');

        const key = `${p.created_at}|${opName}|${p.amount_rub}`;

        // Пока бек не отдаёт чек — кнопка выключена (но UI понятный)
        const canOpenReceipt = Boolean(p.receipt_url);
        const receiptTitle = canOpenReceipt ? 'Открыть чек' : 'Чек пока недоступен';

        return {
          key,
          receiver: 'SELFREE_SCHOOL',
          operation: opName,
          date: formatRuDate(p.created_at),
          amountRub: toRubKopeks(p.amount_rub),
          canOpenReceipt,
          receiptTitle,
          receiptUrl: p.receipt_url ?? null,
        };
      });
    } catch (e: any) {
      history.value = [];
      historyError.value = e?.message ? String(e.message) : 'Неизвестная ошибка';
    } finally {
      isHistoryLoading.value = false;
    }
  }

  // =========================
  // Sub progress animation (UI only)
  // =========================
  const subProgressTarget = ref(0);
  const subProgressSmooth = useTransition(subProgressTarget, { duration: 1000 });
  const hasAnimatedOnce = ref(false);

  const subPercent = computed<number>(() =>
    Math.max(0, Math.min(100, Math.round(subProgressSmooth.value))),
  );

  watch(
    () => abonementUi.value.percent,
    v => {
      const next = Math.max(0, Math.min(100, Math.round(v)));
      if (!hasAnimatedOnce.value) {
        hasAnimatedOnce.value = true;
        subProgressTarget.value = 0;
        requestAnimationFrame(() => (subProgressTarget.value = next));
        return;
      }
      subProgressTarget.value = next;
    },
    { immediate: true },
  );

  // =========================
  // Polling: не долбим API без нужды
  // =========================
  const visibility = useDocumentVisibility();

  watch(
    [() => paymentStore.hasPendingPayment, () => visibility.value],
    ([hasPending, vis]) => {
      const canPoll = Boolean(hasPending) && vis === 'visible';
      if (canPoll) startPolling();
      else stopPolling();
    },
    { immediate: true },
  );

  // =========================
  // Lifecycle
  // =========================
  onMounted(() => {
    void fetchActivePayment({ spinner: false });
    void fetchActiveAbonement({ spinner: false });
    void fetchPaymentHistory();
  });

  onBeforeUnmount(() => {
    stopPolling();
  });
</script>
