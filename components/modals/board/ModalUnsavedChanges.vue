<template>
  <modals-base-modal-base
    :show="show"
    max-width-class="max-w-[520px]"
    rounded-class="!rounded-[28px]"
    container-class="px-7 pt-6 pb-6"
    footer-class="!p-0"
    body-class="!p-0"
    @cancel="onCancel"
  >
    <template #header>
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <div class="text-[18px] leading-[1.15] font-semibold text-[#0B1220]">
            Есть несохранённые изменения
          </div>
          <div class="mt-1 text-[13px] leading-[1.45] text-gray-500">
            Сохранить доску перед выходом?
          </div>
        </div>
      </div>
    </template>

    <div class="pt-5">
      <div class="rounded-2xl border border-black/5 bg-black/[0.02] p-4">
        <div class="text-[13px] leading-[1.45] text-gray-600">
          Если выйти сейчас, изменения могут потеряться.
        </div>
      </div>
    </div>

    <template #footer>
      <div class="mt-5 flex items-center gap-3">
        <button
          type="button"
          class="h-11 flex-1 rounded-2xl border border-black/10 bg-white px-4 text-[14px] font-semibold text-gray-800 shadow-sm transition hover:bg-black/[0.03] active:scale-[0.98]"
          @click="onDiscard"
        >
          Выйти и не сохранять
        </button>

        <button
          type="button"
          class="h-11 flex-1 rounded-2xl bg-[#0B1220] px-5 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(15,23,42,0.20)] transition hover:opacity-95 active:scale-[0.98]"
          @click="onSave"
        >
          Сохранить
        </button>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  defineProps<{ show: boolean }>();

  const emit = defineEmits<{
    (e: 'cancel' | 'discard' | 'save'): void;
  }>();

  function onCancel(): void {
    emit('cancel');
  }

  function onDiscard(): void {
    emit('discard');
  }

  function onSave(): void {
    emit('save');
  }
</script>
