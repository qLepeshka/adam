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
          Давайте&nbsp;знакомиться
          <br class="hidden sm:block" />
          ближе
          <span aria-hidden="true">🎁</span>
        </h2>

        <p class="mt-6 text-center text-[20px] font-normal text-[#85878D]">
          Начните обучение с приятного бонуса.
        </p>

        <p class="mt-6 text-center text-[20px] leading-[1.2] text-[#85878D]">
          <span class="font-extrabold">Завершите настройки профиля,</span>
          чтобы сделать свои
          <br class="hidden sm:block" />
          уроки эффективнее, а мы пополним ваш баланс
          <br class="hidden sm:block" />
          на 500 баллов прямо сейчас.
        </p>

        <div class="mt-10 flex justify-center">
          <ui-app-button
            preset="primary"
            :radius="23"
            :font-size="20"
            :max-width="320"
            full-width
            class-name="!h-[73px] font-light"
            @click="goSettings"
          >
            ПОЛУЧИТЬ 500 БАЛЛОВ
          </ui-app-button>
        </div>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { useRouter } from '#imports';

  defineProps<{ modelValue: boolean }>();
  const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();

  const router = useRouter();

  function close(): void {
    emit('update:modelValue', false);
  }

  async function goSettings(): Promise<void> {
    close();
    await router.push('/settings');
  }
</script>
