<template>
  <section class="w-full">
    <!-- EDIT MODE -->
    <div v-if="uiMode === 'edit'" class="space-y-4">
      <!-- Sentences -->
      <div>
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-[14px] font-semibold text-[#202020]">Всего предложений в блоке</div>
              <span
                class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF1FF] text-[10px] font-extrabold text-[#1F2330] tabular-nums shadow-[0_6px_16px_rgba(0,0,0,0.06)] ring-1 ring-black/10"
              >
                <span class="relative top-[0.5px]">{{ draft.items.length }}</span>
              </span>
            </div>

            <div class="my-3 text-[12px] text-[#8B93A7]">
              Добавьте предложения и заполняйте пропуски, нажав кнопку «Добавить пропуск»
            </div>
          </div>

          <ui-app-button
            preset="primary"
            :height="40"
            :px="12"
            :radius="16"
            font-size="13"
            title="Добавить предложение"
            aria-label="Добавить предложение"
            @click="addSentence"
          >
            <template #left>
              <Plus class="h-4 w-4" />
            </template>
            Добавить
          </ui-app-button>
        </div>

        <div class="space-y-4">
          <!-- Empty -->
          <div v-if="draft.items.length === 0" class="px-2 py-8 text-center">
            <div class="text-[14px] font-semibold text-[#202020]">Нет предложений</div>
            <div class="mt-1 text-[13px] text-[#8B93A7]">
              Нажмите «Добавить», чтобы создать первое предложение.
            </div>
            <button
              type="button"
              class="bg-primary mt-4 inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-[14px] font-semibold text-white shadow-[0_14px_34px_rgba(0,0,0,0.14)] transition hover:brightness-105 active:scale-[0.98]"
              @click="addSentence"
            >
              <Plus class="h-4 w-4" />
              Добавить предложение
            </button>
          </div>

          <!-- Items (accordion) -->
          <div v-else class="space-y-4">
            <div
              v-for="(s, idx) in draft.items"
              :key="s.id"
              class="overflow-hidden rounded-2xl ring-1 ring-black/5"
              :class="selectedSentenceId === s.id ? 'bg-[#F7F8FF]' : 'bg-white'"
            >
              <!-- Header row (no nested buttons) -->
              <div class="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  class="group flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                  :aria-expanded="selectedSentenceId === s.id"
                  @click="toggleSentence(s.id)"
                >
                  <div class="min-w-0">
                    <div class="text-[15px] font-semibold text-[#202020]">
                      Предложение {{ idx + 1 }}
                    </div>

                    <!-- hint -->
                    <div class="mt-0.5 text-[12px] text-[#8B93A7]">
                      {{
                        selectedSentenceId === s.id ? 'Свернуть' : 'Развернуть для редактирования'
                      }}
                    </div>
                  </div>

                  <ChevronDown
                    class="h-5 w-5 shrink-0 text-[#8B93A7] transition-transform duration-200"
                    :class="selectedSentenceId === s.id ? 'rotate-180' : 'rotate-0'"
                  />
                </button>

                <button
                  type="button"
                  class="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-white text-[#B42318] ring-1 ring-black/10 transition hover:bg-black/[0.03] active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-white"
                  title="Удалить предложение"
                  aria-label="Удалить предложение"
                  :disabled="draft.items.length <= 1"
                  @click="removeSentence(s.id)"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>

              <!-- Expanded editor -->
              <transition name="acc">
                <div v-if="selectedSentenceId === s.id" class="bg-white">
                  <div class="divide-y divide-black/5">
                    <!-- A: Text -->
                    <div class="p-4">
                      <div class="mb-3 flex items-center justify-between">
                        <div class="text-[13px] font-semibold text-[#202020]">Текст</div>
                        <button
                          type="button"
                          class="inline-flex h-9 items-center gap-2 rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98]"
                          title="Добавить пропуск"
                          aria-label="Добавить пропуск"
                          @click="insertGapToken(s.id)"
                        >
                          <Plus class="h-4 w-4" />
                          Добавить пропуск
                        </button>
                      </div>

                      <textarea
                        :ref="el => setTextareaRef(s.id, el)"
                        :value="toDisplayText(s.text)"
                        rows="5"
                        class="focus:border-primary focus:ring-primary/10 max-h-[120px] min-h-[80px] w-full resize-none rounded-2xl border border-[#E6EAF2] bg-white px-4 py-2.5 text-[14px] leading-[1.65] text-[#1F2330] transition-all duration-200 outline-none placeholder:text-[#B7BDC9] hover:border-[#D7DCEE] focus:ring-4 active:scale-[0.998]"
                        placeholder="Например: I want to ___ my English."
                        @input="onTextInput(s.id, ($event.target as HTMLTextAreaElement).value)"
                      />
                      <div class="mt-2 text-[12px] text-[#8B93A7]">
                        Наберите текст и установите курсор там, где нужен пропуск, затем нажмите
                        «Добавить пропуск» — или введите вручную ___
                      </div>
                    </div>

                    <!-- B: Gaps -->
                    <div class="space-y-4 p-4">
                      <div class="mb-3 flex items-center justify-between">
                        <div class="text-[13px] font-semibold text-[#202020]">Пропуски</div>
                        <div class="text-[12px] text-[#8B93A7]">
                          {{ gapOrder(s.id).length }}
                          {{
                            declOfNum(gapOrder(s.id).length, ['пропуск', 'пропуска', 'пропусков'])
                          }}
                        </div>
                      </div>

                      <!-- empty -->
                      <div
                        v-if="gapOrder(s.id).length === 0"
                        class="rounded-[15px] border border-[#E6EAF2] bg-white px-4 py-3 transition-all duration-200 hover:border-[#D7DCEE]"
                      >
                        <div class="text-[13px] font-semibold text-[#202020]">
                          Пока нет пропусков
                        </div>
                        <div class="mt-1 text-[12px] leading-[1.45] text-[#8B93A7]">
                          Поставьте курсор в тексте и нажмите «Пропуск», чтобы добавить первый
                          пропуск.
                        </div>
                      </div>

                      <template v-else>
                        <!-- pills -->
                        <div class="flex flex-wrap gap-2">
                          <div
                            v-for="(gid, i) in gapOrder(s.id)"
                            :key="gid"
                            class="inline-flex h-9 items-center rounded-2xl px-3 ring-1 transition"
                            :class="
                              activeGapIdBySentence[s.id] === gid
                                ? 'bg-[#EEF1FF] text-[#1F2330] ring-black/10'
                                : 'bg-white text-[#202020]/70 ring-black/10 hover:bg-black/[0.03]'
                            "
                          >
                            <button
                              type="button"
                              class="inline-flex h-9 items-center gap-2 text-[12px] font-semibold active:scale-[0.98]"
                              @click="setActiveGap(s.id, gid)"
                            >
                              Пропуск {{ i + 1 }}
                            </button>
                            <button
                              type="button"
                              class="ml-2 inline-flex h-9 items-center"
                              title="Удалить пропуск"
                              aria-label="Удалить пропуск"
                              @click="removeGapAndTokens(s.id, gid)"
                            >
                              <X
                                class="h-3.5 w-3.5 text-[#8B93A7] transition-colors duration-150 hover:scale-110 hover:text-[#B42318]/70 active:scale-95"
                              />
                            </button>
                          </div>
                        </div>

                        <!-- editor for active gap -->
                        <div class="mt-4 rounded-2xl bg-[#F8FAFF] p-4 ring-1 ring-black/5">
                          <div class="flex items-start justify-between gap-3">
                            <div class="min-w-0">
                              <div class="text-[13px] font-semibold text-[#202020]">
                                Варианты ответа
                              </div>
                              <div class="mt-0.5 text-[12px] text-[#8B93A7]">
                                Отметьте правильный вариант слева.
                              </div>
                            </div>

                            <button
                              type="button"
                              class="inline-flex h-8 items-center gap-1.5 rounded-xl bg-white px-2.5 text-[12px] font-semibold text-[#202020] ring-1 ring-black/10 transition hover:bg-black/[0.03] active:scale-[0.98]"
                              title="Добавить вариант"
                              aria-label="Добавить вариант"
                              :disabled="!activeGapIdBySentence[s.id]"
                              @click="
                                activeGapIdBySentence[s.id] &&
                                addOption(s.id, activeGapIdBySentence[s.id])
                              "
                            >
                              <Plus class="h-3.5 w-3.5 text-[#202020]/70" />
                              Добавить вариант
                            </button>
                          </div>
                          <div class="mt-3 space-y-4">
                            <exercises-ui-choice-option-row
                              v-for="opt in activeGapOptions(s.id)"
                              :key="opt.id"
                              :label="opt.label"
                              placeholder="Вариант ответа"
                              :is-correct="opt.id === activeGapCorrectId(s.id)"
                              :disable-remove="activeGapDisableRemove(s.id)"
                              @set-correct="onSetCorrect(s.id, opt.id)"
                              @update:label="val => onUpdateLabel(s.id, opt.id, val)"
                              @remove="onRemoveOption(s.id, opt.id)"
                            />
                          </div>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </transition>
            </div>
          </div>
          <!-- /Items -->
        </div>
      </div>
      <!-- /Sentences -->
    </div>

    <!-- PREVIEW MODE -->
    <div v-else class="mx-auto mt-6 max-w-[1200px] space-y-6 lg:mt-10 lg:space-y-8">
      <div
        v-for="(s, idx) in payloadSafe.items"
        :key="s.id"
        class="rounded-[30px] bg-white p-6 shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
      >
        <exercises-ui-task-header
          v-if="showHeader"
          :homework-title="homeworkTitle"
          :task-label="taskLabel"
          :task-title="taskTitle"
          :hint="hint"
          :show-menu="showHeaderMenu"
          @add-to-homework="emitAddToHomework"
        />
        <div class="mt-5 flex items-center justify-between gap-3">
          <div class="text-[14px] font-semibold text-[#202020]">Предложение {{ idx + 1 }}</div>
        </div>

        <div
          class="mt-5 text-[18px] leading-[1.45] font-normal text-[#111827] sm:text-[20px] lg:text-[22px]"
        >
          <template v-for="(p, pIdx) in parsedPartsBySentence[s.id]" :key="pIdx">
            <span v-if="p.type === 'text'">{{ p.value }}</span>

            <span
              v-else
              class="relative mx-2 inline-block align-baseline"
              :style="gapStyle(s.id, p.gapId)"
            >
              <button
                type="button"
                class="relative w-full px-3 pb-[6px] text-center text-[18px] leading-[1.2] font-semibold sm:text-[20px] lg:text-[22px]"
                :class="gapWordClass(s.id, p.gapId)"
                :title="selectedLabel(s.id, p.gapId) ? 'Сбросить выбор' : ''"
                :disabled="!selectedLabel(s.id, p.gapId)"
                @click="clearGap(s.id, p.gapId)"
              >
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-x-2 bottom-[2px] h-[2px] rounded-full"
                  :class="gapUnderlineClass(s.id, p.gapId)"
                />
                <span class="relative z-10">{{ selectedLabel(s.id, p.gapId) || '\u00A0' }}</span>
              </button>
            </span>
          </template>
        </div>

        <div class="mt-8 space-y-8">
          <div
            v-for="(gid, gapIndex) in gapIdsInOrderBySentence[s.id] || []"
            :key="gid"
            class="space-y-4"
          >
            <div class="text-[13px] font-semibold text-[#202020]">
              Пропуск
              <span class="tabular-nums">{{ gapIndex + 1 }}</span>
            </div>

            <div
              class="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5 lg:grid-cols-3"
            >
              <button
                v-for="opt in previewGapOptions(s.id, gid)"
                :key="opt.id"
                type="button"
                class="group relative inline-flex items-center justify-start gap-5 select-none"
                @click="selectOption(s.id, gid, opt.id)"
              >
                <exercises-ui-selection-circle size="lg" :checked="isSelected(s.id, gid, opt.id)" />
                <span
                  class="text-[17px] leading-tight font-normal text-[#111827] transition-colors sm:text-[18px] lg:text-[20px]"
                >
                  {{ opt.label }}
                </span>
              </button>
            </div>
          </div>
          <exercises-ui-exercise-check-button
            v-if="showManualCheck"
            :disabled="!isSentenceAllAnswered(s.id)"
            @click="manualCheck(s.id)"
          />
        </div>
      </div>

      <div
        v-if="payloadSafe.items.length === 0"
        class="rounded-[30px] bg-white p-8 shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
      >
        <div class="text-[16px] font-bold text-[#202020]">В упражнении нет предложений</div>
        <div class="mt-1 text-[14px] text-[#8B93A7]">
          Переключитесь в редактирование и добавьте предложения.
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ChevronDown, Plus, Trash2, X } from 'lucide-vue-next';
  import { type ComponentPublicInstance, computed, onBeforeUnmount, ref, watch } from 'vue';

  import { useDraftPayload } from '#imports';
  import type {
    FillGapsWordBankAnswerV1,
    FillGapsWordBankGap,
    FillGapsWordBankItem,
    FillGapsWordBankPayloadV1,
    WordBankOption,
  } from '~/types/exercises/fillGapsWordBank';
  import { FILL_GAPS_WB_DEFAULT_SETTINGS_V1 } from '~/types/exercises/fillGapsWordBank';
  import {
    declOfNum,
    nextActiveGapId,
    removeGapToken,
    seededShuffle,
    splitTextByGapTokens,
    stableInsertGapAtCursor,
    stableRawFromDisplayEdit,
    syncGapsByTextOrder,
    toDisplayTextWithGaps,
    uid,
    uniqueGapIdsInText,
  } from '~/utils/exercises';

  type UiMode = 'edit' | 'preview';
  type CheckStatus = 'idle' | 'correct' | 'wrong';
  type CheckPolicy = 'after_all_answered' | 'after_each_answer' | 'manual';

  const props = withDefaults(
    defineProps<{
      mode?: UiMode;
      chrome?: 'full' | 'body';

      payload: FillGapsWordBankPayloadV1;
      modelValue?: FillGapsWordBankAnswerV1 | null;

      taskLabel?: string;
      homeworkTitle?: string;
      hint?: string;
      showHeaderMenu?: boolean;
    }>(),
    {
      mode: 'preview',
      modelValue: null,
      chrome: 'full',
      taskLabel: '',
      homeworkTitle: '',
      hint: '',
      showHeaderMenu: true,
    },
  );

  const emit = defineEmits<{
    (e: 'update:payload', value: FillGapsWordBankPayloadV1): void;
    (e: 'update:modelValue', value: FillGapsWordBankAnswerV1 | null): void;
    (e: 'change', value: FillGapsWordBankAnswerV1): void;
    // если в будущем нужно "Добавить в ДЗ"
    (e: 'add-to-homework'): void;
  }>();

  /** =========================
   * Consts
   * ========================= */
  const GAP_VISIBLE = '___';

  /** =========================
   * Mode
   * ========================= */
  const uiMode = computed<UiMode>(() => props.mode ?? 'preview');

  /** =========================
   * Small helpers
   * ========================= */

  function activeGapId(sid: string): string {
    return activeGapIdBySentence.value[sid] ?? '';
  }

  function activeGap(sid: string): FillGapsWordBankGap | null {
    const gid = activeGapId(sid);
    return gid ? gapByIdLocal(sid, gid) : null;
  }

  function activeGapOptions(sid: string): WordBankOption[] {
    return activeGap(sid)?.options ?? [];
  }

  function activeGapCorrectId(sid: string): string | null {
    return activeGap(sid)?.correctOptionId ?? null;
  }

  function activeGapDisableRemove(sid: string): boolean {
    return (activeGap(sid)?.options?.length ?? 0) <= 1;
  }

  function onSetCorrect(sid: string, optId: string): void {
    const gid = activeGapId(sid);
    if (!gid) return;
    setCorrect(sid, gid, optId);
  }

  function onUpdateLabel(sid: string, optId: string, label: string): void {
    const gid = activeGapId(sid);
    if (!gid) return;
    updateOptionLabel(sid, gid, optId, label);
  }

  function onRemoveOption(sid: string, optId: string): void {
    const gid = activeGapId(sid);
    if (!gid) return;
    removeOption(sid, gid, optId);
  }

  function toDisplayText(raw: string): string {
    return toDisplayTextWithGaps(raw, GAP_VISIBLE);
  }

  function asStringId(v: unknown): string {
    return String(v ?? '').trim();
  }

  function asRecord(v: unknown): Record<string, unknown> {
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  }

  function isCheckPolicy(v: unknown): v is CheckPolicy {
    return v === 'after_all_answered' || v === 'after_each_answer' || v === 'manual';
  }

  /** =========================
   * Шапка заданий + обработка события
   * ========================= */
  const showHeader = computed(() => uiMode.value === 'preview' && props.chrome !== 'body');

  const taskTitle = computed(() => {
    const t = String(payloadSafe.value.instructions ?? '').trim();
    return t || 'Заполните пропуски';
  });

  function emitAddToHomework(): void {
    emit('add-to-homework');
  }

  /** =========================
   * Normalization (payloadSafe)
   * - Делает payload устойчивым к мусорным данным
   * - НЕ мутирует входной объект
   * ========================= */
  function normalizeOption(x: unknown): WordBankOption | null {
    const item = asRecord(x);
    const id = asStringId(item.id);
    if (!id) return null;
    return { id, label: String(item.label ?? '') };
  }

  function makeDefaultGap(gapId: string): FillGapsWordBankGap {
    const o1 = uid('o');
    const o2 = uid('o');
    return {
      id: gapId,
      options: [
        { id: o1, label: '' },
        { id: o2, label: '' },
      ],
      correctOptionId: o1,
    };
  }

  function normalizeGap(g: unknown, fallbackId: string): FillGapsWordBankGap {
    const gapRecord = asRecord(g);
    const id = asStringId(gapRecord.id) || fallbackId;

    const rawOptions = Array.isArray(gapRecord.options) ? (gapRecord.options as unknown[]) : [];
    const seen = new Set<string>();
    const options: WordBankOption[] = [];

    for (const opt of rawOptions) {
      const o = normalizeOption(opt);
      if (!o) continue;
      if (seen.has(o.id)) continue;
      seen.add(o.id);
      options.push(o);
    }

    const correctCandidateRaw = gapRecord.correctOptionId ?? null;
    const correctCandidate = correctCandidateRaw == null ? null : asStringId(correctCandidateRaw);
    const correctOptionId =
      correctCandidate && options.some(o => o.id === correctCandidate)
        ? correctCandidate
        : (options[0]?.id ?? null);

    return { id, options, correctOptionId };
  }

  function repairGap(g: unknown, fallbackId: string): FillGapsWordBankGap {
    const base = normalizeGap(g, fallbackId);

    if (base.options.length === 0) return makeDefaultGap(base.id);

    const options =
      base.options.length === 1 ? [...base.options, { id: uid('o'), label: '' }] : base.options;

    const correctOptionId =
      base.correctOptionId && options.some(o => o.id === base.correctOptionId)
        ? base.correctOptionId
        : (options[0]?.id ?? null);

    return { id: base.id, options, correctOptionId };
  }

  /** Гарантируем gaps строго по токенам в тексте (в порядке появления) */
  function normalizeItem(it: unknown): FillGapsWordBankItem {
    const itemRecord = asRecord(it);
    const id = asStringId(itemRecord.id) || uid('s');
    const text = String(itemRecord.text ?? '');

    const gapIds = uniqueGapIdsInText(text); // уже uniq + order
    const existingArr = Array.isArray(itemRecord.gaps) ? (itemRecord.gaps as unknown[]) : [];
    const byId = new Map<string, unknown>();

    for (const g of existingArr) {
      const gid = asStringId(asRecord(g).id);
      if (!gid || byId.has(gid)) continue;
      byId.set(gid, g);
    }

    const gaps: FillGapsWordBankGap[] = gapIds.map(gid => {
      const maybe = byId.get(gid);
      return maybe ? repairGap(maybe, gid) : makeDefaultGap(gid);
    });

    return { id, text, gaps };
  }

  function normalizePayload(v: FillGapsWordBankPayloadV1): FillGapsWordBankPayloadV1 {
    const rawPayload = asRecord(v);
    const itemsArr = Array.isArray(rawPayload.items) ? (rawPayload.items as unknown[]) : [];
    const items = itemsArr.map(i => normalizeItem(i));

    const raw = asRecord(rawPayload.settings);

    const checkPolicy: CheckPolicy = isCheckPolicy(raw.checkPolicy)
      ? raw.checkPolicy
      : FILL_GAPS_WB_DEFAULT_SETTINGS_V1.checkPolicy;

    const checkDelayMs =
      typeof raw.checkDelayMs === 'number' &&
      Number.isFinite(raw.checkDelayMs) &&
      raw.checkDelayMs >= 0
        ? raw.checkDelayMs
        : FILL_GAPS_WB_DEFAULT_SETTINGS_V1.checkDelayMs;

    const shuffleOptions =
      typeof raw.shuffleOptions === 'boolean'
        ? raw.shuffleOptions
        : FILL_GAPS_WB_DEFAULT_SETTINGS_V1.shuffleOptions;

    return {
      version: 1,
      instructions: String(rawPayload.instructions ?? ''),
      items,
      settings: {
        ...FILL_GAPS_WB_DEFAULT_SETTINGS_V1,
        checkPolicy,
        checkDelayMs,
        shuffleOptions,
      },
    };
  }

  /** =========================
   * Draft bridge
   * ========================= */
  const selectedSentenceId = ref<string>('');
  const activeGapIdBySentence = ref<Record<string, string>>({}); // per-sentence

  const { payloadSafe, draft, commitDraft } = useDraftPayload(
    computed(() => props.payload),
    v => normalizePayload(v),
    v => {
      emit('update:payload', v);
    },
    {
      debounceMs: 0,
      onAfterCommit: nextDraft => {
        // если активный gap исчез — ставим первый из актуального порядка
        for (const s of nextDraft.items) {
          const order = uniqueGapIdsInText(s.text ?? '');
          const cur = activeGapIdBySentence.value[s.id];
          if (cur && !order.includes(cur)) {
            activeGapIdBySentence.value = {
              ...activeGapIdBySentence.value,
              [s.id]: order[0] ?? '',
            };
          }
        }
      },
    },
  );

  /** =========================
   * Settings (preview)
   * ========================= */
  const checkPolicy = computed<CheckPolicy>(
    () => (payloadSafe.value.settings?.checkPolicy as CheckPolicy) ?? 'after_all_answered',
  );
  const checkDelayMs = computed<number>(() => payloadSafe.value.settings?.checkDelayMs ?? 650);
  const showManualCheck = computed<boolean>(() => checkPolicy.value === 'manual');

  /** =========================
   * EDIT: sentence selection
   * ========================= */
  function ensureSelectedSentence(): void {
    if (draft.value.items.length === 0) {
      selectedSentenceId.value = '';
      return;
    }
    if (
      !selectedSentenceId.value ||
      !draft.value.items.some(i => i.id === selectedSentenceId.value)
    ) {
      selectedSentenceId.value = draft.value.items[0]?.id ?? '';
    }
  }

  function toggleSentence(id: string): void {
    selectedSentenceId.value = selectedSentenceId.value === id ? '' : id;
    if (!selectedSentenceId.value) return;

    const sid = selectedSentenceId.value;
    if (!activeGapIdBySentence.value[sid]) {
      const first = uniqueGapIdsInText(draft.value.items.find(x => x.id === sid)?.text ?? '')[0];
      if (first) activeGapIdBySentence.value = { ...activeGapIdBySentence.value, [sid]: first };
    }
  }

  /** =========================
   * EDIT: textarea refs
   * ========================= */
  const textareaRefs = new Map<string, HTMLTextAreaElement>();

  function setTextareaRef(sentenceId: string, el: Element | ComponentPublicInstance | null): void {
    const ta = el instanceof HTMLTextAreaElement ? el : null;
    if (!ta) textareaRefs.delete(sentenceId);
    else textareaRefs.set(sentenceId, ta);
  }

  /** =========================
   * EDIT: items CRUD
   * ========================= */
  function addSentence(): void {
    const s: FillGapsWordBankItem = { id: uid('s'), text: '', gaps: [] };
    draft.value.items.push(s);
    selectedSentenceId.value = s.id;
    commitDraft();
  }

  function removeSentence(sentenceId: string): void {
    if (draft.value.items.length <= 1) return;
    const idx = draft.value.items.findIndex(s => s.id === sentenceId);
    if (idx === -1) return;

    draft.value.items.splice(idx, 1);
    ensureSelectedSentence();
    commitDraft();
  }

  /** =========================
   * EDIT: gaps/text sync
   * ========================= */
  function gapOrder(sentenceId: string): string[] {
    const s = draft.value.items.find(x => x.id === sentenceId);
    return s ? uniqueGapIdsInText(s.text ?? '') : [];
  }

  function gapByIdLocal(sentenceId: string, gapId: string): FillGapsWordBankGap | null {
    const s = draft.value.items.find(x => x.id === sentenceId);
    return s?.gaps.find(g => g.id === gapId) ?? null;
  }

  function applyDisplayText(sentenceId: string, displayValue: string): void {
    const s = draft.value.items.find(x => x.id === sentenceId);
    if (!s) return;

    const prevRaw = String(s.text ?? '');
    const {
      raw: nextRaw,
      orderedGapIds,
      insertedGid,
      removedGid,
    } = stableRawFromDisplayEdit(prevRaw, displayValue, GAP_VISIBLE);

    s.text = nextRaw;

    // синкаем gaps строго по порядку текста + repair
    s.gaps = syncGapsByTextOrder(
      orderedGapIds,
      s.gaps ?? [],
      g => g.id,
      gid => makeDefaultGap(gid),
      g => repairGap(g, g.id),
    );

    const cur = activeGapIdBySentence.value[sentenceId] ?? '';
    const next = nextActiveGapId(orderedGapIds, cur, insertedGid, removedGid);
    activeGapIdBySentence.value = { ...activeGapIdBySentence.value, [sentenceId]: next };

    commitDraft();
  }

  function onTextInput(sentenceId: string, displayValue: string): void {
    applyDisplayText(sentenceId, displayValue);
  }

  function setActiveGap(sentenceId: string, gapId: string): void {
    activeGapIdBySentence.value = { ...activeGapIdBySentence.value, [sentenceId]: gapId };
  }

  function insertGapToken(sentenceId: string): void {
    const s = draft.value.items.find(x => x.id === sentenceId);
    if (!s) return;

    const el = textareaRefs.get(sentenceId);
    const displayPrev = toDisplayText(s.text ?? '');

    const start = el?.selectionStart ?? displayPrev.length;
    const end = el?.selectionEnd ?? start;

    const { raw, orderedGapIds, insertedGid, nextCursorPos } = stableInsertGapAtCursor(
      String(s.text ?? ''),
      start,
      end,
      GAP_VISIBLE,
    );

    s.text = raw;

    s.gaps = syncGapsByTextOrder(
      orderedGapIds,
      s.gaps ?? [],
      g => g.id,
      gid => makeDefaultGap(gid),
      g => repairGap(g, g.id),
    );

    activeGapIdBySentence.value = { ...activeGapIdBySentence.value, [sentenceId]: insertedGid };
    commitDraft();

    if (el) {
      requestAnimationFrame(() => {
        const ta = textareaRefs.get(sentenceId);
        if (!ta) return;
        ta.focus();
        ta.setSelectionRange(nextCursorPos, nextCursorPos);
      });
    }
  }

  function removeGapAndTokens(sentenceId: string, gapId: string): void {
    const s = draft.value.items.find(x => x.id === sentenceId);
    if (!s) return;

    s.text = removeGapToken(String(s.text ?? ''), gapId);

    const ordered = uniqueGapIdsInText(s.text ?? '');
    s.gaps = syncGapsByTextOrder(
      ordered,
      s.gaps ?? [],
      g => g.id,
      gid => makeDefaultGap(gid),
      g => repairGap(g, g.id),
    );

    const cur = activeGapIdBySentence.value[sentenceId] ?? '';
    const next = nextActiveGapId(ordered, cur, undefined, gapId);
    activeGapIdBySentence.value = { ...activeGapIdBySentence.value, [sentenceId]: next };

    commitDraft();
  }

  /** =========================
   * EDIT: options actions
   * ========================= */
  function addOption(sentenceId: string, gapId: string): void {
    const g = gapByIdLocal(sentenceId, gapId);
    if (!g) return;

    g.options.push({ id: uid('o'), label: '' });
    if (!g.correctOptionId) g.correctOptionId = g.options[0]?.id ?? null;

    commitDraft();
  }

  function removeOption(sentenceId: string, gapId: string, optId: string): void {
    const g = gapByIdLocal(sentenceId, gapId);
    if (!g) return;

    // не даём удалить последний вариант
    if ((g.options?.length ?? 0) <= 1) return;

    const idx = g.options.findIndex(o => o.id === optId);
    if (idx === -1) return;

    g.options.splice(idx, 1);

    // если удалили правильный — перекинуть на первый доступный
    if (g.correctOptionId === optId) {
      g.correctOptionId = g.options[0]?.id ?? null;
    }

    commitDraft();
  }

  function updateOptionLabel(
    sentenceId: string,
    gapId: string,
    optId: string,
    label: string,
  ): void {
    const g = gapByIdLocal(sentenceId, gapId);
    const o = g?.options.find(x => x.id === optId);
    if (!o) return;

    o.label = label;
    commitDraft();
  }

  function setCorrect(sentenceId: string, gapId: string, optId: string): void {
    const g = gapByIdLocal(sentenceId, gapId);
    if (!g) return;
    if (!g.options.some(o => o.id === optId)) return;

    g.correctOptionId = optId;
    commitDraft();
  }

  /** =========================
   * PREVIEW: parsing
   * ========================= */
  type Part = { type: 'text'; value: string } | { type: 'gap'; gapId: string };

  const parsedPartsBySentence = computed<Record<string, Part[]>>(() => {
    const out: Record<string, Part[]> = {};
    for (const s of payloadSafe.value.items) {
      out[s.id] = splitTextByGapTokens(s.text ?? '') as Part[];
    }
    return out;
  });

  const gapIdsInOrderBySentence = computed<Record<string, string[]>>(() => {
    const out: Record<string, string[]> = {};
    for (const s of payloadSafe.value.items) {
      const seen = new Set<string>();
      const list: string[] = [];
      for (const p of parsedPartsBySentence.value[s.id] ?? []) {
        if (p.type === 'gap' && !seen.has(p.gapId)) {
          seen.add(p.gapId);
          list.push(p.gapId);
        }
      }
      out[s.id] = list;
    }
    return out;
  });

  function sentenceById(id: string): FillGapsWordBankItem | null {
    return payloadSafe.value.items.find(s => s.id === id) ?? null;
  }

  function gapById(sentenceId: string, gapId: string): FillGapsWordBankGap | null {
    return sentenceById(sentenceId)?.gaps.find(g => g.id === gapId) ?? null;
  }

  /** =========================
   * PREVIEW: answers + statuses
   * ========================= */
  const answers = ref<FillGapsWordBankAnswerV1['answers']>({});
  const statusBySentence = ref<Record<string, Record<string, CheckStatus>>>({});

  /** =========================
   * Sync external modelValue
   * ========================= */
  watch(
    () => props.modelValue?.answers,
    incoming => {
      if (!incoming) return;
      if (incoming === answers.value) return;
      answers.value = { ...incoming };
      clearAllTimers();
      statusBySentence.value = {};
      const items = payloadSafe.value.items;
      if (!items) return;
      for (const item of items) {
        runCheck(item.id);
      }
    },
  );

  const checkTimers = new Map<string, number>();

  function clearTimer(sentenceId: string): void {
    const t = checkTimers.get(sentenceId);
    if (t != null) window.clearTimeout(t);
    checkTimers.delete(sentenceId);
  }

  function clearAllTimers(): void {
    for (const sid of Array.from(checkTimers.keys())) clearTimer(sid);
  }

  function buildAnswerShape(): FillGapsWordBankAnswerV1['answers'] {
    const out: FillGapsWordBankAnswerV1['answers'] = {};
    for (const s of payloadSafe.value.items) {
      out[s.id] = {};
      const gids = uniqueGapIdsInText(s.text ?? '');
      for (const gid of gids) out[s.id][gid] = null;
    }
    return out;
  }

  function sanitizeAnswersToShape(
    shape: FillGapsWordBankAnswerV1['answers'],
    incoming: FillGapsWordBankAnswerV1['answers'] | null | undefined,
  ): FillGapsWordBankAnswerV1['answers'] {
    const out: FillGapsWordBankAnswerV1['answers'] = {};

    for (const sid of Object.keys(shape)) {
      out[sid] = {};
      const row = shape[sid] ?? {};
      for (const gid of Object.keys(row)) {
        const candidate = incoming?.[sid]?.[gid] ?? null;
        if (!candidate) {
          out[sid][gid] = null;
          continue;
        }

        // optionId должен существовать в текущих options
        const g = gapById(sid, gid);
        const ok = Boolean(g?.options?.some(o => o.id === candidate));
        out[sid][gid] = ok ? candidate : null;
      }
    }

    return out;
  }

  function resetPreviewState(): void {
    const shape = buildAnswerShape();
    answers.value = sanitizeAnswersToShape(shape, answers.value);
    statusBySentence.value = {};
    clearAllTimers();
  }

  function emitAnswers(): void {
    const out: FillGapsWordBankAnswerV1 = { answers: answers.value };
    emit('update:modelValue', out);
    emit('change', out);
  }

  function gapIdsForSentence(sentenceId: string): string[] {
    return gapIdsInOrderBySentence.value[sentenceId] ?? [];
  }

  function isSentenceAllAnswered(sentenceId: string): boolean {
    const ids = gapIdsForSentence(sentenceId);
    if (ids.length === 0) return false;
    return ids.every(gid => Boolean(answers.value?.[sentenceId]?.[gid]));
  }

  function scheduleCheck(sentenceId: string): void {
    clearTimer(sentenceId);

    const delay = checkDelayMs.value;
    checkTimers.set(
      sentenceId,
      window.setTimeout(() => {
        runCheck(sentenceId);
      }, delay),
    );
  }

  function runCheck(sentenceId: string): void {
    const ids = gapIdsInOrderBySentence.value[sentenceId] ?? [];
    const next: Record<string, CheckStatus> = {};

    for (const gid of ids) {
      const selected = answers.value?.[sentenceId]?.[gid];
      if (!selected) {
        next[gid] = 'idle';
        continue;
      }
      const g = gapById(sentenceId, gid);
      next[gid] = selected === (g?.correctOptionId ?? null) ? 'correct' : 'wrong';
    }

    statusBySentence.value = { ...statusBySentence.value, [sentenceId]: next };
  }

  function manualCheck(sentenceId: string): void {
    clearTimer(sentenceId);
    runCheck(sentenceId);
  }

  function selectOption(sentenceId: string, gapId: string, optionId: string): void {
    answers.value = {
      ...answers.value,
      [sentenceId]: { ...(answers.value[sentenceId] ?? {}), [gapId]: optionId },
    };

    // сброс статусов для предложения
    statusBySentence.value = { ...statusBySentence.value, [sentenceId]: {} };
    clearTimer(sentenceId);

    const policy = checkPolicy.value;

    if (policy === 'manual') {
      emitAnswers();
      return;
    }

    if (policy === 'after_each_answer') {
      scheduleCheck(sentenceId);
      emitAnswers();
      return;
    }

    // after_all_answered
    if (isSentenceAllAnswered(sentenceId)) scheduleCheck(sentenceId);

    emitAnswers();
  }

  function clearGap(sentenceId: string, gapId: string): void {
    answers.value = {
      ...answers.value,
      [sentenceId]: { ...(answers.value[sentenceId] ?? {}), [gapId]: null },
    };
    statusBySentence.value = { ...statusBySentence.value, [sentenceId]: {} };
    clearTimer(sentenceId);
    emitAnswers();
  }

  function isSelected(sentenceId: string, gapId: string, optionId: string): boolean {
    return answers.value?.[sentenceId]?.[gapId] === optionId;
  }

  function selectedLabel(sentenceId: string, gapId: string): string {
    const sel = answers.value?.[sentenceId]?.[gapId];
    if (!sel) return '';
    return gapById(sentenceId, gapId)?.options.find(o => o.id === sel)?.label ?? '';
  }

  /** =========================
   * PREVIEW: options order (deterministic shuffle)
   * ========================= */
  function previewGapOptions(sentenceId: string, gapId: string): WordBankOption[] {
    const g = gapById(sentenceId, gapId);
    const base = g?.options ?? [];
    const shuffle = Boolean(payloadSafe.value.settings?.shuffleOptions ?? false);
    if (!shuffle) return base;

    const seed = `${sentenceId}:${gapId}`;
    return seededShuffle(base, seed);
  }

  /** =========================
   * PREVIEW: style helpers
   * ========================= */
  function gapStyle(sentenceId: string, gapId: string): Record<string, string> {
    const text = selectedLabel(sentenceId, gapId) || '';
    const minPx = 72;
    const maxPx = 520;
    const perCharPx = 16;
    const width = Math.min(maxPx, Math.max(minPx, Math.round(16 + text.trim().length * perCharPx)));
    return { width: `${width}px` };
  }

  function gapWordClass(sentenceId: string, gapId: string): string {
    const st = statusBySentence.value?.[sentenceId]?.[gapId];
    if (st === 'correct') return 'text-[#22C55E]';
    if (st === 'wrong') return 'text-[#EF4444]';
    return selectedLabel(sentenceId, gapId) ? 'text-[#111827] hover:opacity-80' : 'text-[#111827]';
  }

  function gapUnderlineClass(sentenceId: string, gapId: string): string {
    const st = statusBySentence.value?.[sentenceId]?.[gapId];
    if (st === 'correct') return 'bg-[#22C55E]/35';
    if (st === 'wrong') return 'bg-[#EF4444]/30';
    return selectedLabel(sentenceId, gapId) ? 'bg-black/10' : 'bg-black/20';
  }

  /** =========================
   * Watches
   * ========================= */
  watch(
    () => props.modelValue,
    v => {
      const shape = buildAnswerShape();
      answers.value = sanitizeAnswersToShape(shape, v?.answers ?? null);

      statusBySentence.value = {};
      clearAllTimers();

      const policy = checkPolicy.value;
      if (policy !== 'manual') {
        for (const sid of Object.keys(shape)) {
          if (policy === 'after_each_answer') scheduleCheck(sid);
          else if (policy === 'after_all_answered' && isSentenceAllAnswered(sid))
            scheduleCheck(sid);
        }
      }
    },
    { immediate: true },
  );

  watch(
    [() => payloadSafe.value, () => uiMode.value],
    ([, mode]) => {
      if (mode === 'edit') {
        ensureSelectedSentence();

        const sid = selectedSentenceId.value;
        if (sid && !activeGapIdBySentence.value[sid]) {
          const first = gapOrder(sid)[0];
          if (first) activeGapIdBySentence.value = { ...activeGapIdBySentence.value, [sid]: first };
        }
        return;
      }

      if (mode === 'preview') {
        resetPreviewState();

        const policy = checkPolicy.value;
        if (policy !== 'manual') {
          for (const sid of Object.keys(answers.value)) {
            if (policy === 'after_each_answer') scheduleCheck(sid);
            else if (policy === 'after_all_answered' && isSentenceAllAnswered(sid))
              scheduleCheck(sid);
          }
        }
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    clearAllTimers();
  });
</script>
