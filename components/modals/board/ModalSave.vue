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
          <div class="text-[18px] leading-[1.15] font-semibold text-[#0B1220]">Сохранить доску</div>
          <div class="mt-1 text-[13px] leading-[1.45] text-gray-500">
            Дайте короткое и понятное название.
          </div>
        </div>
      </div>

      <div class="mt-5 h-px w-full bg-black/5" />
    </template>

    <div class="pt-5">
      <div class="flex items-center justify-between gap-3">
        <label class="text-[12px] font-medium text-gray-600">Название</label>

        <div class="text-[12px] text-gray-400">{{ name.length }}/{{ maxNameLen }}</div>
      </div>

      <input
        ref="inputRef"
        v-model="name"
        type="text"
        class="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-[14px] text-[#0B1220] shadow-[0_1px_0_rgba(0,0,0,0.02)] transition outline-none placeholder:text-gray-400 focus:border-black/20 focus:ring-4 focus:ring-black/5 disabled:cursor-not-allowed disabled:opacity-70"
        :class="error ? 'border-rose-200 focus:border-rose-300 focus:ring-rose-100/60' : ''"
        :placeholder="placeholder"
        :maxlength="maxNameLen"
        :disabled="loading"
        @keydown.enter.prevent="submit"
        @keydown.esc.prevent="onCancel"
      />

      <div class="mt-2 min-h-[20px] text-[12px] leading-[1.25]">
        <span v-if="error" class="text-rose-700">{{ error }}</span>
        <span v-else class="text-gray-400"></span>
      </div>
    </div>

    <template #footer>
      <div class="mt-5 flex items-center gap-3">
        <button
          type="button"
          class="h-11 flex-1 rounded-2xl border border-black/10 bg-white px-4 text-[14px] font-semibold text-gray-800 shadow-sm transition hover:bg-black/[0.03] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="loading"
          @click="onCancel"
        >
          Отмена
        </button>

        <button
          type="button"
          class="h-11 flex-1 rounded-2xl bg-[#0B1220] px-5 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(15,23,42,0.20)] transition hover:opacity-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="loading || !canSubmit"
          @click="submit"
        >
          <span v-if="loading" class="inline-flex items-center justify-center gap-2">
            <span
              class="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
            />
            Сохранение…
          </span>
          <span v-else>Сохранить</span>
        </button>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';

  const props = withDefaults(
    defineProps<{
      show: boolean;
      initialName?: string;
      loading?: boolean;
      maxNameLen?: number;
      placeholder?: string;
    }>(),
    {
      initialName: '',
      loading: false,
      maxNameLen: 64,
      placeholder: 'Например: Урок 12 — времена',
    },
  );

  const emit = defineEmits<{
    (e: 'cancel'): void;
    (e: 'confirm', name: string): void;
  }>();

  const inputRef = ref<HTMLInputElement | null>(null);
  const name = ref<string>(String(props.initialName ?? ''));

  const trimmed = computed(() => name.value.trim());

  const error = computed<string | null>(() => {
    if (!props.show) return null;
    if (trimmed.value.length === 0) return 'Введите название';
    if (trimmed.value.length < 2) return 'Слишком короткое название';
    return null;
  });

  const canSubmit = computed(() => error.value === null);

  watch(
    () => props.show,
    async val => {
      if (!val) return;

      name.value = String(props.initialName ?? '');

      await nextTick();
      inputRef.value?.focus();
      inputRef.value?.select();
    },
    { immediate: true },
  );

  function onCancel(): void {
    if (props.loading) return;
    emit('cancel');
  }

  function submit(): void {
    if (props.loading) return;
    if (!canSubmit.value) return;

    emit('confirm', trimmed.value);
  }
</script>
