<template>
  <section class="w-full">
    <!-- Edit -->
    <div v-if="uiMode === 'edit'" class="space-y-4">
      <exercises-ui-word-bank-pills-editor
        :words="draft.words"
        :min-words="2"
        title="Банк слов"
        subtitle="Нажмите на слово, чтобы отредактировать. Дубли запрещены."
        @add-word="addWordPill"
        @remove-word="removeWord($event)"
        @update-word="({ wordId, text }) => updateWordText(wordId, text)"
      />

      <div class="rounded-2xl bg-white ring-1 ring-black/5">
        <div class="flex items-start justify-between gap-3 px-4 py-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-[14px] font-semibold text-[#202020]">Карточки</div>
              <span
                class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF1FF] text-[10px] font-extrabold text-[#1F2330] tabular-nums shadow-[0_6px_16px_rgba(0,0,0,0.06)] ring-1 ring-black/10"
                title="Количество карточек"
              >
                <span class="relative top-[0.5px]">{{ draft.prompts.length }}</span>
              </span>
            </div>
            <div class="mt-1 text-[12px] text-[#8B93A7]">
              В каждой карточке загрузите изображение и назначьте правильное слово.
            </div>
          </div>

          <ui-app-button
            preset="primary"
            :height="40"
            :px="12"
            :radius="16"
            font-size="13"
            title="Добавить карточку"
            aria-label="Добавить карточку"
            @click="addPrompt"
          >
            <template #left>
              <Plus class="h-4 w-4" />
            </template>
            Добавить
          </ui-app-button>
        </div>

        <div class="h-px bg-black/5" />

        <div class="space-y-4 p-4">
          <!-- Empty -->
          <div v-if="draft.prompts.length === 0" class="px-2 py-10 text-center">
            <div class="text-[14px] font-semibold text-[#202020]">Нет карточек</div>
            <div class="mt-1 text-[13px] text-[#8B93A7]">
              Нажмите «Добавить», чтобы создать первую карточку.
            </div>
            <button
              type="button"
              class="bg-primary mt-4 inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-[14px] font-semibold text-white shadow-[0_14px_34px_rgba(0,0,0,0.14)] transition hover:brightness-105 active:scale-[0.98]"
              @click="addPrompt"
            >
              <Plus class="h-4 w-4" />
              Добавить карточку
            </button>
          </div>

          <!-- Cards -->
          <div v-else class="space-y-4">
            <div
              v-for="(p, idx) in draft.prompts"
              :id="`wti-prompt-${p.id}`"
              :key="p.id"
              class="rounded-2xl ring-1 ring-black/5"
              :class="selectedPromptId === p.id ? 'bg-[#F7F8FF]' : 'bg-white'"
            >
              <div class="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  class="group flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                  :aria-expanded="selectedPromptId === p.id"
                  @click="togglePrompt(p.id)"
                >
                  <div class="min-w-0">
                    <div class="text-[15px] font-semibold text-[#202020]">
                      Карточка {{ idx + 1 }}
                    </div>
                    <div class="mt-0.5 text-[12px] text-[#8B93A7]">
                      {{ selectedPromptId === p.id ? 'Свернуть' : 'Развернуть для редактирования' }}
                    </div>
                  </div>
                  <ChevronDown
                    class="h-5 w-5 shrink-0 text-[#8B93A7] transition-transform duration-200"
                    :class="selectedPromptId === p.id ? 'rotate-180' : 'rotate-0'"
                  />
                </button>

                <button
                  type="button"
                  class="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-white text-[#B42318] ring-1 ring-black/10 transition hover:bg-black/[0.03] active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-white"
                  title="Удалить карточку"
                  aria-label="Удалить карточку"
                  :disabled="draft.prompts.length <= 2"
                  @click="removePrompt(p.id)"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>

              <transition name="acc">
                <div v-if="selectedPromptId === p.id" class="bg-white">
                  <div class="divide-y divide-black/5">
                    <!-- Image -->
                    <div class="bg-[#F8FAFF] p-4">
                      <ui-app-file-input
                        :model-value="promptImageValue(p.id)"
                        description="Загрузите изображение (сохраним base64) или вставьте ссылку."
                        accept="image/*"
                        :allow-url="true"
                        button-label="Загрузить изображение"
                        @update:model-value="v => setPromptImage(p.id, v)"
                      />

                      <!-- Correct answer -->
                      <div class="mt-4 rounded-2xl bg-white ring-1 ring-black/5">
                        <div class="flex items-center justify-between gap-3 px-4 py-3">
                          <div class="min-w-0">
                            <div class="flex flex-wrap items-center gap-2">
                              <div class="text-[13px] font-semibold text-[#202020]">
                                Правильный ответ
                              </div>
                              <span
                                class="inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold ring-1"
                                :class="
                                  promptCorrectWordId(p.id)
                                    ? 'bg-[#ECFDF3] text-[#027A48] ring-[#12B76A]/20'
                                    : 'bg-[#FEF3F2] text-[#B42318] ring-[#F04438]/20'
                                "
                              >
                                {{ promptCorrectWordId(p.id) ? '✅ назначен' : '⛔ не назначен' }}
                              </span>
                            </div>
                            <div class="mt-0.5 text-[12px] text-[#8B93A7]">
                              Выберите слово. Уже использованные в других карточках — скрыты.
                            </div>
                          </div>

                          <div class="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              class="inline-flex h-9 items-center rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-black/[0.04]"
                              :disabled="!promptCorrectWordId(p.id)"
                              title="Очистить выбранное слово"
                              aria-label="Очистить выбранное слово"
                              @click="setCorrectWordForPrompt(p.id, null)"
                            >
                              Очистить
                            </button>

                            <button
                              v-if="hasNextPrompt(p.id)"
                              type="button"
                              class="inline-flex h-9 items-center rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98]"
                              title="Следующая карточка"
                              aria-label="Следующая карточка"
                              @click="goToNextPrompt(p.id)"
                            >
                              Следующий
                            </button>
                          </div>
                        </div>

                        <div class="px-4 py-3">
                          <ui-app-dropdown
                            :ref="el => setCorrectDropdownRef(p.id, el)"
                            :disabled="draft.words.length === 0"
                            :model-value="promptCorrectWordId(p.id) || ''"
                            :options="availableWordDropdownOptions(p.id)"
                            placeholder="— Не выбрано —"
                            @update:model-value="v => setCorrectWordForPrompt(p.id, v || null)"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Reserved for future sections -->
                  </div>
                </div>
              </transition>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Preview -->
    <div v-else class="mx-auto mt-6 max-w-[1200px] lg:mt-10">
      <div
        class="space-y-8 rounded-[30px] bg-white p-6 shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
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

        <div class="flex flex-wrap gap-2">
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

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div v-for="p in promptsVM" :key="p.id" class="w-full">
            <div class="overflow-hidden rounded-[28px] bg-black/5">
              <div class="w-full" :class="previewAspectClass">
                <img
                  v-if="promptSrc(p)"
                  :src="promptSrc(p)"
                  alt=""
                  class="h-full w-full object-cover"
                  draggable="false"
                />
                <div
                  v-else
                  class="grid h-full w-full place-items-center text-[12px] text-[#8B93A7]"
                >
                  Нет изображения
                </div>
              </div>
            </div>

            <div class="mt-4">
              <exercises-ui-word-slot
                :value="slotValue(p.id)"
                :status="statusMap[p.id] ?? 'idle'"
                :active="activePromptId === p.id"
                @select="setActivePrompt(p.id)"
                @remove="removeFromSlot(p.id)"
              />
            </div>
          </div>
        </div>

        <exercises-ui-exercise-check-button
          v-if="showManualCheck"
          :disabled="!allFilled"
          @click="manualCheck"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useTimeoutFn } from '@vueuse/core';
  import { ChevronDown, Plus, Trash2 } from 'lucide-vue-next';
  import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';

  import { useDraftPayload } from '#imports';
  import type { WordOption as WordSlotOption } from '~/components/exercises/ui/WordSlot.vue';
  import type {
    MatchWordsToImagesAnswerV1,
    MatchWordsToImagesPayloadV1,
    MatchWordsToImagesPrompt,
    MatchWordsToImagesWord,
  } from '~/types/exercises/matchWordsToImages';
  import { MATCH_WTI_DEFAULT_SETTINGS_V1 } from '~/types/exercises/matchWordsToImages';
  import type { FileAsset } from '~/types/textbooks/builder';
  import { assetToSrc, normalizeAsset, seededShuffle, uid } from '~/utils/exercises';

  type UiMode = 'edit' | 'preview';
  type SlotStatus = 'idle' | 'correct' | 'wrong';
  type CheckPolicy = 'after_all_answered' | 'after_each_answer' | 'manual';
  type Answers = MatchWordsToImagesAnswerV1['slots'];

  const props = withDefaults(
    defineProps<{
      mode?: UiMode;
      chrome?: 'full' | 'body';
      payload: MatchWordsToImagesPayloadV1;
      modelValue?: MatchWordsToImagesAnswerV1 | null;
      taskLabel?: string;
      homeworkTitle?: string;
      hint?: string;
      showHeaderMenu?: boolean;
    }>(),
    {
      mode: 'preview',
      chrome: 'full',
      modelValue: null,
      taskLabel: '',
      homeworkTitle: '',
      hint: '',
      showHeaderMenu: true,
    },
  );

  const emit = defineEmits<{
    (e: 'update:payload', value: MatchWordsToImagesPayloadV1): void;
    (e: 'update:modelValue', value: MatchWordsToImagesAnswerV1 | null): void;
    (e: 'change', value: MatchWordsToImagesAnswerV1): void;
    (e: 'add-to-homework'): void;
  }>();

  /* Mode */
  const uiMode = computed<UiMode>(() => props.mode ?? 'preview');
  const showHeader = computed(() => uiMode.value === 'preview' && props.chrome !== 'body');
  const homeworkTitle = computed(() => props.homeworkTitle ?? '');
  const taskLabel = computed(() => props.taskLabel ?? '');
  const hint = computed(() => props.hint ?? '');

  /* Draft payload */
  const { payloadSafe, draft, commitDraft } = useDraftPayload(
    computed(() => props.payload),
    v => normalizePayload(v),
    v => {
      emit('update:payload', v);
    },
    { debounceMs: 0 },
  );

  /* Edit accordion */
  const selectedPromptId = ref<string>('');
  const correctDropdownRefs = new Map<string, unknown>();

  function setCorrectDropdownRef(promptId: string, el: unknown): void {
    if (!el) correctDropdownRefs.delete(promptId);
    else correctDropdownRefs.set(promptId, el);
  }

  async function focusAndOpenCorrectDropdown(promptId: string): Promise<void> {
    await nextTick();

    const comp = correctDropdownRefs.get(promptId);
    const rootCandidate = asRecord(comp).$el ?? comp;
    const root = rootCandidate instanceof Element ? rootCandidate : null;
    if (!root) return;

    const interactive =
      root.querySelector<HTMLElement>('input, button, [tabindex]:not([tabindex="-1"])') ??
      (root instanceof HTMLElement ? root : null);
    if (!interactive) return;

    interactive.focus();
    requestAnimationFrame(() => {
      interactive.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      interactive.click();
    });
  }

  watch(
    [() => uiMode.value, () => draft.value.prompts.map(p => p.id).join('|')],
    ([mode]) => {
      if (mode !== 'edit') return;

      if (!draft.value.prompts.length) {
        selectedPromptId.value = '';
        return;
      }

      if (
        !selectedPromptId.value ||
        !draft.value.prompts.some(p => p.id === selectedPromptId.value)
      ) {
        selectedPromptId.value = draft.value.prompts[0].id;
      }
    },
    { immediate: true },
  );

  function togglePrompt(id: string): void {
    selectedPromptId.value = selectedPromptId.value === id ? '' : id;
  }

  function hasNextPrompt(currentId: string): boolean {
    const ids = draft.value.prompts.map(p => p.id);
    const i = ids.indexOf(currentId);
    return i !== -1 && i < ids.length - 1;
  }

  async function goToNextPrompt(currentId: string): Promise<void> {
    const ids = draft.value.prompts.map(p => p.id);
    const i = ids.indexOf(currentId);
    if (i === -1) return;

    const nextId = ids[i + 1];
    if (!nextId) return;

    selectedPromptId.value = nextId;

    await nextTick();
    document
      .getElementById(`wti-prompt-${nextId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    await focusAndOpenCorrectDropdown(nextId);
  }

  /* Edit actions: words */
  function addWordPill(): void {
    draft.value.words.push({ id: uid('w'), text: '' });
    commitDraft();
  }

  function updateWordText(wordId: string, text: string): void {
    const w = draft.value.words.find(x => x.id === wordId);
    if (!w) return;
    w.text = text;
    commitDraft();
  }

  function removeWord(wordId: string): void {
    if (draft.value.words.length <= 2) return;

    const idx = draft.value.words.findIndex(x => x.id === wordId);
    if (idx === -1) return;

    draft.value.words.splice(idx, 1);

    for (const p of draft.value.prompts) {
      if (p.correctWordId === wordId) p.correctWordId = null;
    }

    commitDraft();
  }

  /* Edit actions: prompts */
  function addPrompt(): void {
    const id = uid('p');
    draft.value.prompts.push({ id, image: null, correctWordId: null });
    selectedPromptId.value = id;
    commitDraft();
  }

  function removePrompt(promptId: string): void {
    if (draft.value.prompts.length <= 2) return;

    const idx = draft.value.prompts.findIndex(p => p.id === promptId);
    if (idx === -1) return;

    draft.value.prompts.splice(idx, 1);

    if (selectedPromptId.value === promptId)
      selectedPromptId.value = draft.value.prompts[0]?.id ?? '';
    commitDraft();
  }

  /* Helpers (edit) */
  function promptImageValue(promptId: string): FileAsset | null {
    return draft.value.prompts.find(p => p.id === promptId)?.image ?? null;
  }

  function setPromptImage(promptId: string, v: FileAsset | null): void {
    const p = draft.value.prompts.find(x => x.id === promptId);
    if (!p) return;
    p.image = v ?? null;
    commitDraft();
  }

  function promptCorrectWordId(promptId: string): string {
    return draft.value.prompts.find(x => x.id === promptId)?.correctWordId ?? '';
  }

  function setCorrectWordForPrompt(promptId: string, wordId: string | null): void {
    const p = draft.value.prompts.find(x => x.id === promptId);
    if (!p) return;

    const valid = wordId && draft.value.words.some(w => w.id === wordId) ? wordId : null;

    if (valid) {
      for (const other of draft.value.prompts) {
        if (other.id !== promptId && other.correctWordId === valid) other.correctWordId = null;
      }
    }

    p.correctWordId = valid;
    commitDraft();
  }

  function usedWordIdsInOtherPrompts(promptId: string): Set<string> {
    const used = new Set<string>();
    for (const p of draft.value.prompts) {
      if (p.id !== promptId && p.correctWordId) used.add(p.correctWordId);
    }
    return used;
  }

  function availableWordDropdownOptions(promptId: string): Array<{ value: string; label: string }> {
    const current = promptCorrectWordId(promptId);
    const used = usedWordIdsInOtherPrompts(promptId);

    const base = draft.value.words
      .map(w => ({ value: w.id, label: w.text?.trim() ? w.text : '—' }))
      .filter(opt => opt.value === current || !used.has(opt.value));

    return [{ value: '', label: '— Не выбрано —' }, ...base];
  }

  /* Normalization */
  function asId(v: unknown): string {
    return String(v ?? '').trim();
  }

  function asRecord(v: unknown): Record<string, unknown> {
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  }

  function isCheckPolicy(v: unknown): v is CheckPolicy {
    return v === 'manual' || v === 'after_each_answer' || v === 'after_all_answered';
  }

  function normalizeWord(input: unknown): MatchWordsToImagesWord {
    const item = asRecord(input);
    const id = asId(item.id) || uid('w');
    return { id, text: String(item.text ?? '') };
  }

  function normalizePrompt(input: unknown): MatchWordsToImagesPrompt {
    const item = asRecord(input);
    const id = asId(item.id) || uid('p');
    return {
      id,
      image: normalizeAsset(item.image) ?? null,
      correctWordId: asId(item.correctWordId ?? '') || null,
    };
  }

  function ensureUniqueIds(words: MatchWordsToImagesWord[], prompts: MatchWordsToImagesPrompt[]) {
    const usedW = new Set<string>();
    const usedP = new Set<string>();

    const nextWords = words.map(w => {
      let id = asId(w.id) || uid('w');
      if (usedW.has(id)) id = uid('w');
      usedW.add(id);
      return { ...w, id };
    });

    const nextPrompts = prompts.map(p => {
      let id = asId(p.id) || uid('p');
      if (usedP.has(id)) id = uid('p');
      usedP.add(id);
      return { ...p, id };
    });

    return { nextWords, nextPrompts };
  }

  function normalizePayload(v: MatchWordsToImagesPayloadV1): MatchWordsToImagesPayloadV1 {
    const rawPayload = asRecord(v);
    const wordsArr = Array.isArray(rawPayload.words) ? (rawPayload.words as unknown[]) : [];
    const promptsArr = Array.isArray(rawPayload.prompts) ? (rawPayload.prompts as unknown[]) : [];

    let words = wordsArr.map(normalizeWord);
    let prompts = promptsArr.map(normalizePrompt);

    const uniq = ensureUniqueIds(words, prompts);
    words = uniq.nextWords;
    prompts = uniq.nextPrompts;

    while (words.length < 2) words.push({ id: uid('w'), text: '' });
    while (prompts.length < 2) prompts.push({ id: uid('p'), image: null, correctWordId: null });

    const wordIds = new Set(words.map(w => w.id));
    prompts = prompts.map(p => ({
      ...p,
      correctWordId: p.correctWordId && wordIds.has(p.correctWordId) ? p.correctWordId : null,
    }));

    const rawSettings = asRecord(rawPayload.settings);
    const checkPolicy: CheckPolicy = isCheckPolicy(rawSettings.checkPolicy)
      ? rawSettings.checkPolicy
      : MATCH_WTI_DEFAULT_SETTINGS_V1.checkPolicy;

    return {
      version: 1,
      instructions: String(rawPayload.instructions ?? ''),
      words,
      prompts,
      settings: {
        ...MATCH_WTI_DEFAULT_SETTINGS_V1,
        checkPolicy,
        checkDelayMs:
          typeof rawSettings.checkDelayMs === 'number' &&
          Number.isFinite(rawSettings.checkDelayMs) &&
          rawSettings.checkDelayMs >= 0
            ? rawSettings.checkDelayMs
            : MATCH_WTI_DEFAULT_SETTINGS_V1.checkDelayMs,
        shuffleWords:
          typeof rawSettings.shuffleWords === 'boolean'
            ? rawSettings.shuffleWords
            : MATCH_WTI_DEFAULT_SETTINGS_V1.shuffleWords,
        shufflePrompts:
          typeof rawSettings.shufflePrompts === 'boolean'
            ? rawSettings.shufflePrompts
            : MATCH_WTI_DEFAULT_SETTINGS_V1.shufflePrompts,
        previewAspect:
          rawSettings.previewAspect === '4/3' ||
          rawSettings.previewAspect === '1/1' ||
          rawSettings.previewAspect === '16/9' ||
          rawSettings.previewAspect === '3/4'
            ? rawSettings.previewAspect
            : MATCH_WTI_DEFAULT_SETTINGS_V1.previewAspect,
      },
    };
  }

  /* Preview view-models */
  const previewAspect = computed(() => payloadSafe.value.settings?.previewAspect ?? '4/3');

  const previewAspectClass = computed(() => {
    switch (previewAspect.value) {
      case '1/1':
        return 'aspect-square';
      case '16/9':
        return 'aspect-video';
      case '3/4':
        return 'aspect-[3/4]';
      case '4/3':
      default:
        return 'aspect-[4/3]';
    }
  });

  const taskTitle = computed(() => {
    const t = String(payloadSafe.value.instructions ?? '').trim();
    return t || 'Соедините слова с изображениями';
  });

  type WordVM = { id: string; text: string };
  type PromptVM = MatchWordsToImagesPrompt;

  const seedBase = computed(
    () =>
      `${payloadSafe.value.words.map(w => w.id).join('|')}::${payloadSafe.value.prompts.map(p => p.id).join('|')}`,
  );

  const wordsVM = computed<WordVM[]>(() => {
    const base = payloadSafe.value.words.map(w => ({ id: w.id, text: w.text }));
    return payloadSafe.value.settings.shuffleWords
      ? seededShuffle(base, `wti:words:${seedBase.value}`)
      : base;
  });

  const promptsVM = computed<PromptVM[]>(() => {
    const base = payloadSafe.value.prompts;
    return payloadSafe.value.settings.shufflePrompts
      ? seededShuffle(base, `wti:prompts:${seedBase.value}`)
      : base;
  });

  function promptSrc(p: PromptVM): string {
    return assetToSrc(p.image ?? null);
  }

  const correctByPromptId = computed<Record<string, string>>(() =>
    Object.fromEntries(payloadSafe.value.prompts.map(p => [p.id, String(p.correctWordId ?? '')])),
  );

  /* Preview answers + check */
  const slots = ref<Answers>({});
  const statusMap = ref<Record<string, SlotStatus>>({});
  const activePromptId = ref<string | null>(null);
  const checkTimers = new Map<string, number>();

  function clearTimers(): void {
    for (const pid of Array.from(checkTimers.keys())) {
      const t = checkTimers.get(pid);
      if (t != null) window.clearTimeout(t);
      checkTimers.delete(pid);
    }
  }

  watch(
    () => props.modelValue?.slots,
    incoming => {
      if (!incoming) return;
      if (incoming === slots.value) return;
      slots.value = { ...incoming };
      statusMap.value = {};
      clearTimers();
      runCheck();
    },
  );

  function setActivePrompt(promptId: string): void {
    if (slots.value[promptId] != null) return;
    activePromptId.value = promptId;
    statusMap.value = {};
  }

  function buildEmptySlots(): Answers {
    return Object.fromEntries(payloadSafe.value.prompts.map(p => [p.id, null]));
  }

  function dedupeSlots(a: Answers): Answers {
    const used = new Set<string>();
    const out: Answers = { ...a };

    for (const pid of Object.keys(out)) {
      const wid = out[pid];
      if (!wid) continue;
      if (used.has(wid)) out[pid] = null;
      else used.add(wid);
    }

    return out;
  }

  const usedWordIds = computed(
    () => new Set(Object.values(slots.value).filter(Boolean) as string[]),
  );

  function isWordUsed(wordId: string): boolean {
    return usedWordIds.value.has(wordId);
  }

  const promptsOrderForFill = computed(() => promptsVM.value.map(p => p.id));

  function firstEmptyPromptId(): string | null {
    for (const pid of promptsOrderForFill.value) {
      if (slots.value[pid] == null) return pid;
    }
    return null;
  }

  function emitSlots(): void {
    const out: MatchWordsToImagesAnswerV1 = { slots: slots.value };
    emit('update:modelValue', out);
    emit('change', out);
  }

  function slotValue(promptId: string): WordSlotOption | null {
    const wid = slots.value[promptId];
    if (!wid) return null;
    const w = wordsVM.value.find(x => x.id === wid);
    return w ? { id: w.id, text: w.text } : null;
  }

  const allFilled = computed(
    () => promptsVM.value.length > 0 && promptsVM.value.every(p => slots.value[p.id] != null),
  );

  function runCheck(): void {
    const next: Record<string, SlotStatus> = {};
    for (const p of promptsVM.value) {
      const wid = slots.value[p.id];
      if (!wid) next[p.id] = 'idle';
      else next[p.id] = wid === (correctByPromptId.value[p.id] ?? '') ? 'correct' : 'wrong';
    }
    statusMap.value = next;
  }

  const checkDelay = ref<number>(payloadSafe.value.settings.checkDelayMs ?? 650);
  const { start: startCheck, stop: stopCheck } = useTimeoutFn(runCheck, checkDelay, {
    immediate: false,
  });

  function scheduleCheck(): void {
    stopCheck();

    const policy = payloadSafe.value.settings.checkPolicy as CheckPolicy;
    if (policy === 'manual') return;

    checkDelay.value = payloadSafe.value.settings.checkDelayMs ?? 650;

    if (policy === 'after_each_answer') {
      startCheck();
      return;
    }

    if (!allFilled.value) return;
    startCheck();
  }

  const showManualCheck = computed(() => payloadSafe.value.settings.checkPolicy === 'manual');

  function manualCheck(): void {
    stopCheck();
    runCheck();
  }

  function pickWord(wordId: string): void {
    if (isWordUsed(wordId)) return;

    const active = activePromptId.value;
    const canUseActive = Boolean(active && slots.value[active] == null);
    const targetId = (canUseActive ? active : firstEmptyPromptId()) ?? null;
    if (!targetId) return;

    slots.value = { ...slots.value, [targetId]: wordId };
    activePromptId.value = firstEmptyPromptId();

    statusMap.value = {};
    scheduleCheck();
    emitSlots();
  }

  function removeFromSlot(promptId: string): void {
    if (!slots.value[promptId]) return;

    slots.value = { ...slots.value, [promptId]: null };
    activePromptId.value = promptId;

    statusMap.value = {};
    scheduleCheck();
    emitSlots();
  }

  /* Watches */
  watch(
    () => props.modelValue,
    v => {
      if (!v?.slots) return;

      const empty = buildEmptySlots();
      const validWordIds = new Set(payloadSafe.value.words.map(w => w.id));

      for (const pid of Object.keys(empty)) {
        const wid = v.slots[pid];
        empty[pid] = wid && validWordIds.has(wid) ? wid : null;
      }

      slots.value = dedupeSlots(empty);
      statusMap.value = {};
      activePromptId.value = firstEmptyPromptId();
      scheduleCheck();
    },
    { immediate: true },
  );

  watch(
    [() => payloadSafe.value, () => uiMode.value],
    ([nextPayload, mode]) => {
      if (mode !== 'preview') return;

      const empty: Answers = Object.fromEntries(nextPayload.prompts.map(p => [p.id, null]));
      const prev = slots.value ?? {};
      const validWordIds = new Set(nextPayload.words.map(w => w.id));

      for (const pid of Object.keys(empty)) {
        const wid = prev[pid];
        empty[pid] = wid && validWordIds.has(wid) ? wid : null;
      }

      slots.value = dedupeSlots(empty);
      statusMap.value = {};
      activePromptId.value = firstEmptyPromptId();
      scheduleCheck();
    },
    { immediate: true },
  );

  function emitAddToHomework(): void {
    emit('add-to-homework');
  }

  onBeforeUnmount(() => {
    stopCheck();
  });
</script>
