<template>
  <modals-base-modal-base
    :show="modelValue"
    :show-close="true"
    max-width-class="max-w-[740px]"
    rounded-class="rounded-[60px]"
    container-class="px-6 py-10"
    body-class="p-0"
    footer-class="p-0"
    @cancel="close"
  >
    <template #default>
      <div class="w-full">
        <h2 class="text-center text-[38px] leading-[1.05] font-bold text-[#211C37]">
          Вы уже выбрали абонемент
        </h2>

        <p class="mt-6 text-center text-[20px] font-normal text-[#85878D]">
          У вас уже есть неоплаченный абонемент
        </p>

        <div
          v-if="abonementName"
          class="mt-8 rounded-[28px] bg-white px-8 py-6 text-center ring-1 ring-black/5"
        >
          <div class="text-[16px] text-[#8B93A7]">Выбранный абонемент:</div>
          <div class="mt-2 text-[24px] font-bold text-[#202020]">
            {{ abonementName }}
          </div>
        </div>

        <div class="mt-10 flex justify-center">
          <ui-app-button
            preset="primary"
            :radius="23"
            :font-size="20"
            :max-width="320"
            full-width
            class-name="!h-[73px] font-light"
            @click="goToPayment"
          >
            ПЕРЕЙТИ К ОПЛАТЕ
          </ui-app-button>
        </div>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  defineProps<{ modelValue: boolean }>();
  const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();

  const paymentStore = usePaymentStore();

  const abonementName = computed(() => paymentStore.productName || 'Неизвестно');

  function close(): void {
    emit('update:modelValue', false);
  }

  async function goToPayment(): Promise<void> {
    if (paymentStore.paymentUrl) {
      window.open(paymentStore.paymentUrl, '_blank');
    }
    close();
  }
</script>
