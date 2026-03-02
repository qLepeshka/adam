<template>
  <div class="w-full">
    <template v-if="isBuilderSelectorVisible">
      <ui-app-page-hero
        title="Учебник-конструктор"
        emoji="🛠️"
        description="Создайте новый учебник или откройте существующий для редактирования."
      />

      <div class="mt-8 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
        <pages-textbooks-builder-create-textbook-card
          :loading="isCreatingTextbook"
          :transitioning="isCreateTransitioning"
          :show-empty-hint="
            !isBuilderListLoading && !builderListError && builderTextbooks.length === 0
          "
          @click="createAndOpenTextbook"
        />

        <pages-textbooks-textbook-card
          v-for="textbook in builderTextbooks"
          :id="textbook.id"
          :key="textbook.id"
          :title="textbook.title"
          :description="textbook.description"
          :chapters-count="textbook.chaptersCount"
          :show-actions="canManageTextbooks"
          :show-edit-action="false"
          :updated_at="textbook.updated_at"
          @click="openBuilderTextbook(textbook.id)"
          @edit="openBuilderTextbook(textbook.id)"
          @remove="onRemoveBuilderTextbook(textbook.id)"
        />

        <div
          v-for="skeleton in isBuilderListLoading ? [1, 2, 3] : []"
          :key="`builder_skeleton_${skeleton}`"
          class="h-[250px] animate-pulse rounded-[30px] border border-black/10 bg-white/80"
        />

        <div
          v-if="builderListError"
          class="rounded-[30px] border border-[#F2C4C4] bg-[#FFF5F5] p-6 text-[14px] text-[#8B1E1E]"
        >
          <div class="text-[18px] font-semibold">Не удалось загрузить учебники</div>
          <div class="mt-2 text-[14px] leading-[1.45]">{{ builderListError }}</div>
          <div class="mt-4">
            <ui-app-button
              :height="42"
              preset="black"
              :radius="14"
              :font-size="15"
              title="Повторить загрузку списка учебников"
              @click="loadBuilderTextbooks"
            >
              Повторить
            </ui-app-button>
          </div>
        </div>
      </div>

      <modals-base-modal-confirm
        :show="showRemoveBuilderTextbookConfirm"
        title="Удалить учебник?"
        :description="removeBuilderTextbookConfirmDescription"
        confirm-text="Удалить"
        cancel-text="Отмена"
        :is-loading="isRemovingBuilderTextbook"
        @cancel="closeRemoveBuilderTextbookConfirm"
        @confirm="confirmRemoveBuilderTextbook"
      />
    </template>

    <template v-else>
      <!-- header -->
      <pages-textbooks-builder-textbook-builder-header
        v-model:title="textbookTitle"
        :chapters="chaptersSorted"
        :active-chapter-id="activeChapterId"
        :total-blocks="totalBlocks"
        :is-dirty="isDirty"
        :is-adding-chapter="isAddingChapter"
        :is-saving="isSaving"
        @back="goBack"
        @save="saveTextbook"
        @select-chapter="selectChapter"
        @add-chapter="addChapter"
        @remove-chapter="removeChapter"
        @commit-title="onTitleCommit"
      />

      <div v-if="isBootLoading" class="mt-6 max-w-3xl space-y-5">
        <div class="h-24 animate-pulse rounded-[26px] bg-white ring-1 ring-black/5" />
        <div class="h-40 animate-pulse rounded-[26px] bg-white ring-1 ring-black/5" />
        <div class="h-40 animate-pulse rounded-[26px] bg-white ring-1 ring-black/5" />
      </div>

      <div
        v-else-if="bootError"
        class="mt-6 max-w-3xl rounded-[26px] border border-[#F2C4C4] bg-[#FFF5F5] p-6"
      >
        <div class="text-[18px] font-semibold text-[#8B1E1E]">Не удалось открыть учебник</div>
        <div class="mt-2 text-[14px] leading-[1.45] text-[#8B1E1E]/85">{{ bootError }}</div>
        <div class="mt-4 flex items-center gap-2">
          <ui-app-button
            :height="42"
            preset="black"
            :radius="14"
            :font-size="15"
            title="Попробовать снова открыть учебник"
            @click="retryLoad"
          >
            Повторить
          </ui-app-button>
          <ui-app-button
            :height="42"
            preset="white"
            :radius="14"
            :font-size="15"
            title="Вернуться к списку учебников"
            @click="goBack"
          >
            К списку
          </ui-app-button>
        </div>
      </div>

      <div v-else class="max-w-3xl">
        <!-- chapter card -->
        <div
          class="group relative overflow-hidden rounded-[26px] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition hover:-translate-y-[1px] hover:shadow-[0_18px_55px_rgba(0,0,0,0.10)]"
        >
          <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(260px_200px_at_18%_12%,rgba(0,0,0,0.06),transparent_72%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
          <div class="relative p-4">
            <div class="flex items-center justify-between gap-3">
              <div class="flex min-w-0 items-center gap-2">
                <span
                  class="inline-flex h-8 items-center gap-2 rounded-full bg-black/[0.04] px-3 text-[13px] font-semibold text-[#1F2330]/70 ring-1 ring-black/5"
                >
                  <span class="text-[#8B93A7]">Глава</span>
                  <span class="tabular-nums">
                    {{ activeChapterIndex + 1 }}
                  </span>
                </span>

                <span
                  class="inline-flex h-8 items-center gap-2 rounded-full bg-black/[0.04] px-3 text-[13px] font-semibold text-[#1F2330]/70 ring-1 ring-black/5"
                >
                  <LayoutGrid class="h-3.5 w-3.5 opacity-70" />
                  <span class="tabular-nums">{{ activeChapter?.blocks.length ?? 0 }}</span>
                  <span class="text-[#8B93A7]">
                    {{ declOfNum(activeChapter?.blocks.length ?? 0, ['блок', 'блока', 'блоков']) }}
                  </span>
                </span>
              </div>

              <div class="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  class="grid h-10 w-10 place-items-center rounded-2xl bg-black/[0.04] text-[#202020]/70 ring-1 ring-black/10 transition hover:bg-black/[0.07] active:scale-[0.98]"
                  :aria-label="
                    isChapterPreview ? 'Режим редактирования главы' : 'Режим предпросмотра главы'
                  "
                  :title="
                    isChapterPreview
                      ? 'Вернуться к редактированию всей главы'
                      : 'Показать главу глазами ученика'
                  "
                  @click="toggleChapterViewMode"
                >
                  <Eye v-if="!isChapterPreview" class="h-5 w-5" />
                  <Pencil v-else class="h-5 w-5" />
                </button>

                <ui-app-menu
                  v-if="!isEditingChapterTitle"
                  :items="chapterMenuItems"
                  button-title="Действия главы"
                  @select="onChapterMenuSelect(activeChapterId, $event)"
                />

                <template v-else>
                  <button
                    type="button"
                    class="bg-primary grid h-10 w-10 place-items-center rounded-2xl text-white shadow-[0_12px_30px_rgba(0,0,0,0.12)] transition hover:brightness-105 active:scale-[0.98]"
                    aria-label="Сохранить главу"
                    title="Сохранить новое название главы"
                    @mousedown.prevent
                    @click="stopRenameChapter(true)"
                  >
                    <Check class="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    class="grid h-10 w-10 place-items-center rounded-2xl bg-black/[0.04] text-[#202020]/70 ring-1 ring-black/10 transition hover:bg-black/[0.07] active:scale-[0.98]"
                    aria-label="Отменить"
                    title="Отменить переименование главы"
                    @mousedown.prevent
                    @click="stopRenameChapter(false)"
                  >
                    <X class="h-5 w-5" />
                  </button>
                </template>
              </div>
            </div>

            <div class="mt-3 rounded-[22px] bg-black/[0.02] px-4 py-3 ring-1 ring-black/5">
              <div class="min-w-0">
                <button
                  v-if="!isEditingChapterTitle"
                  type="button"
                  class="w-full text-left"
                  aria-label="Переименовать главу"
                  title="Нажмите, чтобы переименовать главу"
                  @click="startRenameChapter(activeChapterId)"
                >
                  <h2
                    class="text-[22px] leading-[1.2] font-bold break-words whitespace-normal text-[#202020]"
                  >
                    {{ activeChapter?.title || 'Глава' }}
                  </h2>
                </button>

                <div v-else>
                  <input
                    ref="chapterTitleInputRef"
                    v-model.trim="chapterTitleDraft"
                    type="text"
                    class="selection:bg-primary/20 w-full bg-transparent px-0 text-[22px] leading-[1.2] font-bold text-[#202020] outline-none selection:text-[#111827] placeholder:text-[#202020]/30"
                    placeholder="Название главы"
                    @keydown.enter.prevent="stopRenameChapter(true)"
                    @keydown.esc.prevent="stopRenameChapter(false)"
                    @blur="stopRenameChapter(true)"
                  />
                </div>

                <div class="mt-1 h-4 text-[12px] leading-4 text-[#8B93A7]">
                  <span :class="isEditingChapterTitle ? 'opacity-100' : 'opacity-0'">
                    Enter — сохранить • Esc — отмена
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="h-px bg-black/5" />
        </div>

        <!-- blocks -->
        <TransitionGroup name="block" tag="div" class="mt-6 max-w-3xl space-y-5">
          <div v-for="block in activeChapter?.blocks ?? []" :key="block.id" class="group relative">
            <div
              class="relative overflow-hidden rounded-[26px] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition hover:-translate-y-[1px] hover:shadow-[0_18px_55px_rgba(0,0,0,0.10)]"
            >
              <div
                class="pointer-events-none absolute inset-0 bg-[radial-gradient(260px_200px_at_18%_12%,rgba(0,0,0,0.06),transparent_72%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />

              <div
                class="relative flex items-center justify-between gap-2 border-b border-black/5 px-4 py-3"
              >
                <div class="flex flex-wrap items-center gap-2">
                  <span
                    class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-semibold ring-1 ring-black/10"
                    :class="blockBadgeClass(block.type)"
                  >
                    <component :is="blockIcon(block.type)" class="h-3.5 w-3.5" />
                    <span>{{ blockLabel(block.type) }}</span>

                    <template v-if="block.type === 'exercise'">
                      <span class="h-3 w-px bg-black/10" />
                      <span class="opacity-80">
                        {{ exerciseTypeLabel(block.exercise.exerciseType) }}
                      </span>
                    </template>
                  </span>
                </div>

                <div
                  class="flex items-center gap-1.5 opacity-60 transition-opacity group-hover:opacity-100"
                >
                  <pages-textbooks-builder-blocks-block-action-button
                    v-if="
                      !isChapterPreview &&
                      (block.type === 'exercise' || block.type === 'vocabulary')
                    "
                    :action="getResolvedExerciseUiMode(block.id) === 'edit' ? 'preview' : 'edit'"
                    @click="toggleExerciseMode(block.id)"
                  />
                  <pages-textbooks-builder-blocks-block-action-button
                    v-if="!isChapterPreview && block.type === 'text'"
                    :action="getResolvedTextUiMode(block.id) === 'edit' ? 'preview' : 'edit'"
                    @click="toggleTextMode(block.id)"
                  />
                  <pages-textbooks-builder-blocks-block-action-button
                    v-if="!isChapterPreview"
                    action="add-after"
                    @click="showBlockSelector(block.id)"
                  />
                  <pages-textbooks-builder-blocks-block-action-button
                    v-if="!isChapterPreview"
                    action="duplicate"
                    @click="duplicateBlock(block.id)"
                  />
                  <pages-textbooks-builder-blocks-block-action-button
                    v-if="!isChapterPreview"
                    action="move-up"
                    :disabled="!canMoveBlockUp(block.id)"
                    @click="moveBlock(block.id, -1)"
                  />
                  <pages-textbooks-builder-blocks-block-action-button
                    v-if="!isChapterPreview"
                    action="move-down"
                    :disabled="!canMoveBlockDown(block.id)"
                    @click="moveBlock(block.id, 1)"
                  />
                  <pages-textbooks-builder-blocks-block-action-button
                    v-if="!isChapterPreview"
                    action="remove"
                    @click="removeBlock(block.id)"
                  />
                </div>
              </div>

              <div class="relative px-4 py-4">
                <pages-textbooks-builder-blocks-text-block
                  v-if="block.type === 'text'"
                  :mode="getResolvedTextUiMode(block.id)"
                  :content="block.data.content"
                  @update:content="updateTextContent(block.id, $event)"
                />
                <div v-else-if="block.type === 'vocabulary'" class="space-y-4">
                  <!-- title -->
                  <template v-if="getResolvedExerciseUiMode(block.id) === 'edit'">
                    <ui-app-input
                      :model-value="block.data.title ?? ''"
                      label="Заголовок словаря (опционально)"
                      placeholder="Например: Слова к уроку"
                      preset="settings"
                      @update:model-value="v => updateVocabTitle(block.id, v)"
                    />
                  </template>
                  <template v-else>
                    <!-- preview: просто текст, без лейбла -->
                    <div v-if="block.data.title" class="text-[18px] font-semibold text-[#111827]">
                      {{ block.data.title }}
                    </div>
                  </template>
                  <!-- items -->
                  <div class="grid grid-cols-1 gap-4">
                    <pages-textbooks-builder-blocks-vocabulary-block
                      v-for="it in block.data.items"
                      :key="it.id"
                      :mode="getResolvedExerciseUiMode(block.id)"
                      :item="it"
                      :example-height="140"
                      :show-audio="true"
                      :show-add="true"
                      @update:item="next => updateVocabItem(block.id, it.id, next)"
                      @add="() => addVocabItemToPersonalDictionary(block.id, it.id)"
                      @speak="() => speakVocabItem(block.id, it.id)"
                    />
                  </div>

                  <!-- add button: только в edit -->
                  <button
                    v-if="getResolvedExerciseUiMode(block.id) === 'edit'"
                    type="button"
                    class="mt-2 inline-flex items-center gap-2 rounded-2xl bg-[#EEF1FF] px-4 py-3 text-[13px] font-semibold text-[#111827] transition hover:bg-[#E7EBFF] active:scale-[0.98]"
                    title="Добавить новое слово в этот словарь"
                    @click="addVocabItemAfter(block.id, null)"
                  >
                    <Plus class="h-4 w-4" />
                    Добавить слово
                  </button>
                </div>

                <pages-textbooks-builder-blocks-exercise-block
                  v-else
                  :exercise="block.exercise"
                  :ui-mode="getResolvedExerciseUiMode(block.id)"
                  :exercise-number="exerciseIndexByBlockId[block.id] ?? 0"
                  :exercises-total="totalExercisesInChapter"
                  :show-header-menu="false"
                  @update:payload="
                    updateExercisePayload(block.id, $event as ExercisePayload<ExerciseTaskType>)
                  "
                />
              </div>
            </div>
          </div>
        </TransitionGroup>

        <!-- empty -->
        <div v-if="(activeChapter?.blocks.length ?? 0) === 0" class="mt-6 max-w-3xl">
          <div
            class="group relative overflow-hidden rounded-[30px] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition hover:-translate-y-[1px] hover:shadow-[0_18px_55px_rgba(0,0,0,0.10)]"
          >
            <!-- same hover overlay as chapter card -->
            <div
              class="pointer-events-none absolute inset-0 bg-[radial-gradient(260px_200px_at_18%_12%,rgba(0,0,0,0.06),transparent_72%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            <!-- content must be relative to sit above overlay -->
            <div class="relative p-4">
              <div class="flex items-start gap-4">
                <div class="min-w-0">
                  <div class="text-[18px] font-bold text-[#202020]">Пока здесь пусто</div>
                  <div class="mt-1 text-[14px] leading-[1.4] text-[#8B93A7]">
                    Добавьте первый блок — текст, упражнение или словарь.
                  </div>

                  <div class="mt-4 flex flex-wrap items-center gap-2">
                    <ui-app-button
                      :height="44"
                      preset="primary"
                      :radius="16"
                      :font-size="16"
                      :disabled="isChapterPreview"
                      title="Добавить новый блок в текущую главу"
                      @click="showBlockSelector(null)"
                    >
                      <span class="inline-flex h-11 items-center gap-2">
                        <Plus class="h-4 w-4" />
                        Добавить блок
                      </span>
                    </ui-app-button>

                    <ui-app-button
                      :height="44"
                      preset="white"
                      :radius="16"
                      :font-size="16"
                      :disabled="isChapterPreview"
                      title="Быстро добавить демонстрационные блоки в главу"
                      @click="addExampleBlocks"
                    >
                      <span class="inline-flex h-11 items-center gap-2">
                        <Wand2 class="h-4 w-4 text-[#202020]/70" />
                        Пример наполнения
                      </span>
                    </ui-app-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- modals -->
      <modals-textbook-modal-selector-block
        :show="showBlockModal"
        :types="blockTypeItems"
        @cancel="showBlockModal = false"
        @select="addBlock"
      />
      <modals-textbook-modal-exercise-task
        :show="showExerciseTypeModal"
        :items="exerciseTypeItems"
        @cancel="closeExerciseTypeModal"
        @select="confirmExerciseType"
      />

      <modals-base-modal-confirm
        :show="showRemoveChapterConfirm"
        title="Удалить главу?"
        :description="removeChapterConfirmDescription"
        confirm-text="Удалить"
        cancel-text="Отмена"
        :is-loading="isRemovingChapter"
        @cancel="closeRemoveChapterConfirm"
        @confirm="confirmRemoveChapter"
      />

      <modals-base-modal-confirm
        :show="showLeaveConfirm"
        title="Есть несохранённые изменения"
        description="Если уйти сейчас, последние изменения в учебнике не сохранятся."
        confirm-text="Уйти"
        cancel-text="Остаться"
        @cancel="showLeaveConfirm = false"
        @confirm="confirmLeavePage"
      />

      <modals-base-modal-alert
        :show="isAlertOpen"
        :title="alertTitle"
        :subtitle="alertSubtitle"
        :message="alertMessage"
        @close="isAlertOpen = false"
      />

      <Teleport to="body">
        <Transition name="pop">
          <button
            v-if="showScrollTop"
            type="button"
            class="group fixed right-6 bottom-6 z-[80] grid h-11 w-11 place-items-center rounded-2xl bg-black/[0.03] ring-1 ring-black/5 transition hover:bg-black/[0.06] hover:ring-black/10 active:scale-[0.98]"
            aria-label="Наверх"
            title="Наверх"
            @click="scrollToTop"
          >
            <ChevronUp class="h-5 w-5 text-[#1F2330]/70 transition group-hover:text-[#1F2330]" />
          </button>
        </Transition>
      </Teleport>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useEventListener, useWindowScroll } from '@vueuse/core';
  import {
    Check,
    ChevronUp,
    Copy,
    Eye,
    FileType2,
    Languages,
    LayoutGrid,
    Pencil,
    Plus,
    Puzzle,
    Trash2,
    Wand2,
    X,
  } from 'lucide-vue-next';
  import { type Component, computed, nextTick, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';

  import {
    cloneExerciseEntity,
    createExampleBlocks,
    createExerciseEntity,
    exerciseTypeLabel,
    getExerciseTypeItems,
    isExerciseTaskType,
  } from '~/components/exercises/factory/exerciseFactory';
  import type { ExercisePayload } from '~/types/exercises';
  import type {
    Block,
    BlockType,
    Chapter,
    ExerciseBlockT,
    ExerciseEntity,
    ExerciseModalMode,
    ExerciseTaskType,
    ExerciseUiMode,
    TextBlockData,
    VocabularyBlockData,
    VocabularyItem,
  } from '~/types/textbooks/builder';
  import type { TextbookListItem } from '~/types/textbooks/textbooks';
  import { declOfNum, deepClone, uid } from '~/utils/exercises';

  /* =========================
   * Utils
   * ========================= */
  function sortChaptersByOrder(list: Chapter[]): Chapter[] {
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  function normalizeChapterOrder(): void {
    // 1) сортируем по order
    const sorted = sortChaptersByOrder(chapters.value);

    // 2) пере-нумеровываем 1..N
    chapters.value = sorted.map((ch, idx) => ({ ...ch, order: idx + 1 }));
  }

  /* =========================
   * Router
   * ========================= */
  const router = useRouter();
  const route = useRoute();
  const menuStore = useMenuStore();
  const { isAdmin, isTeacher } = useAccess();
  const {
    getAllTextbooks,
    getTextbookById,
    createTextbook,
    createChapter,
    updateTextbook,
    updateChapter,
    deleteChapter,
    deleteTextbook,
  } = useTextbooksApi();

  const exerciseIndexByBlockId = computed<Record<string, number>>(() => {
    const ch = activeChapter.value;
    const out: Record<string, number> = {};
    if (!ch) return out;

    let n = 0;
    for (const b of ch.blocks) {
      if (b.type === 'exercise') {
        n += 1;
        out[b.id] = n; // номер упражнения в главе (1..N)
      }
    }
    return out;
  });

  const totalExercisesInChapter = computed(() => {
    const ch = activeChapter.value;
    if (!ch) return 0;
    return ch.blocks.reduce((acc, b) => acc + (b.type === 'exercise' ? 1 : 0), 0);
  });

  /* =========================
   * State
   * ========================= */
  const textbookTitle = ref('Новый учебник');
  const chapters = ref<Chapter[]>([{ id: uid('ch'), title: 'Введение', order: 1, blocks: [] }]);
  const currentTextbookId = ref<string | null>(null);
  const isSaving = ref(false);
  const isAddingChapter = ref(false);
  const isBootLoading = ref(false);
  const bootError = ref('');
  const showRemoveChapterConfirm = ref(false);
  const removeChapterCandidateId = ref<string | null>(null);
  const isRemovingChapter = ref(false);
  const showLeaveConfirm = ref(false);
  const lastSavedTextbookTitle = ref('Новый учебник');
  const builderTextbooks = ref<TextbookListItem[]>([]);
  const isBuilderListLoading = ref(false);
  const builderListError = ref('');
  const isCreatingTextbook = ref(false);
  const isCreateTransitioning = ref(false);
  const isOpeningBuilderTextbook = ref(false);
  const showRemoveBuilderTextbookConfirm = ref(false);
  const removeBuilderTextbookTargetId = ref<string | null>(null);
  const isRemovingBuilderTextbook = ref(false);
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

  const activeChapterId = ref(chapters.value[0].id);
  const activeBuilderTextbookId = computed(() => {
    const rawId = Array.isArray(route.query.id) ? route.query.id[0] : route.query.id;
    return typeof rawId === 'string' ? rawId.trim() : '';
  });
  const isBuilderSelectorVisible = computed(() => !activeBuilderTextbookId.value);
  const canManageTextbooks = computed(() => isAdmin.value || isTeacher.value);

  const chaptersSorted = computed(() => sortChaptersByOrder(chapters.value));

  const showBlockModal = ref(false);
  const insertAfterBlockId = ref<string | null>(null);

  const showExerciseTypeModal = ref(false);
  const exerciseModalMode = ref<ExerciseModalMode>('add');
  const exerciseTargetBlockId = ref<string | null>(null);

  const exerciseUiModeByBlockId = ref<Record<string, ExerciseUiMode>>({});
  const textUiModeByBlockId = ref<Record<string, 'edit' | 'preview'>>({});
  const chapterViewMode = ref<'edit' | 'preview'>('edit');

  /* =========================
   * Derived
   * ========================= */
  const exerciseTypeItems = computed(() => getExerciseTypeItems());
  const activeChapter = computed(
    () => chaptersSorted.value.find(c => c.id === activeChapterId.value) ?? null,
  );
  const activeChapterIndex = computed(() =>
    Math.max(
      0,
      chaptersSorted.value.findIndex(c => c.id === activeChapterId.value),
    ),
  );
  const totalBlocks = computed(() => chapters.value.reduce((sum, ch) => sum + ch.blocks.length, 0));
  const isChapterPreview = computed(() => chapterViewMode.value === 'preview');
  const removeChapterConfirmDescription = computed(() => {
    if (!removeChapterCandidateId.value) return 'Это действие нельзя отменить.';
    const ch = chapters.value.find(c => c.id === removeChapterCandidateId.value);
    if (!ch) return 'Это действие нельзя отменить.';
    const cnt = ch.blocks.length;
    if (cnt <= 0) return `Глава «${ch.title}» будет удалена без возможности восстановления.`;
    return `Глава «${ch.title}» будет удалена вместе с ${cnt} ${declOfNum(cnt, ['блоком', 'блоками', 'блоками'])}.`;
  });
  const removeBuilderTextbookConfirmDescription = computed(() => {
    if (!removeBuilderTextbookTargetId.value) return 'Это действие нельзя отменить.';
    const target = builderTextbooks.value.find(
      item => item.id === removeBuilderTextbookTargetId.value,
    );
    return target
      ? `Учебник «${target.title}» будет удалён без возможности восстановления.`
      : 'Это действие нельзя отменить.';
  });

  /* =========================
   * Dirty tracking
   * ========================= */
  const changeTick = ref(0);
  const savedTick = ref(0);
  const isDirty = computed(() => changeTick.value !== savedTick.value);

  function markChanged(): void {
    changeTick.value += 1;
  }

  /* =========================
   * Scroll
   * ========================= */
  const { y } = useWindowScroll();
  const showScrollTop = computed(() => y.value > 220);

  function scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  async function loadBuilderTextbooks(): Promise<void> {
    isBuilderListLoading.value = true;
    builderListError.value = '';

    try {
      builderTextbooks.value = await getAllTextbooks({ limit: 20 });
    } catch (error: unknown) {
      builderListError.value =
        error instanceof Error ? error.message : 'Не удалось загрузить учебники';
      builderTextbooks.value = [];
    } finally {
      isBuilderListLoading.value = false;
    }
  }

  function openBuilderTextbook(id: string): void {
    if (!id || isOpeningBuilderTextbook.value) return;
    isOpeningBuilderTextbook.value = true;
    menuStore.startLoading('Открываем конструктор...');

    void router.push({
      path: '/textbooks/builder',
      query: {
        ...route.query,
        id,
        mode: 'edit',
      },
    });
  }

  async function createAndOpenTextbook(): Promise<void> {
    if (isCreatingTextbook.value) return;

    isCreatingTextbook.value = true;
    isCreateTransitioning.value = false;
    builderListError.value = '';

    try {
      const id = await createTextbook({ title: 'Новый учебник' });
      isCreateTransitioning.value = true;
      await new Promise(resolve => setTimeout(resolve, 180));
      openBuilderTextbook(id);
    } catch (error: unknown) {
      builderListError.value =
        error instanceof Error ? error.message : 'Не удалось создать учебник';
      isCreateTransitioning.value = false;
    } finally {
      isCreatingTextbook.value = false;
    }
  }

  function onRemoveBuilderTextbook(id: string): void {
    if (!canManageTextbooks.value) return;
    removeBuilderTextbookTargetId.value = id;
    showRemoveBuilderTextbookConfirm.value = true;
  }

  function closeRemoveBuilderTextbookConfirm(): void {
    if (isRemovingBuilderTextbook.value) return;
    showRemoveBuilderTextbookConfirm.value = false;
    removeBuilderTextbookTargetId.value = null;
  }

  async function confirmRemoveBuilderTextbook(): Promise<void> {
    if (
      !canManageTextbooks.value ||
      !removeBuilderTextbookTargetId.value ||
      isRemovingBuilderTextbook.value
    ) {
      return;
    }

    isRemovingBuilderTextbook.value = true;
    try {
      await deleteTextbook(removeBuilderTextbookTargetId.value);
      builderTextbooks.value = builderTextbooks.value.filter(
        item => item.id !== removeBuilderTextbookTargetId.value,
      );
      showRemoveBuilderTextbookConfirm.value = false;
      removeBuilderTextbookTargetId.value = null;
      builderListError.value = '';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось удалить учебник';
      openAlert(message, 'Не получилось удалить учебник', 'Попробуйте еще раз чуть позже');
    } finally {
      isRemovingBuilderTextbook.value = false;
    }
  }

  /* =========================
   * Chapter editing
   * ========================= */
  const isEditingChapterTitle = ref(false);
  const chapterTitleDraft = ref('');
  const chapterRenameId = ref<string | null>(null);
  const chapterTitleInputRef = ref<HTMLInputElement | null>(null);

  function selectChapter(id: string): void {
    if (!chapters.value.some(c => c.id === id)) return;
    activeChapterId.value = id;
    chapterViewMode.value = 'edit';
    isEditingChapterTitle.value = false;
  }

  function isPersistedChapterId(chapterId: string): boolean {
    return /^\d+$/.test(chapterId);
  }

  function chapterToApiBlocks(chapter: Chapter) {
    return chapter.blocks.map(block => {
      if (block.type === 'exercise') {
        return {
          blockType: block.exercise.exerciseType,
          payload: block.exercise.payload,
        };
      }

      return {
        blockType: block.type,
        payload: block.data,
      };
    });
  }

  async function ensureTextbookExists(): Promise<string> {
    if (currentTextbookId.value) return currentTextbookId.value;

    const title = textbookTitle.value.trim() || 'Новый учебник';
    const textbookId = await createTextbook({ title });
    currentTextbookId.value = textbookId;
    lastSavedTextbookTitle.value = title;

    await router.replace({
      query: {
        ...route.query,
        id: textbookId,
        mode: 'edit',
      },
    });

    const hasPersistedChapters = chapters.value.some(ch => isPersistedChapterId(ch.id));
    if (!hasPersistedChapters && chapters.value.length > 0) {
      try {
        const serverTextbook = await getTextbookById(textbookId);
        const firstServerChapter = [...serverTextbook.chapters].sort(
          (a, b) => a.order - b.order,
        )[0];
        const firstLocalChapter = [...chapters.value].sort((a, b) => a.order - b.order)[0];

        if (firstServerChapter && firstLocalChapter) {
          chapters.value = chapters.value.map(ch =>
            ch.id === firstLocalChapter.id ? { ...ch, id: firstServerChapter.id } : ch,
          );

          if (activeChapterId.value === firstLocalChapter.id) {
            activeChapterId.value = firstServerChapter.id;
          }
        }
      } catch {
        // Если маппинг первой главы не удался, продолжим сохранение локальных данных.
      }
    }

    return textbookId;
  }

  async function addChapter(): Promise<void> {
    if (isAddingChapter.value) return;

    isAddingChapter.value = true;

    try {
      const textbookId = await ensureTextbookExists();
      const maxOrder = Math.max(0, ...chapters.value.map(c => c.order ?? 0));
      const nextOrder = maxOrder + 1;
      const nextTitle = `Глава ${nextOrder}`;

      const chapterId = await createChapter({
        textbook_id: Number(textbookId),
        title: nextTitle,
        order: nextOrder,
      });

      const next: Chapter = {
        id: chapterId,
        title: nextTitle,
        order: nextOrder,
        blocks: [],
      };

      chapters.value.push(next);
      activeChapterId.value = next.id;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось создать главу';
      openAlert(message, 'Не получилось создать главу', 'Попробуйте еще раз');
    } finally {
      isAddingChapter.value = false;
    }
  }

  function startRenameChapter(id: string): void {
    const ch = chapters.value.find(c => c.id === id);
    if (!ch) return;

    chapterRenameId.value = id;
    chapterTitleDraft.value = ch.title;
    isEditingChapterTitle.value = true;

    nextTick(() => {
      chapterTitleInputRef.value?.focus();
      chapterTitleInputRef.value?.select?.();
    });
  }

  function stopRenameChapter(save: boolean): void {
    if (!isEditingChapterTitle.value) return;

    const id = chapterRenameId.value ?? activeChapterId.value;
    const ch = chapters.value.find(c => c.id === id);

    if (save && ch) {
      const nextTitle = chapterTitleDraft.value.trim() || ch.title || 'Глава';
      if (nextTitle !== ch.title) {
        ch.title = nextTitle;
        markChanged();
      }
    }

    isEditingChapterTitle.value = false;
    chapterRenameId.value = null;
  }

  function duplicateChapter(id: string): void {
    const src = chapters.value.find(c => c.id === id);
    if (!src) return;

    const srcOrder = src.order ?? 0;

    // сдвигаем все главы "после" на +1
    chapters.value = chapters.value.map(ch =>
      (ch.order ?? 0) > srcOrder ? { ...ch, order: (ch.order ?? 0) + 1 } : ch,
    );

    const copy: Chapter = {
      id: uid('ch'),
      title: `${src.title} (копия)`,
      order: srcOrder + 1,
      blocks: src.blocks.map(b => {
        if (b.type === 'exercise') {
          const ex = cloneExerciseEntity(
            b.exercise as ExerciseEntity<ExercisePayload<ExerciseTaskType>>,
          );
          return {
            id: uid('blk'),
            type: 'exercise',
            exerciseId: ex.id,
            exercise: ex,
          } as ExerciseBlockT;
        }
        return { id: uid('blk'), type: b.type, data: deepClone(b.data) } as Block;
      }),
    };

    chapters.value.push(copy);
    normalizeChapterOrder();

    activeChapterId.value = copy.id;
    markChanged();
  }

  async function removeChapter(id: string): Promise<void> {
    if (chapters.value.length <= 1) {
      openAlert(
        'Нельзя удалить последнюю главу.',
        'Ограничение удаления',
        'В учебнике должна остаться хотя бы одна глава.',
      );
      return;
    }

    const ch = chapters.value.find(c => c.id === id);
    if (!ch) return;

    if (ch.blocks.length > 0) {
      removeChapterCandidateId.value = id;
      showRemoveChapterConfirm.value = true;
      return;
    }

    await performRemoveChapter(id);
  }

  function closeRemoveChapterConfirm(): void {
    if (isRemovingChapter.value) return;
    showRemoveChapterConfirm.value = false;
    removeChapterCandidateId.value = null;
  }

  async function confirmRemoveChapter(): Promise<void> {
    if (!removeChapterCandidateId.value || isRemovingChapter.value) return;
    isRemovingChapter.value = true;

    try {
      await performRemoveChapter(removeChapterCandidateId.value);
      showRemoveChapterConfirm.value = false;
      removeChapterCandidateId.value = null;
    } finally {
      isRemovingChapter.value = false;
    }
  }

  async function performRemoveChapter(id: string): Promise<void> {
    if (currentTextbookId.value && isPersistedChapterId(id)) {
      try {
        await deleteChapter(id);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Не удалось удалить главу';
        openAlert(message, 'Не получилось удалить главу', 'Попробуйте еще раз чуть позже');
        return;
      }
    }

    const idxSortedBefore = chaptersSorted.value.findIndex(c => c.id === id);
    chapters.value = chapters.value.filter(c => c.id !== id);
    if (!currentTextbookId.value) normalizeChapterOrder();

    if (activeChapterId.value === id) {
      const sortedAfter = sortChaptersByOrder(chapters.value);
      const next =
        sortedAfter[Math.min(Math.max(idxSortedBefore, 0), sortedAfter.length - 1)] ??
        sortedAfter[0];
      activeChapterId.value = next?.id ?? '';
    }

    markChanged();
  }

  /* =========================
   * Chapter menu
   * ========================= */
  type MenuItem = { key: string; label: string; icon: Component };

  const chapterMenuItems: MenuItem[] = [
    { key: 'add', label: 'Добавить блок', icon: Plus },
    { key: 'rename', label: 'Переименовать главу', icon: Pencil },
    { key: 'duplicate', label: 'Дублировать главу', icon: Copy },
    { key: 'delete', label: 'Удалить главу', icon: Trash2 },
  ];

  function onChapterMenuSelect(chapterId: string, key: string): void {
    if (key === 'add') showBlockSelector(null);
    else if (key === 'rename') startRenameChapter(chapterId);
    else if (key === 'duplicate') duplicateChapter(chapterId);
    else if (key === 'delete') void removeChapter(chapterId);
  }

  /* =========================
   * Block selector
   * ========================= */
  const blockTypeItems = [
    { key: 'text', title: 'Текст', hint: 'Обычный текстовый блок.', icon: FileType2 },
    { key: 'exercise', title: 'Упражнение', hint: 'Задание/тренировка.', icon: Puzzle },
    { key: 'vocabulary', title: 'Словарь', hint: 'Слово, перевод, пример.', icon: Languages },
  ] as const;

  function showBlockSelector(afterId: string | null): void {
    insertAfterBlockId.value = afterId;
    showBlockModal.value = true;
  }

  function insertBlock(chapter: Chapter, newBlock: Block): void {
    if (insertAfterBlockId.value === null) {
      chapter.blocks.push(newBlock);
      return;
    }
    const i = chapter.blocks.findIndex(b => b.id === insertAfterBlockId.value);
    if (i !== -1) chapter.blocks.splice(i + 1, 0, newBlock);
    else chapter.blocks.push(newBlock);
  }

  function initialTextData(): TextBlockData {
    return { content: '' };
  }

  function initialVocabData(): VocabularyBlockData {
    return {
      title: '',
      items: [
        {
          id: uid('v'),
          word: '',
          translation: '',
          transcription: '',
          example: '',
        },
      ],
    };
  }

  function addBlock(type: string): void {
    const safeType = type as BlockType;
    if (!['text', 'exercise', 'vocabulary'].includes(safeType)) {
      showBlockModal.value = false;
      insertAfterBlockId.value = null;
      return;
    }

    const ch = activeChapter.value;
    if (!ch) return;

    if (safeType === 'exercise') {
      showBlockModal.value = false;
      openExerciseTypeModal('add', null);
      return;
    }

    if (safeType === 'text')
      insertBlock(ch, { id: uid('blk'), type: 'text', data: initialTextData() });
    else insertBlock(ch, { id: uid('blk'), type: 'vocabulary', data: initialVocabData() });

    showBlockModal.value = false;
    insertAfterBlockId.value = null;
    markChanged();
  }

  /* =========================
   * Blocks operations
   * ========================= */
  function removeBlock(blockId: string): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const { [blockId]: __removedExercise, ...rest } = exerciseUiModeByBlockId.value;
    exerciseUiModeByBlockId.value = rest;

    const { [blockId]: __removedText, ...restText } = textUiModeByBlockId.value;
    textUiModeByBlockId.value = restText;

    ch.blocks = ch.blocks.filter(b => b.id !== blockId);
    markChanged();
  }

  function duplicateBlock(blockId: string): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const idx = ch.blocks.findIndex(b => b.id === blockId);
    if (idx === -1) return;

    const src = ch.blocks[idx];

    if (src.type === 'exercise') {
      const ex = cloneExerciseEntity(src.exercise);
      const newBlock: ExerciseBlockT = {
        id: uid('blk'),
        type: 'exercise',
        exerciseId: ex.id,
        exercise: ex,
      };
      ch.blocks.splice(idx + 1, 0, newBlock);

      const m = exerciseUiModeByBlockId.value[src.id];
      if (m) exerciseUiModeByBlockId.value[newBlock.id] = m;

      markChanged();
      return;
    }

    if (src.type === 'text') {
      const newBlock: Block = {
        id: uid('blk'),
        type: 'text',
        data: deepClone(src.data),
      };
      ch.blocks.splice(idx + 1, 0, newBlock);

      const m = textUiModeByBlockId.value[src.id];
      if (m) textUiModeByBlockId.value[newBlock.id] = m;
      markChanged();
      return;
    }

    ch.blocks.splice(idx + 1, 0, {
      id: uid('blk'),
      type: src.type,
      data: deepClone(src.data),
    } as Block);
    markChanged();
  }

  function canMoveBlockUp(blockId: string): boolean {
    const ch = activeChapter.value;
    if (!ch) return false;
    return ch.blocks.findIndex(b => b.id === blockId) > 0;
  }

  function canMoveBlockDown(blockId: string): boolean {
    const ch = activeChapter.value;
    if (!ch) return false;
    const idx = ch.blocks.findIndex(b => b.id === blockId);
    return idx !== -1 && idx < ch.blocks.length - 1;
  }

  function moveBlock(blockId: string, dir: -1 | 1): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const idx = ch.blocks.findIndex(b => b.id === blockId);
    if (idx === -1) return;

    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= ch.blocks.length) return;

    const [item] = ch.blocks.splice(idx, 1);
    ch.blocks.splice(nextIdx, 0, item);
    markChanged();
  }

  /* strict updaters for text/vocab */
  function updateTextContent(blockId: string, content: string): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const b = ch.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'text') return;

    b.data.content = content;
    markChanged();
  }

  function normalizeOptional(v: string): string | undefined {
    const s = String(v ?? '').trim();
    return s ? s : undefined;
  }

  function updateVocabTitle(blockId: string, title: string): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const b = ch.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'vocabulary') return;

    b.data.title = normalizeOptional(title);
    markChanged();
  }

  function updateVocabItem(blockId: string, itemId: string, next: VocabularyItem): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const b = ch.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'vocabulary') return;

    b.data.items = b.data.items.map(it => (it.id === itemId ? next : it));
    markChanged();
  }

  function addVocabItemAfter(blockId: string, afterItemId: string | null): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const b = ch.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'vocabulary') return;

    const next: VocabularyItem = {
      id: uid('v'),
      word: '',
      translation: '',
      transcription: '',
      example: '',
    };

    if (!afterItemId) {
      b.data.items = [...b.data.items, next];
      markChanged();
      return;
    }

    const idx = b.data.items.findIndex(it => it.id === afterItemId);
    if (idx === -1) {
      b.data.items = [...b.data.items, next];
      markChanged();
      return;
    }

    b.data.items = [...b.data.items.slice(0, idx + 1), next, ...b.data.items.slice(idx + 1)];
    markChanged();
  }

  function speakVocabItem(_blockId: string, _itemId: string): void {
    // UI action placeholder — если у тебя есть TTS/озвучка, дергай тут.
    // Сейчас можно оставить пустым.
  }

  function addVocabItemToPersonalDictionary(blockId: string, itemId: string): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const b = ch.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'vocabulary') return;

    const item = b.data.items.find(it => it.id === itemId);
    if (!item) return;

    const label = item.word.trim() || 'Слово';
    openAlert(
      `Слово «${label}» добавлено в ваш словарь (заглушка).`,
      'Словарь',
      'Вы сможете повторить его позже в личном словаре.',
    );
  }

  /* =========================
   * Exercise modal
   * ========================= */
  function openExerciseTypeModal(mode: ExerciseModalMode, blockId: string | null): void {
    exerciseModalMode.value = mode;
    exerciseTargetBlockId.value = blockId;
    showExerciseTypeModal.value = true;
  }

  function closeExerciseTypeModal(): void {
    showExerciseTypeModal.value = false;
    exerciseTargetBlockId.value = null;
  }

  function confirmExerciseType(type: string): void {
    if (!isExerciseTaskType(type)) {
      closeExerciseTypeModal();
      return;
    }

    const ch = activeChapter.value;
    if (!ch) {
      closeExerciseTypeModal();
      return;
    }

    if (exerciseModalMode.value === 'add') {
      const ex = createExerciseEntity(type);
      const newBlockId = uid('blk');
      insertBlock(ch, { id: newBlockId, type: 'exercise', exerciseId: ex.id, exercise: ex });

      insertAfterBlockId.value = null;
      setExerciseUiMode(newBlockId, 'edit');
      markChanged();
      closeExerciseTypeModal();
      return;
    }

    const blockId = exerciseTargetBlockId.value;
    const b = ch.blocks.find(x => x.id === blockId);
    if (b && b.type === 'exercise') {
      const ex = createExerciseEntity(type);
      b.exerciseId = ex.id;
      b.exercise = ex;
      setExerciseUiMode(b.id, 'edit');
      markChanged();
    }

    closeExerciseTypeModal();
  }

  function updateExercisePayload(
    blockId: string,
    nextPayload: ExercisePayload<ExerciseTaskType>,
  ): void {
    const ch = activeChapter.value;
    if (!ch) return;

    const b = ch.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'exercise') return;

    b.exercise.payload = nextPayload;
    markChanged();
  }

  /* Exercise UI-only modes */
  function getExerciseUiMode(blockId: string): ExerciseUiMode {
    return exerciseUiModeByBlockId.value[blockId] ?? 'edit';
  }

  function getResolvedExerciseUiMode(blockId: string): ExerciseUiMode {
    if (isChapterPreview.value) return 'preview';
    return getExerciseUiMode(blockId);
  }

  function setExerciseUiMode(blockId: string, mode: ExerciseUiMode): void {
    exerciseUiModeByBlockId.value = { ...exerciseUiModeByBlockId.value, [blockId]: mode };
  }

  function toggleExerciseMode(blockId: string): void {
    const cur = getExerciseUiMode(blockId);
    setExerciseUiMode(blockId, cur === 'edit' ? 'preview' : 'edit');
  }

  function getTextUiMode(blockId: string): 'edit' | 'preview' {
    return textUiModeByBlockId.value[blockId] ?? 'edit';
  }

  function getResolvedTextUiMode(blockId: string): 'edit' | 'preview' {
    if (isChapterPreview.value) return 'preview';
    return getTextUiMode(blockId);
  }

  function setTextUiMode(blockId: string, mode: 'edit' | 'preview'): void {
    textUiModeByBlockId.value = { ...textUiModeByBlockId.value, [blockId]: mode };
  }

  function toggleTextMode(blockId: string): void {
    const cur = getTextUiMode(blockId);
    setTextUiMode(blockId, cur === 'edit' ? 'preview' : 'edit');
  }

  function toggleChapterViewMode(): void {
    chapterViewMode.value = chapterViewMode.value === 'edit' ? 'preview' : 'edit';
  }

  /* =========================
   * UI labels
   * ========================= */
  function blockLabel(type: BlockType): string {
    if (type === 'text') return 'Текст';
    if (type === 'vocabulary') return 'Словарь';
    return 'Упражнение';
  }

  function blockIcon(type: BlockType): Component {
    if (type === 'text') return FileType2;
    if (type === 'vocabulary') return Languages;
    return Puzzle;
  }

  function blockBadgeClass(type: BlockType): string {
    if (type === 'text') return 'bg-[#EEF2FF] text-[#2E37B8]';
    if (type === 'vocabulary') return 'bg-[#ECFFF6] text-[#0B6B49]';
    return 'bg-[#FFF6E8] text-[#9A5B00]';
  }

  /* =========================
   * Save + navigation
   * ========================= */
  async function saveTextbook(): Promise<void> {
    if (isSaving.value) return;

    const title = textbookTitle.value.trim() || 'Новый учебник';
    isSaving.value = true;
    menuStore.startLoading('Сохраняем учебник...');

    try {
      const textbookId = await ensureTextbookExists();

      if (title !== lastSavedTextbookTitle.value) {
        await updateTextbook(textbookId, {
          title,
        });
        lastSavedTextbookTitle.value = title;
      }

      const chapter = activeChapter.value;
      if (chapter) {
        let targetChapterId = chapter.id;

        if (!isPersistedChapterId(targetChapterId)) {
          targetChapterId = await createChapter({
            textbook_id: Number(textbookId),
            title: chapter.title,
            order: chapter.order,
          });

          chapters.value = chapters.value.map(ch =>
            ch.id === chapter.id ? { ...ch, id: targetChapterId } : ch,
          );
          if (activeChapterId.value === chapter.id) {
            activeChapterId.value = targetChapterId;
          }
        }

        await updateChapter(targetChapterId, {
          title: chapter.title,
          order: chapter.order,
          blocks: chapterToApiBlocks(chapter),
        });
      }

      savedTick.value = changeTick.value;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось сохранить учебник';
      openAlert(
        message,
        'Не получилось сохранить учебник',
        'Проверьте изменения и попробуйте сохранить снова.',
      );
    } finally {
      isSaving.value = false;
      menuStore.stopLoading();
    }
  }

  function goBack(): void {
    if (isDirty.value) {
      showLeaveConfirm.value = true;
      return;
    }
    router.push('/textbooks/builder');
  }

  function confirmLeavePage(): void {
    showLeaveConfirm.value = false;
    router.push('/textbooks/builder');
  }

  function onTitleCommit(p: { value: string; previous: string }) {
    if (p.value !== p.previous) markChanged();
  }

  function addExampleBlocks(): void {
    const ch = activeChapter.value;
    if (!ch) return;
    ch.blocks.push(...createExampleBlocks());
    markChanged();
  }

  /* =========================
   * Hotkeys + lifecycle
   * ========================= */
  useEventListener(document, 'keydown', (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveTextbook();
      return;
    }
    if (e.key === 'Escape') {
      if (showExerciseTypeModal.value) closeExerciseTypeModal();
      if (isEditingChapterTitle.value) stopRenameChapter(false);
    }
  });

  async function loadTextbook(textbookId: string): Promise<void> {
    isBootLoading.value = true;
    bootError.value = '';

    try {
      const tb = await getTextbookById(textbookId);
      currentTextbookId.value = tb.id;
      textbookTitle.value = tb.title;
      lastSavedTextbookTitle.value = tb.title;
      chapters.value = deepClone(tb.chapters);

      normalizeChapterOrder();

      const first = sortChaptersByOrder(chapters.value)[0];
      activeChapterId.value = first?.id ?? '';
      chapterViewMode.value = 'edit';

      exerciseUiModeByBlockId.value = {};
      textUiModeByBlockId.value = {};

      changeTick.value = 0;
      savedTick.value = 0;
    } catch (error: unknown) {
      bootError.value = error instanceof Error ? error.message : 'Не удалось загрузить учебник';
    } finally {
      isBootLoading.value = false;
      if (isOpeningBuilderTextbook.value) {
        isOpeningBuilderTextbook.value = false;
      }
      menuStore.stopLoading();
    }
  }

  function retryLoad(): void {
    const textbookId = (route.query.id as string | undefined) ?? '';
    if (!textbookId) {
      bootError.value = '';
      return;
    }
    void loadTextbook(textbookId);
  }

  watch(
    activeBuilderTextbookId,
    textbookId => {
      if (textbookId) {
        void loadTextbook(textbookId);
        return;
      }

      currentTextbookId.value = null;
      textbookTitle.value = 'Новый учебник';
      bootError.value = '';
      isBootLoading.value = false;
      isCreateTransitioning.value = false;
      chapters.value = [{ id: uid('ch'), title: 'Введение', order: 1, blocks: [] }];
      activeChapterId.value = chapters.value[0].id;
      exerciseUiModeByBlockId.value = {};
      textUiModeByBlockId.value = {};
      changeTick.value = 0;
      savedTick.value = 0;

      if (isOpeningBuilderTextbook.value) {
        isOpeningBuilderTextbook.value = false;
      }
      menuStore.stopLoading();

      void loadBuilderTextbooks();
    },
    { immediate: true },
  );
</script>

<style scoped>
  .block-enter-active,
  .block-leave-active {
    transition: all 0.18s ease-out;
  }

  .block-enter-from {
    opacity: 0;
    transform: translateY(14px);
  }

  .block-leave-to {
    opacity: 0;
    transform: translateY(-10px);
  }

  .pop-enter-active,
  .pop-leave-active {
    transition:
      opacity 140ms ease,
      transform 140ms ease,
      filter 140ms ease;
  }

  .pop-enter-from,
  .pop-leave-to {
    opacity: 0;
    transform: translateY(-6px) scale(0.985);
    filter: blur(2px);
  }
</style>
