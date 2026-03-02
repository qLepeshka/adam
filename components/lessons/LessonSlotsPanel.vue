<template>
  <div class="flex h-full min-h-0 w-full min-w-0 flex-col px-10 pt-8 pb-4">
    <!-- header -->
    <div class="shrink-0 text-[14px] font-semibold text-black/45">
      {{ rightTitle }}
    </div>

    <!-- body -->
    <div class="mt-4 min-h-0 w-full min-w-0 flex-1">
      <div class="relative grid h-full min-h-0 w-full min-w-0 grid-rows-[1fr_auto]">
        <!-- CONTENT (fills 1fr) -->
        <div class="h-full min-h-0">
          <!-- loader overlay (centered in whole content area) -->
          <div v-if="isSlotsLoading" class="absolute inset-0 z-10 flex items-center justify-center">
            <div class="flex flex-col items-center">
              <div
                class="h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-black/60"
              />
              <div class="mt-3 text-[12px] font-semibold text-black/45">Загружаем слоты…</div>
            </div>
          </div>

          <!-- empty (НЕ МИГАЕТ) -->
          <div v-else-if="showEmptyState" class="flex h-full items-start">
            <div class="w-full rounded-xl border border-black/10 bg-black/2 px-4 py-3 text-center">
              <div class="space-y-1">
                <div class="text-[12px] leading-normal font-semibold text-[#1F2330]">
                  {{ emptyTitle }}
                </div>
                <div class="text-[11px] leading-tight text-black/45">
                  {{ emptyHint }}
                </div>
              </div>
            </div>
          </div>

          <!-- list -->
          <div v-else class="h-full min-h-0">
            <div class="mx-auto w-full max-w-[240px] space-y-2">
              <ui-app-button
                v-for="slot in pagedSlots"
                :key="slot.key"
                :preset="slot.value === selectedTime ? 'black' : 'white'"
                full-width
                :radius="8"
                :font-size="16"
                class-name="!shadow-none justify-center"
                :disabled="slot.disabled"
                :title="slot.disabledReason || ''"
                @click="onSelect(slot)"
              >
                {{ slot.label }}
              </ui-app-button>
            </div>
          </div>
        </div>

        <!-- pagination -->
        <div class="mt-3 h-10">
          <div
            v-if="!isSlotsLoading && !showEmptyState && canPaginate && pageCount > 1"
            class="flex h-10 items-center justify-between gap-2"
          >
            <button
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-black/10 transition hover:bg-black/[0.03] disabled:opacity-40"
              :disabled="!canPrev"
              aria-label="Назад"
              @click="prevPage"
            >
              ←
            </button>

            <div
              class="rounded-xl bg-black/[0.03] px-3 py-2 text-[12px] font-semibold text-black/55 ring-1 ring-black/10"
            >
              {{ pageIndex + 1 }} / {{ pageCount }}
            </div>

            <button
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-black/10 transition hover:bg-black/[0.03] disabled:opacity-40"
              :disabled="!canNext"
              aria-label="Вперёд"
              @click="nextPage"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { SlotViewModel } from '~/composables/useLessonSlotsCalendar';

  defineProps<{
    rightTitle: string;

    isSlotsLoading: boolean;

    showEmptyState: boolean;
    emptyTitle: string;
    emptyHint: string;

    pagedSlots: SlotViewModel[];
    selectedTime: string;

    pageIndex: number;
    pageCount: number;
    canPrev: boolean;
    canNext: boolean;

    canPaginate: boolean;

    prevPage: () => void;
    nextPage: () => void;
  }>();

  const emit = defineEmits<{
    (e: 'select', value: string): void;
  }>();

  function onSelect(slot: SlotViewModel): void {
    if (slot.disabled) return;
    emit('select', slot.value);
  }
</script>
