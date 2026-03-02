<template>
  <modals-base-modal-base
    :show="show"
    max-width-class="max-w-[520px]"
    rounded-class="!rounded-[28px]"
    container-class="px-7 pt-6 pb-6"
    footer-class="!p-0"
    body-class="!p-0"
    @cancel="onClose"
  >
    <template #header>
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <h2
            id="modal-alert-title"
            class="text-[18px] leading-[1.15] font-semibold text-[#0B1220]"
          >
            {{ title }}
          </h2>
          <p class="mt-1 text-[13px] leading-[1.45] text-gray-500">{{ subtitle }}</p>
        </div>
      </div>
    </template>

    <div class="pt-5">
      <div
        id="modal-alert-description"
        class="rounded-2xl border border-black/10 bg-[#F8FAFC] px-5 py-4 text-[15px] leading-[1.65] text-[#1F2937] shadow-[0_1px_0_rgba(0,0,0,0.02)]"
        aria-live="polite"
        aria-atomic="true"
      >
        {{ message }}
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  withDefaults(
    defineProps<{
      show: boolean;
      title?: string;
      subtitle?: string;
      message: string;
    }>(),
    {
      title: 'Внимание',
      subtitle: 'Пожалуйста, ознакомьтесь с сообщением ниже.',
    },
  );

  const emit = defineEmits<{
    (e: 'close'): void;
  }>();

  function onClose() {
    emit('close');
  }
</script>
