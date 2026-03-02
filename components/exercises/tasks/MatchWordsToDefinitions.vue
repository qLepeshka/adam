<template>
  <section class="w-full">
    <!-- EDIT MODE -->
    <div v-if="uiMode === 'edit'" class="space-y-4">
      <!-- Pairs header -->
      <div>
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-[14px] font-semibold text-[#202020]">Всего пар в упражнении</div>
              <span
                class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF1FF] text-[10px] font-extrabold text-[#1F2330] tabular-nums shadow-[0_6px_16px_rgba(0,0,0,0.06)] ring-1 ring-black/10"
              >
                <span class="relative top-[0.5px]">{{ draft.pairs.length }}</span>
              </span>
            </div>

            <div class="my-3 text-[12px] text-[#8B93A7]">
              Заполните слово и определение для каждой пары. В превью ученик будет соединять слова с
              определениями.
            </div>
          </div>
          <ui-app-button
            preset="primary"
            :height="40"
            :px="12"
            :radius="16"
            font-size="13"
            title="Добавить пару"
            aria-label="Добавить пару"
            @click="addPair()"
          >
            <template #left>
              <Plus class="h-6 w-6" />
            </template>
            Добавить
          </ui-app-button>
        </div>

        <div class="space-y-4">
          <!-- Empty -->
          <div v-if="draft.pairs.length === 0" class="px-2 py-8 text-center">
            <div class="text-[14px] font-semibold text-[#202020]">Нет пар</div>
            <div class="mt-1 text-[13px] text-[#8B93A7]">
              Нажмите «Добавить», чтобы создать первую пару.
            </div>
            <button
              type="button"
              class="bg-primary mt-4 inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-[14px] font-semibold text-white shadow-[0_14px_34px_rgba(0,0,0,0.14)] transition hover:brightness-105 active:scale-[0.98]"
              @click="addPair()"
            >
              <Plus class="h-4 w-4" />
              Добавить пару
            </button>
          </div>

          <!-- Items -->
          <div v-else class="space-y-4">
            <div
              v-for="(p, idx) in draft.pairs"
              :key="p.id"
              class="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5"
            >
              <!-- Header -->
              <div class="flex items-start justify-between gap-3 px-4 py-3">
                <div class="min-w-0">
                  <div class="text-[15px] font-semibold text-[#202020]">Пара {{ idx + 1 }}</div>
                  <div class="mt-0.5 text-[12px] text-[#8B93A7]">слово ↔ определение</div>
                </div>

                <button
                  type="button"
                  class="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-white text-[#B42318] ring-1 ring-black/10 transition hover:bg-black/[0.03] active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-white"
                  title="Удалить пару"
                  aria-label="Удалить пару"
                  :disabled="draft.pairs.length <= 1"
                  @click="removePair(p.id)"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>

              <div class="h-px bg-black/5" />

              <!-- Body -->
              <div class="grid gap-3 p-4 md:grid-cols-2">
                <!-- Word -->
                <div class="rounded-2xl bg-[#F8FAFF] p-4 ring-1 ring-black/5">
                  <div class="mb-2 flex items-center justify-between gap-3">
                    <div class="text-[12px] font-semibold text-[#202020]">Слово</div>
                    <div class="text-[11px] text-[#8B93A7]">одно слово</div>
                  </div>

                  <input
                    :value="p.word.text"
                    type="text"
                    class="focus:border-primary focus:ring-primary/10 w-full appearance-none rounded-2xl border border-[#E6EAF2] bg-white px-4 py-2.5 text-[14px] leading-normal text-[#1F2330] transition-all duration-200 outline-none placeholder:text-[#B7BDC9] hover:border-[#D7DCEE] focus:ring-4"
                    placeholder="Например: improve"
                    @input="updateWordText(p.id, ($event.target as HTMLInputElement).value)"
                  />
                </div>

                <!-- Definition -->
                <div class="rounded-2xl bg-[#F8FAFF] p-4 ring-1 ring-black/5">
                  <div class="mb-2 flex items-center justify-between gap-3">
                    <div class="text-[12px] font-semibold text-[#202020]">Определение</div>
                    <div class="text-[11px] text-[#8B93A7]">коротко и ясно</div>
                  </div>

                  <input
                    :value="p.definition.text"
                    type="text"
                    class="focus:border-primary focus:ring-primary/10 w-full appearance-none rounded-2xl border border-[#E6EAF2] bg-white px-4 py-2.5 text-[14px] leading-normal text-[#1F2330] transition-all duration-200 outline-none placeholder:text-[#B7BDC9] hover:border-[#D7DCEE] focus:ring-4"
                    placeholder="Например: to make something better"
                    @input="updateDefinitionText(p.id, ($event.target as HTMLInputElement).value)"
                  />
                </div>
              </div>
            </div>
          </div>
          <!-- /Items -->
        </div>
      </div>
      <!-- /Pairs -->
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
        <!-- Words bank -->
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

        <!-- Definitions -->
        <div class="mt-10">
          <div class="mt-5 grid gap-4">
            <div
              v-for="d in definitionsVM"
              :key="d.id"
              class="grid items-center gap-x-6 gap-y-3 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-x-10"
            >
              <exercises-ui-word-slot
                class="h-[54px] w-full lg:w-[320px]"
                :class="
                  activeDefinitionId === d.id
                    ? 'ring-primary/20 ring-2 ring-offset-2 ring-offset-white'
                    : ''
                "
                :value="slotValue(d.id)"
                :status="statusMap[d.id] ?? 'idle'"
                @select="setActiveDefinition(d.id)"
                @remove="removeFromDefinition(d.id)"
              />
              <div
                class="text-[17px] leading-[1.35] font-normal text-[#111827] sm:text-[18px] lg:text-[20px]"
              >
                {{ d.text }}
              </div>
            </div>
          </div>
        </div>
        <exercises-ui-exercise-check-button
          v-if="showManualCheck"
          class="mt-8"
          :disabled="!allFilled"
          @click="manualCheck"
        />
        <!-- Empty state -->
        <div
          v-if="payloadSafe.pairs.length === 0"
          class="mt-8 rounded-[20px] border border-[#E6EAF2] bg-white px-5 py-4"
        >
          <div class="text-[14px] font-semibold text-[#202020]">В упражнении нет пар</div>
          <div class="mt-1 text-[13px] text-[#8B93A7]">
            Переключитесь в редактирование и добавьте пары «слово ↔ определение».
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useTimeoutFn } from '@vueuse/core';
  import { Plus, Trash2 } from 'lucide-vue-next';
  import { computed, onBeforeUnmount, ref, watch } from 'vue';

  import { useDraftPayload } from '#imports';
  import type { WordOption as WordSlotOption } from '~/components/exercises/ui/WordSlot.vue';
  import type {
    MatchWordsToDefinitionsAnswerV1,
    MatchWordsToDefinitionsDefinition,
    MatchWordsToDefinitionsPair,
    MatchWordsToDefinitionsPayloadV1,
    MatchWordsToDefinitionsWord,
  } from '~/types/exercises/matchWordsToDefinitions';
  import { MATCH_WTD_DEFAULT_SETTINGS_V1 } from '~/types/exercises/matchWordsToDefinitions';
  import { seededShuffle, uid } from '~/utils/exercises';

  type UiMode = 'edit' | 'preview';
  type SlotStatus = 'idle' | 'correct' | 'wrong';
  type CheckPolicy = 'after_all_answered' | 'after_each_answer' | 'manual';

  const props = withDefaults(
    defineProps<{
      mode?: UiMode;
      chrome?: 'full' | 'body';

      payload: MatchWordsToDefinitionsPayloadV1;
      modelValue?: MatchWordsToDefinitionsAnswerV1 | null;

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
    (e: 'update:payload', value: MatchWordsToDefinitionsPayloadV1): void;
    (e: 'update:modelValue', value: MatchWordsToDefinitionsAnswerV1 | null): void;
    (e: 'change', value: MatchWordsToDefinitionsAnswerV1): void;
    // если в будущем нужно "Добавить в ДЗ"
    (e: 'add-to-homework'): void;
  }>();

  /** =========================
   * Шапка заданий + обработка события
   * ========================= */
  const showHeader = computed(() => uiMode.value === 'preview' && props.chrome !== 'body');

  const taskTitle = computed(() => {
    const t = String(payloadSafe.value.instructions ?? '').trim();
    return t || 'Соедините слова с определениями';
  });

  function emitAddToHomework(): void {
    emit('add-to-homework');
  }

  /** =========================
   * Helpers
   * ========================= */
  function asId(v: unknown): string {
    return String(v ?? '').trim();
  }

  function asRecord(v: unknown): Record<string, unknown> {
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  }

  function isCheckPolicy(v: unknown): v is CheckPolicy {
    return v === 'manual' || v === 'after_each_answer' || v === 'after_all_answered';
  }

  /** =========================
   * Normalization (payloadSafe)
   * ========================= */
  function normalizeWord(input: unknown): MatchWordsToDefinitionsWord {
    const item = asRecord(input);
    const id = asId(item.id) || uid('w');
    return { id, text: String(item.text ?? '') };
  }

  function normalizeDefinition(input: unknown): MatchWordsToDefinitionsDefinition {
    const item = asRecord(input);
    const id = asId(item.id) || uid('d');
    return { id, text: String(item.text ?? '') };
  }

  function normalizePair(input: unknown): MatchWordsToDefinitionsPair {
    const item = asRecord(input);
    const id = asId(item.id) || uid('p');
    return {
      id,
      word: normalizeWord(item.word),
      definition: normalizeDefinition(item.definition),
    };
  }

  function ensureUniqueIds(pairs: MatchWordsToDefinitionsPair[]): MatchWordsToDefinitionsPair[] {
    const usedPairIds = new Set<string>();
    const usedWordIds = new Set<string>();
    const usedDefIds = new Set<string>();

    return pairs.map(p => {
      let pid = asId(p.id) || uid('p');
      if (usedPairIds.has(pid)) pid = uid('p');
      usedPairIds.add(pid);

      let wid = asId(p.word.id) || uid('w');
      let did = asId(p.definition.id) || uid('d');

      if (usedWordIds.has(wid)) wid = uid('w');
      if (usedDefIds.has(did)) did = uid('d');

      usedWordIds.add(wid);
      usedDefIds.add(did);

      return {
        ...p,
        id: pid,
        word: { ...p.word, id: wid },
        definition: { ...p.definition, id: did },
      };
    });
  }

  function normalizePayload(v: MatchWordsToDefinitionsPayloadV1): MatchWordsToDefinitionsPayloadV1 {
    const rawPayload = asRecord(v);
    const pairsArr = Array.isArray(rawPayload.pairs) ? (rawPayload.pairs as unknown[]) : [];
    let pairs = ensureUniqueIds(pairsArr.map(p => normalizePair(p)));
    if (pairs.length === 0) {
      pairs = [
        {
          id: uid('p'),
          word: { id: uid('w'), text: '' },
          definition: { id: uid('d'), text: '' },
        },
      ];
    }

    const rawSettings = asRecord(rawPayload.settings);
    const checkPolicy: CheckPolicy = isCheckPolicy(rawSettings.checkPolicy)
      ? rawSettings.checkPolicy
      : 'after_all_answered';

    return {
      version: 1,
      instructions: String(rawPayload.instructions ?? ''),
      pairs,
      settings: {
        checkPolicy,
        checkDelayMs:
          typeof rawSettings.checkDelayMs === 'number' &&
          Number.isFinite(rawSettings.checkDelayMs) &&
          rawSettings.checkDelayMs >= 0
            ? rawSettings.checkDelayMs
            : MATCH_WTD_DEFAULT_SETTINGS_V1.checkDelayMs,
        shuffleWords:
          typeof rawSettings.shuffleWords === 'boolean'
            ? rawSettings.shuffleWords
            : MATCH_WTD_DEFAULT_SETTINGS_V1.shuffleWords,
        shuffleDefinitions:
          typeof rawSettings.shuffleDefinitions === 'boolean'
            ? rawSettings.shuffleDefinitions
            : MATCH_WTD_DEFAULT_SETTINGS_V1.shuffleDefinitions,
      },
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
   * EDIT actions
   * ========================= */
  function addPair(): void {
    draft.value.pairs.push({
      id: uid('p'),
      word: { id: uid('w'), text: '' },
      definition: { id: uid('d'), text: '' },
    });
    commitDraft();
  }

  function removePair(pairId: string): void {
    if (draft.value.pairs.length <= 1) return;
    const idx = draft.value.pairs.findIndex(x => x.id === pairId);
    if (idx === -1) return;
    draft.value.pairs.splice(idx, 1);
    commitDraft();
  }

  function updateWordText(pairId: string, text: string): void {
    const p = draft.value.pairs.find(x => x.id === pairId);
    if (!p) return;
    p.word.text = text;
    commitDraft();
  }

  function updateDefinitionText(pairId: string, text: string): void {
    const p = draft.value.pairs.find(x => x.id === pairId);
    if (!p) return;
    p.definition.text = text;
    commitDraft();
  }

  /** =========================
   * PREVIEW: view-models
   * ========================= */
  type WordVM = { id: string; text: string };
  type DefinitionVM = { id: string; text: string };

  const seedBase = computed<string>(() => payloadSafe.value.pairs.map(p => p.id).join('|'));

  const wordsBase = computed<WordVM[]>(() =>
    payloadSafe.value.pairs.map(p => ({ id: p.word.id, text: p.word.text })),
  );

  const definitionsBase = computed<DefinitionVM[]>(() =>
    payloadSafe.value.pairs.map(p => ({ id: p.definition.id, text: p.definition.text })),
  );

  const wordsVM = computed<WordVM[]>(() => {
    const base = wordsBase.value;
    return payloadSafe.value.settings.shuffleWords
      ? seededShuffle(base, `wtd:words:${seedBase.value}`)
      : base;
  });

  const definitionsVM = computed<DefinitionVM[]>(() => {
    const base = definitionsBase.value;
    return payloadSafe.value.settings.shuffleDefinitions
      ? seededShuffle(base, `wtd:defs:${seedBase.value}`)
      : base;
  });

  const correctByDefinitionId = computed<Record<string, string>>(() =>
    Object.fromEntries(payloadSafe.value.pairs.map(p => [p.definition.id, p.word.id])),
  );

  /** =========================
   * PREVIEW: answers + check
   * ========================= */
  type Answers = MatchWordsToDefinitionsAnswerV1['answers'];

  const answers = ref<Answers>({});
  const statusMap = ref<Record<string, SlotStatus>>({});
  const activeDefinitionId = ref<string | null>(null);
  const checkTimers = new Map<string, number>();

  function clearTimers(): void {
    for (const defId of Array.from(checkTimers.keys())) {
      const t = checkTimers.get(defId);
      if (t != null) window.clearTimeout(t);
      checkTimers.delete(defId);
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
    return Object.fromEntries(payloadSafe.value.pairs.map(p => [p.definition.id, null]));
  }

  function dedupeAnswers(a: Answers): Answers {
    const used = new Set<string>();
    const out: Answers = { ...a };

    for (const defId of Object.keys(out)) {
      const wid = out[defId];
      if (!wid) continue;
      if (used.has(wid)) out[defId] = null;
      else used.add(wid);
    }

    return out;
  }

  const usedWordIds = computed<Set<string>>(
    () => new Set(Object.values(answers.value).filter(Boolean) as string[]),
  );

  function isWordUsed(wordId: string): boolean {
    return usedWordIds.value.has(wordId);
  }

  function firstEmptyDefinitionId(): string | null {
    const d = definitionsVM.value.find(x => answers.value[x.id] == null);
    return d?.id ?? null;
  }

  function setActiveDefinition(id: string): void {
    activeDefinitionId.value = id;
  }

  function emitAnswers(): void {
    const out: MatchWordsToDefinitionsAnswerV1 = { answers: answers.value };
    emit('update:modelValue', out);
    emit('change', out);
  }

  function slotValue(definitionId: string): WordSlotOption | null {
    const wid = answers.value[definitionId];
    if (!wid) return null;
    const w = wordsVM.value.find(x => x.id === wid);
    return w ? { id: w.id, text: w.text } : null;
  }

  const allFilled = computed<boolean>(() => {
    const defs = definitionsVM.value;
    return defs.length > 0 && defs.every(d => answers.value[d.id] != null);
  });

  function runCheck(): void {
    const next: Record<string, SlotStatus> = {};
    for (const d of definitionsVM.value) {
      const wid = answers.value[d.id];
      if (!wid) {
        next[d.id] = 'idle';
        continue;
      }
      next[d.id] = wid === (correctByDefinitionId.value[d.id] ?? '') ? 'correct' : 'wrong';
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
      // можно подсвечивать даже если ещё не всё заполнено (пустые останутся idle)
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

    const active = activeDefinitionId.value;
    const canUseActive = Boolean(active && answers.value[active] == null);
    const targetId = (canUseActive ? active : firstEmptyDefinitionId()) ?? null;
    if (!targetId) return;

    answers.value = { ...answers.value, [targetId]: wordId };
    activeDefinitionId.value = firstEmptyDefinitionId();

    statusMap.value = {};
    scheduleCheck();
    emitAnswers();
  }

  function removeFromDefinition(definitionId: string): void {
    if (!answers.value[definitionId]) return;

    answers.value = { ...answers.value, [definitionId]: null };
    activeDefinitionId.value = definitionId;

    statusMap.value = {};
    scheduleCheck();
    emitAnswers();
  }

  /** =========================
   * Watches (sync preview state)
   * ========================= */
  watch(
    () => props.modelValue,
    v => {
      if (!v?.answers) return;

      const empty = buildEmptyAnswers();
      const validWordIds = new Set(payloadSafe.value.pairs.map(p => p.word.id));

      for (const defId of Object.keys(empty)) {
        const wid = v.answers[defId];
        empty[defId] = wid && validWordIds.has(wid) ? wid : null;
      }

      answers.value = dedupeAnswers(empty);
      statusMap.value = {};
      activeDefinitionId.value = firstEmptyDefinitionId();
      scheduleCheck();
    },
    { immediate: true },
  );

  watch(
    [() => payloadSafe.value, () => uiMode.value],
    ([nextPayload, mode]) => {
      if (mode !== 'preview') return;

      const empty: Answers = Object.fromEntries(
        nextPayload.pairs.map(p => [p.definition.id, null]),
      );
      const prev = answers.value ?? {};
      const validWordIds = new Set(nextPayload.pairs.map(p => p.word.id));

      for (const defId of Object.keys(empty)) {
        const wid = prev[defId];
        empty[defId] = wid && validWordIds.has(wid) ? wid : null;
      }

      answers.value = dedupeAnswers(empty);
      statusMap.value = {};
      activeDefinitionId.value = firstEmptyDefinitionId();
      scheduleCheck();
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    stopCheck();
  });
</script>
