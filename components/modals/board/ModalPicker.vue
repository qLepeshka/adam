<template>
  <modals-base-modal-base
    :show="show"
    max-width-class="max-w-[520px]"
    container-class="p-10"
    footer-class="!p-0"
    body-class="!p-0"
    @cancel="onCancel"
  >
    <template #header>
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <div class="text-[18px] leading-[1.15] font-semibold text-[#0B1220]">Открыть доску</div>
          <div class="mt-1 text-[13px] leading-[1.45] text-gray-500">
            Найдите доску по названию и откройте её.
          </div>
        </div>

        <!-- маленький чип загрузки -->
        <div
          v-if="loading"
          class="flex shrink-0 items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 py-2 text-[12px] text-gray-600"
        >
          <span
            class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/20 border-t-black/60"
          />
          Загрузка…
        </div>
      </div>
    </template>

    <!-- Search -->
    <div class="mt-6">
      <div class="flex items-center justify-between gap-3">
        <label class="text-[12px] font-medium text-gray-600">Поиск</label>

        <button
          v-if="query.length > 0"
          type="button"
          class="text-[12px] text-gray-400 transition hover:text-gray-600"
          :disabled="loading"
          @click="clearQuery"
        >
          Очистить
        </button>
      </div>

      <div
        class="mt-2 flex items-center gap-2 rounded-2xl border border-black/10 bg-white px-4 py-3 focus-within:border-black/20 focus-within:ring-4 focus-within:ring-black/5"
      >
        <svg
          class="h-4 w-4 shrink-0 text-gray-400"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
            stroke="currentColor"
            stroke-width="2"
          />
          <path
            d="M16.5 16.5 21 21"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>

        <input
          ref="searchInputRef"
          v-model="query"
          type="text"
          class="h-6 w-full bg-transparent text-[14px] text-[#0B1220] outline-none placeholder:text-gray-400"
          placeholder="Введите название…"
          :disabled="loading"
        />
      </div>

      <div class="mt-3 flex items-center justify-between text-[12px] text-gray-400">
        <div>
          Найдено:
          <span class="text-gray-600">{{ filteredBoards.length }}</span>
        </div>
        <div v-if="boards.length > 0">
          Всего:
          <span class="text-gray-600">{{ boards.length }}</span>
        </div>
      </div>
    </div>

    <!-- List -->
    <div class="mt-5">
      <div class="max-h-[340px] overflow-auto rounded-2xl border border-black/10 bg-white p-2">
        <!-- skeleton / empty loading -->
        <div v-if="loading && boards.length === 0" class="space-y-2 p-2">
          <div class="h-12 w-full rounded-2xl bg-black/[0.03]" />
          <div class="h-12 w-full rounded-2xl bg-black/[0.03]" />
          <div class="h-12 w-full rounded-2xl bg-black/[0.03]" />
        </div>

        <!-- empty states -->
        <div
          v-else-if="boards.length === 0"
          class="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center"
        >
          <div class="text-[14px] font-semibold text-[#0B1220]">Список пуст</div>
          <div class="text-[13px] leading-[1.45] text-gray-500">Пока нет сохранённых досок.</div>
        </div>

        <div
          v-else-if="filteredBoards.length === 0"
          class="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center"
        >
          <div class="text-[14px] font-semibold text-[#0B1220]">Ничего не найдено</div>
          <div class="text-[13px] leading-[1.45] text-gray-500">
            Попробуйте другое название или очистите поиск.
          </div>
          <button
            type="button"
            class="mt-2 h-10 rounded-2xl border border-black/10 bg-white px-4 text-[14px] font-semibold text-gray-800 shadow-sm transition hover:bg-black/[0.03] active:scale-[0.98]"
            :disabled="loading"
            @click="clearQuery"
          >
            Очистить поиск
          </button>
        </div>

        <!-- rows -->
        <div v-else class="space-y-2">
          <button
            v-for="b in filteredBoards"
            :key="b.meta.id"
            type="button"
            class="group flex w-full items-center justify-between gap-3 rounded-2xl border border-transparent px-4 py-3 text-left transition hover:border-black/10 hover:bg-black/[0.02] active:scale-[0.995]"
            :disabled="loading || selectingId !== null"
            @click="pick(b.meta.id)"
          >
            <div class="min-w-0">
              <div class="truncate text-[14px] font-semibold text-[#0B1220]">
                {{ b.meta.title || 'Без названия' }}
              </div>
              <div
                class="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-gray-400"
              >
                <span class="truncate">ID: {{ b.meta.id }}</span>
                <span class="hidden sm:inline">•</span>
                <span class="truncate">Обновлено: {{ formatDate(b.meta.updatedAt) }}</span>
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-2">
              <div
                v-if="selectingId === b.meta.id"
                class="inline-flex items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 py-2 text-[12px] text-gray-600"
              >
                <span
                  class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/20 border-t-black/60"
                />
                Открываем…
              </div>

              <div
                v-else
                class="inline-flex h-10 items-center rounded-2xl bg-[#0B1220] px-4 text-[13px] font-semibold text-white shadow-[0_12px_28px_rgba(15,23,42,0.18)] transition group-hover:opacity-95"
              >
                Открыть
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="mt-6 flex items-center gap-3">
        <button
          type="button"
          class="h-11 flex-1 rounded-2xl border border-black/10 bg-white px-4 text-[14px] font-semibold text-gray-800 shadow-sm transition hover:bg-black/[0.03] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="loading || selectingId !== null"
          @click="onCancel"
        >
          Закрыть
        </button>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';

  import type { BoardDocV1 } from '~/utils/boardIo';

  type BoardListItem = Pick<BoardDocV1, 'meta'>;

  const props = withDefaults(
    defineProps<{
      show: boolean;
      loading?: boolean;
      boards?: BoardListItem[];
    }>(),
    {
      loading: false,
      boards: () => [],
    },
  );

  const emit = defineEmits<{
    (e: 'cancel'): void;
    (e: 'pick', id: string): void;
  }>();

  /* =========================
   *  Local state
   * ========================= */
  const query = ref<string>('');
  const selectingId = ref<string | null>(null);
  const searchInputRef = ref<HTMLInputElement | null>(null);

  /* =========================
   *  Derived
   * ========================= */
  const boards = computed<BoardListItem[]>(() => props.boards ?? []);

  const normalizedQuery = computed(() => query.value.trim().toLowerCase());

  const filteredBoards = computed<BoardListItem[]>(() => {
    const q = normalizedQuery.value;
    if (!q) return boards.value;

    return boards.value.filter(b => {
      const title = String(b.meta.title ?? '').toLowerCase();
      const id = String(b.meta.id ?? '').toLowerCase();
      return title.includes(q) || id.includes(q);
    });
  });

  /* =========================
   *  UX helpers
   * ========================= */
  function clearQuery(): void {
    query.value = '';
    nextTick(() => searchInputRef.value?.focus());
  }

  function onCancel(): void {
    if (props.loading) return;
    if (selectingId.value) return;

    selectingId.value = null;
    query.value = '';
    emit('cancel');
  }

  /* =========================
   *  Date formatting
   * ========================= */
  const dtf = new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  function formatDate(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return dtf.format(d);
  }

  /* =========================
   *  Actions
   * ========================= */
  function pick(id: string): void {
    if (props.loading) return;
    if (!id) return;

    selectingId.value = id;
    emit('pick', id);
  }

  /* =========================
   *  Watch: open/close
   * ========================= */
  watch(
    () => props.show,
    async val => {
      if (!val) {
        query.value = '';
        selectingId.value = null;
        return;
      }

      selectingId.value = null;
      query.value = '';

      await nextTick();
      searchInputRef.value?.focus();
      searchInputRef.value?.select();
    },
    { immediate: true },
  );

  watch(
    () => props.loading,
    val => {
      if (!val) selectingId.value = null;
    },
  );
</script>
