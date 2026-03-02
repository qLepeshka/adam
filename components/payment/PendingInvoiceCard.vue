<template>
  <div
    v-if="visible"
    class="card-interactive relative flex w-full flex-col overflow-hidden rounded-[35px] bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E1E8ED_114.45%)] p-5 text-left ring-1 ring-black/5"
  >
    <div class="card-border" />
    <div
      class="card-glow bg-[radial-gradient(140px_140px_at_20%_10%,rgba(160,185,255,0.35),transparent_65%)]"
    />
    <div class="card-sheen bg-white/35 blur-[1px]" />

    <div class="relative flex h-full flex-col">
      <!-- Top row -->
      <div class="flex items-stretch gap-3">
        <!-- Left visual -->
        <div class="relative w-[30%] min-w-[110px] shrink-0">
          <img
            src="/icons/general/invoice3d.svg"
            alt="Счёт"
            class="pointer-events-none absolute top-1/2 left-1/2 w-[170px] max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
            draggable="false"
          />
        </div>

        <!-- Right content -->
        <div class="flex w-[70%] min-w-0 flex-1 flex-col">
          <div class="text-[12px] leading-[1.2] font-normal text-black/55">
            #{{ invoice.number }} от {{ invoice.date }}
          </div>

          <div class="mt-2 text-[20px] leading-[1.05] font-bold tracking-[-0.01em] text-[#202020]">
            У вас есть счёт
            <span class="block">на оплату</span>
          </div>

          <div class="mt-3 flex items-baseline gap-2 text-[13px] leading-[1.2]">
            <div class="shrink-0 text-black/55">Тип:</div>
            <div class="min-w-0 truncate font-semibold text-[#202020]">
              {{ invoice.type }}
            </div>
          </div>

          <!-- Waiting: stable height + better readability -->
          <div class="mt-2 h-[28px]">
            <div
              class="inline-flex max-w-full items-center gap-2 rounded-full bg-[#E9EEFF] px-3 py-1 text-[13px] leading-[1.2] text-[#3556D6]"
            >
              <span class="shrink-0 font-medium">Ожидание:</span>
              <span class="min-w-0 truncate font-semibold tabular-nums" :title="invoice.waiting">
                {{ invoice.waiting }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Button -->
      <ui-app-button
        preset="blackGradient"
        :height="57"
        :px="2"
        :radius="15"
        :font-size="20"
        full-width
        class-name="mt-4"
        :disabled="invoice.canPay === false"
        @click="onPay"
      >
        Оплатить {{ invoice.amountText }}
      </ui-app-button>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * View model for pending invoice UI card.
   * Keep this in sync with `usePendingInvoiceVm()`.
   */
  type InvoiceVm = {
    /** Invoice/order id shown in UI. */
    number: string;
    /** Invoice date formatted as "dd.mm.yyyy". */
    date: string;
    /** Product/service name. */
    type: string;
    /** Remaining time text ("1 день 2 часа ..." or "Время истекло"). */
    waiting: string;
    /** Formatted amount text (e.g. "24 243 ₽"). */
    amountText: string;
    /** If false, disables button and blocks emit. */
    canPay?: boolean;
  };

  const props = defineProps<{
    visible: boolean;
    invoice: InvoiceVm;
  }>();

  const emit = defineEmits<{
    (e: 'pay'): void;
  }>();

  /** Emits only if payment is allowed (extra safety besides disabled state). */
  function onPay(): void {
    if (props.invoice.canPay === false) return;
    emit('pay');
  }
</script>
