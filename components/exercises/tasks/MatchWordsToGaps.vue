<template>
  <section class="w-full">
    <!-- edit mode -->
    <div v-if="uiMode === 'edit'" class="space-y-4">
      <!-- bank + gaps -->
      <div class="rounded-2xl bg-white ring-1 ring-black/5">
        <div class="flex items-start justify-between gap-3 px-4 py-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-[13px] font-semibold text-[#202020]">Слова и пропуски</div>
              <span
                class="inline-flex h-5 items-center justify-center rounded-full bg-[#EEF1FF] px-2 text-[10px] font-extrabold text-[#1F2330] tabular-nums ring-1 ring-black/10"
                title="Слова / пропуски"
              >
                <span class="relative top-[0.5px]">
                  {{ draft.words.length }} / {{ gapOrder.length }}
                </span>
              </span>
            </div>
            <div class="mt-0.5 text-[12px] text-[#8B93A7]">
              В «Пропусках» задаёте правильные ответы. В «Словах» редактируете банк.
            </div>
          </div>
        </div>

        <div class="h-px bg-black/5" />

        <!-- gaps panel -->
        <div class="space-y-4 p-4">
          <!-- bank pills -->
          <exercises-ui-word-bank-pills-editor
            :words="draft.words"
            :min-words="1"
            title="Банк слов"
            subtitle="Нажмите на слово, чтобы отредактировать. Дубли запрещены."
            @add-word="addWordPill"
            @remove-word="removeWord($event)"
            @update-word="({ wordId, text }) => updateWordText(wordId, text)"
          />

          <!-- gaps -->
          <div class="rounded-2xl bg-[#F8FAFF] p-4 ring-1 ring-black/5">
            <div class="mb-3 flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <div class="text-[13px] font-semibold text-[#202020]">Пропуски</div>
                  <span
                    class="inline-flex h-5 items-center justify-center rounded-full bg-white px-2 text-[10px] font-extrabold text-[#1F2330] tabular-nums ring-1 ring-black/10"
                    title="Всего пропусков"
                  >
                    {{ gapOrder.length }}
                  </span>
                </div>
                <div class="mt-0.5 text-[12px] text-[#8B93A7]">
                  Нажмите на пропуск и назначьте слово. Одно слово можно назначить только одному
                  пропуску.
                </div>
              </div>
            </div>

            <div
              v-if="gapOrder.length === 0"
              class="rounded-[15px] border border-[#E6EAF2] bg-white px-4 py-3 transition-all duration-200 hover:border-[#D7DCEE]"
            >
              <div class="text-[13px] font-semibold text-[#202020]">Пока нет пропусков</div>
              <div class="mt-1 text-[12px] leading-[1.45] text-[#8B93A7]">
                Нажмите «Добавить пропуск» в блоке текста.
              </div>
            </div>

            <template v-else>
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="(gid, i) in gapOrder"
                  :key="gid"
                  class="relative inline-flex h-9 items-center rounded-2xl px-3 ring-1 transition"
                  :class="
                    activeGapIdEdit === gid
                      ? 'bg-[#EEF1FF] text-[#1F2330] ring-black/10'
                      : 'bg-white text-[#202020]/70 ring-black/10 hover:bg-black/[0.03]'
                  "
                >
                  <!-- status dot -->
                  <span
                    class="pointer-events-none absolute top-[3px] right-[0px] h-[8px] w-[8px] rounded-full"
                    :class="gapCorrectWordId(gid) ? 'bg-[#12B76A]' : 'bg-[#F04438]'"
                    :title="gapCorrectWordId(gid) ? 'Назначено' : 'Не назначено'"
                  />
                  <button
                    type="button"
                    class="inline-flex h-9 items-center gap-2 text-[12px] font-semibold active:scale-[0.98]"
                    @click="activeGapIdEdit = gid"
                  >
                    Пропуск {{ i + 1 }}
                  </button>
                  <button
                    type="button"
                    class="ml-2 inline-flex h-9 items-center"
                    title="Удалить пропуск"
                    aria-label="Удалить пропуск"
                    @click="removeGapAndTokens(gid)"
                  >
                    <X
                      class="h-3.5 w-3.5 text-[#8B93A7] transition-colors duration-150 hover:scale-110 hover:text-[#B42318]/70 active:scale-95"
                    />
                  </button>
                </div>
              </div>

              <div class="mt-4 rounded-2xl bg-white ring-1 ring-black/5">
                <div
                  class="flex items-center justify-between gap-3 border-b border-black/5 bg-[#F8FAFF] px-4 py-3"
                >
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <div class="text-[13px] font-semibold text-[#202020]">Правильный ответ</div>
                      <span
                        class="inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold ring-1"
                        :class="
                          gapCorrectWordId(activeGapIdEdit)
                            ? 'bg-[#ECFDF3] text-[#027A48] ring-[#12B76A]/20'
                            : 'bg-[#FEF3F2] text-[#B42318] ring-[#F04438]/20'
                        "
                      >
                        {{ gapCorrectWordId(activeGapIdEdit) ? '✅ назначен' : '⛔ не назначен' }}
                      </span>
                    </div>
                    <div class="mt-0.5 text-[12px] text-[#8B93A7]">
                      Выберите слово. Уже использованные в других пропусках — скрыты.
                    </div>
                  </div>

                  <div class="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      class="inline-flex h-9 items-center rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98]"
                      :disabled="!gapCorrectWordId(activeGapIdEdit)"
                      title="Очистить выбранное слово"
                      aria-label="Очистить выбранное слово"
                      @click="setCorrectWord(activeGapIdEdit, null)"
                    >
                      Очистить
                    </button>
                    <button
                      type="button"
                      class="inline-flex h-9 items-center rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98]"
                      title="Следующий пропуск"
                      aria-label="Следующий пропуск"
                      @click="goNextGap()"
                    >
                      Следующий
                    </button>
                  </div>
                </div>

                <div class="space-y-3 p-4">
                  <div class="rounded-2xl bg-[#F8FAFF] p-3 ring-1 ring-black/5">
                    <div class="mb-1 text-[11px] font-semibold text-[#8B93A7]">
                      Контекст в тексте
                    </div>
                    <div class="text-[13px] leading-[1.6] text-[#1F2330]">
                      <span class="text-[#8B93A7]">{{ activeGapContext.before }}</span>
                      <span
                        class="mx-1 rounded-lg bg-[#EEF1FF] px-2 py-0.5 font-semibold text-[#1F2330] ring-1 ring-black/10"
                      >
                        ___
                      </span>
                      <span class="text-[#8B93A7]">{{ activeGapContext.after }}</span>
                    </div>
                  </div>

                  <div>
                    <div class="mb-1 text-[12px] font-semibold text-[#202020]">Слово</div>
                    <ui-app-dropdown
                      :disabled="!activeGapIdEdit || draft.words.length === 0"
                      :model-value="gapCorrectWordId(activeGapIdEdit) || ''"
                      :options="availableWordDropdownOptions"
                      placeholder="— Не выбрано —"
                      @update:model-value="v => setCorrectWord(activeGapIdEdit, v || null)"
                    />
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- text + gaps -->
      <div class="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
        <div class="flex items-center justify-between gap-3 px-4 py-3">
          <div class="min-w-0">
            <div class="text-[13px] font-semibold text-[#202020]">Текст</div>
            <div class="mt-0.5 text-[12px] text-[#8B93A7]">
              Вставляйте пропуски прямо в текст. В превью ученик будет ставить слова в слоты.
            </div>
          </div>

          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98]"
            title="Добавить пропуск"
            aria-label="Добавить пропуск"
            @click="insertGapToken()"
          >
            <Plus class="h-4 w-4" />
            Добавить пропуск
          </button>
        </div>

        <div class="h-px bg-black/5" />

        <div class="space-y-4 p-4">
          <div>
            <textarea
              ref="textRef"
              :value="toDisplayTextWithGaps(draft.text ?? '', GAP_VISIBLE)"
              rows="7"
              class="focus:border-primary focus:ring-primary/10 max-h-[220px] min-h-[140px] w-full resize-none rounded-2xl border border-[#E6EAF2] bg-white px-4 py-2.5 text-[14px] leading-[1.65] text-[#1F2330] transition-all duration-200 outline-none placeholder:text-[#B7BDC9] hover:border-[#D7DCEE] focus:ring-4 active:scale-[0.998]"
              placeholder="Например: I had to ___ my suitcase.\n\nМожно делать абзацы пустой строкой."
              @input="onTextInput(($event.target as HTMLTextAreaElement).value)"
            />
            <div class="mt-2 text-[12px] text-[#8B93A7]">
              Подсказка: поставьте курсор и нажмите «Добавить пропуск» — или введите вручную ___
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- PREVIEW MODE -->
    <div v-else class="mx-auto mt-6 max-w-[1200px] space-y-6 lg:mt-10 lg:space-y-8">
      <div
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
        <div class="mt-5 flex flex-wrap gap-2">
          <exercises-ui-answer-option-button
            v-for="w in wordsVM"
            :key="w.id"
            :disabled="isWordUsed(w.id)"
            :state="isWordUsed(w.id) ? 'used' : 'idle'"
            @click="pickWord(w.id)"
          >
            {{ w.text }}
          </exercises-ui-answer-option-button>
        </div>

        <div
          class="mt-8 text-[18px] leading-[1.6] font-normal text-[#111827] sm:text-[20px] lg:mt-10 lg:text-[22px]"
        >
          <template v-for="(part, idx) in renderParts" :key="idx">
            <span v-if="part.type === 'text'">{{ part.value }}</span>
            <span v-else-if="part.type === 'para'" class="block h-8" />
            <exercises-ui-word-slot
              v-else
              inline
              class="my-1 h-[50px] min-w-[150px] align-middle sm:min-w-[180px] lg:min-w-[220px]"
              :class="
                activeGapId === part.gapId
                  ? 'ring-primary/20 ring-2 ring-offset-2 ring-offset-white'
                  : ''
              "
              :value="slotValue(part.gapId)"
              :status="statusMap[part.gapId] ?? 'idle'"
              @select="setActiveGap(part.gapId)"
              @remove="removeFromGap(part.gapId)"
            />
          </template>
        </div>

        <exercises-ui-exercise-check-button
          v-if="showManualCheck"
          class="mt-8"
          :disabled="!allFilled"
          @click="manualCheck"
        />

        <div
          v-if="payloadSafe.gaps.length === 0 || payloadSafe.words.length === 0"
          class="mt-8 rounded-[20px] border border-[#E6EAF2] bg-white px-5 py-4"
        >
          <div class="text-[14px] font-semibold text-[#202020]">Не хватает данных</div>
          <div class="mt-1 text-[13px] text-[#8B93A7]">
            Переключитесь в редактирование и добавьте текст с пропусками и слова в банк.
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useTimeoutFn } from '@vueuse/core';
  import { Plus, X } from 'lucide-vue-next';
  import { computed, onBeforeUnmount, ref, watch } from 'vue';

  import { useDraftPayload } from '#imports';
  import type { WordOption as WordSlotOption } from '~/components/exercises/ui/WordSlot.vue';
  import type {
    MatchWordsToGapsAnswerV1,
    MatchWordsToGapsGap,
    MatchWordsToGapsPayloadV1,
    MatchWordsToGapsWord,
  } from '~/types/exercises/matchWordsToGaps';
  import { MATCH_WTG_DEFAULT_SETTINGS_V1 } from '~/types/exercises/matchWordsToGaps';
  import {
    gapReGlobal,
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
  type SlotStatus = 'idle' | 'correct' | 'wrong';
  type CheckPolicy = 'after_all_answered' | 'after_each_answer' | 'manual';

  type RenderPart =
    | { type: 'text'; value: string }
    | { type: 'gap'; gapId: string }
    | { type: 'para' };

  const props = withDefaults(
    defineProps<{
      mode?: UiMode;
      chrome?: 'full' | 'body';

      payload: MatchWordsToGapsPayloadV1;
      modelValue?: MatchWordsToGapsAnswerV1 | null;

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
    (e: 'update:payload', value: MatchWordsToGapsPayloadV1): void;
    (e: 'update:modelValue', value: MatchWordsToGapsAnswerV1 | null): void;
    (e: 'change', value: MatchWordsToGapsAnswerV1): void;
    // если в будущем нужно "Добавить в ДЗ"
    (e: 'add-to-homework'): void;
  }>();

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
   * Consts
   * ========================= */
  const GAP_VISIBLE = '___';

  function isCheckPolicy(v: unknown): v is CheckPolicy {
    return v === 'after_all_answered' || v === 'after_each_answer' || v === 'manual';
  }

  function asId(v: unknown): string {
    return String(v ?? '').trim();
  }

  function asRecord(v: unknown): Record<string, unknown> {
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  }

  /** =========================
   * Normalization (payloadSafe)
   * ========================= */
  function normalizeWord(input: unknown): MatchWordsToGapsWord {
    const item = asRecord(input);
    const id = asId(item.id) || uid('w');
    return { id, text: String(item.text ?? '') };
  }

  function ensureUniqueWordIds(words: MatchWordsToGapsWord[]): MatchWordsToGapsWord[] {
    const used = new Set<string>();
    return words.map(w => {
      let id = asId(w.id) || uid('w');
      if (used.has(id)) id = uid('w');
      used.add(id);
      return { ...w, id };
    });
  }

  function normalizeGap(
    input: unknown,
    validWordIds: Set<string>,
    fallbackId: string,
  ): MatchWordsToGapsGap {
    const item = asRecord(input);
    const id = asId(item.id) || fallbackId;
    const raw = item.correctWordId ?? null;
    const wid = raw == null ? '' : asId(raw);
    const correctWordId = wid && validWordIds.has(wid) ? wid : null;
    return { id, correctWordId };
  }

  function normalizeSettings(input: unknown): MatchWordsToGapsPayloadV1['settings'] {
    const s = asRecord(input);

    const checkPolicy: CheckPolicy = isCheckPolicy(s.checkPolicy)
      ? s.checkPolicy
      : MATCH_WTG_DEFAULT_SETTINGS_V1.checkPolicy;

    return {
      checkPolicy,
      checkDelayMs:
        typeof s.checkDelayMs === 'number' && Number.isFinite(s.checkDelayMs) && s.checkDelayMs >= 0
          ? s.checkDelayMs
          : MATCH_WTG_DEFAULT_SETTINGS_V1.checkDelayMs,
      shuffleWords:
        typeof s.shuffleWords === 'boolean'
          ? s.shuffleWords
          : MATCH_WTG_DEFAULT_SETTINGS_V1.shuffleWords,
    };
  }

  function normalizePayload(v: MatchWordsToGapsPayloadV1): MatchWordsToGapsPayloadV1 {
    const rawPayload = asRecord(v);
    const text = String(rawPayload.text ?? '');

    const wordsArr = Array.isArray(rawPayload.words) ? (rawPayload.words as unknown[]) : [];
    let words = ensureUniqueWordIds(wordsArr.map(w => normalizeWord(w)));
    if (words.length === 0) words = [{ id: uid('w'), text: '' }];

    const validWordIds = new Set(words.map(w => w.id));

    const gapsArr = Array.isArray(rawPayload.gaps) ? (rawPayload.gaps as unknown[]) : [];
    const baseById = new Map<string, MatchWordsToGapsGap>();

    for (const g of gapsArr) {
      const gid = asId(asRecord(g).id);
      if (!gid || baseById.has(gid)) continue;
      baseById.set(gid, normalizeGap(g, validWordIds, gid));
    }

    // gaps строго по порядку появления в тексте
    const idsInText = uniqueGapIdsInText(text);
    const gaps: MatchWordsToGapsGap[] = idsInText.map(
      gid => baseById.get(gid) ?? { id: gid, correctWordId: null },
    );

    return {
      version: 1,
      instructions: String(rawPayload.instructions ?? ''),
      text,
      words,
      gaps,
      settings: normalizeSettings(rawPayload.settings),
    };
  }

  /** =========================
   * Draft bridge
   * ========================= */
  const { payloadSafe, draft, commitDraft } = useDraftPayload(
    computed(() => props.payload),
    v => normalizePayload(v),
    v => {
      emit('update:payload', v);
    },
    { debounceMs: 0 },
  );

  /** =========================
   * Mode
   * ========================= */
  const uiMode = computed<UiMode>(() => props.mode ?? 'preview');
  const showManualCheck = computed<boolean>(
    () => payloadSafe.value.settings.checkPolicy === 'manual',
  );

  /** =========================
   * EDIT: words quick editor (pills)
   * ========================= */
  function updateWordText(wordId: string, text: string): void {
    const w = draft.value.words.find(x => x.id === wordId);
    if (!w) return;
    w.text = text;
    commitDraft();
  }

  function removeWord(wordId: string): void {
    if (draft.value.words.length <= 1) return;

    const idx = draft.value.words.findIndex(x => x.id === wordId);
    if (idx === -1) return;

    draft.value.words.splice(idx, 1);

    // если слово было назначено как правильное — снимаем
    for (const g of draft.value.gaps) {
      if (g.correctWordId === wordId) g.correctWordId = null;
    }

    commitDraft();
  }
  function addWordPill(): void {
    draft.value.words.push({ id: uid('w'), text: '' });
    commitDraft();
  }

  /** =========================
   * EDIT: gaps + text sync
   * ========================= */
  const textRef = ref<HTMLTextAreaElement | null>(null);
  const activeGapIdEdit = ref<string>('');

  const gapOrder = computed<string[]>(() => uniqueGapIdsInText(draft.value.text ?? ''));

  function gapCorrectWordId(gapId: string): string {
    return draft.value.gaps.find(x => x.id === gapId)?.correctWordId ?? '';
  }

  function setCorrectWord(gapId: string, wordId: string | null): void {
    const g = draft.value.gaps.find(x => x.id === gapId);
    if (!g) return;

    const valid = wordId && draft.value.words.some(w => w.id === wordId) ? wordId : null;

    // одно слово — только в одном gap
    if (valid) {
      for (const other of draft.value.gaps) {
        if (other.id !== gapId && other.correctWordId === valid) other.correctWordId = null;
      }
    }

    g.correctWordId = valid;
    commitDraft();
  }

  const usedWordIdsInOtherGaps = computed<Set<string>>(() => {
    const currentGapId = activeGapIdEdit.value;
    const used = new Set<string>();
    for (const g of draft.value.gaps) {
      if (g.id === currentGapId) continue;
      if (g.correctWordId) used.add(g.correctWordId);
    }
    return used;
  });

  const availableWordDropdownOptions = computed<Array<{ value: string; label: string }>>(() => {
    const current = gapCorrectWordId(activeGapIdEdit.value);
    const used = usedWordIdsInOtherGaps.value;

    const base = draft.value.words
      .map(w => ({ value: w.id, label: w.text?.trim() ? w.text : '—' }))
      .filter(opt => opt.value === current || !used.has(opt.value));

    return [{ value: '', label: '— Не выбрано —' }, ...base];
  });

  function goNextGap(): void {
    if (gapOrder.value.length === 0) return;
    const cur = activeGapIdEdit.value;
    const idx = gapOrder.value.findIndex(x => x === cur);
    const nextIdx = idx >= 0 ? (idx + 1) % gapOrder.value.length : 0;
    activeGapIdEdit.value = gapOrder.value[nextIdx] ?? gapOrder.value[0] ?? '';
  }

  const activeGapContext = computed(() => {
    const raw = String(draft.value.text ?? '');
    const gid = activeGapIdEdit.value;
    if (!gid) return { before: '', after: '' };

    const token = `{{gap:${gid}}}`;
    const pos = raw.indexOf(token);
    if (pos === -1) return { before: '', after: '' };

    const radius = 28;
    const beforeRaw = raw.slice(Math.max(0, pos - radius), pos);
    const afterRaw = raw.slice(pos + token.length, pos + token.length + radius);
    const sanitize = (s: string) => s.replaceAll('\n', ' ').replace(/\s+/g, ' ').trim();

    return { before: sanitize(beforeRaw), after: sanitize(afterRaw) };
  });

  function syncAfterTextChange(
    orderedGapIds: string[],
    insertedGid?: string,
    removedGid?: string,
  ): void {
    draft.value.gaps = syncGapsByTextOrder(
      orderedGapIds,
      draft.value.gaps ?? [],
      g => g.id,
      gid => ({ id: gid, correctWordId: null }),
      g => g,
    );

    activeGapIdEdit.value = nextActiveGapId(
      orderedGapIds,
      activeGapIdEdit.value ?? '',
      insertedGid,
      removedGid,
    );
  }

  function onTextInput(displayValue: string): void {
    const prevRaw = String(draft.value.text ?? '');
    const nextDisplay = String(displayValue ?? '').replace(gapReGlobal(), GAP_VISIBLE);

    const {
      raw: nextRaw,
      orderedGapIds,
      insertedGid,
      removedGid,
    } = stableRawFromDisplayEdit(prevRaw, nextDisplay, GAP_VISIBLE);

    draft.value.text = nextRaw;
    syncAfterTextChange(orderedGapIds, insertedGid, removedGid);

    commitDraft();
  }

  function insertGapToken(): void {
    const el = textRef.value;
    const rawPrev = String(draft.value.text ?? '');

    const displayPrev = toDisplayTextWithGaps(rawPrev, GAP_VISIBLE);
    const start = el?.selectionStart ?? displayPrev.length;
    const end = el?.selectionEnd ?? start;

    const { raw, orderedGapIds, insertedGid, nextCursorPos } = stableInsertGapAtCursor(
      rawPrev,
      start,
      end,
      GAP_VISIBLE,
    );

    draft.value.text = raw;
    syncAfterTextChange(orderedGapIds, insertedGid);

    commitDraft();

    if (el) {
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(nextCursorPos, nextCursorPos);
      });
    }
  }

  function removeGapAndTokens(gapId: string): void {
    const nextRaw = removeGapToken(String(draft.value.text ?? ''), gapId);
    draft.value.text = nextRaw;

    const ordered = uniqueGapIdsInText(nextRaw);
    syncAfterTextChange(ordered, undefined, gapId);

    commitDraft();
  }

  /** =========================
   * PREVIEW: view-models
   * ========================= */
  type WordVM = { id: string; text: string };

  const seedBase = computed(() => {
    const g = payloadSafe.value.gaps.map(x => x.id).join('|');
    const w = payloadSafe.value.words.map(x => x.id).join('|');
    return `wtg:${g}:${w}:${payloadSafe.value.text.length}`;
  });

  const wordsVM = computed<WordVM[]>(() => {
    const base = payloadSafe.value.words.map(w => ({ id: w.id, text: w.text }));
    return payloadSafe.value.settings.shuffleWords
      ? seededShuffle(base, `wtg:words:${seedBase.value}`)
      : base;
  });

  const correctByGapId = computed<Record<string, string>>(() =>
    Object.fromEntries(payloadSafe.value.gaps.map(g => [g.id, g.correctWordId ?? ''])),
  );

  /** =========================
   * PREVIEW: text parts
   * ========================= */
  const renderParts = computed<RenderPart[]>(() => {
    const raw = payloadSafe.value.text ?? '';
    const paras = raw.split('\n\n');
    const out: RenderPart[] = [];

    paras.forEach((p, pi) => {
      const parts = splitTextByGapTokens(p) as Array<
        { type: 'text'; value: string } | { type: 'gap'; gapId: string }
      >;

      for (const part of parts) {
        if (part.type === 'text') out.push({ type: 'text', value: part.value });
        else out.push({ type: 'gap', gapId: part.gapId });
      }

      if (pi < paras.length - 1) out.push({ type: 'para' });
    });

    return out;
  });

  /** =========================
   * PREVIEW: answers + check
   * ========================= */
  type Answers = MatchWordsToGapsAnswerV1['answers'];

  const answers = ref<Answers>({});
  const statusMap = ref<Record<string, SlotStatus>>({});
  const activeGapId = ref<string | null>(null);
  const checkTimers = new Map<string, number>();

  function clearTimers(): void {
    for (const gid of Array.from(checkTimers.keys())) {
      const t = checkTimers.get(gid);
      if (t != null) window.clearTimeout(t);
      checkTimers.delete(gid);
    }
  }

  watch(
    () => props.modelValue?.answers,
    incoming => {
      if (!incoming) return;
      if (incoming === answers.value) return;
      answers.value = { ...incoming };
      statusMap.value = {};
      clearTimers();
      runCheck();
    },
  );

  function buildEmptyAnswers(): Answers {
    return Object.fromEntries(payloadSafe.value.gaps.map(g => [g.id, null]));
  }

  function dedupeAnswers(a: Answers): Answers {
    const used = new Set<string>();
    const out: Answers = { ...a };

    for (const gid of Object.keys(out)) {
      const wid = out[gid];
      if (!wid) continue;
      if (used.has(wid)) out[gid] = null;
      else used.add(wid);
    }

    return out;
  }

  function firstEmptyGapId(): string | null {
    const g = payloadSafe.value.gaps.find(x => answers.value[x.id] == null);
    return g?.id ?? null;
  }

  function emitAnswers(): void {
    const out: MatchWordsToGapsAnswerV1 = { answers: answers.value };
    emit('update:modelValue', out);
    emit('change', out);
  }

  const usedWordIds = computed(
    () => new Set(Object.values(answers.value).filter(Boolean) as string[]),
  );
  function isWordUsed(wordId: string): boolean {
    return usedWordIds.value.has(wordId);
  }

  function setActiveGap(id: string): void {
    activeGapId.value = id;
  }

  const allFilled = computed<boolean>(() => {
    const gs = payloadSafe.value.gaps;
    return gs.length > 0 && gs.every(g => answers.value[g.id] != null);
  });

  function runCheck(): void {
    const next: Record<string, SlotStatus> = {};
    for (const g of payloadSafe.value.gaps) {
      const wid = answers.value[g.id];
      if (!wid) {
        next[g.id] = 'idle';
        continue;
      }
      next[g.id] = wid === (correctByGapId.value[g.id] ?? '') ? 'correct' : 'wrong';
    }
    statusMap.value = next;
  }

  const checkDelay = ref<number>(payloadSafe.value.settings.checkDelayMs ?? 650);
  const { start: startCheck, stop: stopCheck } = useTimeoutFn(
    () => {
      runCheck();
    },
    checkDelay,
    {
      immediate: false,
    },
  );

  function scheduleCheck(): void {
    stopCheck();

    const policy = payloadSafe.value.settings.checkPolicy as CheckPolicy;

    if (policy === 'manual') return;

    checkDelay.value = payloadSafe.value.settings.checkDelayMs ?? 650;

    if (policy === 'after_each_answer') {
      // можно подсвечивать даже при незаполненных — null останется idle
      startCheck();
      return;
    }

    // after_all_answered
    if (!allFilled.value) return;
    startCheck();
  }

  function manualCheck(): void {
    stopCheck();
    runCheck();
  }

  function pickWord(wordId: string): void {
    if (isWordUsed(wordId)) return;

    const active = activeGapId.value;
    const canUseActive = Boolean(active && answers.value[active] == null);
    const targetId = (canUseActive ? active : firstEmptyGapId()) ?? null;
    if (!targetId) return;

    answers.value = { ...answers.value, [targetId]: wordId };
    activeGapId.value = firstEmptyGapId();

    statusMap.value = {};
    scheduleCheck();
    emitAnswers();
  }

  function removeFromGap(gapId: string): void {
    if (!answers.value[gapId]) return;

    answers.value = { ...answers.value, [gapId]: null };
    activeGapId.value = gapId;

    statusMap.value = {};
    scheduleCheck();
    emitAnswers();
  }

  function slotValue(gapId: string): WordSlotOption | null {
    const wid = answers.value[gapId];
    if (!wid) return null;
    const w = wordsVM.value.find(x => x.id === wid);
    return w ? { id: w.id, text: w.text } : null;
  }

  /** =========================
   * Watches (sync preview state)
   * ========================= */
  watch(
    () => props.modelValue,
    v => {
      if (!v?.answers) return;

      const empty = buildEmptyAnswers();
      const validWordIds = new Set(payloadSafe.value.words.map(w => w.id));

      for (const gid of Object.keys(empty)) {
        const wid = v.answers[gid];
        empty[gid] = wid && validWordIds.has(wid) ? wid : null;
      }

      answers.value = dedupeAnswers(empty);
      statusMap.value = {};
      activeGapId.value = firstEmptyGapId();
      scheduleCheck();
    },
    { immediate: true },
  );

  watch(
    [() => payloadSafe.value, () => uiMode.value],
    ([nextPayload, mode]) => {
      if (mode !== 'preview') return;

      const empty: Answers = Object.fromEntries(nextPayload.gaps.map(g => [g.id, null]));
      const prev = answers.value ?? {};
      const validWordIds = new Set(nextPayload.words.map(w => w.id));

      for (const gid of Object.keys(empty)) {
        const wid = prev[gid];
        empty[gid] = wid && validWordIds.has(wid) ? wid : null;
      }

      answers.value = dedupeAnswers(empty);
      statusMap.value = {};
      activeGapId.value = firstEmptyGapId();
      scheduleCheck();
    },
    { immediate: true },
  );

  watch(
    [() => uiMode.value, () => gapOrder.value.join('|')],
    ([mode]) => {
      if (mode !== 'edit') return;
      if (!activeGapIdEdit.value || !gapOrder.value.includes(activeGapIdEdit.value)) {
        activeGapIdEdit.value = gapOrder.value[0] ?? '';
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    stopCheck();
  });
</script>
