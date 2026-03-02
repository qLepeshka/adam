<template>
  <modals-base-modal-base
    :show="modelValue"
    :show-close="true"
    max-width-class="max-w-[1180px]"
    rounded-class="rounded-[60px]"
    container-class="!px-5 overflow-x-hidden"
    @cancel="close"
  >
    <div class="w-full">
      <h2 class="text-center text-[45px] leading-[1.05] font-semibold text-[#202020]">
        Стоимость абонементов
      </h2>

      <p class="mt-4 text-center text-[17px] leading-[1.35] text-[#202020]/85">
        Изменяйте тип абонемента, чтобы подобрать подходящее количество
        <br />
        и продолжительность занятий
      </p>

      <div class="my-6 flex flex-nowrap justify-center gap-4">
        <div v-for="t in tabs" :key="t.key" class="relative">
          <div v-if="t.key === 'IND'" class="pointer-events-none absolute -top-3 right-3 z-50">
            <div
              class="inline-flex max-w-[220px] rotate-2 items-center rounded-[14px] bg-[#F3F949] px-3 py-1 text-[12px] leading-[1.1] font-extrabold text-[#202020] shadow-[0_14px_30px_rgba(0,0,0,0.10)] ring-1 ring-black/10"
              style="word-break: break-word"
            >
              только для вас!
            </div>
          </div>

          <ui-app-button
            :preset="activeTab === t.key ? 'black' : 'white'"
            :height="53"
            :radius="15"
            :font-size="20"
            :px="24"
            :selected="false"
            class-name="min-w-[220px] font-semibold !shadow-none"
            @click="setTab(t.key)"
          >
            {{ t.label }}
          </ui-app-button>
        </div>
      </div>

      <div
        :class="[
          'max-h-[60vh] gap-3 overflow-x-visible overflow-y-auto px-6 pt-4 pb-6',
          '-mx-2 px-2',
          activeTab === 'IND'
            ? 'flex flex-wrap justify-center'
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
        ]"
      >
        <template v-if="isLoading">
          <pages-index-abonement-price-card-skeleton
            v-for="i in 4"
            :key="`skeleton-${i}`"
            :class="activeTab === 'IND' ? 'h-full w-full max-w-[272px]' : 'h-full'"
          />
        </template>

        <template v-else>
          <pages-index-abonement-price-card
            v-for="card in cards"
            :key="card.id"
            v-bind="card"
            :class="activeTab === 'IND' ? 'h-full w-full max-w-[272px]' : 'h-full'"
            @buy="onBuy"
          />
        </template>
      </div>

      <div v-if="activeTab !== 'IND'" class="mt-6 -mr-[3rem] -ml-[3rem] bg-[#D0DCFF] py-2">
        <div
          class="mx-auto text-center text-[14px] leading-[1.5] tracking-[-0.01em] text-[#202020]/75 sm:text-[15px]"
        >
          <span class="text-[#202020]/80">*</span>
          <span class="font-semibold text-[#202020]/85">Бонусные занятия</span>
          доступны только при первой покупке абонемента
        </div>
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { watch } from 'vue';

  import type { AbonementTabKey, PriceCard, Tab } from '~/composables/useAbonementsCatalog';

  const props = defineProps<{
    modelValue: boolean;
    tabs: Tab[];
    activeTab: AbonementTabKey;
    cards: PriceCard[];
    isLoading: boolean;
  }>();

  const emit = defineEmits<{
    (e: 'update:modelValue', v: boolean): void;
    (e: 'check-active-payments'): void;
    (e: 'tab-change', key: AbonementTabKey): void;
    (e: 'buy', payload: { id: string }): void;
  }>();

  watch(
    () => props.modelValue,
    isOpen => {
      if (isOpen) emit('check-active-payments');
    },
  );

  function setTab(key: AbonementTabKey): void {
    emit('tab-change', key);
  }

  function close(): void {
    emit('update:modelValue', false);
  }

  function onBuy(payload: { id: string }): void {
    emit('buy', payload);
  }
</script>
