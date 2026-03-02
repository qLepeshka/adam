<template>
  <div class="w-full">
    <!-- Page container -->
    <div class="">
      <ui-app-page-hero
        title="Бонусная программа Selfree"
        emoji=" ✨"
        description="Выполняй задания на платформе, проявляй активность и копи баллы на своем счете. Используй
          бонусы, чтобы оплатить часть стоимости следующего абонемента."
      />
      <!-- Balance card -->
      <div class="mt-6 sm:mt-7">
        <ui-bonus-balance-card
          :balance-label="balanceLabel"
          :is-loading="isBalanceLoading"
          max-width-class="max-w-full sm:max-w-[350px]"
        />
      </div>
      <!-- Available tasks -->
      <div class="mt-8 sm:mt-10">
        <div class="text-[16px] leading-[1.2] font-bold text-[#202020] sm:text-[20px]">
          <span class="sr-only">Доступные задания</span>
          <span
            v-if="isCodeLoading"
            class="inline-flex h-[18px] w-[190px] overflow-hidden rounded-full bg-black/10"
          >
            <span
              class="h-full w-full -translate-x-full animate-[shimmer_1.2s_linear_infinite] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)]"
            />
          </span>
          <span v-else>Доступные задания</span>
        </div>

        <div class="mt-4">
          <div
            class="card-interactive relative w-full max-w-[800px] overflow-hidden rounded-[28px] bg-[linear-gradient(268.67deg,#EAF0F5_-4.61%,#B9E5EC_53.09%)] px-4 py-6 ring-1 ring-black/5 sm:rounded-[40px] sm:px-12 sm:py-12"
          >
            <div class="card-border" />
            <div
              class="card-glow bg-[radial-gradient(280px_200px_at_18%_12%,rgba(255,255,255,0.55),transparent_72%)]"
            />
            <div class="card-sheen bg-white/35 blur-[1px]" />

            <!-- Title -->
            <div
              class="relative text-[18px] leading-[1.25] font-bold text-[#202020] sm:text-[36px] sm:leading-[1.05]"
            >
              Приводите друзей и получите 1500 ₽ на свой бонусный счет
            </div>

            <!-- Referral link  -->
            <div
              class="relative mt-4 flex h-[44px] w-full min-w-0 items-center rounded-[12px] bg-white px-3 transition-all duration-200 sm:mt-7 sm:h-[53px] sm:rounded-[15px] sm:px-5"
              :class="[
                copied
                  ? 'shadow-[0_18px_45px_rgba(185,229,236,0.35)] ring-2 ring-[#B9E5EC]'
                  : 'ring-1 ring-black/10 hover:-translate-y-[1px] hover:shadow-[0_12px_28px_rgba(32,32,32,0.08)]',
                isCodeLoading ? 'pointer-events-none' : '',
              ]"
              :aria-busy="isCodeLoading"
            >
              <!-- shimmer overlay (soft aqua) -->
              <Transition
                enter-active-class="duration-250 ease-out"
                enter-from-class="opacity-0"
                enter-to-class="opacity-100"
                leave-active-class="duration-350 ease-in"
                leave-from-class="opacity-100"
                leave-to-class="opacity-0"
              >
                <div
                  v-if="copied"
                  class="pointer-events-none absolute inset-0 overflow-hidden rounded-[15px]"
                >
                  <div
                    class="absolute inset-0 animate-[shimmer_1.15s_cubic-bezier(.16,1,.3,1)_1] bg-[linear-gradient(90deg,transparent,rgba(185,229,236,0.22),transparent)]"
                  />
                </div>
              </Transition>

              <!-- link text -->
              <div
                class="min-w-0 flex-1 truncate pr-2 text-[12px] leading-none font-normal text-[#202020] sm:pr-4 sm:text-[21px]"
                :title="inviteLink || ''"
                :class="!inviteLink ? 'text-[#A5A0A0]' : ''"
              >
                <span v-if="isCodeLoading" class="inline-flex w-full">
                  <span
                    class="relative inline-flex h-[10px] w-[110px] overflow-hidden rounded-full bg-black/10 sm:h-[16px] sm:w-[260px]"
                  >
                    <span
                      class="absolute inset-0 -translate-x-full animate-[shimmer_1.2s_linear_infinite] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)]"
                    />
                  </span>
                </span>
                <span v-else>{{ inviteLink || 'Ссылка появится после загрузки' }}</span>
              </div>

              <!-- button + tooltip -->
              <div class="relative">
                <button
                  type="button"
                  class="group relative flex h-[32px] w-[32px] items-center justify-center rounded-[9px] transition focus-visible:ring-2 focus-visible:ring-[#B9E5EC]/70 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.97] sm:h-[44px] sm:w-[44px] sm:rounded-[12px]"
                  :class="[
                    copied
                      ? 'bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(185,229,236,0.55))] shadow-[0_14px_34px_rgba(32,32,32,0.10)] ring-1 ring-black/5 backdrop-blur-[8px]'
                      : 'hover:bg-black/5',
                    !inviteLink || isCodeLoading ? 'pointer-events-none opacity-50' : '',
                  ]"
                  :aria-label="copied ? 'Скопировано' : 'Скопировать ссылку'"
                  :title="copied ? 'Скопировано' : 'Скопировать'"
                  @click="copyInvite"
                >
                  <span
                    class="absolute inset-0 rounded-[12px] opacity-0 transition-opacity"
                    :class="
                      copied
                        ? 'bg-[radial-gradient(circle_at_30%_20%,rgba(185,229,236,0.18),transparent_60%)] opacity-100'
                        : ''
                    "
                  />

                  <Transition
                    mode="out-in"
                    enter-active-class="duration-220 ease-out"
                    enter-from-class="opacity-0 scale-[0.96] translate-y-[1px]"
                    enter-to-class="opacity-100 scale-100 translate-y-0"
                    leave-active-class="duration-180 ease-in"
                    leave-from-class="opacity-100 scale-100 translate-y-0"
                    leave-to-class="opacity-0 scale-[0.96] translate-y-[1px]"
                  >
                    <svg
                      v-if="copied"
                      key="check"
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      class="relative z-10"
                    >
                      <path
                        d="M20 6L9 17l-5-5"
                        stroke="rgba(32,32,32,0.75)"
                        stroke-width="2.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>

                    <img
                      v-else
                      key="copy"
                      src="/icons/general/copy.svg"
                      alt="copy"
                      class="relative z-10 h-[18px] w-[18px] opacity-90 sm:h-[20px] sm:w-[20px]"
                      draggable="false"
                    />
                  </Transition>
                </button>

                <!-- tooltip (black, no arrow) -->
                <Transition
                  enter-active-class="duration-220 ease-out"
                  enter-from-class="opacity-0 translate-y-2 scale-[0.98]"
                  enter-to-class="opacity-100 translate-y-0 scale-100"
                  leave-active-class="duration-180 ease-in"
                  leave-from-class="opacity-100 translate-y-0 scale-100"
                  leave-to-class="opacity-0 translate-y-2 scale-[0.99]"
                >
                  <div v-if="copied" class="pointer-events-none absolute -top-[52px] right-0 z-50">
                    <div
                      class="rounded-2xl bg-[#202020] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_18px_55px_rgba(0,0,0,0.22)]"
                    >
                      Скопировано
                    </div>
                  </div>
                </Transition>
              </div>
            </div>

            <!-- Steps (как в макете: огромные цифры и текст ниже) -->
            <div
              class="relative mt-5 flex flex-col gap-4 text-left sm:mt-10 sm:grid sm:grid-cols-3 sm:gap-10"
            >
              <div class="flex items-start gap-3 sm:block">
                <div
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-[14px] font-semibold text-[#202020] ring-1 ring-black/10 sm:hidden"
                >
                  1
                </div>
                <div class="hidden text-[70px] leading-none font-medium text-[#202020] sm:block">
                  1
                </div>
                <div
                  class="min-w-0 flex-1 text-[13px] leading-[1.45] text-[#202020] sm:mt-3 sm:text-[17px] sm:leading-[1.05]"
                >
                  Делитесь
                  <span class="font-bold">персональным кодом</span>
                  или ссылкой с другом любым удобным способом
                </div>
              </div>

              <div class="flex items-start gap-3 sm:block">
                <div
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-[14px] font-semibold text-[#202020] ring-1 ring-black/10 sm:hidden"
                >
                  2
                </div>
                <div class="hidden text-[70px] leading-none font-medium text-[#202020] sm:block">
                  2
                </div>
                <div
                  class="min-w-0 flex-1 text-[13px] leading-[1.45] text-[#202020] sm:mt-3 sm:text-[17px] sm:leading-[1.05]"
                >
                  Друг переходит по ссылке,
                  <span class="font-bold">регистрируется</span>
                  на
                  <span class="font-bold">платформе</span>
                  и покупает
                  <span class="font-bold">абонемент</span>
                </div>
              </div>

              <div class="flex items-start gap-3 sm:block">
                <div
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-[14px] font-semibold text-[#202020] ring-1 ring-black/10 sm:hidden"
                >
                  3
                </div>
                <div class="hidden text-[70px] leading-none font-medium text-[#202020] sm:block">
                  3
                </div>
                <div
                  class="min-w-0 flex-1 text-[13px] leading-[1.45] text-[#202020] sm:mt-3 sm:text-[17px] sm:leading-[1.05]"
                >
                  Получайте
                  <span class="font-bold">бонусные баллы</span>
                  , ими можно оплатить часть нового абонемента
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- History -->
      <div v-if="isHistoryLoading || historyItems.length > 0" class="mt-10 sm:mt-12">
        <div
          class="text-[20px] leading-[1.25] font-bold text-[#202020] sm:text-[26px] sm:leading-[1.2]"
        >
          История начисления и списания бонусных баллов
        </div>

        <div class="mt-4">
          <div class="relative">
            <!-- Left vertical line -->
            <div
              class="absolute top-[6px] bottom-[6px] left-[4px] w-[1px] rounded-full bg-[#202020] sm:left-[7px]"
            />

            <!-- Scroll area -->
            <ui-app-scroll-area max-height="360px">
              <div class="space-y-8">
                <div v-if="isHistoryLoading" class="space-y-6">
                  <div v-for="n in 3" :key="`history-skeleton-${n}`" class="relative pl-8 sm:pl-16">
                    <div
                      class="absolute top-[4px] left-0 h-[10px] w-[10px] rounded-full bg-black/15 sm:left-[2px]"
                    />
                    <div class="h-[14px] w-[140px] rounded-full bg-black/10" />
                    <div class="mt-3 h-[16px] w-[260px] rounded-full bg-black/10" />
                    <div class="mt-3 h-[16px] w-[90px] rounded-full bg-black/10" />
                  </div>
                </div>

                <div v-for="item in historyItems" :key="item.id" class="relative pl-8 sm:pl-16">
                  <div
                    class="absolute top-[4px] left-0 h-[10px] w-[10px] rounded-full bg-[#202020] text-[20px] sm:left-[2px]"
                  />

                  <div class="text-[12px] leading-[1.2] font-normal text-[#A5A0A0] sm:text-[14px]">
                    {{ item.date }}
                  </div>

                  <div
                    class="mt-1 text-[14px] leading-[1.3] font-medium text-[#202020] sm:text-[16px]"
                  >
                    {{ item.title }}
                  </div>

                  <div
                    class="mt-1 text-[14px] leading-[1.2] font-bold sm:text-[16px]"
                    :class="item.amount < 0 ? 'text-[#EB5757]' : 'text-[#06BC61]'"
                  >
                    {{ formatAmount(item.amount) }}
                  </div>
                </div>
              </div>
            </ui-app-scroll-area>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';

  import type { BonusPagination, BonusTransaction } from '~/types/referral';
  import { parseApiDateTime } from '~/utils/dateTime';

  const { getMyBonusInfo, getMyReferralCode } = useReferralApi();

  const balance = ref(0);
  const isBalanceLoading = ref(true);
  const isHistoryLoading = ref(true);
  const isCodeLoading = ref(true);
  const errorText = ref('');

  const referralCode = ref('');
  const origin = ref('');

  const pagination = ref<BonusPagination | null>(null);
  const transactions = ref<BonusTransaction[]>([]);
  const page = ref(1);
  const limit = 20;

  const balanceLabel = computed(() => (isBalanceLoading.value ? '—' : String(balance.value)));

  const inviteLink = computed(() => {
    if (!origin.value || !referralCode.value) return '';
    return `${origin.value}/invite/platforma/${encodeURIComponent(referralCode.value)}`;
  });

  const historyItems = computed(() =>
    transactions.value.map(tx => {
      const rawAmount = Number(tx.amount);
      const balanceBefore = Number(tx.balance_before);
      const balanceAfter = Number(tx.balance_after);
      const balanceDelta =
        Number.isFinite(balanceAfter) && Number.isFinite(balanceBefore)
          ? balanceAfter - balanceBefore
          : 0;

      const amount = Number.isFinite(rawAmount) && rawAmount !== 0 ? rawAmount : balanceDelta;

      return {
        id: tx.id,
        date: formatBonusDate(tx.created_at),
        title: tx.description || tx.type || 'Операция',
        amount,
      };
    }),
  );

  const copied = ref(false);
  let copiedTimer: number | null = null;

  function flashCopied(): void {
    copied.value = true;
    if (copiedTimer) window.clearTimeout(copiedTimer);
    copiedTimer = window.setTimeout(() => {
      copied.value = false;
      copiedTimer = null;
    }, 1200);

    // лёгкий haptic на мобилках (где есть)
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      (navigator as Navigator & { vibrate?: (p: number | number[]) => boolean }).vibrate?.(18);
    }
  }

  async function copyTextUniversal(text: string): Promise<boolean> {
    // 1) Современный путь (работает в большинстве браузеров при HTTPS + user gesture)
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // идём в fallback
    }

    // 2) Fallback: execCommand('copy') + iOS-friendly selection
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.top = '0';
      el.style.left = '0';
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      document.body.appendChild(el);

      // iOS: нужен range + setSelectionRange
      el.focus();
      el.select();
      el.setSelectionRange(0, el.value.length);

      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }

  async function copyInvite(): Promise<void> {
    if (!inviteLink.value) return;
    const ok = await copyTextUniversal(inviteLink.value);
    if (ok) flashCopied();
  }

  async function fetchReferralCode(): Promise<void> {
    isCodeLoading.value = true;
    try {
      const data = await getMyReferralCode();
      referralCode.value = data.code || '';
    } catch (e) {
      errorText.value = e instanceof Error ? e.message : 'Не удалось получить код.';
    } finally {
      isCodeLoading.value = false;
    }
  }

  async function fetchBonusInfo(nextPage: number): Promise<void> {
    isHistoryLoading.value = true;
    errorText.value = '';

    try {
      const data = await getMyBonusInfo({ page: nextPage, limit });
      balance.value = Number(data.balance) || 0;
      transactions.value = data.transactions || [];
      pagination.value = data.pagination || null;
      page.value = data.pagination?.page ?? nextPage;
    } catch (e) {
      transactions.value = [];
      pagination.value = null;
      errorText.value = e instanceof Error ? e.message : 'Не удалось загрузить бонусы.';
    } finally {
      isHistoryLoading.value = false;
      isBalanceLoading.value = false;
    }
  }

  function prevPage(): void {
    if (!pagination.value?.has_prev) return;
    void fetchBonusInfo(Math.max(1, page.value - 1));
  }

  function nextPage(): void {
    if (!pagination.value?.has_next) return;
    void fetchBonusInfo(page.value + 1);
  }

  function formatBonusDate(input: string): string {
    const parsed = parseApiDateTime(input);
    if (!parsed) return String(input || '—');

    const formatted = new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(parsed);

    return formatted.replace(' г.', ' года');
  }

  function formatAmount(amount: number): string {
    if (amount === 0) return '0 баллов';
    const sign = amount > 0 ? '+' : '-';
    const abs = Math.abs(amount);
    return `${sign} ${abs} баллов`;
  }

  onMounted(() => {
    if (typeof window !== 'undefined') {
      origin.value = window.location.origin;
    }
    void Promise.all([fetchReferralCode(), fetchBonusInfo(page.value)]);
  });
</script>
