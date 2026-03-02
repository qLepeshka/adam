<template>
  <modals-base-modal-base
    :show="modelValue"
    :show-close="true"
    max-width-class="max-w-[740px]"
    rounded-class="rounded-[60px]"
    container-class="!p-10"
    body-class="p-0"
    footer-class="p-0"
    @cancel="close"
  >
    <template #default>
      <div class="w-full">
        <h2 class="text-center text-[38px] leading-[1.05] font-bold text-[#211C37]">
          Добро пожаловать
          <br class="hidden sm:block" />
          во Вселенную ADAM!
          <span aria-hidden="true">✨</span>
        </h2>

        <div class="mt-8 flex justify-center sm:mt-10">
          <div class="w-full rounded-[22px] bg-[#F9F9F9] px-6 py-5 sm:px-10 sm:py-7">
            <div class="flex items-center gap-5 sm:gap-8">
              <div class="text-[55px] leading-none font-normal text-[#202020]">ADAM</div>
              <div class="text-[16px] leading-[1.25] text-[#202020]">
                <span class="font-semibold italic">(сущ.)</span>
                <span>absolutely divine artificial mind</span>
                <span aria-hidden="true">🧠</span>
                ,
                <br />
                искусственный интеллект языковой школы Selfree
              </div>
            </div>
          </div>
        </div>

        <p class="mt-9 text-center text-[20px] leading-[1.25] text-[#202020]">
          <span class="font-extrabold text-[#202020]">Ваш абонемент активирован,</span>
          а это значит, что границы стерты: впереди много полезных уроков, живая практика
          <br class="hidden sm:block" />
          и мой алгоритм, который подстроится лично под вас.
        </p>

        <p class="mt-7 text-center text-[20px] leading-[1.25] font-normal text-[#202020]">
          Ваш личный кабинет уже настроен.
          <br />
          Заглянем?
        </p>

        <div class="mt-10 flex justify-center sm:mt-12">
          <ui-app-button
            preset="primary"
            :radius="23"
            :font-size="20"
            :max-width="320"
            full-width
            class-name="!h-[73px] font-light"
            @click="goSettings"
          >
            ПОЕХАЛИ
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
