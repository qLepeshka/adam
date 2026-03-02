<template>
  <section
    v-if="enabled"
    class="w-full"
    :class="isStandaloneMode ? 'min-h-0 px-0 pb-6 sm:pb-8' : 'h-full min-h-0 min-w-0'"
  >
    <div
      class="grid w-full min-w-0 grid-cols-1 gap-6"
      :class="[
        isStandaloneMode ? 'mx-auto max-w-[1200px] items-start px-0 sm:px-6' : 'h-full min-h-0',
        view === 'content'
          ? isStandaloneMode
            ? 'lg:grid-cols-[minmax(0,1fr)_320px]'
            : 'lg:grid-cols-[minmax(0,1fr)_320px]'
          : 'lg:grid-cols-1',
      ]"
    >
      <!-- Left -->
      <div class="min-w-0" :class="isStandaloneMode ? '' : 'h-full min-h-0'">
        <div
          class="flex min-w-0 flex-col rounded-[28px] border border-black/10 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.08)]"
          :class="isStandaloneMode ? '' : 'h-full min-h-0 overflow-hidden'"
        >
          <div
            ref="scrollAreaRef"
            class="min-h-0 w-full"
            :class="
              isStandaloneMode
                ? ''
                : [
                    'flex-1 overflow-y-auto pr-2 sm:pr-3',
                    view === 'content' ? 'scrollbar-hide' : '',
                  ]
            "
            @scroll="onScroll"
          >
            <div
              ref="contentRootRef"
              class="min-w-0 px-4 py-6 sm:px-6 lg:px-8"
              :class="isStandaloneMode ? 'mx-auto w-full' : ''"
            >
              <!-- Picker: список учебников виден и учителю, и ученикам -->
              <div v-if="view === 'picker'" class="mt-1">
                <TextbooksListView
                  :textbooks="textbooks"
                  :is-loading="isLoadingList"
                  :load-error="listError"
                  :skeleton-cards="[1, 2, 3]"
                  @open="onOpenTextbook"
                  @retry="reloadList"
                />
              </div>

              <!-- Content -->
              <template v-else>
                <div class="mt-6 min-w-0">
                  <div
                    class="text-[30px] leading-tight font-extrabold tracking-tight text-[#0F172A] sm:text-[34px]"
                  >
                    {{ textbook?.title ?? 'Учебник' }}
                  </div>
                  <div v-if="textbook?.description" class="mt-1 text-[13px] text-black/50">
                    {{ textbook.description }}
                  </div>
                </div>

                <div
                  v-if="isLoadingTextbook"
                  class="mt-6 rounded-[24px] border border-black/10 bg-white p-5"
                >
                  <div class="h-6 w-72 rounded-xl bg-black/5"></div>
                  <div class="mt-4 space-y-3">
                    <div class="h-24 w-full rounded-2xl bg-black/5"></div>
                    <div class="h-24 w-full rounded-2xl bg-black/5"></div>
                    <div class="h-24 w-full rounded-2xl bg-black/5"></div>
                  </div>
                </div>

                <div
                  v-else-if="textbookError"
                  class="mt-6 rounded-[24px] border p-5"
                  :class="
                    isStandaloneMode
                      ? 'border-[#E6EAF2] bg-[#F7F8FF] text-[#111827]'
                      : 'border-[#F2C4C4] bg-[#FFF5F5] text-[#8B1E1E]'
                  "
                >
                  <template v-if="isStandaloneMode">
                    <div class="text-[20px] font-bold tracking-tight">
                      {{ standaloneErrorTitle }}
                    </div>
                    <div class="mt-2 text-[14px] text-black/65">
                      {{ standaloneErrorDescription }}
                    </div>
                    <div class="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        class="rounded-2xl border border-black/10 bg-white px-4 py-2 text-[13px] font-semibold text-[#111827] transition hover:bg-black/5"
                        @click="backToPicker"
                      >
                        К списку учебников
                      </button>
                      <button
                        type="button"
                        class="rounded-2xl border border-black/10 bg-white px-4 py-2 text-[13px] font-semibold text-[#111827] transition hover:bg-black/5"
                        @click="reloadCurrentTextbook"
                      >
                        Попробовать снова
                      </button>
                    </div>
                  </template>
                  <template v-else>
                    {{ textbookError }}
                  </template>
                </div>

                <div v-else-if="textbook" class="mt-6 min-w-0 space-y-10">
                  <template v-for="(ch, cidx) in textbook.chapters" :key="ch.id">
                    <section class="min-w-0">
                      <header
                        :id="`chapter-${encodeURIComponent(ch.id)}`"
                        :data-chapter-id="ch.id"
                        class="scroll-mt-6"
                      >
                        <div
                          class="text-[24px] font-semibold tracking-tight text-[#111827] sm:text-[30px]"
                        >
                          {{ ch.title }}
                        </div>
                      </header>

                      <div class="mt-6 min-w-0 space-y-8">
                        <section
                          v-for="b in ch.blocks"
                          :key="b.id"
                          class="min-w-0"
                          :data-block-id="b.id"
                        >
                          <!-- Note -->
                          <pages-textbooks-builder-blocks-text-block
                            v-if="b.type === 'text'"
                            mode="preview"
                            :content="b.data.content"
                          />

                          <!-- Vocabulary -->
                          <div
                            v-else-if="b.type === 'vocabulary'"
                            class="rounded-[30px] bg-white p-4 shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 sm:p-6"
                          >
                            <div class="min-w-0">
                              <div class="text-[18px] font-semibold text-[#111827]">
                                {{ b.data.title?.trim() || 'Vocabulary' }}
                              </div>
                            </div>

                            <div class="mt-5 flex flex-wrap items-center gap-3 sm:gap-5">
                              <button
                                type="button"
                                class="text-primary text-left text-[18px] leading-tight font-extrabold transition hover:opacity-90 active:scale-[0.99] sm:text-[28px] sm:leading-none lg:text-[34px]"
                                @click="onAddAllVocab(b.data.items)"
                              >
                                Добавить все слова в словарь
                              </button>
                            </div>

                            <div class="mt-7"></div>

                            <div class="mt-4 grid grid-cols-1 gap-3">
                              <pages-textbooks-builder-blocks-vocabulary-block
                                v-for="it in b.data.items"
                                :key="it.id"
                                mode="preview"
                                :item="toVocabularyItem(it)"
                                :example-height="120"
                                :show-audio="true"
                                @add="() => onAddVocabItem(it)"
                                @speak="() => onSpeakVocabItem(it)"
                                @update:item="next => onUpdateVocabItem(b.id, it.id, next)"
                              />
                            </div>
                          </div>

                          <!-- Exercise -->
                          <div v-else-if="b.type === 'exercise'" class="min-w-0">
                            <component
                              :is="exerciseComponentByType[b.exercise.exerciseType]"
                              v-if="exerciseComponentByType[b.exercise.exerciseType]"
                              :key="b.exercise.id"
                              mode="preview"
                              chrome="full"
                              :payload="b.exercise.payload"
                              :model-value="answers[b.exercise.id] ?? null"
                              :task-label="taskLabelByExerciseId[b.exercise.id] ?? ''"
                              :homework-title="homeworkTitle"
                              @update:model-value="(v: unknown) => setAnswer(b.exercise.id, v)"
                              @add-to-homework="() => handleAddToHomework(b)"
                            />

                            <div
                              v-else
                              class="rounded-[24px] border border-black/10 bg-white p-4 text-[13px] text-black/55"
                            >
                              Нет компонента для типа упражнения:
                              <b>{{ b.exercise.exerciseType }}</b>
                            </div>
                          </div>
                        </section>
                      </div>
                    </section>

                    <div
                      v-if="cidx < textbook.chapters.length - 1"
                      class="my-8 h-px w-full bg-black/10"
                    ></div>
                  </template>

                  <div class="h-10"></div>
                </div>

                <div
                  v-else
                  class="mt-6 rounded-[24px] border border-black/10 bg-white p-5 text-[13px] text-black/55"
                >
                  <template v-if="isStandaloneMode">
                    <div class="text-[20px] font-bold tracking-tight text-[#111827]">
                      Учебник не найден
                    </div>
                    <div class="mt-2 text-[14px] text-black/65">
                      Возможно, учебник был удалён или у вас больше нет к нему доступа.
                    </div>
                    <button
                      type="button"
                      class="mt-4 rounded-2xl border border-black/10 bg-white px-4 py-2 text-[13px] font-semibold text-[#111827] transition hover:bg-black/5"
                      title="Вернуться к списку учебников"
                      @click="backToPicker"
                    >
                      К списку учебников
                    </button>
                  </template>
                  <template v-else>Учебник не найден.</template>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- Right -->
      <aside v-if="view === 'content'" class="h-full min-h-0 min-w-0">
        <div
          class="rounded-[28px] border border-black/10 bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.08)] sm:p-6 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-auto"
        >
          <div class="flex items-center justify-between">
            <div class="text-xl font-semibold text-[#111827]">Навигация</div>

            <div
              v-if="!isStandaloneMode"
              class="flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium"
              :class="isSocketConnected ? 'text-[#059669]' : 'text-black/50'"
              title="Синхронизация прокрутки и ответов с участниками"
            >
              <span
                class="flex h-2 w-2 shrink-0 rounded-full"
                :class="isSocketConnected ? 'bg-[#10B981]' : 'bg-black/30'"
              />
              <span>
                {{ isSocketConnected ? 'Синхронизация включена' : 'Синхронизация отключена' }}
              </span>
            </div>
          </div>

          <div class="mt-4 flex flex-col gap-2">
            <button
              v-for="ch in tocChapters"
              :key="ch.id"
              type="button"
              class="flex w-full items-center gap-3 rounded-2xl p-3 text-left transition"
              :class="
                activeChapter === ch.id
                  ? 'bg-black/5 text-[#111827]'
                  : 'text-black/55 hover:bg-black/5 hover:text-[#111827]'
              "
              :title="chapterNavTooltip(ch)"
              :aria-label="chapterNavTooltip(ch)"
              @click="scrollToChapter(ch.id)"
            >
              <div class="grid h-5 w-5 place-items-center">
                <CheckCheck
                  v-if="chapterState[ch.id] !== 'new'"
                  class="h-5 w-5"
                  :class="chapterState[ch.id] === 'done' ? 'text-primary' : 'text-black/45'"
                />
                <span v-else class="h-2.5 w-2.5 rounded-full bg-black/20" />
              </div>
              <span class="text-sm font-medium">{{ chapterNavLabel(ch) }}</span>
            </button>
          </div>

          <button
            v-if="forcedTextbookId || (localIsSplitView && props.isTeacher)"
            type="button"
            class="mt-6 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm font-semibold text-[#111827] transition hover:bg-black/5"
            :title="backToPickerTooltip"
            @click="backToPicker"
          >
            {{ forcedTextbookId ? 'К списку учебников' : 'Сменить учебник' }}
          </button>
        </div>
      </aside>
    </div>

    <modals-base-modal-alert
      :show="isAlertOpen"
      :title="alertTitle"
      :subtitle="alertSubtitle"
      :message="alertMessage"
      @close="isAlertOpen = false"
    />
  </section>
</template>

<script setup lang="ts">
  import { useEventListener, useThrottleFn } from '@vueuse/core';
  import { CheckCheck, Plus } from 'lucide-vue-next';
  import { type Component, computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  import AudioListeningChoice from '~/components/exercises/tasks/AudioListeningChoice.vue';
  import FillGapsFromWordBank from '~/components/exercises/tasks/FillGapsFromWordBank.vue';
  import MatchWordsToDefinitions from '~/components/exercises/tasks/MatchWordsToDefinitions.vue';
  import MatchWordsToGaps from '~/components/exercises/tasks/MatchWordsToGaps.vue';
  import MatchWordsToImages from '~/components/exercises/tasks/MatchWordsToImages.vue';
  import PictureSpeakingPrompt from '~/components/exercises/tasks/PictureSpeakingPrompt.vue';
  import TextbooksListView from '~/components/pages/textbooks/TextbooksListView.vue';
  import type { RoomState } from '~/composables/useExerciseSocket.js';
  import type { ExerciseTaskType, VocabularyItem } from '~/types/textbooks/builder';
  import type { TextbookListItem } from '~/types/textbooks/textbooks';
  import { pluralRu } from '~/utils/ru';

  const auth = useAuthStore();
  const textbookSocket = useTextbookWebSocket();

  /* ---------------------------- Types ---------------------------- */

  type View = 'picker' | 'content';
  type ChapterState = 'new' | 'seen' | 'done';

  type VocabItem = {
    id: string;
    word: string;
    translation?: string;
    transcription?: string;
    example?: string;
  };
  type TextBlock = { id: string; type: 'text'; data: { content: string } };
  type VocabularyBlockT = {
    id: string;
    type: 'vocabulary';
    data: { title?: string; items: VocabItem[] };
  };

  type ExerciseEntity = {
    id: string;
    exerciseType: ExerciseTaskType;
    schemaVersion: number;
    payload: unknown;
  };
  type ExerciseBlock = {
    id: string;
    type: 'exercise';
    title?: string;
    exerciseId?: string;
    exercise: ExerciseEntity;
  };

  type Block = TextBlock | VocabularyBlockT | ExerciseBlock;
  type Chapter = { id: string; title: string; order: number; blocks: Block[] };
  type TextbookUi = { id: string; title: string; description?: string; chapters: Chapter[] };

  /* ---------------------------- Props / Emits ---------------------------- */

  const props = withDefaults(
    defineProps<{
      enabled?: boolean;
      title?: string;
      defaultOpen?: boolean;
      draftId?: string | null;
      isSplitView?: boolean;
      /** ID учебника, синхронизированный с сервером (выбор учителя в видеоконференции) */
      syncedTextbookId?: string | null;
      /** Только учитель может выбирать учебник в режиме разделения экрана */
      isTeacher?: boolean;
      /** Синхронизированная позиция скролла списка учебников (страница выбора) */
      syncedPickerScrollTop?: number;
    }>(),
    {
      enabled: true,
      title: 'Интерактивный учебник',
      defaultOpen: true,
      draftId: null,
      isSplitView: false,
      syncedTextbookId: null,
      isTeacher: false,
      syncedPickerScrollTop: 0,
    },
  );

  console.log('[InteractiveTextbook] Props received:', {
    enabled: props.enabled,
    isSplitView: props.isSplitView,
  });

  const emit = defineEmits<{
    (
      e: 'add-to-homework',
      payload: { type: string; label: string; title: string; payload: unknown },
    ): void;
    (e: 'saved-to-homework', payload: { ok: true; serverId?: string }): void;
    (e: 'save-error', payload: { ok: false; error: unknown }): void;
    /** Учитель выбрал учебник по плитке — открыть у всех */
    (e: 'select-textbook', textbookId: string): void;
    /** Учитель вернулся к списку — закрыть учебник у всех */
    (e: 'close-textbook'): void;
    /** Скролл списка учебников (страница выбора) — синхронизация с участниками */
    (e: 'picker-scroll', scrollTop: number): void;
  }>();

  /* ---------------------------- UI state ---------------------------- */

  const localIsSplitView = ref<boolean>(props.isSplitView ?? false);
  const initialForcedTextbookId = (props.draftId ?? '').trim();
  const view = ref<View>(initialForcedTextbookId ? 'content' : 'picker');
  const route = useRoute();
  const router = useRouter();
  const menuStore = useMenuStore();
  const { getAllTextbooks, getTextbookById } = useTextbooksApi();
  const forcedTextbookId = computed(() => (props.draftId ?? '').trim());
  const isStandaloneMode = computed(() => forcedTextbookId.value.length > 0);
  const requestedTextbookId = ref<string | null>(forcedTextbookId.value || null);
  const isAlertOpen = ref(false);
  const alertTitle = ref('Внимание');
  const alertSubtitle = ref('Сообщение системы');
  const alertMessage = ref('');

  const openAlert = (message: string, title = 'Внимание', subtitle = 'Сообщение системы') => {
    alertTitle.value = title;
    alertSubtitle.value = subtitle;
    alertMessage.value = message;
    isAlertOpen.value = true;
  };

  const textbooks = ref<TextbookListItem[]>([]);
  const isLoadingList = ref(false);
  const listError = ref('');

  const textbook = ref<TextbookUi | null>(null);
  const isLoadingTextbook = ref(false);
  const textbookError = ref('');
  let io: IntersectionObserver | null = null;
  let ioVisible = new Map<string, number>();

  const answers = ref<Record<string, unknown>>({});

  const activeChapter = ref<string>('');
  const seenChapters = ref<Set<string>>(new Set());
  const pendingChapterId = ref<string | null>(null);

  const homeworkTitle = computed(() => props.title ?? 'Интерактивный учебник');
  const standaloneErrorTitle = computed(() =>
    requestedTextbookId.value ? 'Не удалось открыть учебник' : 'Учебник не выбран',
  );
  const standaloneErrorDescription = computed(
    () =>
      textbookError.value ||
      'Проверьте доступ к учебнику или попробуйте обновить страницу. Если проблема повторится, вернитесь к списку.',
  );

  /* ---------------------------- Exercise mapping ---------------------------- */

  const exerciseComponentByType: Record<ExerciseTaskType, Component> = {
    audio_listening_choice: AudioListeningChoice,
    fill_gaps_from_word_bank: FillGapsFromWordBank,
    match_words_to_definitions: MatchWordsToDefinitions,
    match_words_to_gaps: MatchWordsToGaps,
    match_words_to_images: MatchWordsToImages,
    picture_speaking_prompt: PictureSpeakingPrompt,
  };

  function setAnswer(exerciseId: string, value: unknown) {
    answers.value = { ...answers.value, [exerciseId]: value };
    textbookSocket.sendAnswer(exerciseId, value);
  }

  function toVocabularyItem(item: VocabItem): VocabularyItem {
    return {
      id: item.id,
      word: item.word,
      translation: item.translation ?? '',
      transcription: item.transcription,
      example: item.example,
    };
  }

  /* ---------------------------- Vocabulary actions ---------------------------- */

  function onAddAllVocab(items: Array<{ id: string }>) {
    const count = items.length;
    if (!count) {
      openAlert(
        'В этом блоке пока нет слов для добавления.',
        'Словарь',
        'Добавить можно, когда слова появятся в списке',
      );
      return;
    }

    const wordsLabel = pluralRu(count, ['слово', 'слова', 'слов']);
    openAlert(
      `В ваш словарь добавлено ${count} ${wordsLabel} (заглушка).`,
      'Словарь',
      'Слова можно повторить позже в личном словаре',
    );
  }

  function onAddVocabItem(item: { id: string; word?: string }) {
    const label = String(item.word ?? '').trim() || 'Слово';
    openAlert(
      `Слово «${label}» добавлено в ваш словарь (заглушка).`,
      'Словарь',
      'Вы сможете повторить его позже',
    );
  }

  function onSpeakVocabItem(item: { id: string }) {
    void item;
  }

  function onUpdateVocabItem(_blockId: string, _itemId: string, next: unknown) {
    void next;
  }

  /* ---------------------------- Labels ---------------------------- */

  const taskLabelByExerciseId = computed<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    let i = 1;
    const tb = textbook.value;
    if (!tb) return map;

    for (const ch of tb.chapters) {
      for (const b of ch.blocks) {
        if (b.type !== 'exercise') continue;
        map[b.exercise.id] = String(i);
        i += 1;
      }
    }
    return map;
  });

  /* ---------------------------- Chapter state (new/seen/done) ---------------------------- */

  function markChapterSeen(id: string) {
    if (!id || seenChapters.value.has(id)) return;
    const next = new Set(seenChapters.value);
    next.add(id);
    seenChapters.value = next;
  }

  function markChapterRangeSeen(targetId: string) {
    const tb = textbook.value;
    if (!tb || !targetId) return;

    const orderedIds = [...tb.chapters]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(ch => ch.id);

    const targetIdx = orderedIds.indexOf(targetId);
    if (targetIdx < 0) return;

    const currentIdx = activeChapter.value ? orderedIds.indexOf(activeChapter.value) : -1;
    const from = currentIdx >= 0 ? Math.min(currentIdx, targetIdx) : 0;
    const to = Math.max(currentIdx, targetIdx);

    const next = new Set(seenChapters.value);
    for (let i = from; i <= to; i += 1) {
      next.add(orderedIds[i]);
    }
    seenChapters.value = next;
  }

  function allValuesFilled(obj: Record<string, unknown> | undefined) {
    if (!obj) return false;
    const vals = Object.values(obj);
    return vals.length > 0 && vals.every(v => v !== null && v !== undefined && v !== '');
  }

  function asObject(value: unknown): Record<string, unknown> {
    if (typeof value === 'object' && value !== null) {
      return value as Record<string, unknown>;
    }
    return {};
  }

  function asArray(value: unknown): unknown[] {
    return Array.isArray(value) ? value : [];
  }

  function collectStringAnswers(value: unknown): Record<string, string> {
    const source = asObject(value);
    const out: Record<string, string> = {};

    for (const [outerKey, outerValue] of Object.entries(source)) {
      if (typeof outerValue === 'string') {
        out[outerKey] = outerValue;
        continue;
      }

      const nested = asObject(outerValue);
      for (const [innerKey, innerValue] of Object.entries(nested)) {
        if (typeof innerValue !== 'string') continue;
        out[`${outerKey}:${innerKey}`] = innerValue;
        if (!(innerKey in out)) out[innerKey] = innerValue;
      }
    }

    return out;
  }

  function extractAnswerMap(
    answer: Record<string, unknown>,
    keys: string[],
  ): Record<string, string> {
    const out: Record<string, string> = {};

    for (const key of keys) {
      Object.assign(out, collectStringAnswers(answer[key]));
    }

    Object.assign(out, collectStringAnswers(answer));
    return out;
  }

  function pickSelectedId(ans: unknown) {
    const rec = asObject(ans);

    return (
      rec.selectedId ?? rec.selectedOptionId ?? rec.optionId ?? rec.value ?? rec.selected ?? null
    );
  }

  function isExerciseCorrect(ex: ExerciseEntity, ans: unknown): boolean {
    const p = asObject(ex.payload);
    const a = asObject(ans);

    switch (ex.exerciseType) {
      case 'audio_listening_choice': {
        const selected = pickSelectedId(a);
        const correct = p.correctOptionId;
        return typeof selected === 'string' && typeof correct === 'string' && selected === correct;
      }

      case 'fill_gaps_from_word_bank': {
        const expected: Array<{ compoundKey: string; gapId: string; correctId: string }> = [];
        for (const item of asArray(p.items)) {
          const itemRec = asObject(item);
          const sentenceId = itemRec.id;
          if (typeof sentenceId !== 'string') continue;

          for (const g of asArray(itemRec.gaps)) {
            const gapRec = asObject(g);
            if (typeof gapRec.id === 'string' && typeof gapRec.correctOptionId === 'string') {
              expected.push({
                compoundKey: `${sentenceId}:${gapRec.id}`,
                gapId: gapRec.id,
                correctId: gapRec.correctOptionId,
              });
            }
          }
        }

        const slots = extractAnswerMap(a, ['answers', 'slots', 'byGapId']);
        if (!allValuesFilled(slots)) return false;

        for (const { compoundKey, gapId, correctId } of expected) {
          const selected = slots[compoundKey] ?? slots[gapId];
          if (selected !== correctId) return false;
        }
        return expected.length > 0;
      }

      case 'match_words_to_images': {
        const expected: Record<string, string> = {};
        for (const pr of asArray(p.prompts)) {
          const promptRec = asObject(pr);
          if (typeof promptRec.id === 'string' && typeof promptRec.correctWordId === 'string') {
            expected[promptRec.id] = promptRec.correctWordId;
          }
        }

        const slots = extractAnswerMap(a, ['slots', 'answers', 'byPromptId']);
        if (!allValuesFilled(slots)) return false;

        for (const [pid, wid] of Object.entries(expected)) {
          if (slots[pid] !== wid) return false;
        }
        return Object.keys(expected).length > 0;
      }

      case 'match_words_to_gaps': {
        const expected: Record<string, string> = {};
        for (const g of asArray(p.gaps)) {
          const gapRec = asObject(g);
          if (typeof gapRec.id === 'string' && typeof gapRec.correctWordId === 'string') {
            expected[gapRec.id] = gapRec.correctWordId;
          }
        }

        const slots = extractAnswerMap(a, ['answers', 'slots', 'byGapId']);
        if (!allValuesFilled(slots)) return false;

        for (const [gid, wid] of Object.entries(expected)) {
          if (slots[gid] !== wid) return false;
        }
        return Object.keys(expected).length > 0;
      }

      case 'match_words_to_definitions': {
        const expected: Record<string, string> = {};
        for (const pair of asArray(p.pairs)) {
          const pairRec = asObject(pair);
          const definitionRec = asObject(pairRec.definition);
          const wordRec = asObject(pairRec.word);
          const did = definitionRec.id;
          const wid = wordRec.id;
          if (typeof did === 'string' && typeof wid === 'string') {
            expected[did] = wid;
          }
        }

        const slots = extractAnswerMap(a, ['answers', 'slots', 'byDefinitionId']);
        if (!allValuesFilled(slots)) return false;

        for (const [did, wid] of Object.entries(expected)) {
          if (slots[did] !== wid) return false;
        }
        return Object.keys(expected).length > 0;
      }

      case 'picture_speaking_prompt':
        return false;

      default:
        return false;
    }
  }

  function isChapterDone(ch: Chapter): boolean {
    const exercises = (ch.blocks ?? []).filter((b): b is ExerciseBlock => b.type === 'exercise');
    const checkable = exercises.filter(b => b.exercise.exerciseType !== 'picture_speaking_prompt');
    if (!checkable.length) return false;

    return checkable.every(b => isExerciseCorrect(b.exercise, answers.value[b.exercise.id]));
  }

  const chapterState = computed<Record<string, ChapterState>>(() => {
    const res: Record<string, ChapterState> = {};
    const tb = textbook.value;
    if (!tb) return res;

    for (const ch of tb.chapters) {
      const done = isChapterDone(ch);
      const hasAnyAnswer = (ch.blocks ?? [])
        .filter((b): b is ExerciseBlock => b.type === 'exercise')
        .some(b => answers.value[b.exercise.id] != null);

      if (done) res[ch.id] = 'done';
      else if (ch.id === activeChapter.value || seenChapters.value.has(ch.id) || hasAnyAnswer)
        res[ch.id] = 'seen';
      else res[ch.id] = 'new';
    }
    return res;
  });

  /* ---------------------------- API (mocks) ---------------------------- */

  async function loadList() {
    isLoadingList.value = true;
    listError.value = '';

    try {
      textbooks.value = await getAllTextbooks({ limit: 20 });
    } catch (error: unknown) {
      listError.value = error instanceof Error ? error.message : 'Не удалось загрузить учебники';
      textbooks.value = [];
    } finally {
      isLoadingList.value = false;
    }
  }

  /** Открытие учебника по клику: у учителя в split-режиме также отправляем выбор в сокет */
  function onOpenTextbook(id: string) {
    openTextbook(id);
    if (localIsSplitView.value && props.isTeacher) {
      emit('select-textbook', id);
    }
  }

  async function openTextbook(id: string) {
    teardownObservers();
    requestedTextbookId.value = id;

    if (isStandaloneMode.value) {
      menuStore.startLoading('Открываем учебник...');
    }

    view.value = 'content';
    isLoadingTextbook.value = true;
    answers.value = {};
    seenChapters.value = new Set();
    activeChapter.value = '';
    textbookError.value = '';

    try {
      const raw = await getTextbookById(id);
      textbook.value = {
        id: raw.id,
        title: raw.title,
        description: raw.description,
        chapters: [...raw.chapters].sort((a, b) => a.order - b.order),
      };

      activeChapter.value = textbook.value?.chapters?.[0]?.id ?? '';
      if (activeChapter.value) markChapterSeen(activeChapter.value);

      textbookSocket.connect();
      textbookSocket.joinRoom(id);

      await nextTick();
      if (textbook.value) setupObservers();

      const chapterFromHash = chapterIdFromHash(route.hash);
      if (chapterFromHash && textbook.value.chapters.some(ch => ch.id === chapterFromHash)) {
        scrollToChapter(chapterFromHash, { syncHash: false });
      } else if (activeChapter.value) {
        syncChapterHash(activeChapter.value);
      }
    } catch (error: unknown) {
      textbook.value = null;
      textbookError.value = error instanceof Error ? error.message : 'Не удалось загрузить учебник';
    } finally {
      isLoadingTextbook.value = false;
      if (isStandaloneMode.value) {
        menuStore.stopLoading();
      }
    }
  }

  function backToPicker() {
    if (forcedTextbookId.value) {
      void router.push('/textbooks');
      return;
    }

    if (localIsSplitView.value && props.isTeacher) {
      emit('close-textbook');
    }

    if (isSocketConnected.value) {
      textbookSocket.leaveRoom();
    }

    teardownObservers();
    textbook.value = null;
    textbookError.value = '';
    answers.value = {};
    seenChapters.value = new Set();
    activeChapter.value = '';
    view.value = 'picker';
  }

  function reloadList() {
    void loadList();
  }

  function reloadCurrentTextbook() {
    const id = requestedTextbookId.value ?? forcedTextbookId.value;
    if (!id) {
      void router.push('/textbooks');
      return;
    }

    void openTextbook(id);
  }

  onMounted(() => {
    if (!forcedTextbookId.value) {
      void loadList();
    }
  });

  watch(
    forcedTextbookId,
    nextId => {
      if (!nextId) return;
      if (textbook.value?.id === nextId) return;
      void openTextbook(nextId);
    },
    { immediate: true },
  );

  /** Синхронизация скролла списка учебников (страница выбора) */
  watch(
    () => props.syncedPickerScrollTop,
    top => {
      if (!localIsSplitView.value || view.value !== 'picker') return;
      const el = scrollAreaRef.value;
      if (!el || top == null) return;
      const n = Math.max(0, Number(top));
      if (Math.abs((el.scrollTop ?? 0) - n) <= 2) return;
      pickerScrollSyncing.value = true;
      el.scrollTop = n;
      nextTick(() => {
        pickerScrollSyncing.value = false;
      });
    },
  );

  /** Синхронизация учебника из видеоконференции: выбор учителя открывается у всех */
  watch(
    () => props.syncedTextbookId,
    syncedId => {
      if (!localIsSplitView.value) return;
      if (syncedId) {
        if (props.isTeacher && view.value === 'picker') return;
        if (textbook.value?.id === syncedId) return;
        if (requestedTextbookId.value === syncedId && view.value === 'content') return;
        void openTextbook(syncedId);
      } else {
        if (view.value === 'picker') return;
        backToPicker();
      }
    },
    { immediate: true },
  );

  /* ---------------------------- Add to homework ---------------------------- */

  async function handleAddToHomework(block: ExerciseBlock) {
    const ex = block.exercise;
    const label = taskLabelByExerciseId.value[ex.id] ?? '';
    const title = block.title ?? textbook.value?.title ?? 'Упражнение';

    emit('add-to-homework', { type: ex.exerciseType, label, title, payload: ex.payload });

    try {
      emit('saved-to-homework', { ok: true, serverId: `mock_${Date.now()}` });
    } catch (error) {
      emit('save-error', { ok: false, error });
    }
  }

  /* ---------------------------- TOC ---------------------------- */

  const tocChapters = computed(() => {
    const t = textbook.value;
    if (!t) return [];
    return [...t.chapters]
      .sort((a, b) => a.order - b.order)
      .map(c => ({ id: c.id, order: c.order, title: c.title }));
  });

  type TocChapter = { id: string; order: number; title: string };

  const backToPickerTooltip = computed(() =>
    forcedTextbookId.value ? 'Вернуться к списку учебников' : 'Открыть выбор другого учебника',
  );

  function chapterNavLabel(chapter: TocChapter): string {
    const trimmed = chapter.title.trim();
    if (!trimmed) return `Глава ${chapter.order}`;
    if (/^глава\s+\d+(?:\s*[.:\-]\s*.+)?$/i.test(trimmed)) return trimmed;
    return `${chapter.order}. ${trimmed}`;
  }

  function chapterNavTooltip(chapter: TocChapter): string {
    const label = chapterNavLabel(chapter);
    if (activeChapter.value === chapter.id) return `Текущая: ${label}`;
    return `Перейти к: ${label}`;
  }

  /* ---------------------------- ScrollSpy ---------------------------- */

  const scrollAreaRef = ref<HTMLElement | null>(null);
  const contentRootRef = ref<HTMLElement | null>(null);

  function getScrollEl() {
    if (isStandaloneMode.value) return null;
    return scrollAreaRef.value;
  }

  function getChapterEl(id: string) {
    const root = contentRootRef.value;
    if (!root) return null;

    const byId = root.querySelector<HTMLElement>(`#chapter-${encodeURIComponent(id)}`);
    if (byId) return byId;

    const chapters = root.querySelectorAll<HTMLElement>('[data-chapter-id]');
    return Array.from(chapters).find(el => el.dataset.chapterId === id) ?? null;
  }

  function getWindowScrollTop(): number {
    if (typeof window === 'undefined') return 0;
    return window.scrollY || document.documentElement.scrollTop || 0;
  }

  function chapterIdFromHash(hash: string): string | null {
    if (!hash?.startsWith('#chapter-')) return null;
    const id = decodeURIComponent(hash.slice('#chapter-'.length));
    return id.trim() || null;
  }

  function syncChapterHash(id: string): void {
    if (!isStandaloneMode.value || !id || typeof window === 'undefined') return;
    const nextHash = `#chapter-${encodeURIComponent(id)}`;
    if (route.hash === nextHash) return;

    const base = route.fullPath.split('#')[0];
    window.history.replaceState(window.history.state, '', `${base}${nextHash}`);
  }

  let programmatic = false;
  let programmaticTimer = 0;

  const isSocketConnected = computed(() => textbookSocket.isConnected.value);
  const externalScrollSync = ref(false);
  let externalScrollSyncTimer = 0;
  const pickerScrollSyncing = ref(false);
  const emitPickerScrollThrottled = useThrottleFn((top: number) => emit('picker-scroll', top), 120);

  textbookSocket.onScroll(data => {
    if (auth.user?.id === data.userId) return;

    const scroller = getScrollEl();
    if (!scroller && !isStandaloneMode.value) return;

    externalScrollSync.value = true;
    window.clearTimeout(externalScrollSyncTimer);
    externalScrollSyncTimer = window.setTimeout(() => {
      externalScrollSync.value = false;
    }, 500);

    if (isStandaloneMode.value) {
      window.scrollTo({ top: Math.max(0, data.scrollTop), behavior: 'auto' });
    } else if (scroller) {
      scroller.scrollTo({ top: Math.max(0, data.scrollTop), behavior: 'auto' });
    }

    if (data.chapterId) {
      activeChapter.value = data.chapterId;
      markChapterSeen(data.chapterId);
    }
  });

  textbookSocket.onAnswer(data => {
    if (auth.user?.id === data.userId) return;
    answers.value = { ...answers.value, [data.exerciseId]: data.answer };
  });

  function scrollToChapter(id: string, options?: { syncHash?: boolean }) {
    const syncHash = options?.syncHash ?? true;
    markChapterRangeSeen(id);
    markChapterSeen(id);
    activeChapter.value = id;
    pendingChapterId.value = id;
    if (syncHash) syncChapterHash(id);

    programmatic = true;
    window.clearTimeout(programmaticTimer);
    programmaticTimer = window.setTimeout(() => {
      programmatic = false;
      pendingChapterId.value = null;
    }, 850);

    const el = getChapterEl(id);
    if (!el) return;

    if (isStandaloneMode.value) {
      const top = el.getBoundingClientRect().top + getWindowScrollTop() - 94;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
      return;
    }

    const scroller = getScrollEl();
    if (scroller) {
      const scRect = scroller.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const top = Math.max(0, scroller.scrollTop + (elRect.top - scRect.top) - 24);
      scroller.scrollTo({ top, behavior: 'smooth' });
      return;
    }

    if (!isStandaloneMode.value) {
      nextTick(() => {
        const retryScroller = getScrollEl();
        const retryEl = getChapterEl(id);
        if (!retryScroller || !retryEl) return;
        const scRect = retryScroller.getBoundingClientRect();
        const elRect = retryEl.getBoundingClientRect();
        const top = Math.max(0, retryScroller.scrollTop + (elRect.top - scRect.top) - 24);
        retryScroller.scrollTo({ top, behavior: 'smooth' });
      });
    }
  }

  const fallbackSpy = useThrottleFn(() => {
    const tb = textbook.value;
    if (!tb) return;

    const sc = getScrollEl();
    const top = isStandaloneMode.value ? getWindowScrollTop() + 130 : (sc?.scrollTop ?? 0) + 90;
    let best: { id: string; dist: number } | null = null;

    for (const ch of tb.chapters) {
      const el = getChapterEl(ch.id);
      if (!el) continue;

      const offsetTop = isStandaloneMode.value
        ? el.getBoundingClientRect().top + getWindowScrollTop()
        : el.offsetTop;
      const dist = top - offsetTop;
      if (dist >= 0 && (best === null || dist < best.dist)) best = { id: ch.id, dist };
    }

    if (best?.id) {
      if (programmatic && pendingChapterId.value && best.id !== pendingChapterId.value) {
        return;
      }

      activeChapter.value = best.id;
      markChapterSeen(best.id);

      if (pendingChapterId.value === best.id) {
        pendingChapterId.value = null;
      }
    }
  }, 80);

  function onScroll() {
    fallbackSpy();

    if (view.value === 'picker' && localIsSplitView.value) {
      if (!pickerScrollSyncing.value) {
        const top = scrollAreaRef.value?.scrollTop ?? 0;
        emitPickerScrollThrottled(top);
      }
      return;
    }

    if (externalScrollSync.value || !isSocketConnected.value) return;

    const sc = getScrollEl();
    if (sc) {
      textbookSocket.sendScroll(sc.scrollTop, activeChapter.value);
    } else if (isStandaloneMode.value) {
      textbookSocket.sendScroll(getWindowScrollTop(), activeChapter.value);
    }
  }

  function teardownObservers() {
    if (io) {
      io.disconnect();
      io = null;
    }
    ioVisible.clear();
  }

  function setupObservers() {
    teardownObservers();

    const sc = getScrollEl();
    const tb = textbook.value;
    if (!tb) return;
    if (!isStandaloneMode.value && !sc) return;

    const headers = tb.chapters.map(ch => getChapterEl(ch.id)).filter(Boolean) as HTMLElement[];
    if (!headers.length) return;

    ioVisible = new Map<string, number>();

    io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.chapterId;
          if (!id) continue;
          ioVisible.set(id, e.isIntersecting ? e.intersectionRatio : 0);
        }

        let bestId: string | null = null;
        let bestRatio = 0;

        for (const [id, ratio] of ioVisible.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        const blockedByPending =
          programmatic && pendingChapterId.value && bestId !== pendingChapterId.value;

        if (bestId && !blockedByPending && (!programmatic || bestRatio >= 0.22)) {
          activeChapter.value = bestId;
          markChapterSeen(bestId);

          if (pendingChapterId.value === bestId) {
            pendingChapterId.value = null;
          }
        }

        fallbackSpy();
      },
      {
        root: isStandaloneMode.value ? null : sc,
        rootMargin: isStandaloneMode.value ? '-12% 0px -72% 0px' : '-4% 0px -64% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      },
    );

    for (const h of headers) io.observe(h);
    nextTick(() => fallbackSpy());
  }

  watch(textbook, () => {
    nextTick(() => {
      if (textbook.value) setupObservers();
      else teardownObservers();
    });
  });

  onBeforeUnmount(() => {
    teardownObservers();
    window.clearTimeout(programmaticTimer);
    window.clearTimeout(externalScrollSyncTimer);
    if (isSocketConnected.value) {
      textbookSocket.leaveRoom();
    }
  });

  watch(
    activeChapter,
    id => {
      if (!id) return;
      syncChapterHash(id);
    },
    { flush: 'post' },
  );

  watch(
    () => route.hash,
    hash => {
      if (!isStandaloneMode.value || !textbook.value) return;
      const chapterId = chapterIdFromHash(hash);
      if (!chapterId) return;
      if (!textbook.value.chapters.some(ch => ch.id === chapterId)) return;
      if (activeChapter.value === chapterId) return;
      scrollToChapter(chapterId, { syncHash: false });
    },
    { immediate: true },
  );

  useEventListener(window, 'scroll', () => {
    if (!isStandaloneMode.value) return;
    onScroll();
  });

  // Синхронизация разделения экрана и выбора учебника (источник правды — событие сокета)
  useEventListener(window, 'exercise-state-update', (event: Event) => {
    const data = (event as CustomEvent<RoomState>).detail;
    if (!data) return;

    if (data.splitView !== undefined && localIsSplitView.value !== data.splitView) {
      localIsSplitView.value = data.splitView;
    }

    if (!localIsSplitView.value) return;

    const id = (data.activeTextbook && String(data.activeTextbook).trim()) || null;
    if (id && id !== 'null') {
      if (props.isTeacher && view.value === 'picker') return;
      if (textbook.value?.id === id) return;
      if (requestedTextbookId.value === id && view.value === 'content') return;
      void openTextbook(id);
    } else if (view.value !== 'picker') {
      backToPicker();
    }

    if (view.value === 'picker' && scrollAreaRef.value && data.pickerScrollTop != null) {
      const top = Math.max(0, Number(data.pickerScrollTop));
      if (Math.abs((scrollAreaRef.value.scrollTop ?? 0) - top) > 2) {
        pickerScrollSyncing.value = true;
        scrollAreaRef.value.scrollTop = top;
        nextTick(() => {
          pickerScrollSyncing.value = false;
        });
      }
    }
  });

  watch(
    () => props.isSplitView,
    newValue => {
      console.log(
        '[InteractiveTextbook] props.isSplitView changed:',
        newValue,
        'localIsSplitView:',
        localIsSplitView.value,
      );
      if (newValue !== undefined && localIsSplitView.value !== newValue) {
        localIsSplitView.value = newValue;
        console.log('[InteractiveTextbook] Split view updated from prop:', newValue);
      }
    },
    { immediate: true },
  );

  // Initialize localIsSplitView from props on mount
  onMounted(() => {
    console.log(
      '[InteractiveTextbook] Initializing with isSplitView:',
      props.isSplitView,
      'localIsSplitView:',
      localIsSplitView.value,
    );
    localIsSplitView.value = props.isSplitView ?? false;
    console.log(
      '[InteractiveTextbook] After initialization - localIsSplitView:',
      localIsSplitView.value,
    );
  });
</script>
